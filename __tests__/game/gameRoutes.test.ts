import { describe, it, expect, vi, beforeEach } from "vitest";

const getGameSongs = vi.fn();
vi.mock("@/services/jellyfin", () => ({
  getJellyfinService: () => ({ getGameSongs }),
}));

import { GET as songsRoute } from "@/app/api/game/songs/route";
import { GET as libraryRoute } from "@/app/api/game/library/route";

const SONG = {
  id: "s1",
  title: "Killer Queen",
  artist: "Queen",
  artistIds: ["q"],
  artistNames: ["Queen"],
  album: "Sheer Heart Attack",
  albumId: "al",
  hasLyrics: true,
  duration: 180,
};

describe("game API routes", () => {
  beforeEach(() => {
    getGameSongs.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("lists the songs", async () => {
    getGameSongs.mockResolvedValue([SONG]);
    const response = await songsRoute();
    expect(await response.json()).toEqual({ success: true, data: [SONG] });
  });

  it("lists them by artist and album", async () => {
    getGameSongs.mockResolvedValue([SONG]);
    const body = await (await libraryRoute()).json();
    expect(body.data).toEqual([
      {
        id: "q",
        name: "Queen",
        albums: [
          {
            id: "al",
            name: "Sheer Heart Attack",
            songs: [{ id: "s1", title: "Killer Queen", artistIds: ["q"] }],
          },
        ],
      },
    ]);
  });

  it("says when Jellyfin fails", async () => {
    getGameSongs.mockRejectedValue(new Error("down"));
    expect((await songsRoute()).status).toBe(500);
    expect((await libraryRoute()).status).toBe(500);
  });
});
