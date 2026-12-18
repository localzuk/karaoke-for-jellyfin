"use client";

import { useTVDisplay } from "@/hooks/useTVDisplay";
import { QueuePreview } from "@/components/tv/QueuePreview";
import { HostControls } from "@/components/tv/HostControls";
import { MediaPlayer } from "@/components/tv/MediaPlayer";
import { NextUpSidebar } from "@/components/tv/NextUpSidebar";
import { JoinCode } from "@/components/tv/JoinCode";
import { TVBackground } from "@/components/tv/TVBackground";
import { ApplausePlayer } from "@/components/tv/ApplausePlayer";
import { FloatingReactions } from "@/components/tv/FloatingReactions";
import {
  ConnectionStatus,
  AutoplayCountdownOverlay,
  MainContent,
} from "@/components/tv/TVHelpers";
import { isVideoMediaItem } from "@/lib/mediaType";
import { useConfig } from "@/contexts/ConfigContext";
import { TVGameScreen } from "@/components/tv/game/TVGameScreen";
import { KeyboardHelp } from "@/components/tv/KeyboardHelp";

export default function TVDisplay() {
  const config = useConfig();
  const {
    socket,
    appMode,
    isClient,
    isConnected,
    error,
    session,
    queue,
    currentSong,
    playbackState,
    showHostControls,
    showQueuePreview,
    autoplayCountdown,
    transitionState,
    reactions,
    backgroundScene,
    setShowHostControls,
    setShowQueuePreview,
    handleRatingComplete,
    handleNextSongComplete,
    handleEmergencyStop,
    handleSongEnded,
    handleTimeUpdate,
    skipSong,
    playbackControl,
    removeSong,
    reorderQueue,
  } = useTVDisplay();

  if (!isClient) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-white text-xl">Loading TV display...</div>
      </div>
    );
  }

  if (appMode === "games") {
    return <TVGameScreen {...{ socket, isConnected, backgroundScene }} />;
  }

  // A karaoke video covers the whole screen, so don't animate behind it
  const showsVideo =
    transitionState.displayState === "playing" &&
    isVideoMediaItem(currentSong?.mediaItem);

  return (
    <div
      data-testid="tv-interface"
      className="min-h-screen bg-black text-white relative overflow-hidden"
    >
      <TVBackground sceneId={showsVideo ? null : backgroundScene} />

      <ConnectionStatus isConnected={isConnected} />

      <JoinCode />

      {error && (
        <div className="absolute top-4 left-4 right-4 z-50">
          <div className="bg-red-900 border border-red-700 rounded-lg p-4">
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      )}

      {autoplayCountdown !== null && (
        <AutoplayCountdownOverlay countdown={autoplayCountdown} />
      )}

      <MainContent
        transitionState={transitionState}
        currentSong={currentSong}
        playbackState={playbackState}
        isConnected={isConnected}
        queue={queue}
        session={session}
        config={config}
        appMode={appMode}
        onRatingComplete={handleRatingComplete}
        onNextSongComplete={handleNextSongComplete}
      />

      {showQueuePreview && (
        <QueuePreview
          queue={queue}
          currentSong={currentSong}
          onClose={() => setShowQueuePreview(false)}
        />
      )}

      {showHostControls && (
        <HostControls
          session={session}
          currentSong={currentSong}
          playbackState={playbackState}
          onClose={() => setShowHostControls(false)}
          onSkip={skipSong}
          onPlaybackControl={playbackControl}
          onRemoveSong={removeSong}
          onReorderQueue={reorderQueue}
          onEmergencyStop={handleEmergencyStop}
        />
      )}

      <MediaPlayer
        song={currentSong}
        playbackState={playbackState}
        onPlaybackControl={playbackControl}
        onSongEnded={handleSongEnded}
        onTimeUpdate={handleTimeUpdate}
      />

      <ApplausePlayer
        isPlaying={transitionState.displayState === "applause"}
        volume={60}
      />

      <NextUpSidebar queue={queue} currentSong={currentSong} />

      <FloatingReactions reactions={reactions} />

      <KeyboardHelp displayState={transitionState.displayState} />
    </div>
  );
}
