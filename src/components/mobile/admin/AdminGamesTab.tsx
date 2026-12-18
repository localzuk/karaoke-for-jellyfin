"use client";

import type { GameControl } from "@/hooks/useGame";
import type { AppMode, GameExclusions } from "@/types";
import { AdminModeSelector } from "./AdminModeSelector";
import { AdminGameControls } from "./AdminGameControls";
import { AdminGameExclusions } from "./AdminGameExclusions";

export interface GameExclusionsControl {
  exclusions: GameExclusions | null;
  save: (next: GameExclusions) => void;
}

interface AdminGamesTabProps {
  appMode: AppMode | null;
  onModeChange: (mode: AppMode) => void;
  game: GameControl;
  gameExclusions: GameExclusionsControl;
}

export function AdminGamesTab({
  appMode,
  onModeChange,
  game,
  gameExclusions,
}: AdminGamesTabProps) {
  return (
    <div data-testid="games-tab" className="space-y-4">
      <AdminModeSelector mode={appMode} onModeChange={onModeChange} />
      {appMode !== "games" && (
        <p className="text-sm text-gray-600">
          Starting a game switches the TV and phones to games mode, and pauses
          the songs until you switch back.
        </p>
      )}
      <AdminGameControls control={game} />
      <AdminGameExclusions
        exclusions={gameExclusions.exclusions}
        onChange={gameExclusions.save}
      />
    </div>
  );
}
