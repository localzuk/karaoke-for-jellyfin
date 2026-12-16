import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@jellyfin/sdk", () => ({
  Jellyfin: class {
    createApi = () => ({});
  },
}));

// Four songs by three artists; only Ann and Cat have any with lyrics
const song = (n: number, artist: string, HasLyrics: boolean) => ({
  Id: `s${n}`,
  Name: `Song ${n}`,
  Type: "Audio",
  Artists: [artist],
  ArtistItems: [{ Id: artist }],
  AlbumId: `${artist}-album`,
  HasLyrics,
});
const SONGS = [
  song(1, "ann", false),
  song(2, "ann", true),
  song(3, "bob", false),
  song(4, "cat", true),
];
const VIDEO = {
  Id: "v1",
  Name: "Video",
  Type: "MusicVideo",
  ArtistItems: [{ Id: "dan" }],
};
const ARTISTS = ["ann", "bob", "cat", "dan"];
const ALBUMS = ["ann-album", "bob-album", "cat-album"];

let requests: URL[];
let songsOk: boolean;

// Pages like Jellyfin does and, also like Jellyfin, ignores anything about
// lyrics and cuts searches short when no limit is given (here to 2, not 100)
function fakeJellyfin(input: string) {
  const url = new URL(input);
  requests.push(url);
  const start = Number(url.searchParams.get("startIndex") ?? 0);
  const unlimited = url.searchParams.has("searchTerm") ? 2 : 1000;
  const limit = Number(url.searchParams.get("limit") ?? unlimited);
  const items = (all: unknown[]) => ({
    Items: all.slice(start, start + limit),
    TotalRecordCount: all.length,
  });

  let body: unknown;
  if (url.pathname === "/Users") body = [{ Id: "u", Name: "tester" }];
  else if (url.pathname === "/Library/VirtualFolders") body = [];
  else if (url.pathname === "/Artists")
    body = items(
      ARTISTS.map(id => ({ Id: id, Name: id, Type: "MusicArtist" }))
    );
  else if (url.searchParams.get("includeItemTypes") === "MusicAlbum")
    body = items(ALBUMS.map(id => ({ Id: id, Name: id, Type: "MusicAlbum" })));
  else if (url.searchParams.get("includeItemTypes")?.includes("Video"))
    body = items(url.searchParams.has("searchTerm") ? [] : [VIDEO]);
  else if (!songsOk) return { ok: false, status: 500, statusText: "Oops" };
  else body = items(SONGS);
  return { ok: true, json: async () => body };
}

async function newService(mode?: string) {
  if (mode) vi.stubGlobal("getKaraokeAppMode", () => mode);
  const { JellyfinSDKService } = await import("@/services/jellyfin-sdk");
  return new JellyfinSDKService();
}

describe("what each mode lists", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("JELLYFIN_SERVER_URL", "http://jellyfin.local");
    vi.stubEnv("JELLYFIN_API_KEY", "key");
    vi.stubEnv("JELLYFIN_USERNAME", "tester");
    vi.stubEnv("KARAOKE_VIDEO_LIBRARY", "");
    requests = [];
    songsOk = true;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => fakeJellyfin(url))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const titles = (songs: { title: string }[]) => songs.map(s => s.title);
  const names = (artists: { name: string }[]) => artists.map(a => a.name);

  it("lists only songs with lyrics in karaoke mode", async () => {
    const service = await newService("karaoke");
    expect(titles(await service.searchByTitle("song"))).toEqual([
      "Song 2",
      "Song 4",
    ]);
    expect(titles(await service.getPlaylistItems("p"))).toEqual([
      "Song 2",
      "Song 4",
    ]);
  });

  it("lists every song in jukebox mode", async () => {
    const service = await newService("jukebox");
    const songs = await service.searchByTitle("song");
    expect(songs).toHaveLength(4);
    expect(songs[0].hasLyrics).toBe(false);
    expect(await service.getPlaylistItems("p")).toHaveLength(4);
  });

  it("acts as karaoke mode when no mode has been set", async () => {
    const service = await newService();
    expect(await service.getPlaylistItems("p")).toHaveLength(2);
  });

  it("fills each page even when songs are left out", async () => {
    const service = await newService("karaoke");
    expect(titles(await service.getPlaylistItems("p", 1, 0))).toEqual([
      "Song 2",
    ]);
    expect(titles(await service.getPlaylistItems("p", 1, 1))).toEqual([
      "Song 4",
    ]);
    expect(titles(await service.getAllAudioItems(1, 1))).toEqual(["Song 4"]);
    const byArtist = await service.getSongsByArtistId("ann", 1, 0);
    expect(titles(byArtist.songs)).toEqual(["Song 2"]);
  });

  it("hides artists with no lyrics in karaoke mode, but not video artists", async () => {
    const service = await newService("karaoke");
    expect(names(await service.getAllArtists())).toEqual(["ann", "cat", "dan"]);
    expect(names(await service.getAllArtists(2, 0))).toEqual(["ann", "cat"]);
    expect(names(await service.getAllArtists(2, 2))).toEqual(["dan"]);
    expect(names(await service.searchArtists("x"))).toEqual([
      "ann",
      "cat",
      "dan",
    ]);
  });

  it("lists every artist in jukebox mode", async () => {
    const service = await newService("jukebox");
    expect(names(await service.getAllArtists())).toEqual(ARTISTS);
    expect(names(await service.getAllArtists(2, 1))).toEqual(["bob", "cat"]);
  });

  describe("albums", () => {
    async function albumService(mode: string) {
      vi.stubGlobal("getKaraokeAppMode", () => mode);
      const { JellyfinService } = await import("@/services/jellyfin");
      return new JellyfinService();
    }

    it("hides albums and album songs without lyrics in karaoke mode", async () => {
      const service = await albumService("karaoke");
      const albums = await service.searchAlbums("album");
      expect(names(albums)).toEqual(["ann-album", "cat-album"]);
      expect(names(await service.searchAlbums("album", 1, 1))).toEqual([
        "cat-album",
      ]);
      expect(titles(await service.getSongsByAlbumId("a"))).toEqual([
        "Song 2",
        "Song 4",
      ]);
      expect(titles(await service.getSongsByAlbumId("a", 1, 1))).toEqual([
        "Song 4",
      ]);
    });

    it("lists everything in jukebox mode", async () => {
      const service = await albumService("jukebox");
      expect(names(await service.searchAlbums("album"))).toEqual(ALBUMS);
      expect(await service.getSongsByAlbumId("a")).toHaveLength(4);
      expect(titles(await service.getSongsByAlbumId("a", 1, 2))).toEqual([
        "Song 3",
      ]);
    });
  });

  it("reads the library once for several artist lists", async () => {
    const service = await newService("karaoke");
    await service.getAllArtists();
    await service.getAllArtists();
    const reads = requests.filter(
      url => url.searchParams.get("includeItemTypes") === "Audio"
    );
    expect(reads).toHaveLength(1);
  });

  it("tries again after failing to read the library", async () => {
    const service = await newService("karaoke");
    songsOk = false;
    await expect(service.getAllArtists()).rejects.toThrow("HTTP 500");
    songsOk = true;
    expect(await service.getAllArtists()).toHaveLength(3);
  });
});
