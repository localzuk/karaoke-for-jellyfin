import { describe, it, expect } from "vitest";
import {
  simplify,
  isExcluded,
  playableSongs,
  countArtists,
  pickOptions,
  pickLyricLine,
  scoreAnswer,
} from "../../server/game/rounds";

const song = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  title: `Song ${id}`,
  artist: "Someone",
  artistIds: ["artist-1"],
  album: "Album",
  albumId: "album-1",
  hasLyrics: true,
  duration: 200,
  ...extra,
});
const NONE = { artists: [], albums: [], songs: [] };
const always = (value: number) => () => value;

describe("game rounds", () => {
  it("compares titles without case, brackets or punctuation", () => {
    expect(simplify("Héllo, World! (Remastered 2011)")).toBe("hello world");
    expect(simplify(undefined)).toBe("");
  });

  it("leaves out excluded songs, albums and artists", () => {
    const a = song("a");
    expect(isExcluded(a, NONE)).toBe(false);
    expect(isExcluded(a, { ...NONE, songs: [{ id: "a" }] })).toBe(true);
    expect(isExcluded(a, { ...NONE, albums: [{ id: "album-1" }] })).toBe(true);
    expect(isExcluded(a, { ...NONE, artists: [{ id: "artist-1" }] })).toBe(
      true
    );
    expect(isExcluded(a, {})).toBe(false);
  });

  it("asks intros of songs long enough and lyrics of songs that have them", () => {
    const songs = [
      song("a"),
      song("short", { duration: 12 }),
      song("plain", { hasLyrics: false }),
      song("untitled", { title: "!!" }),
    ];
    const ids = (kind: string) =>
      playableSongs(songs, NONE, kind).map((s: { id: string }) => s.id);
    expect(ids("intro")).toEqual(["a", "plain"]);
    expect(ids("lyrics")).toEqual(["a", "short"]);
  });

  it("counts different artists, by id or else by name", () => {
    const songs = [
      song("a"),
      song("b", { artistIds: ["artist-1", "artist-2"] }),
      song("c", { artistIds: [], artist: "Solo" }),
      song("d", { artistIds: undefined, artist: "solo!" }),
    ];
    expect(countArtists(songs)).toBe(2);
  });

  const byOthers = (count: number) =>
    Array.from({ length: count }, (_, i) =>
      song(`o${i}`, { artist: `Band ${i}`, artistIds: [`band-${i}`] })
    );

  it("offers eight songs by eight different artists", () => {
    const answer = song("x", { artist: "Queen", artistIds: ["queen"] });
    const others = [
      ...["q1", "q2", "q3"].map(id =>
        song(id, { artist: "Queen", artistIds: ["queen"] })
      ),
      song("duet", { artistIds: ["band-1", "queen"] }),
      song("dup", { title: "Song x", artistIds: ["someone-new"] }),
      ...byOthers(10),
      ...byOthers(3).map(s => ({ ...s, id: `${s.id}-again`, title: "Other" })),
    ];
    for (let run = 0; run < 20; run++) {
      const { options, index } = pickOptions(answer, others, Math.random);
      expect(options).toHaveLength(8);
      expect(options[index]).toBe(answer);
      const titles = options.map((s: { title: string }) => s.title);
      expect(new Set(titles).size).toBe(8);
      const artists = options.flatMap(
        (s: { artistIds: string[] }) => s.artistIds
      );
      expect(new Set(artists).size).toBe(artists.length);
    }
  });

  it("makes do with fewer choices in a small library", () => {
    const { options } = pickOptions(song("x"), byOthers(3), Math.random);
    expect(options).toHaveLength(4);
  });

  it("can put the answer first or last", () => {
    const others = byOthers(9);
    expect(pickOptions(song("x"), others, always(0)).index).toBe(0);
    expect(pickOptions(song("x"), others, always(0.99)).index).toBe(7);
  });

  it("picks a line that doesn't give the title away", () => {
    const lines = [
      { timestamp: 0, text: "" },
      { timestamp: 1, text: "Oh baby" },
      { timestamp: 2, text: "Love never felt so good" },
      { timestamp: 3, text: "And I doubt if it ever could" },
    ];
    expect(pickLyricLine(lines, "Love Never Felt So Good", always(0))).toBe(
      lines[3]
    );
  });

  it("makes do with a shorter line, or none", () => {
    const lines = [{ timestamp: 1, text: "Hey hey hey" }];
    expect(pickLyricLine(lines, "Other", always(0))).toBe(lines[0]);
    expect(pickLyricLine([{ timestamp: 1, text: "Hey" }], "x", always(0))).toBe(
      null
    );
    expect(pickLyricLine(undefined, "x", always(0))).toBe(null);
  });

  it("scores right answers by speed", () => {
    const score = (correct: boolean, elapsedMs: number) =>
      scoreAnswer({ correct, elapsedMs, windowMs: 20000 });
    expect(score(true, 0)).toBe(1000);
    expect(score(true, 10000)).toBe(750);
    expect(score(true, 25000)).toBe(500);
    expect(score(false, 0)).toBe(0);
  });
});
