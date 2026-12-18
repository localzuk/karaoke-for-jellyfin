"use client";

import { ordinal, places, points } from "@/components/game/gameText";
import type { GameState } from "@/types";

interface PhoneGameResultProps {
  game: GameState;
  me: string;
}

/** How this player did: in the round just played, or in the whole game. */
export function PhoneGameResult({ game, me }: PhoneGameResultProps) {
  const index = game.players.findIndex(player => player.name === me);
  const player = game.players[index];
  const place =
    index < 0 ? null : places(game.players.map(p => p.score))[index];
  const final = game.phase === "final";
  const right = game.answer && player?.choice === game.answer.index;

  return (
    <div data-testid="phone-game-result" className="space-y-4 text-center">
      {final ? (
        <h2 className="text-2xl font-bold text-gray-900">Game over!</h2>
      ) : (
        <div
          className={`rounded-xl p-4 ${right ? "bg-green-50" : "bg-red-50"}`}
        >
          <p
            className={`text-2xl font-bold ${
              right ? "text-green-700" : "text-red-700"
            }`}
          >
            {right
              ? `Correct! +${points(player?.points ?? 0)}`
              : player?.choice == null
                ? "Too slow!"
                : "Not this time"}
          </p>
          {game.answer && (
            <p className="mt-1 text-gray-700">
              It was <strong>{game.answer.title}</strong> by{" "}
              {game.answer.artist}
            </p>
          )}
        </div>
      )}
      {player && place !== null && (
        <p className="text-lg text-gray-700">
          {final ? "You finished " : "You're "}
          <strong>{ordinal(place)}</strong> of {game.players.length} with{" "}
          <strong>{points(player.score)}</strong> points
        </p>
      )}
      <p className="text-sm text-gray-500">
        {final
          ? "Thanks for playing! The host can start another game."
          : "The next round starts soon."}
      </p>
    </div>
  );
}
