"use client";

import type { GameOption } from "@/types";

interface PhoneGameOptionsProps {
  options: GameOption[];
  /** What this phone picked, if it has. */
  picked: number | null;
  /** The server has an answer from this player, perhaps from before a reload. */
  answered: boolean;
  onPick: (index: number) => void;
}

/** The eight songs to choose from, as big buttons. */
export function PhoneGameOptions({
  options,
  picked,
  answered,
  onPick,
}: PhoneGameOptionsProps) {
  const locked = answered || picked !== null;
  return (
    <div>
      <p className="mb-3 text-center text-sm font-medium text-gray-600">
        {locked ? "Locked in! Wait for the answer..." : "Which song is it?"}
      </p>
      <div className="grid grid-cols-1 gap-2">
        {options.map((option, index) => (
          <button
            key={index}
            data-testid={`game-option-${index}`}
            disabled={locked}
            onClick={() => onPick(index)}
            className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors ${
              picked === index
                ? "border-purple-600 bg-purple-600 text-white"
                : "border-gray-200 bg-surface text-gray-900 disabled:opacity-50"
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">
                {option.title}
              </span>
              <span
                className={`block truncate text-sm ${
                  picked === index ? "text-purple-100" : "text-gray-500"
                }`}
              >
                {option.artist}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
