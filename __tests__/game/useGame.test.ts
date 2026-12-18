import { describe, it, expect, vi, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { Socket } from "socket.io-client";
import { useGame, useTimeLeft } from "@/hooks/useGame";
import { useGameExclusions } from "@/hooks/useGameExclusions";
import { fakeSocket, makeGame } from "./fakes";

const asSocket = (socket: ReturnType<typeof fakeSocket>) =>
  socket as unknown as Socket;

describe("useGame", () => {
  afterEach(() => vi.useRealTimers());

  it("asks for the game and follows it", () => {
    vi.useFakeTimers({ now: 1000 });
    const socket = fakeSocket();
    const { result, unmount } = renderHook(() => useGame(asSocket(socket)));
    expect(socket.emit).toHaveBeenCalledWith("get-game-state");
    expect(result.current.game).toBeNull();

    act(() => socket.fire("game-state", makeGame({ remainingMs: 5000 })));
    expect(result.current.deadline).toBe(6000);
    act(() => socket.fire("game-state", makeGame()));
    expect(result.current.deadline).toBeNull();

    act(() => socket.fire("game-error", "Too few songs"));
    expect(result.current.error).toBe("Too few songs");
    act(() => result.current.start({ kind: "lyrics", rounds: 5 }));
    expect(result.current.error).toBeNull();
    expect(socket.emit).toHaveBeenCalledWith("game-start", {
      kind: "lyrics",
      rounds: 5,
    });
    unmount();
    expect(socket.off).toHaveBeenCalledWith("game-state", expect.any(Function));
  });

  it("joins, answers for the current round and stops", () => {
    const socket = fakeSocket();
    const { result } = renderHook(() => useGame(asSocket(socket)));
    act(() => socket.fire("game-state", makeGame({ round: 3 })));
    result.current.join("Ann");
    result.current.answer(4);
    result.current.stop();
    expect(socket.emit).toHaveBeenCalledWith("game-join", { name: "Ann" });
    expect(socket.emit).toHaveBeenCalledWith("game-answer", {
      round: 3,
      choice: 4,
    });
    expect(socket.emit).toHaveBeenCalledWith("game-stop");
  });

  it("does nothing without a socket", () => {
    const { result } = renderHook(() => useGame(null));
    expect(() => result.current.join("Ann")).not.toThrow();
  });
});

describe("useTimeLeft", () => {
  afterEach(() => vi.useRealTimers());

  it("counts down to the deadline", () => {
    vi.useFakeTimers({ now: 0 });
    const { result, rerender } = renderHook(
      ({ deadline }) => useTimeLeft(deadline),
      { initialProps: { deadline: 1000 as number | null } }
    );
    expect(result.current).toBe(1000);
    act(() => void vi.advanceTimersByTime(400));
    expect(result.current).toBe(600);
    act(() => void vi.advanceTimersByTime(2000));
    expect(result.current).toBe(0);
    rerender({ deadline: null });
    expect(result.current).toBeNull();
  });
});

describe("useGameExclusions", () => {
  it("follows and saves what is left out", () => {
    const socket = fakeSocket();
    const { result, unmount } = renderHook(() =>
      useGameExclusions(asSocket(socket))
    );
    expect(socket.emit).toHaveBeenCalledWith("get-game-exclusions");
    const value = { artists: [], albums: [], songs: [{ id: "s", name: "S" }] };
    act(() => socket.fire("game-exclusions", value));
    expect(result.current.exclusions).toEqual(value);
    const next = { ...value, songs: [] };
    act(() => result.current.save(next));
    expect(result.current.exclusions).toEqual(next);
    expect(socket.emit).toHaveBeenCalledWith("set-game-exclusions", next);
    unmount();
    expect(socket.off).toHaveBeenCalled();
    const empty = renderHook(() => useGameExclusions(null));
    expect(() => empty.result.current.save(value)).not.toThrow();
  });
});
