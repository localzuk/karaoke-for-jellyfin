// Every song in the library, in the short form the music games need
import type { GameSong } from "@/types";
import { jellyfinJsonHeaders } from "./auth-header";
import { EVERYTHING, type JellyfinContext } from "./types";

const CACHE_MS = 5 * 60 * 1000;
const TICKS_PER_SECOND = 10_000_000;

interface LibrarySong {
  Id: string;
  Name?: string;
  Artists?: string[];
  ArtistItems?: { Id: string; Name?: string }[];
  AlbumArtist?: string;
  AlbumArtists?: { Id: string; Name?: string }[];
  Album?: string;
  AlbumId?: string;
  HasLyrics?: boolean;
  RunTimeTicks?: number;
  ImageTags?: { Primary?: string };
  AlbumPrimaryImageTag?: string;
}

let cached: { songs: Promise<GameSong[]>; expires: number } | null = null;

function imageUrl(ctx: JellyfinContext, song: LibrarySong) {
  const id = song.AlbumPrimaryImageTag
    ? song.AlbumId
    : song.ImageTags?.Primary && song.Id;
  return id
    ? `${ctx.baseUrl}/Items/${id}/Images/Primary?maxHeight=300&maxWidth=300&quality=90`
    : undefined;
}

export function toGameSong(ctx: JellyfinContext, song: LibrarySong): GameSong {
  const everyone = [...(song.ArtistItems ?? []), ...(song.AlbumArtists ?? [])];
  const artists = everyone.filter(
    (artist, index) => everyone.findIndex(a => a.Id === artist.Id) === index
  );
  return {
    id: song.Id,
    title: song.Name ?? "",
    artist: song.Artists?.join(", ") || song.AlbumArtist || "Unknown artist",
    artistIds: artists.map(artist => artist.Id),
    artistNames: artists.map(artist => artist.Name ?? ""),
    album: song.Album ?? "",
    albumId: song.AlbumId ?? "",
    hasLyrics: song.HasLyrics === true,
    duration: Math.round((song.RunTimeTicks ?? 0) / TICKS_PER_SECOND),
    imageUrl: imageUrl(ctx, song),
  };
}

async function loadGameSongs(ctx: JellyfinContext): Promise<GameSong[]> {
  const params = new URLSearchParams({
    includeItemTypes: "Audio",
    recursive: "true",
    userId: ctx.userId,
    fields: "HasLyrics",
    enableUserData: "false",
    enableImageTypes: "Primary",
    limit: EVERYTHING,
  });
  const response = await fetch(`${ctx.baseUrl}/Items?${params}`, {
    headers: jellyfinJsonHeaders(ctx.apiKey),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  const items: LibrarySong[] = (await response.json()).Items || [];
  return items.filter(item => item.Name).map(item => toGameSong(ctx, item));
}

/** The whole library is read, so the answer is kept for a few minutes. */
export function getGameSongs(ctx: JellyfinContext): Promise<GameSong[]> {
  if (cached && Date.now() < cached.expires) return cached.songs;
  const entry = { songs: loadGameSongs(ctx), expires: Date.now() + CACHE_MS };
  cached = entry;
  entry.songs.catch(() => {
    if (cached === entry) cached = null;
  });
  return entry.songs;
}

/** For tests. */
export function forgetGameSongs() {
  cached = null;
}
