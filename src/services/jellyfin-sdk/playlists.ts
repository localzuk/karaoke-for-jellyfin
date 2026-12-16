// Playlist-related Jellyfin SDK calls
import { MediaItem, Playlist } from "@/types";
import { JellyfinContext } from "./types";
import { fetchAudioPage } from "./audioPage";
import { transformPlaylists } from "./transformers";
import { jellyfinJsonHeaders } from "../jellyfin/auth-header";

/**
 * Get all music playlists from Jellyfin
 */
export async function getPlaylists(
  ctx: JellyfinContext,
  limit: number,
  startIndex: number
): Promise<Playlist[]> {
  console.log(`Getting playlists (limit: ${limit}, startIndex: ${startIndex})`);

  const params = new URLSearchParams({
    includeItemTypes: "Playlist",
    recursive: "true",
    limit: limit.toString(),
    startIndex: startIndex.toString(),
    userId: ctx.userId,
    fields: "Overview,ChildCount,DateCreated",
    sortBy: "SortName",
    sortOrder: "Ascending",
  });

  const playlistsUrl = `${ctx.baseUrl}/Items?${params}`;
  const response = await fetch(playlistsUrl, {
    method: "GET",
    headers: jellyfinJsonHeaders(ctx.apiKey),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  console.log(`Jellyfin returned ${data.Items?.length || 0} playlists`);

  const playlists = transformPlaylists(data.Items || [], ctx.baseUrl);
  console.log(`Transformed ${playlists.length} playlists`);

  return playlists;
}

/**
 * Get songs from a specific playlist
 */
export async function getPlaylistItems(
  ctx: JellyfinContext,
  playlistId: string,
  limit: number,
  startIndex: number
): Promise<MediaItem[]> {
  const { songs } = await fetchAudioPage(
    ctx,
    `/Playlists/${playlistId}/Items`,
    {},
    { limit, startIndex }
  );
  return songs;
}
