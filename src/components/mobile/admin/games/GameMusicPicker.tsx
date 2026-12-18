"use client";

import { useMemo, useState } from "react";
import { useGameLibrary } from "@/hooks/useGameLibrary";
import { countSongs, leftOut, setLeftOut } from "@/lib/gameLibrary";
import { filterLibrary } from "@/lib/gameLibraryFilter";
import { points } from "@/components/game/gameText";
import type { GameExclusions } from "@/types";
import { ArtistRow, type SetLeftOut } from "./GameMusicRows";

interface GameMusicPickerProps {
  exclusions: GameExclusions;
  onChange: (next: GameExclusions) => void;
  onClose: () => void;
}

const tabClass = (chosen: boolean) =>
  `flex-1 rounded-md px-3 py-1.5 text-sm font-medium ${
    chosen ? "bg-purple-600 text-white" : "text-gray-700"
  }`;

/** Every artist, album and song, ticked if it can come up in the games. */
export function GameMusicPicker({
  exclusions,
  onChange,
  onClose,
}: GameMusicPickerProps) {
  const { library, failed } = useGameLibrary();
  const [query, setQuery] = useState("");
  const [onlyOut, setOnlyOut] = useState(false);
  const shown = useMemo(
    () =>
      library ? filterLibrary(library, query, onlyOut ? exclusions : null) : [],
    // Keep the list still while ticking: refilter only when asked to
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [library, query, onlyOut]
  );
  const check = leftOut(exclusions);
  const onSet: SetLeftOut = (list, item, out) =>
    onChange(setLeftOut(exclusions, list, item, out));
  const count = library && countSongs(library, exclusions);

  return (
    <div
      data-testid="game-music-picker"
      className="fixed inset-0 z-30 overflow-y-auto bg-gray-50"
    >
      <div className="sticky top-0 z-10 space-y-2 border-b border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Music for games
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg bg-purple-600 px-4 py-1.5 font-medium text-white"
          >
            Done
          </button>
        </div>
        <p className="text-xs text-gray-500">
          {count
            ? `${points(count.playable)} of ${points(count.total)} songs can come up. Untick anything to leave it out.`
            : "Untick anything to leave it out."}
        </p>
        <input
          type="text"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Filter artists, albums and songs"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          <button
            onClick={() => setOnlyOut(false)}
            className={tabClass(!onlyOut)}
          >
            Everything
          </button>
          <button
            onClick={() => setOnlyOut(true)}
            className={tabClass(onlyOut)}
          >
            Left out
          </button>
        </div>
      </div>
      {!library ? (
        <p className="p-4 text-sm text-gray-500">
          {failed ? "Couldn't read the music library." : "Loading the music..."}
        </p>
      ) : shown.length === 0 ? (
        <p className="p-4 text-sm text-gray-500">
          {onlyOut ? "Nothing is left out." : "Nothing matches."}
        </p>
      ) : (
        <ul key={`${query}|${onlyOut}`} className="bg-white px-1">
          {shown.map(artist => (
            <ArtistRow
              key={artist.item.id || "unknown"}
              shown={artist}
              check={check}
              onSet={onSet}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
