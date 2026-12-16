"use client";

import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { Theme } from "@/hooks/useTheme";
import {
  getConnectionStatusColor,
  getConnectionStatusText,
} from "@/app/pageHelpers";

interface AppHeaderProps {
  isConnected: boolean;
  userName: string;
  error: string | null;
  theme: Theme;
  onToggleTheme: () => void;
}

export function AppHeader({
  isConnected,
  userName,
  error,
  theme,
  onToggleTheme,
}: AppHeaderProps) {
  const ThemeIcon = theme === "dark" ? SunIcon : MoonIcon;
  return (
    <>
      <div className="bg-surface shadow-sm border-b border-gray-200">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Karaoke For Jellyfin
            </h1>
            <div className="flex items-center mt-1">
              <div
                className={`w-2 h-2 rounded-full mr-2 ${getConnectionStatusColor(isConnected, error)}`}
              />
              <span
                data-testid="connection-status"
                className="text-sm text-gray-600"
              >
                {getConnectionStatusText(isConnected, userName, error)}
              </span>
            </div>
          </div>
          <button
            type="button"
            data-testid="theme-toggle"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <ThemeIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-4 mt-4">
          <p data-testid="error-message" className="text-sm text-red-700">
            {error}
          </p>
        </div>
      )}
    </>
  );
}
