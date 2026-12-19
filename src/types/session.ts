// Session types — karaoke session, queue, users, and settings

import type { PlaybackState } from "./playback";
import type { MediaItem } from "./media";

export interface QueueItem {
  id: string;
  mediaItem: MediaItem;
  addedBy: string;
  addedAt: Date;
  position: number;
  status: QueueItemStatus;
}

export type QueueItemStatus = "pending" | "playing" | "completed" | "skipped";

export interface QueueOperationResult {
  success: boolean;
  message: string;
  queueItem?: QueueItem;
  newQueue?: QueueItem[];
}

/** Karaoke or jukebox (what happens when a song ends), or music quiz games;
 * see server/app-mode.js. */
export type AppMode = "karaoke" | "jukebox" | "games";

/** The host's pick for the TV page; names are scene ids (components/tv/scenes). */
export interface TVBackgroundChoice {
  selected: string[];
  /** Change scene with each song, instead of showing just the one. */
  shuffle: boolean;
}

export interface KaraokeSession {
  id: string;
  name: string;
  queue: QueueItem[];
  currentSong: QueueItem | null;
  playbackState: PlaybackState;
  connectedUsers: ConnectedUser[];
  hostControls: HostControls;
  settings: SessionSettings;
  createdAt: Date;
  lastActivity: Date;
}

export interface ConnectedUser {
  id: string;
  name: string;
  isHost: boolean;
  connectedAt: Date;
  lastSeen: Date;
  socketId?: string;
}

export interface HostControls {
  autoAdvance: boolean;
  allowUserSkip: boolean;
  allowUserRemove: boolean;
  maxSongsPerUser: number;
  requireApproval: boolean;
}

export interface SessionSettings {
  displayName: string;
  description?: string;
  isPublic: boolean;
  maxUsers: number;
  lyricsEnabled: boolean;
  crossfadeEnabled: boolean;
  crossfadeDuration: number; // seconds
}

/** The playlist that plays in Jukebox mode when nobody has queued a song. */
export interface JukeboxPlaylistChoice {
  playlistId: string;
  name: string;
  shuffle: boolean;
  /** Start again at the end, so it plays forever. */
  loop: boolean;
}

/** The choice, and how far through the playlist it has got. */
export interface JukeboxPlaylistStatus extends JukeboxPlaylistChoice {
  /** Songs queued so far on this pass through the playlist. */
  played: number;
  total: number;
  /** Every song has been queued and it doesn't loop. */
  finished: boolean;
}
