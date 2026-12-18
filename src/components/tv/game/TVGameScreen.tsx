"use client";

import { Socket } from "socket.io-client";
import { useGame } from "@/hooks/useGame";
import { TVBackground } from "@/components/tv/TVBackground";
import { JoinCode } from "@/components/tv/JoinCode";
import { ConnectionStatus } from "@/components/tv/TVHelpers";
import type { GameState } from "@/types";
import { GameAudioPlayer } from "./GameAudioPlayer";
import { GameLobby } from "./GameLobby";
import { GameCountdown } from "./GameCountdown";
import { GameQuestion } from "./GameQuestion";
import { GameReveal } from "./GameReveal";
import { GameFinal } from "./GameFinal";

interface TVGameScreenProps {
  socket: Socket | null;
  isConnected: boolean;
  backgroundScene: string | null;
}

function GameStage({
  game,
  deadline,
}: {
  game: GameState | null;
  deadline: number | null;
}) {
  switch (game?.phase) {
    case "countdown":
      return <GameCountdown game={game} deadline={deadline} />;
    case "question":
      return <GameQuestion game={game} deadline={deadline} />;
    case "reveal":
      return <GameReveal game={game} />;
    case "final":
      return <GameFinal game={game} />;
    default:
      return (
        <GameLobby
          players={game?.players ?? []}
          starting={game?.phase === "starting"}
        />
      );
  }
}

/** The TV in games mode: the quiz instead of the songs. */
export function TVGameScreen({
  socket,
  isConnected,
  backgroundScene,
}: TVGameScreenProps) {
  const { game, deadline } = useGame(socket);
  const inLobby = !game || game.phase === "lobby" || game.phase === "starting";
  return (
    <div
      data-testid="tv-game"
      className="relative h-screen overflow-hidden bg-black text-white"
    >
      <TVBackground sceneId={backgroundScene} />
      <ConnectionStatus isConnected={isConnected} />
      {!inLobby && <JoinCode />}
      <main className="relative z-10 h-full py-6">
        <GameStage game={game} deadline={deadline} />
      </main>
      <GameAudioPlayer audio={game?.audio ?? null} />
    </div>
  );
}
