"use client";

import { AppMode } from "@/types";

const MODES: { mode: AppMode; label: string; description: string }[] = [
  {
    mode: "karaoke",
    label: "Karaoke",
    description: "Shows a score and applause after each song",
  },
  {
    mode: "jukebox",
    label: "Jukebox",
    description: "Goes straight to the next song in the queue",
  },
  {
    mode: "games",
    label: "Games",
    description:
      "Music quizzes played on phones; songs wait until you switch back",
  },
];

interface AdminModeSelectorProps {
  /** Null until the server has told us. */
  mode: AppMode | null;
  onModeChange: (mode: AppMode) => void;
}

export function AdminModeSelector({
  mode,
  onModeChange,
}: AdminModeSelectorProps) {
  return (
    <div
      data-testid="mode-selector"
      className="bg-white rounded-lg p-4 shadow-sm border"
    >
      <h3 className="text-sm font-medium text-gray-500 mb-3">Mode</h3>
      <div className="grid grid-cols-3 gap-2">
        {MODES.map(option => (
          <button
            key={option.mode}
            data-testid={`mode-${option.mode}`}
            aria-pressed={mode === option.mode}
            disabled={mode === null}
            onClick={() => onModeChange(option.mode)}
            className={`px-2 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 ${
              mode === option.mode
                ? "bg-purple-600 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-2 text-center">
        {MODES.find(option => option.mode === mode)?.description ??
          "Connecting..."}
      </p>
    </div>
  );
}
