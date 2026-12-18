import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createGame } from "../../server/game/engine";

const SONGS = Array.from({ length: 12 }, (_, i) => ({
  id: `s${i}`,
  title: `Song ${i}`,
  artist: `Artist ${i}`,
  artistIds: [`a${i}`],
  album: "Album",
  albumId: `al${i % 4}`,
  hasLyrics: i % 2 === 0,
  duration: 180,
  imageUrl: `/img/${i}`,
}));
const LINES = [{ timestamp: 30000, text: "A line of the song to guess" }];
const NONE = { artists: [], albums: [], songs: [] };

function setup(overrides: Record<string, unknown> = {}) {
  const states: Array<Record<string, any>> = [];
  const log = vi.fn();
  const game = createGame({
    loadSongs: async () => SONGS,
    loadLyrics: async () => LINES,
    getExclusions: () => NONE,
    broadcast: (state: Record<string, unknown>) => states.push(state),
    timers: { setTimeout, clearTimeout },
    log,
    ...overrides,
  });
  const last = () => states[states.length - 1];
  return { game, states, last, log };
}

const settle = () => vi.advanceTimersByTimeAsync(0);

describe("music game", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("plays an intro game through to the final scores", async () => {
    const { game, last } = setup();
    game.join("phone-1", "Ann");
    game.join("phone-2", " Bob ");
    expect(last().players.map((p: { name: string }) => p.name)).toEqual([
      "Ann",
      "Bob",
    ]);

    expect(await game.start({ kind: "intro", rounds: 2 })).toEqual({
      ok: true,
    });
    await settle();
    expect(last().phase).toBe("countdown");
    expect(last().options).toEqual([]);
    expect(last().audio).toMatchObject({ from: 0, until: 10, playing: false });

    await vi.advanceTimersByTimeAsync(4000);
    const question = last();
    expect(question.phase).toBe("question");
    expect(question.options).toHaveLength(8);
    expect(question.answer).toBeNull();
    expect(question.audio.playing).toBe(true);

    // Ann answers at once; nobody knows if she was right until the reveal
    const songId = question.audio.songId;
    const right = SONGS.find(s => s.id === songId)!;
    const index = question.options.findIndex(
      (o: { title: string }) => o.title === right.title
    );
    game.answer("phone-1", 1, index);
    expect(last().players[0]).toMatchObject({ answered: true, choice: null });
    game.answer("phone-2", 1, (index + 1) % 8);
    await vi.advanceTimersByTimeAsync(1500);

    const reveal = last();
    expect(reveal.phase).toBe("reveal");
    expect(reveal.answer).toMatchObject({ index, title: right.title });
    expect(reveal.audio).toMatchObject({ from: 0, until: null, playing: true });
    expect(reveal.players[0]).toMatchObject({
      name: "Ann",
      score: 1000,
      points: 1000,
      choice: index,
    });
    expect(reveal.players[1]).toMatchObject({ name: "Bob", points: 0 });

    await vi.advanceTimersByTimeAsync(12000);
    expect(last()).toMatchObject({ phase: "countdown", round: 2 });
    await vi.advanceTimersByTimeAsync(4000 + 20000);
    expect(last().phase).toBe("reveal");
    expect(last().players[1].points).toBe(0);
    await vi.advanceTimersByTimeAsync(12000);
    expect(last()).toMatchObject({ phase: "final", audio: null });
    expect(last().players[0]).toMatchObject({ name: "Ann", score: 1000 });

    game.stop();
    expect(last()).toMatchObject({ phase: "lobby", round: 0 });
    expect(last().players[0].score).toBe(0);
  });

  it("asks lyrics of songs that have them, and plays from the line", async () => {
    const { game, last } = setup();
    game.join("phone-1", "Ann");
    await game.start({ kind: "lyrics", rounds: 1 });
    await settle();
    expect(last().audio).toMatchObject({ from: 29, playing: false });
    await vi.advanceTimersByTimeAsync(4000);
    expect(last().lyric).toBe("A line of the song to guess");
    const song = SONGS.find(s => s.id === last().audio.songId)!;
    expect(song.hasLyrics).toBe(true);
    const index = last().options.findIndex(
      (o: { title: string }) => o.title === song.title
    );
    await vi.advanceTimersByTimeAsync(10000);
    game.answer("phone-1", 1, index);
    await vi.advanceTimersByTimeAsync(1500);
    expect(last().audio.playing).toBe(true);
    expect(last().players[0]).toMatchObject({ name: "Ann", points: 750 });
  });

  it("ends the game when no song has a usable line", async () => {
    const { game, last, log } = setup({ loadLyrics: async () => [] });
    await game.start({ kind: "lyrics", rounds: 3 });
    await settle();
    expect(last().phase).toBe("final");
    expect(log).toHaveBeenCalled();
  });

  it("refuses odd settings, small libraries and a missing library", async () => {
    const { game } = setup();
    expect((await game.start({ kind: "quiz", rounds: 3 })).ok).toBe(false);
    expect((await game.start({ kind: "intro", rounds: 0 })).ok).toBe(false);

    const small = setup({ loadSongs: async () => SONGS.slice(0, 5) });
    expect(await small.game.start({ kind: "intro", rounds: 1 })).toEqual({
      ok: false,
      message: "There aren't enough songs to play this game",
    });
    expect(small.last().phase).toBe("lobby");
    const noLyrics = setup({
      loadSongs: async () => SONGS.map(s => ({ ...s, hasLyrics: false })),
    });
    noLyrics.game.join("p", "Ann");
    const result = await noLyrics.game.start({ kind: "lyrics", rounds: 1 });
    expect(result.message).toMatch(/lyrics/);

    const broken = setup({
      loadSongs: async () => {
        throw new Error("down");
      },
    });
    expect(
      (await broken.game.start({ kind: "intro", rounds: 1 })).message
    ).toBe("Couldn't read the music library");
  });

  it("forgets a start that was stopped while the songs were loading", async () => {
    let finish: (songs: unknown) => void = () => {};
    const { game, last } = setup({
      loadSongs: () => new Promise(resolve => (finish = resolve)),
    });
    const started = game.start({ kind: "intro", rounds: 1 });
    expect(last().phase).toBe("starting");
    game.stop();
    finish(SONGS);
    expect((await started).ok).toBe(false);
    expect(last().phase).toBe("lobby");
  });

  it("only takes one sensible answer per player per round", async () => {
    const { game, last } = setup();
    game.join("p1", "Ann");
    game.join("p2", "Bob");
    game.answer("p1", 1, 0); // no game yet
    await game.start({ kind: "intro", rounds: 1 });
    await vi.advanceTimersByTimeAsync(4000);
    game.answer("p1", 2, 0); // wrong round
    game.answer("p1", 1, 9); // no such option
    game.answer("nobody", 1, 0);
    expect(
      last().players.every((p: { answered: boolean }) => !p.answered)
    ).toBe(true);
    game.answer("p1", 1, 3);
    game.answer("p1", 1, 4);
    // Bob leaves, so everyone left has answered
    game.leave("p2");
    await vi.advanceTimersByTimeAsync(1500);
    expect(last().phase).toBe("reveal");
    expect(
      last().players.find((p: { name: string }) => p.name === "Ann").choice
    ).toBe(3);
    expect(
      last().players.find((p: { name: string }) => p.name === "Bob").connected
    ).toBe(false);
  });

  it("drops players who leave the lobby, and moves a phone to its new name", () => {
    const { game, last } = setup();
    game.join("p1", "Ann");
    game.join("p1", "Annie");
    game.join("p2", "");
    expect(last().players.map((p: { name: string }) => p.name)).toEqual([
      "Annie",
    ]);
    game.leave("p1");
    game.leave("p1");
    expect(last().players).toEqual([]);
    expect(game.state().phase).toBe("lobby");
  });
});
