"use client";

import { places, points } from "@/components/game/gameText";
import type { GameState } from "@/types";
import { GameScoreboard } from "./GameScoreboard";

const MEDALS = ["🥇", "🥈", "🥉"];

/** The end of a game: the winners, then everyone else. */
export function GameFinal({ game }: { game: GameState }) {
  const placed = places(game.players.map(player => player.score));
  const podium = game.players.slice(0, 3);
  return (
    <div
      data-testid="game-final"
      className="mx-auto flex h-full max-w-4xl flex-col justify-center gap-6 px-4"
    >
      <h1 className="text-center text-6xl font-bold">
        <span className="rounded-3xl bg-black/70 px-8 py-2">Final scores</span>
      </h1>
      {podium.length > 0 ? (
        <div className="flex items-end justify-center gap-6">
          {podium.map((player, index) => (
            <div
              key={player.name}
              className={`w-60 rounded-3xl bg-black/70 p-6 text-center ${
                index === 0 ? "pb-12" : ""
              }`}
            >
              <div className="text-6xl">{MEDALS[placed[index] - 1] ?? ""}</div>
              <p className="mt-2 truncate text-3xl font-bold">{player.name}</p>
              <p className="text-2xl tabular-nums">{points(player.score)}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-2xl">Nobody played this time.</p>
      )}
      {game.players.length > 3 && (
        <div className="mx-auto w-full max-w-xl rounded-3xl bg-black/70 p-6">
          <GameScoreboard players={game.players} from={3} limit={10} />
        </div>
      )}
    </div>
  );
}
