"use client";

import { useEffect, useState } from "react";
import { findScene } from "@/components/tv/scenes";
import type { TVBackgroundChoice } from "@/types";

/** When no new song comes along (waiting screen, long songs), change anyway. */
export const SHUFFLE_MS = 5 * 60 * 1000;

const pickOther = (names: string[], current: string | null) => {
  const others = names.filter(name => name !== current);
  return others[Math.floor(Math.random() * others.length)] ?? names[0] ?? null;
};

/**
 * Decides which background the TV shows now. When shuffling, that changes with
 * every song and never repeats the one before.
 * Returns a scene id, or null for the plain background.
 */
export function useBackgroundScene(
  choice: TVBackgroundChoice | null,
  songId: string | undefined
): string | null {
  const [current, setCurrent] = useState<string | null>(null);

  // There is a moment without a song between two songs; only a new one counts
  const [latestSong, setLatestSong] = useState(songId);
  useEffect(() => {
    if (songId) setLatestSong(songId);
  }, [songId]);

  const shuffle = choice?.shuffle ?? false;
  const selected = choice?.selected.join() ?? "";

  useEffect(() => {
    const names = selected.split(",");
    const next = () => setCurrent(previous => pickOther(names, previous));
    if (!shuffle) {
      setCurrent(names[0]);
      return;
    }
    next();
    const timer = setInterval(next, SHUFFLE_MS);
    return () => clearInterval(timer);
  }, [shuffle, selected, latestSong]);

  return findScene(current)?.id ?? null;
}
