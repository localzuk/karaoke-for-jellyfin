"use client";

import {
  ExclamationTriangleIcon,
  QueueListIcon,
  MusicalNoteIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";
import { TabButton } from "./TabButton";

export type AdminTab = "playback" | "queue" | "games" | "emergency";

interface AdminTabBarProps {
  activeTab: AdminTab;
  onChange: (tab: AdminTab) => void;
  queueLength: number;
}

export function AdminTabBar({
  activeTab,
  onChange,
  queueLength,
}: AdminTabBarProps) {
  const tab = (name: AdminTab) => ({
    active: activeTab === name,
    onClick: () => onChange(name),
  });
  return (
    <div className="bg-white border-b border-gray-200 sticky top-[73px] z-10">
      <div className="flex">
        <TabButton {...tab("playback")} activeColor="purple">
          <MusicalNoteIcon className="w-4 h-4 mr-1" />
          Playback
        </TabButton>
        <TabButton {...tab("queue")} activeColor="purple">
          <QueueListIcon className="w-4 h-4 mr-1" />
          Queue ({queueLength})
        </TabButton>
        <TabButton {...tab("games")} activeColor="purple">
          <TrophyIcon className="w-4 h-4 mr-1" />
          Games
        </TabButton>
        <TabButton {...tab("emergency")} activeColor="red">
          <ExclamationTriangleIcon className="w-4 h-4" />
          <span className="sr-only">Emergency</span>
        </TabButton>
      </div>
    </div>
  );
}
