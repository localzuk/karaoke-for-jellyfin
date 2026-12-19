// Barrel re-export — all types available from "@/types"

export type {
  MediaItem,
  MediaType,
  Artist,
  Album,
  Playlist,
  MediaMetadata,
  LyricsLine,
  LyricsWord,
  LyricsFile,
  LyricsMetadata,
  LyricsFormat,
  LyricsSyncState,
} from "./media";

export type {
  QueueItem,
  QueueItemStatus,
  QueueOperationResult,
  AppMode,
  TVBackgroundChoice,
  JukeboxPlaylistChoice,
  JukeboxPlaylistStatus,
  KaraokeSession,
  ConnectedUser,
  HostControls,
  SessionSettings,
} from "./session";

export type {
  PlaybackState,
  PlaybackAction,
  PlaybackCommand,
  PlaybackEvent,
  PlaybackEventType,
  TVDisplayState,
  SongRating,
  TransitionState,
} from "./playback";

export type {
  WebSocketMessage,
  WebSocketMessageType,
  WebSocketEvents,
  ErrorMessage,
  ErrorCode,
  ApiResponse,
  PaginatedResponse,
  SearchRequest,
  SearchFilters,
  DeepPartial,
  RequiredFields,
  OptionalFields,
  TypeGuard,
} from "./socket";
export type {
  GameKind,
  GamePhase,
  GameSong,
  GameOption,
  GamePlayer,
  GameAudio,
  GameAnswer,
  GameState,
  GameSettings,
  ExcludedItem,
  GameExclusions,
} from "./game";
