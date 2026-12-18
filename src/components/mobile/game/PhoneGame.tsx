"use client";

import { useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import { useGame, useTimeLeft } from "@/hooks/useGame";
import { GAME_NAMES, GAME_RULES } from "@/components/game/gameText";
import type { GameState } from "@/types";
import { PhoneGameOptions } from "./PhoneGameOptions";
import { PhoneGameResult } from "./PhoneGameResult";

interface PhoneGameProps {
  socket: Socket | null;
  isConnected: boolean;
  userName: string;
}

function Waiting({ game }: { game: GameState | null }) {
  const count = game?.players.length ?? 0;
  return (
    <div data-testid="phone-game-lobby" className="space-y-3 text-center">
      <h2 className="text-2xl font-bold text-gray-900">You&apos;re in!</h2>
      <p className="text-gray-700">
        {game?.phase === "starting"
          ? "The game is about to start..."
          : "Waiting for the host to start the game."}
      </p>
      <p className="text-sm text-gray-500">
        {count === 1 ? "1 player" : `${count} players`} so far. Keep this page
        open to play.
      </p>
    </div>
  );
}

/** The phone page in games mode: join, then answer each round. */
export function PhoneGame({ socket, isConnected, userName }: PhoneGameProps) {
  const { game, deadline, join, answer } = useGame(socket);
  const [picked, setPicked] = useState<{ round: number; choice: number }>();
  const left = useTimeLeft(deadline);
  const me = userName.trim();

  useEffect(() => {
    if (isConnected) join(me);
  }, [isConnected, me, join]);

  const pick = (choice: number) => {
    if (!game) return;
    setPicked({ round: game.round, choice });
    answer(choice);
  };
  const phase = game?.phase ?? "lobby";
  const myPick = picked && picked.round === game?.round ? picked.choice : null;
  const answered = !!game?.players.find(p => p.name === me)?.answered;

  return (
    <div data-testid="phone-game" className="mx-auto max-w-md space-y-4 p-4">
      {game?.kind && phase !== "lobby" && (
        <div className="flex justify-between text-sm font-medium text-gray-600">
          <span>{GAME_NAMES[game.kind]}</span>
          {game.round > 0 && (
            <span>
              Round {game.round} of {game.rounds}
              {phase === "question" && left !== null
                ? ` · ${Math.ceil(left / 1000)}s`
                : ""}
            </span>
          )}
        </div>
      )}
      <div className="rounded-2xl border border-gray-200 bg-surface p-4 shadow-sm">
        {(phase === "lobby" || phase === "starting") && <Waiting game={game} />}
        {phase === "countdown" && game?.kind && (
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-bold text-gray-900">Get ready!</h2>
            <p className="text-gray-700">{GAME_RULES[game.kind]}</p>
          </div>
        )}
        {phase === "question" && game && (
          <PhoneGameOptions
            options={game.options}
            picked={myPick}
            answered={answered}
            onPick={pick}
          />
        )}
        {(phase === "reveal" || phase === "final") && game && (
          <PhoneGameResult game={game} me={me} />
        )}
      </div>
    </div>
  );
}
