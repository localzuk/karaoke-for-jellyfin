"use client";

import { useCallback } from "react";
import {
  AppMode,
  MediaItem,
  PlaybackState,
  PlaybackCommand,
  QueueItem,
} from "@/types";
import {
  handleAddSongConnected,
  handleAddSongDisconnected,
} from "./addSongHelpers";
import { ActionDeps, SocketActions } from "./handlerTypes";

export type { SocketActions };

export function useSocketActions(deps: ActionDeps): SocketActions {
  const {
    socketRef,
    userNameRef,
    sessionIdRef,
    setError,
    setPlaybackState,
    songCompletedHandlerRef,
  } = deps;

  const joinSession = useCallback(
    (sessionId: string, userName: string) => {
      if (socketRef.current) {
        userNameRef.current = userName;
        sessionIdRef.current = sessionId;
        socketRef.current.emit("join-session", { sessionId, userName });
      }
    },
    [socketRef, userNameRef, sessionIdRef]
  );

  const addSong = useCallback(
    (mediaItem: MediaItem, position?: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (socketRef.current?.connected) {
          handleAddSongConnected(
            socketRef.current,
            mediaItem,
            position,
            resolve,
            reject
          );
        } else {
          handleAddSongDisconnected(socketRef, userNameRef, setError, reject);
        }
      });
    },
    [socketRef, userNameRef, setError]
  );

  const emit = useCallback(
    (event: string, ...args: unknown[]) => {
      if (socketRef.current) socketRef.current.emit(event, ...args);
    },
    [socketRef]
  );

  const removeSong = useCallback(
    (queueItemId: string) => emit("remove-song", { queueItemId }),
    [emit]
  );
  const reorderQueue = useCallback(
    (queueItemId: string, newPosition: number) =>
      emit("reorder-queue", { queueItemId, newPosition }),
    [emit]
  );
  const playbackControl = useCallback(
    (command: PlaybackCommand) => emit("playback-control", command),
    [emit]
  );
  const skipSong = useCallback(() => emit("skip-song"), [emit]);
  const songEnded = useCallback(
    (songId?: string) => emit("song-ended", { songId }),
    [emit]
  );
  const startNextSong = useCallback(() => emit("start-next-song"), [emit]);
  const changeAppMode = useCallback(
    (mode: AppMode) => emit("set-app-mode", mode),
    [emit]
  );
  const sendReaction = useCallback(
    (emoji: string) => emit("send-reaction", { emoji }),
    [emit]
  );

  const updateLocalPlaybackState = useCallback(
    (updates: Partial<PlaybackState>) => {
      setPlaybackState(prevState => {
        if (!prevState) {
          return {
            isPlaying: false,
            currentTime: 0,
            volume: 80,
            isMuted: false,
            playbackRate: 1.0,
            lyricsOffset: 0,
            ...updates,
          };
        }
        return { ...prevState, ...updates };
      });
    },
    [setPlaybackState]
  );

  const setSongCompletedHandler = useCallback(
    (handler: (data: { song: QueueItem; rating: unknown }) => void) => {
      songCompletedHandlerRef.current = handler;
    },
    [songCompletedHandlerRef]
  );

  return {
    joinSession,
    addSong,
    removeSong,
    reorderQueue,
    playbackControl,
    skipSong,
    songEnded,
    startNextSong,
    changeAppMode,
    sendReaction,
    updateLocalPlaybackState,
    setSongCompletedHandler,
  };
}
