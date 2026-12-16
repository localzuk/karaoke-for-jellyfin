// Which artists and albums have something to sing along to
import {
  buildVideoQueryParams,
  type JellyfinVideoItem,
} from "./videoTransforms";
import { resolveVideoLibraryId } from "./videos";
import { jellyfinJsonHeaders } from "./auth-header";
import { EVERYTHING, type JellyfinContext } from "./types";

const CACHE_MS = 5 * 60 * 1000;

export interface LyricLibrary {
  artistIds: Set<string>;
  albumIds: Set<string>;
}

interface LibraryItem extends JellyfinVideoItem {
  HasLyrics?: boolean;
  ArtistItems?: { Id: string }[];
  AlbumId?: string;
}

let cached: { library: Promise<LyricLibrary>; expires: number } | null = null;

async function fetchItems(
  ctx: JellyfinContext,
  params: URLSearchParams
): Promise<LibraryItem[]> {
  params.set("enableImages", "false");
  params.set("enableUserData", "false");
  const response = await fetch(`${ctx.baseUrl}/Items?${params}`, {
    method: "GET",
    headers: jellyfinJsonHeaders(ctx.apiKey),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return (await response.json()).Items || [];
}

async function loadLyricLibrary(ctx: JellyfinContext): Promise<LyricLibrary> {
  const songParams = new URLSearchParams({
    includeItemTypes: "Audio",
    recursive: "true",
    userId: ctx.userId,
    fields: "HasLyrics",
    limit: EVERYTHING,
  });
  // Karaoke videos have their lyrics burned in, so those count too
  const videoParams = buildVideoQueryParams(
    { limit: Number(EVERYTHING), startIndex: 0 },
    ctx.userId,
    await resolveVideoLibraryId(ctx)
  );
  const [songs, videos] = await Promise.all([
    fetchItems(ctx, songParams),
    fetchItems(ctx, videoParams),
  ]);

  const singable = [...songs.filter(song => song.HasLyrics), ...videos];
  return {
    artistIds: new Set(
      singable.flatMap(item => (item.ArtistItems ?? []).map(a => a.Id))
    ),
    // Opening an album lists its songs only, so videos don't count here
    albumIds: new Set(
      songs.flatMap(song =>
        song.HasLyrics && song.AlbumId ? [song.AlbumId] : []
      )
    ),
  };
}

/**
 * Ids of the artists and albums with at least one song with lyrics. This reads
 * the whole library, so the answer is kept for a few minutes.
 */
export function getLyricLibrary(ctx: JellyfinContext): Promise<LyricLibrary> {
  if (cached && Date.now() < cached.expires) return cached.library;

  const entry = {
    library: loadLyricLibrary(ctx),
    expires: Date.now() + CACHE_MS,
  };
  cached = entry;
  entry.library.catch(() => {
    if (cached === entry) cached = null;
  });
  return entry.library;
}
