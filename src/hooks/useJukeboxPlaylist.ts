"use client";

import { useCallback, useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import type { JukeboxPlaylistChoice, JukeboxPlaylistStatus } from "@/types";

/** The playlist Jukebox mode plays when the queue is empty. */
export function useJukeboxPlaylist(socket: Socket | null) {
  const [status, setStatus] = useState<JukeboxPlaylistStatus | null>(null);
  /** False until the server has told us. */
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!socket) return;
    const update = (next: JukeboxPlaylistStatus | null) => {
      setStatus(next);
      setLoaded(true);
    };
    socket.on("jukebox-playlist", update);
    socket.emit("get-jukebox-playlist");
    return () => {
      socket.off("jukebox-playlist", update);
    };
  }, [socket]);

  const choose = useCallback(
    (choice: JukeboxPlaylistChoice | null) =>
      socket?.emit("set-jukebox-playlist", choice),
    [socket]
  );
  const restart = useCallback(
    () => socket?.emit("restart-jukebox-playlist"),
    [socket]
  );

  return { status, loaded, choose, restart };
}

export type JukeboxPlaylistControl = ReturnType<typeof useJukeboxPlaylist>;
