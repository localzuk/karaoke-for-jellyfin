"use client";

import { useTimeLeft } from "@/hooks/useGame";
import { GAME_NAMES } from "@/components/game/gameText";
import type { GameState } from "@/types";

interface GameCountdownProps {
  game: GameState;
  deadline: number | null;
}

/** Between rounds: which round is next, and a few seconds to get ready. */
export function GameCountdown({ game, deadline }: GameCountdownProps) {
  const left = useTimeLeft(deadline) ?? 0;
  return (
    <div
      data-testid="game-countdown"
      className="flex h-full items-center justify-center"
    >
      <div className="rounded-3xl bg-black/70 px-16 py-10 text-center">
        <p className="text-3xl text-gray-200">
          {game.kind && GAME_NAMES[game.kind]}
        </p>
        <h1 className="mt-2 text-6xl font-bold">
          Round {game.round} of {game.rounds}
        </h1>
        <p className="mt-6 text-9xl font-bold tabular-nums">
          {Math.max(1, Math.ceil(left / 1000))}
        </p>
        <p className="mt-4 text-2xl text-gray-200">
          {game.kind === "intro"
            ? "Get ready to listen..."
            : "Get ready to read..."}
        </p>
      </div>
    </div>
  );
}
