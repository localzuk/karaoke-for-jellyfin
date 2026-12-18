"use client";

import { GAME_NAMES } from "@/components/game/gameText";
import type { GameState } from "@/types";
import { GameTimer } from "./GameTimer";

interface GameQuestionProps {
  game: GameState;
  deadline: number | null;
}

/** Equaliser bars that bounce while the intro plays. */
function Listening() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex h-20 items-end gap-2" aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6].map(bar => (
          <span
            key={bar}
            className="game-bar w-4 rounded-t bg-purple-400"
            style={{ animationDelay: `${bar * 0.13}s` }}
          />
        ))}
      </div>
      <p className="text-3xl font-semibold">Listen...</p>
    </div>
  );
}

/** A round in progress: the clue, the eight songs, and who has answered. */
export function GameQuestion({ game, deadline }: GameQuestionProps) {
  const answered = game.players.filter(player => player.answered).length;
  return (
    <div
      data-testid="game-question"
      className="mx-auto flex h-full max-w-4xl flex-col justify-center gap-6 px-4"
    >
      <div className="rounded-2xl bg-black/70 px-6 py-4">
        <div className="mb-3 flex justify-between text-2xl font-semibold">
          <span>
            Round {game.round} of {game.rounds}
          </span>
          <span className="text-gray-300">
            {game.kind && GAME_NAMES[game.kind]}
          </span>
        </div>
        <GameTimer deadline={deadline} totalMs={game.totalMs} />
      </div>

      <div className="flex min-h-36 items-center justify-center rounded-2xl bg-black/70 px-8 py-6 text-center">
        {game.lyric ? (
          <p className="text-4xl font-semibold leading-snug">
            &ldquo;{game.lyric}&rdquo;
          </p>
        ) : (
          <Listening />
        )}
      </div>

      <ol className="grid grid-cols-2 gap-3">
        {game.options.map((option, index) => (
          <li
            key={index}
            className="flex items-center gap-3 rounded-xl bg-black/70 px-4 py-2"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-600 text-lg font-bold">
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xl font-semibold">
                {option.title}
              </span>
              <span className="block truncate text-base text-gray-300">
                {option.artist}
              </span>
            </span>
          </li>
        ))}
      </ol>

      <p className="text-center text-xl">
        <span className="rounded-full bg-black/70 px-4 py-1">
          {game.players.length === 0
            ? "Scan the code to play along"
            : `${answered} of ${game.players.length} answered`}
        </span>
      </p>
    </div>
  );
}
