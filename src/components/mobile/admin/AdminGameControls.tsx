"use client";

import { useState } from "react";
import type { GameControl } from "@/hooks/useGame";
import type { GameKind } from "@/types";
import { GAME_NAMES, GAME_RULES, points } from "@/components/game/gameText";

const KINDS: GameKind[] = ["intro", "lyrics"];
const ROUND_CHOICES = [5, 10, 15, 20];

const choiceClass = (chosen: boolean) =>
  `rounded-lg px-3 py-2 font-medium transition-colors ${
    chosen
      ? "bg-purple-600 text-white"
      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
  }`;

/** Pick a game and start it, or follow and stop the one being played. */
export function AdminGameControls({ control }: { control: GameControl }) {
  const { game, error, start, stop } = control;
  const [kind, setKind] = useState<GameKind>("intro");
  const [rounds, setRounds] = useState(10);
  const phase = game?.phase ?? "lobby";
  const running = phase !== "lobby" && phase !== "final";

  return (
    <div
      data-testid="game-controls"
      className="space-y-4 rounded-lg border bg-white p-4 shadow-sm"
    >
      <h3 className="text-sm font-medium text-gray-500">Game</h3>
      {running && game ? (
        <p className="text-gray-900">
          <strong>{game.kind && GAME_NAMES[game.kind]}</strong>
          {phase === "starting"
            ? ": picking the songs..."
            : `: round ${game.round} of ${game.rounds}`}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            {KINDS.map(option => (
              <button
                key={option}
                data-testid={`game-kind-${option}`}
                aria-pressed={kind === option}
                onClick={() => setKind(option)}
                className={choiceClass(kind === option)}
              >
                {GAME_NAMES[option]}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500">{GAME_RULES[kind]}</p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Rounds</span>
            {ROUND_CHOICES.map(count => (
              <button
                key={count}
                aria-pressed={rounds === count}
                onClick={() => setRounds(count)}
                className={`flex-1 ${choiceClass(rounds === count)}`}
              >
                {count}
              </button>
            ))}
          </div>
        </>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
      {running ? (
        <button
          data-testid="game-stop"
          onClick={stop}
          className="w-full rounded-lg bg-red-600 px-4 py-3 font-semibold text-white"
        >
          Stop the game
        </button>
      ) : (
        <button
          data-testid="game-start"
          disabled={!game}
          onClick={() => start({ kind, rounds })}
          className="w-full rounded-lg bg-purple-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
        >
          {phase === "final" ? "Play again" : "Start the game"}
        </button>
      )}
      <PlayerList control={control} />
    </div>
  );
}

function PlayerList({ control }: { control: GameControl }) {
  const players = control.game?.players ?? [];
  if (players.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        No players yet: they join by opening the phone page.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-gray-100 text-sm">
      {players.map(player => (
        <li key={player.name} className="flex justify-between py-1">
          <span
            className={player.connected ? "text-gray-900" : "text-gray-400"}
          >
            {player.name}
          </span>
          <span className="tabular-nums text-gray-600">
            {points(player.score)}
          </span>
        </li>
      ))}
    </ul>
  );
}
