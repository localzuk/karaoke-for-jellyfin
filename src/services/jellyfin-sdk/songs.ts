import { MediaItem } from "@/types";
import { JellyfinContext, SongResult } from "./types";
import { fetchAudioPage } from "./audioPage";

export async function getSongsByArtistId(
  ctx: JellyfinContext,
  artistId: string,
  limit: number,
  startIndex: number
): Promise<SongResult> {
  return fetchAudioPage(
    ctx,
    "/Items",
    {
      includeItemTypes: "Audio",
      recursive: "true",
      artistIds: artistId,
      sortBy: "SortName",
      sortOrder: "Ascending",
    },
    { limit, startIndex }
  );
}

export async function searchByTitle(
  ctx: JellyfinContext,
  query: string,
  limit: number,
  startIndex: number
): Promise<MediaItem[]> {
  const queryLower = query.toLowerCase();
  const { songs } = await fetchAudioPage(
    ctx,
    "/Items",
    { searchTerm: query, includeItemTypes: "Audio", recursive: "true" },
    {
      limit,
      startIndex,
      matches: song => song.title.toLowerCase().includes(queryLower),
    }
  );
  return songs;
}

/**
 * Get all audio items from Jellyfin library (for browsing)
 */
export async function getAllAudioItems(
  ctx: JellyfinContext,
  startIndex: number,
  limit: number
): Promise<MediaItem[]> {
  const { songs } = await fetchAudioPage(
    ctx,
    "/Items",
    {
      includeItemTypes: "Audio",
      recursive: "true",
      sortBy: "SortName",
      sortOrder: "Ascending",
    },
    { limit, startIndex }
  );
  return songs;
}
