"use client";

import { places, points } from "@/components/game/gameText";
import type { GamePlayer } from "@/types";

interface GameScoreboardProps {
  players: GamePlayer[];
  /** Show what each player won this round. */
  withRoundPoints?: boolean;
  /** Leave out the first few, e.g. those already shown on a podium. */
  from?: number;
  limit?: number;
}

export function GameScoreboard({
  players,
  withRoundPoints = false,
  from = 0,
  limit = 8,
}: GameScoreboardProps) {
  const placed = places(players.map(player => player.score));
  if (players.length === 0) {
    return <p className="text-xl text-gray-300">Nobody played this round.</p>;
  }
  return (
    <ol data-testid="game-scoreboard" className="space-y-2">
      {players.slice(from, from + limit).map((player, index) => (
        <li key={player.name} className="flex items-center gap-3 text-2xl">
          <span className="w-8 text-right text-gray-300 tabular-nums">
            {placed[from + index]}
          </span>
          <span className="flex-1 truncate font-semibold">{player.name}</span>
          {withRoundPoints && (
            <span
              className={`w-24 text-right text-xl tabular-nums ${
                player.points ? "text-green-300" : "text-gray-400"
              }`}
            >
              {player.points ? `+${points(player.points)}` : "-"}
            </span>
          )}
          <span className="w-24 text-right font-bold tabular-nums">
            {points(player.score)}
          </span>
        </li>
      ))}
    </ol>
  );
}
