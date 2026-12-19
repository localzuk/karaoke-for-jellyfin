"use client";

import { useEffect, useState } from "react";
import type { JukeboxPlaylistStatus } from "@/types";
import type { JukeboxPlaylistControl } from "@/hooks/useJukeboxPlaylist";

interface PlaylistOption {
  jellyfinId: string;
  name: string;
  trackCount?: number;
}

/** The Jellyfin playlists to choose from; null while loading. */
function usePlaylists() {
  const [playlists, setPlaylists] = useState<PlaylistOption[] | null>(null);
  useEffect(() => {
    fetch("/api/playlists?limit=1000")
      .then(response => response.json())
      .then(body => setPlaylists(body.success ? body.data : []))
      .catch(() => setPlaylists([]));
  }, []);
  return playlists;
}

function Switch({
  label,
  on,
  disabled,
  onToggle,
}: {
  label: string;
  on: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={onToggle}
      className="flex flex-1 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-gray-700 disabled:opacity-50"
    >
      {label}
      <span
        className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
          on ? "justify-end bg-purple-600" : "bg-gray-300"
        }`}
      >
        <span className="h-5 w-5 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}

function progress(status: JukeboxPlaylistStatus): string {
  if (status.finished) return "Reached the end of the playlist.";
  if (status.total === 0) return "Starts when the queue is empty.";
  const loop = status.loop ? ", then starts again" : "";
  return `Song ${status.played} of ${status.total}${loop}.`;
}

export function AdminJukeboxPlaylist({
  status,
  loaded,
  choose,
  restart,
}: JukeboxPlaylistControl) {
  const playlists = usePlaylists();
  const change = (changes: Partial<JukeboxPlaylistStatus>) =>
    status && choose({ ...status, ...changes });

  const pick = (id: string) => {
    const playlist = playlists?.find(p => p.jellyfinId === id);
    if (!playlist) return choose(null);
    choose({
      playlistId: playlist.jellyfinId,
      name: playlist.name,
      shuffle: status?.shuffle ?? false,
      loop: status?.loop ?? true,
    });
  };

  return (
    <div
      data-testid="jukebox-playlist"
      className="bg-white rounded-lg p-4 shadow-sm border space-y-3"
    >
      <div>
        <h3 className="text-sm font-medium text-gray-500">Playlist</h3>
        <p className="text-xs text-gray-500 mt-1">
          Plays whenever nobody has queued a song. Songs added from phones still
          play first.
        </p>
      </div>
      <select
        aria-label="Playlist"
        value={status?.playlistId ?? ""}
        disabled={!loaded || !playlists}
        onChange={event => pick(event.target.value)}
        className="w-full rounded-lg border px-3 py-2 text-gray-900 bg-white"
      >
        <option value="">
          {playlists ? "No playlist" : "Loading playlists..."}
        </option>
        {status &&
          !playlists?.some(p => p.jellyfinId === status.playlistId) && (
            <option value={status.playlistId}>{status.name}</option>
          )}
        {playlists?.map(playlist => (
          <option key={playlist.jellyfinId} value={playlist.jellyfinId}>
            {playlist.name}
            {playlist.trackCount ? ` (${playlist.trackCount} songs)` : ""}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <Switch
          label="Shuffle"
          on={status?.shuffle ?? false}
          disabled={!status}
          onToggle={() => change({ shuffle: !status?.shuffle })}
        />
        <Switch
          label="Play forever"
          on={status?.loop ?? false}
          disabled={!status}
          onToggle={() => change({ loop: !status?.loop })}
        />
      </div>
      {status && (
        <div className="flex items-center justify-between gap-2 text-sm text-gray-600">
          <span data-testid="jukebox-progress">{progress(status)}</span>
          {status.played > 0 && (
            <button
              onClick={restart}
              className="shrink-0 rounded-lg bg-purple-100 px-3 py-1.5 font-medium text-purple-800"
            >
              {status.finished ? "Play it again" : "Start again"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
