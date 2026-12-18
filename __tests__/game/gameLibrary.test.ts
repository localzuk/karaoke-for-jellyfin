import { describe, it, expect } from "vitest";
import {
  buildGameLibrary,
  countSongs,
  leftOut,
  setLeftOut,
} from "@/lib/gameLibrary";
import { filterLibrary } from "@/lib/gameLibraryFilter";

const song = (
  id: string,
  title: string,
  artist: [string, string] | null,
  album: [string, string] | null,
  extra: Record<string, unknown> = {}
) => ({
  id,
  title,
  artist: artist?.[1] ?? "",
  artistIds: artist ? [artist[0]] : [],
  artistNames: artist ? [artist[1]] : [],
  album: album?.[1] ?? "",
  albumId: album?.[0] ?? "",
  hasLyrics: true,
  duration: 100,
  ...extra,
});

const QUEEN: [string, string] = ["q", "Queen"];
const ABBA: [string, string] = ["a", "ABBA"];
const SONGS = [
  song("1", "Killer Queen", QUEEN, ["sha", "Sheer Heart Attack"]),
  song("2", "Bohemian Rhapsody", QUEEN, ["ano", "A Night at the Opera"]),
  song("3", "Dancing Queen", ABBA, ["arr", "Arrival"]),
  song("4", "Under Pressure", QUEEN, ["ano", "A Night at the Opera"], {
    artistIds: ["q", "b"],
  }),
  song("5", "Loose", null, null, { artist: "" }),
];
const NONE = { artists: [], albums: [], songs: [] };

describe("game library", () => {
  const library = buildGameLibrary(SONGS);

  it("groups songs by artist and album, in name order", () => {
    expect(library.map(artist => artist.name)).toEqual([
      "ABBA",
      "Queen",
      "Unknown artist",
    ]);
    const queen = library[1];
    expect(queen.albums.map(album => album.name)).toEqual([
      "A Night at the Opera",
      "Sheer Heart Attack",
    ]);
    expect(queen.albums[0].songs.map(s => s.id)).toEqual(["2", "4"]);
    expect(library[2].albums[0]).toMatchObject({ id: "", name: "Other songs" });
  });

  it("knows what is left out, directly or through an album or artist", () => {
    const check = leftOut({
      artists: [{ id: "b", name: "Bowie" }],
      albums: [{ id: "sha", name: "x" }],
      songs: [{ id: "3", name: "y" }],
    });
    const [abba, queen] = library;
    expect(check.song(abba.albums[0].songs[0], "arr")).toBe(true);
    expect(check.song(queen.albums[1].songs[0], "sha")).toBe(true);
    expect(check.song(queen.albums[0].songs[1], "ano")).toBe(true);
    expect(check.song(queen.albums[0].songs[0], "ano")).toBe(false);
    expect(check.songItself("3")).toBe(true);
    expect(check.album("sha") && check.artist("b")).toBe(true);
  });

  it("leaves things out and puts them back", () => {
    const item = { id: "q", name: "Queen" };
    const out = setLeftOut(NONE, "artists", item, true);
    expect(out.artists).toEqual([item]);
    expect(setLeftOut(out, "artists", item, true).artists).toEqual([item]);
    expect(setLeftOut(out, "artists", item, false)).toEqual(NONE);
  });

  it("counts the songs that can come up", () => {
    expect(countSongs(library, NONE)).toEqual({ total: 5, playable: 5 });
    const out = setLeftOut(NONE, "artists", { id: "q", name: "Q" }, true);
    expect(countSongs(library, out)).toEqual({ total: 5, playable: 2 });
  });
});

describe("filtering the game library", () => {
  const library = buildGameLibrary(SONGS);
  const names = (shown: ReturnType<typeof filterLibrary>) =>
    shown.map(a => ({
      artist: a.item.name,
      open: a.open,
      albums: a.albums.map(
        al => `${al.item.name}${al.open ? "+" : ""}:${al.songs.length}`
      ),
    }));

  it("shows everything, closed, with no filter", () => {
    const shown = filterLibrary(library, " ", null);
    expect(shown).toHaveLength(3);
    expect(shown.every(a => !a.open)).toBe(true);
  });

  it("finds artists, albums and songs by name", () => {
    expect(names(filterLibrary(library, "queen", null))).toEqual([
      { artist: "ABBA", open: true, albums: ["Arrival+:1"] },
      {
        artist: "Queen",
        open: false,
        albums: ["A Night at the Opera:2", "Sheer Heart Attack:1"],
      },
    ]);
    expect(names(filterLibrary(library, "OPERA", null))).toEqual([
      { artist: "Queen", open: true, albums: ["A Night at the Opera:2"] },
    ]);
    expect(filterLibrary(library, "zzz", null)).toEqual([]);
  });

  it("shows only what is left out", () => {
    const out = {
      artists: [{ id: "a", name: "ABBA" }],
      albums: [{ id: "sha", name: "Sheer Heart Attack" }],
      songs: [{ id: "2", name: "Bohemian Rhapsody" }],
    };
    expect(names(filterLibrary(library, "", out))).toEqual([
      { artist: "ABBA", open: false, albums: ["Arrival:1"] },
      {
        artist: "Queen",
        open: true,
        albums: ["A Night at the Opera+:1", "Sheer Heart Attack:1"],
      },
    ]);
  });
});
