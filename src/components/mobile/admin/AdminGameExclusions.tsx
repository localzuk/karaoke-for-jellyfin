"use client";

import { useState } from "react";
import type { GameExclusions } from "@/types";
import { GameMusicPicker } from "./games/GameMusicPicker";

interface AdminGameExclusionsProps {
  /** Null until the server has told us. */
  exclusions: GameExclusions | null;
  onChange: (next: GameExclusions) => void;
}

const amount = (count: number, one: string, many: string) =>
  count === 0 ? null : `${count} ${count === 1 ? one : many}`;

/** What can come up in the games, and the way to change it. */
export function AdminGameExclusions({
  exclusions,
  onChange,
}: AdminGameExclusionsProps) {
  const [picking, setPicking] = useState(false);
  if (!exclusions) return null;
  const out = [
    amount(exclusions.artists.length, "artist", "artists"),
    amount(exclusions.albums.length, "album", "albums"),
    amount(exclusions.songs.length, "song", "songs"),
  ].filter(Boolean);

  return (
    <div
      data-testid="game-exclusions"
      className="space-y-3 rounded-lg border bg-white p-4 shadow-sm"
    >
      <h3 className="text-sm font-medium text-gray-500">Music in the games</h3>
      <p className="text-sm text-gray-700">
        {out.length === 0
          ? "All your music can come up."
          : `Left out: ${out.join(", ")}.`}
      </p>
      <button
        data-testid="choose-game-music"
        onClick={() => setPicking(true)}
        className="w-full rounded-lg bg-gray-100 px-4 py-2 font-medium text-gray-800 hover:bg-gray-200"
      >
        Choose the music
      </button>
      {picking && (
        <GameMusicPicker
          exclusions={exclusions}
          onChange={onChange}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
