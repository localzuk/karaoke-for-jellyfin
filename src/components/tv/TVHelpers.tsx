import { LyricsDisplay } from "@/components/tv/LyricsDisplay";
import { VideoOverlay } from "@/components/tv/VideoOverlay";
import { isVideoMediaItem } from "@/lib/mediaType";
import { WaitingScreen } from "@/components/tv/WaitingScreen";
import { RatingAnimation } from "@/components/tv/RatingAnimation";
import { NextSongSplash } from "@/components/tv/NextSongSplash";
import type { AppConfig } from "@/lib/config";
import type {
  AppMode,
  TransitionState,
  QueueItem,
  PlaybackState,
  KaraokeSession,
} from "@/types";

export { ConnectionStatus } from "./TVConnectionStatus";
export type { ConnectionStatusProps } from "./TVConnectionStatus";

export interface AutoplayCountdownOverlayProps {
  countdown: number;
}

export function AutoplayCountdownOverlay({
  countdown,
}: AutoplayCountdownOverlayProps) {
  return (
    <div
      data-testid="autoplay-countdown"
      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 bg-black/80 backdrop-blur-sm rounded-2xl p-8 text-center border border-purple-500/50"
    >
      <div className="text-6xl font-bold text-white mb-4 tabular-nums">
        {countdown}
      </div>
      <div className="text-xl text-purple-300">
        Starting in {countdown} second
        {countdown !== 1 ? "s" : ""}...
      </div>
      <div className="text-sm text-gray-400 mt-2">Press Space to start now</div>
    </div>
  );
}

export interface MainContentProps {
  transitionState: TransitionState;
  currentSong: QueueItem | null;
  playbackState: PlaybackState | null;
  isConnected: boolean;
  queue: QueueItem[];
  session: KaraokeSession | null;
  config: AppConfig;
  /** Names the waiting screen after the mode. */
  appMode?: AppMode | null;
  onRatingComplete: () => void;
  onNextSongComplete: () => void;
}

export function MainContent({
  transitionState,
  currentSong,
  playbackState,
  isConnected,
  queue,
  session,
  config,
  appMode,
  onRatingComplete,
  onNextSongComplete,
}: MainContentProps) {
  if (transitionState.displayState === "playing" && currentSong) {
    // Karaoke videos carry their own lyrics; show the video, not text lyrics
    if (isVideoMediaItem(currentSong.mediaItem)) {
      return (
        <VideoOverlay
          song={currentSong}
          playbackState={playbackState}
          isConnected={isConnected}
        />
      );
    }
    return (
      <LyricsDisplay
        song={currentSong}
        playbackState={playbackState}
        isConnected={isConnected}
      />
    );
  }

  if (
    transitionState.displayState === "applause" &&
    transitionState.completedSong &&
    transitionState.rating
  ) {
    return (
      <RatingAnimation
        song={transitionState.completedSong}
        rating={transitionState.rating}
        nextSong={transitionState.nextSong}
        onComplete={onRatingComplete}
        duration={config.ratingAnimationDuration}
      />
    );
  }

  if (transitionState.displayState === "next-up" && transitionState.nextSong) {
    return (
      <NextSongSplash
        nextSong={transitionState.nextSong}
        onComplete={onNextSongComplete}
        duration={config.nextSongDuration}
      />
    );
  }

  return (
    <WaitingScreen
      queue={queue}
      session={session}
      isConnected={isConnected}
      autoplayPlaylist={config.autoplayPlaylist}
      appMode={appMode}
    />
  );
}
