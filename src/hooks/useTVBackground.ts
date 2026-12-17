"use client";

import { useCallback, useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import type { TVBackgroundChoice } from "@/types";

/** The host's choice of TV background, and a way to change it. */
export function useTVBackground(socket: Socket | null) {
  /** Null until the server has told us. */
  const [choice, setChoice] = useState<TVBackgroundChoice | null>(null);

  useEffect(() => {
    if (!socket) return;
    socket.on("tv-background-changed", setChoice);
    socket.emit("get-tv-background");
    return () => {
      socket.off("tv-background-changed", setChoice);
    };
  }, [socket]);

  const changeBackground = useCallback(
    (newChoice: TVBackgroundChoice) =>
      socket?.emit("set-tv-background", newChoice),
    [socket]
  );

  return { choice, changeBackground };
}
