"use client";

/* eslint-disable @next/next/no-img-element -- art comes from Jellyfin */
import type { GameState } from "@/types";
import { GameScoreboard } from "./GameScoreboard";

/** The answer, with its cover, and the scores so far. */
export function GameReveal({ game }: { game: GameState }) {
  const answer = game.answer;
  if (!answer) return null;
  const right = game.players.filter(player => player.choice === answer.index);
  return (
    <div
      data-testid="game-reveal"
      className="mx-auto flex h-full max-w-4xl items-center gap-6 px-4"
    >
      <div className="w-1/2 rounded-3xl bg-black/70 p-6 text-center">
        <p className="text-2xl text-gray-200">It was...</p>
        {answer.imageUrl && (
          <img
            src={answer.imageUrl}
            alt=""
            className="mx-auto mt-4 h-48 w-48 rounded-xl object-cover shadow-lg"
          />
        )}
        <h1 className="mt-4 text-4xl font-bold">{answer.title}</h1>
        <p className="mt-1 text-2xl text-gray-200">{answer.artist}</p>
        {answer.album && (
          <p className="text-lg text-gray-300">{answer.album}</p>
        )}
        <p className="mt-4 text-xl">
          {game.players.length === 0
            ? ""
            : right.length === 0
              ? "Nobody got it!"
              : `Got it: ${right.map(player => player.name).join(", ")}`}
        </p>
      </div>
      <div className="w-1/2 rounded-3xl bg-black/70 p-6">
        <h2 className="mb-4 text-3xl font-bold">
          Scores after round {game.round} of {game.rounds}
        </h2>
        <GameScoreboard players={game.players} withRoundPoints />
      </div>
    </div>
  );
}
