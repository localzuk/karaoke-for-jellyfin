// Music quiz games; the rules live in server/game

/** Guess the song from its first ten seconds, or from a line of its lyrics. */
export type GameKind = "intro" | "lyrics";

export type GamePhase =
  | "lobby"
  | "starting"
  | "countdown"
  | "question"
  | "reveal"
  | "final";

/** A song the games can ask about, from /api/game/songs. */
export interface GameSong {
  id: string;
  title: string;
  artist: string;
  /** Every artist of the song and its album, for leaving artists out. */
  artistIds: string[];
  /** Their names, in the same order. */
  artistNames: string[];
  album: string;
  albumId: string;
  hasLyrics: boolean;
  /** In seconds. */
  duration: number;
  imageUrl?: string;
}

export interface GameOption {
  title: string;
  artist: string;
}

export interface GamePlayer {
  name: string;
  score: number;
  connected: boolean;
  answered: boolean;
  /** Only once the answer is shown: what they picked, null for nothing. */
  choice: number | null;
  points: number | null;
}

/** What the TV should play: the song from `from` seconds, up to `until`. */
export interface GameAudio {
  songId: string;
  from: number;
  until: number | null;
  playing: boolean;
}

export interface GameAnswer {
  index: number;
  title: string;
  artist: string;
  album: string;
  imageUrl?: string;
}

export interface GameState {
  phase: GamePhase;
  kind: GameKind | null;
  round: number;
  rounds: number;
  /** Time left in this phase when the server sent it, and the phase length. */
  remainingMs: number | null;
  totalMs: number | null;
  options: GameOption[];
  lyric: string | null;
  audio: GameAudio | null;
  answer: GameAnswer | null;
  players: GamePlayer[];
}

export interface GameSettings {
  kind: GameKind;
  rounds: number;
}

/** An artist, album or song the host has left out of the games. */
export interface ExcludedItem {
  id: string;
  name: string;
  detail?: string;
}

export interface GameExclusions {
  artists: ExcludedItem[];
  albums: ExcludedItem[];
  songs: ExcludedItem[];
}
