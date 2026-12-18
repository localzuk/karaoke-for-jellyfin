"use client";

import { QRCode } from "@/components/tv/QRCode";
import type { GamePlayer } from "@/types";

interface GameLobbyProps {
  players: GamePlayer[];
  /** The host has pressed start and the songs are being picked. */
  starting: boolean;
}

/** Before a game: a big code to join with, and who has joined. */
export function GameLobby({ players, starting }: GameLobbyProps) {
  const url = typeof window !== "undefined" ? window.location.origin : "";
  return (
    <div
      data-testid="game-lobby"
      className="flex h-full items-center justify-center gap-12 px-8"
    >
      <div className="rounded-3xl bg-black/70 p-6 text-center">
        <QRCode url={url} size={300} />
        <p className="mt-3 text-2xl font-semibold">Scan to play</p>
        <p className="text-lg text-gray-300">
          {url.replace(/^https?:\/\//, "")}
        </p>
      </div>
      <div className="max-w-xl rounded-3xl bg-black/70 p-8">
        <h1 className="text-6xl font-bold">Game time!</h1>
        <p className="mt-3 text-2xl text-gray-200">
          {starting
            ? "Picking the songs..."
            : "Join on your phone, then the host starts the game."}
        </p>
        <h2 className="mt-8 text-xl font-semibold text-gray-300">
          {players.length === 0
            ? "Nobody has joined yet"
            : `Players (${players.length})`}
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {players.map(player => (
            <li
              key={player.name}
              className="rounded-full bg-purple-700 px-4 py-1 text-xl"
            >
              {player.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
