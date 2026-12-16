// Artist-related Jellyfin SDK calls
import { Artist } from "@/types";
import { lyricsRequired } from "@/lib/appMode";
import { JellyfinContext } from "./types";
import { transformArtists } from "./transformers";
import { EVERYTHING } from "../jellyfin/types";
import { getLyricLibrary } from "../jellyfin/lyricLibrary";
import { jellyfinJsonHeaders } from "../jellyfin/auth-header";

/**
 * Search for artists by name
 */
export async function searchArtists(
  ctx: JellyfinContext,
  query: string,
  limit: number,
  startIndex: number,
  musicLibraryId: string | null
): Promise<Artist[]> {
  const params = { searchTerm: query };
  return fetchArtistPage(ctx, params, limit, startIndex, musicLibraryId);
}

/**
 * Get all artists (without search query), sorted alphabetically
 */
export async function getAllArtists(
  ctx: JellyfinContext,
  limit: number,
  startIndex: number,
  musicLibraryId: string | null
): Promise<Artist[]> {
  const params = { sortBy: "SortName", sortOrder: "Ascending" };
  return fetchArtistPage(ctx, params, limit, startIndex, musicLibraryId);
}

/**
 * One page of artists, leaving out those with nothing to sing along to in
 * karaoke mode. As with songs, that means filtering before paging.
 */
async function fetchArtistPage(
  ctx: JellyfinContext,
  query: Record<string, string>,
  limit: number,
  startIndex: number,
  musicLibraryId: string | null
): Promise<Artist[]> {
  const params = new URLSearchParams({
    ...query,
    userId: ctx.userId,
    fields: "Overview,ImageTags",
    recursive: "true",
  });
  if (musicLibraryId) params.set("parentId", musicLibraryId);

  if (!lyricsRequired()) {
    params.set("startIndex", startIndex.toString());
    params.set("limit", limit.toString());
    return fetchArtists(ctx, params);
  }

  params.set("limit", EVERYTHING);
  const [artists, { artistIds }] = await Promise.all([
    fetchArtists(ctx, params),
    getLyricLibrary(ctx),
  ]);
  return artists
    .filter(artist => artistIds.has(artist.jellyfinId))
    .slice(startIndex, startIndex + limit);
}

async function fetchArtists(
  ctx: JellyfinContext,
  params: URLSearchParams
): Promise<Artist[]> {
  const response = await fetch(`${ctx.baseUrl}/Artists?${params}`, {
    method: "GET",
    headers: jellyfinJsonHeaders(ctx.apiKey),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  const data = await response.json();
  return transformArtists(data.Items || [], ctx.baseUrl);
}
