import { MediaItem } from "@/types";
import { lyricsRequired } from "@/lib/appMode";
import { JellyfinContext, SongResult } from "./types";
import { transformMediaItems } from "./transformers";
import { EVERYTHING } from "../jellyfin/types";
import { jellyfinJsonHeaders } from "../jellyfin/auth-header";

export interface AudioPageOptions {
  limit: number;
  startIndex: number;
  /** Extra condition songs must meet. */
  matches?: (song: MediaItem) => boolean;
}

/**
 * One page of the songs a query matches, leaving out songs without lyrics in
 * karaoke mode. Jellyfin can't filter on lyrics, so this fetches every match
 * and pages afterwards: paging first would give short pages, which the phone
 * takes to mean there is nothing more to load.
 */
export async function fetchAudioPage(
  ctx: JellyfinContext,
  path: string,
  query: Record<string, string>,
  { limit, startIndex, matches = () => true }: AudioPageOptions
): Promise<SongResult> {
  const params = new URLSearchParams({
    ...query,
    limit: EVERYTHING,
    userId: ctx.userId,
    fields: "HasLyrics",
    enableImages: "false",
    enableUserData: "false",
  });
  const response = await fetch(`${ctx.baseUrl}${path}?${params}`, {
    method: "GET",
    headers: jellyfinJsonHeaders(ctx.apiKey),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  const needLyrics = lyricsRequired();
  const songs = transformMediaItems(data.Items || []).filter(
    song => (song.hasLyrics || !needLyrics) && matches(song)
  );
  return {
    songs: songs.slice(startIndex, startIndex + limit),
    totalCount: songs.length,
  };
}
