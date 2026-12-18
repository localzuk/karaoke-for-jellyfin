"use client";

import { useCallback, useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import type { GameExclusions } from "@/types";

/** The artists, albums and songs left out of the games, and a way to change them. */
export function useGameExclusions(socket: Socket | null) {
  /** Null until the server has told us. */
  const [exclusions, setExclusions] = useState<GameExclusions | null>(null);

  useEffect(() => {
    if (!socket) return;
    socket.on("game-exclusions", setExclusions);
    socket.emit("get-game-exclusions");
    return () => {
      socket.off("game-exclusions", setExclusions);
    };
  }, [socket]);

  // Shown straight away; the server's answer follows
  const save = useCallback(
    (next: GameExclusions) => {
      setExclusions(next);
      socket?.emit("set-game-exclusions", next);
    },
    [socket]
  );

  return { exclusions, save };
}
