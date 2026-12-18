import type { AppMode } from "@/types";

declare global {
  /** Set by server.js, which runs in the same process as the API routes. */
  var getKaraokeAppMode: (() => AppMode) | undefined;
}

/**
 * Karaoke mode only offers songs you can sing along to; the others, everything
 * (in games mode songs are only searched for to leave them out of the games).
 */
export function lyricsRequired(): boolean {
  const mode = globalThis.getKaraokeAppMode?.();
  return mode !== "jukebox" && mode !== "games";
}
