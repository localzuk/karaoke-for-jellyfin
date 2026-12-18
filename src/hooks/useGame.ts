"use client";

import { useCallback, useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import type { GameSettings, GameState } from "@/types";

export interface GameControl {
  /** Null until the server has told us. */
  game: GameState | null;
  /** When this part of the game ends, by this device's clock. */
  deadline: number | null;
  /** Why the host's last game didn't start. */
  error: string | null;
  join: (name: string) => void;
  answer: (choice: number) => void;
  start: (settings: GameSettings) => void;
  stop: () => void;
}

/** The music game: where it has got to, and what can be done in it. */
export function useGame(socket: Socket | null): GameControl {
  const [game, setGame] = useState<GameState | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!socket) return;
    const onState = (state: GameState) => {
      setGame(state);
      setDeadline(
        state.remainingMs === null ? null : Date.now() + state.remainingMs
      );
    };
    socket.on("game-state", onState);
    socket.on("game-error", setError);
    socket.emit("get-game-state");
    return () => {
      socket.off("game-state", onState);
      socket.off("game-error", setError);
    };
  }, [socket]);

  const round = game?.round;
  const join = useCallback(
    (name: string) => socket?.emit("game-join", { name }),
    [socket]
  );
  const answer = useCallback(
    (choice: number) => socket?.emit("game-answer", { round, choice }),
    [socket, round]
  );
  const start = useCallback(
    (settings: GameSettings) => {
      setError(null);
      socket?.emit("game-start", settings);
    },
    [socket]
  );
  const stop = useCallback(() => socket?.emit("game-stop"), [socket]);

  return { game, deadline, error, join, answer, start, stop };
}

/** Milliseconds until the deadline, kept up to date; null if there is none. */
export function useTimeLeft(deadline: number | null): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (deadline === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [deadline]);
  return deadline === null ? null : Math.max(0, deadline - now);
}
