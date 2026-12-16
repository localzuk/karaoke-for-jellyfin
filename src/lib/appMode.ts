import type { AppMode } from "@/types";

declare global {
  /** Set by server.js, which runs in the same process as the API routes. */
  var getKaraokeAppMode: (() => AppMode) | undefined;
}

/** Karaoke mode only offers songs you can sing along to; jukebox, everything. */
export function lyricsRequired(): boolean {
  return globalThis.getKaraokeAppMode?.() !== "jukebox";
}
