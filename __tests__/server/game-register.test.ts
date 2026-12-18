import { describe, it, expect, vi } from "vitest";
import { registerGame } from "../../server/game/register";
import { createGameSources } from "../../server/game/sources";

function fakeSocket() {
  const handlers: Record<string, (...args: unknown[]) => unknown> = {};
  return {
    id: "sock",
    emit: vi.fn(),
    on: (event: string, fn: (...args: unknown[]) => unknown) => {
      handlers[event] = fn;
    },
    fire: (event: string, ...args: unknown[]) => handlers[event](...args),
  };
}

function setup(inSession = true, startResult = { ok: true }) {
  const socket = fakeSocket();
  const io = { emit: vi.fn() };
  const game = {
    state: () => ({ phase: "lobby" }),
    join: vi.fn(),
    answer: vi.fn(),
    leave: vi.fn(),
    start: vi.fn(async () => startResult),
    stop: vi.fn(),
  };
  const exclusions = { get: () => ({ songs: [] }), set: vi.fn(v => v) };
  const onStart = vi.fn();
  registerGame({
    io,
    socket,
    game,
    exclusions,
    isInSession: () => inSession,
    onStart,
  });
  return { socket, io, game, exclusions, onStart };
}

describe("game socket messages", () => {
  it("sends the game and passes on what players do", () => {
    const { socket, game } = setup();
    expect(socket.emit).toHaveBeenCalledWith("game-state", { phase: "lobby" });
    socket.fire("get-game-state");
    expect(socket.emit).toHaveBeenCalledTimes(2);
    socket.fire("game-join", { name: "Ann" });
    socket.fire("game-answer", { round: 1, choice: 2 });
    socket.fire("disconnect");
    expect(game.join).toHaveBeenCalledWith("sock", "Ann");
    expect(game.answer).toHaveBeenCalledWith("sock", 1, 2);
    expect(game.leave).toHaveBeenCalledWith("sock");
    socket.fire("game-join");
    socket.fire("game-answer");
    expect(game.join).toHaveBeenLastCalledWith("sock", undefined);
  });

  it("lets the host start, stop and leave things out", async () => {
    const { socket, io, game, onStart } = setup();
    await socket.fire("game-start", { kind: "intro", rounds: 5 });
    expect(onStart).toHaveBeenCalled();
    expect(game.start).toHaveBeenCalledWith({ kind: "intro", rounds: 5 });
    socket.fire("game-stop");
    expect(game.stop).toHaveBeenCalled();
    socket.fire("get-game-exclusions");
    expect(socket.emit).toHaveBeenCalledWith("game-exclusions", { songs: [] });
    socket.fire("set-game-exclusions", { songs: [{ id: "x" }] });
    expect(io.emit).toHaveBeenCalledWith("game-exclusions", {
      songs: [{ id: "x" }],
    });
  });

  it("says why a game didn't start", async () => {
    const { socket } = setup(true, { ok: false, message: "Too few" } as never);
    await socket.fire("game-start", { kind: "intro", rounds: 5 });
    expect(socket.emit).toHaveBeenCalledWith("game-error", "Too few");
  });

  it("ignores the host's controls from outside the session", () => {
    const { socket, game } = setup(false);
    socket.fire("game-stop");
    expect(game.stop).not.toHaveBeenCalled();
    expect(socket.emit).toHaveBeenCalledWith(
      "error",
      expect.objectContaining({ code: "NOT_IN_SESSION" })
    );
  });
});

describe("game sources", () => {
  const reply = (body: unknown, ok = true) =>
    Promise.resolve({ ok, status: ok ? 200 : 404, json: async () => body });

  it("reads songs and lyrics from the app's own routes", async () => {
    const fetchImpl = vi.fn((url: string) =>
      url.endsWith("/api/game/songs")
        ? reply({ data: [{ id: "s1" }] })
        : reply({ data: { lines: [{ text: "hi" }] } })
    );
    const sources = createGameSources({ appBaseUrl: "http://app", fetchImpl });
    expect(await sources.loadSongs()).toEqual([{ id: "s1" }]);
    expect(await sources.loadLyrics("abc")).toEqual([{ text: "hi" }]);
    expect(fetchImpl).toHaveBeenLastCalledWith(
      "http://app/api/lyrics/jellyfin_abc"
    );
  });

  it("fails when the app does", async () => {
    const fetchImpl = vi.fn(() => reply({}, false));
    const sources = createGameSources({ appBaseUrl: "http://app", fetchImpl });
    await expect(sources.loadSongs()).rejects.toThrow(/404/);
    const empty = createGameSources({
      appBaseUrl: "http://app",
      fetchImpl: vi.fn(() => reply({ data: {} })),
    });
    expect(await empty.loadLyrics("x")).toEqual([]);
  });
});
