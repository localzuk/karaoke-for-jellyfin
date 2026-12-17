"use client";

import { CLASSIC, SCENES } from "@/components/tv/scenes";
import type { TVBackgroundChoice } from "@/types";
import { ScenePreview } from "./ScenePreview";

export interface TVBackgroundControl {
  /** Null until the server has told us. */
  choice: TVBackgroundChoice | null;
  changeBackground: (choice: TVBackgroundChoice) => void;
}

const OPTIONS = [
  ...SCENES.map(scene => ({ id: scene.id, name: scene.name, scene })),
  { id: CLASSIC, name: "Classic", scene: null },
];

/** What tapping a background does: pick it, or when shuffling add/remove it. */
function tapped(choice: TVBackgroundChoice, id: string): TVBackgroundChoice {
  if (!choice.shuffle) return { selected: [id], shuffle: false };
  const selected = choice.selected.includes(id)
    ? choice.selected.filter(other => other !== id)
    : [...choice.selected, id];
  // There is always at least one
  return selected.length ? { selected, shuffle: true } : choice;
}

function describe(choice: TVBackgroundChoice | null): string {
  if (!choice) return "Connecting...";
  if (!choice.shuffle) return "Tap a background to show it on the TV";
  if (choice.selected.length < 2) return "Tap more backgrounds to mix them";
  return `Shuffling ${choice.selected.length}: changes with each song, or every 5 minutes`;
}

function Tick() {
  return (
    <span className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-sm font-bold text-white">
      ✓
    </span>
  );
}

export function AdminBackgroundSelector({
  choice,
  changeBackground,
}: TVBackgroundControl) {
  return (
    <div
      data-testid="background-selector"
      className="bg-white rounded-lg p-4 shadow-sm border"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-500">TV Background</h3>
        <button
          data-testid="background-shuffle"
          role="switch"
          aria-checked={choice?.shuffle ?? false}
          disabled={!choice}
          onClick={() =>
            choice && changeBackground({ ...choice, shuffle: !choice.shuffle })
          }
          className="flex items-center gap-2 py-1 text-sm font-medium text-gray-700 disabled:opacity-50"
        >
          Shuffle
          <span
            className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
              choice?.shuffle ? "justify-end bg-purple-600" : "bg-gray-300"
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white shadow" />
          </span>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map(({ id, name, scene }) => {
          const isSelected = choice?.selected.includes(id) ?? false;
          return (
            <button
              key={id}
              data-testid={`background-${id}`}
              aria-pressed={isSelected}
              disabled={!choice}
              onClick={() => choice && changeBackground(tapped(choice, id))}
              className={`relative overflow-hidden rounded-lg border-2 text-left disabled:opacity-50 ${
                isSelected ? "border-purple-600" : "border-gray-200"
              }`}
            >
              {scene ? (
                <ScenePreview scene={scene} />
              ) : (
                <div className="aspect-video bg-gradient-to-br from-purple-950 via-black to-blue-950" />
              )}
              {isSelected && <Tick />}
              <span className="block px-2 py-1.5 text-xs font-medium text-gray-700">
                {name}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-gray-500 mt-2 text-center">
        {describe(choice)}
      </p>
    </div>
  );
}
