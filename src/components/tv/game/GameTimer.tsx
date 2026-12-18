"use client";

import { useTimeLeft } from "@/hooks/useGame";

interface GameTimerProps {
  deadline: number | null;
  totalMs: number | null;
}

/** A bar that empties as time runs out, with the seconds left. */
export function GameTimer({ deadline, totalMs }: GameTimerProps) {
  const left = useTimeLeft(deadline);
  if (left === null || !totalMs) return null;
  const share = Math.min(1, left / totalMs);
  return (
    <div data-testid="game-timer" className="flex items-center gap-3">
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/20">
        <div
          className={`h-full rounded-full transition-[width] duration-200 ease-linear ${
            share > 0.25 ? "bg-purple-400" : "bg-red-400"
          }`}
          style={{ width: `${share * 100}%` }}
        />
      </div>
      <span className="w-10 text-right text-2xl font-bold tabular-nums">
        {Math.ceil(left / 1000)}
      </span>
    </div>
  );
}
