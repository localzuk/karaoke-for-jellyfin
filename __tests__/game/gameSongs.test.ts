import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  forgetGameSongs,
  getGameSongs,
  toGameSong,
} from "@/services/jellyfin/gameSongs";

const ctx = { baseUrl: "http://jf", apiKey: "key", userId: "user" };

describe("game songs", () => {
  beforeEach(() => forgetGameSongs());
  afterEach(() => vi.unstubAllGlobals());

  it("turns a library song into a game song", () => {
    expect(
      toGameSong(ctx, {
        Id: "s1",
        Name: "Under Pressure",
        Artists: ["Queen", "David Bowie"],
        ArtistItems: [
          { Id: "q", Name: "Queen" },
          { Id: "b", Name: "David Bowie" },
        ],
        AlbumArtists: [{ Id: "q", Name: "Queen" }],
        Album: "Hot Space",
        AlbumId: "al",
        HasLyrics: true,
        RunTimeTicks: 2_480_000_000,
        AlbumPrimaryImageTag: "tag",
      })
    ).toEqual({
      id: "s1",
      title: "Under Pressure",
      artist: "Queen, David Bowie",
      artistIds: ["q", "b"],
      artistNames: ["Queen", "David Bowie"],
      album: "Hot Space",
      albumId: "al",
      hasLyrics: true,
      duration: 248,
      imageUrl:
        "http://jf/Items/al/Images/Primary?maxHeight=300&maxWidth=300&quality=90",
    });
  });

  it("copes with songs that say little", () => {
    const song = toGameSong(ctx, { Id: "s2", ImageTags: { Primary: "t" } });
    expect(song).toMatchObject({
      title: "",
      artist: "Unknown artist",
      artistIds: [],
      album: "",
      hasLyrics: false,
      duration: 0,
    });
    expect(song.imageUrl).toContain("/Items/s2/");
    expect(toGameSong(ctx, { Id: "s3", AlbumArtist: "X" })).toMatchObject({
      artist: "X",
      imageUrl: undefined,
    });
    expect(
      toGameSong(ctx, { Id: "s4", ArtistItems: [{ Id: "a" }] }).artistNames
    ).toEqual([""]);
  });

  it("reads the library once and keeps it for a while", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ Items: [{ Id: "s1", Name: "One" }, { Id: "x" }] }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    const songs = await getGameSongs(ctx);
    expect(songs.map(song => song.id)).toEqual(["s1"]);
    await getGameSongs(ctx);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String((fetchMock.mock.calls[0] as unknown[])[0])).toContain(
      "includeItemTypes=Audio"
    );
  });

  it("tries again after a failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 500, statusText: "Oops" }))
    );
    await expect(getGameSongs(ctx)).rejects.toThrow("HTTP 500: Oops");
    await Promise.resolve();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, json: async () => ({}) }))
    );
    expect(await getGameSongs(ctx)).toEqual([]);
  });
});
