import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Socket } from "socket.io-client";
import { useTVBackground } from "@/hooks/useTVBackground";
import { SHUFFLE_MS, useBackgroundScene } from "@/hooks/useBackgroundScene";

describe("useTVBackground", () => {
  it("asks for the choice, follows it and sends changes", () => {
    const handlers: Record<string, (data: unknown) => void> = {};
    const socket = {
      emit: vi.fn(),
      on: vi.fn((event, handler) => (handlers[event] = handler)),
      off: vi.fn(),
    };
    const { result, unmount } = renderHook(() =>
      useTVBackground(socket as unknown as Socket)
    );
    expect(result.current.choice).toBeNull();
    expect(socket.emit).toHaveBeenCalledWith("get-tv-background");

    const choice = { selected: ["snowflakes"], shuffle: false };
    act(() => handlers["tv-background-changed"](choice));
    expect(result.current.choice).toEqual(choice);

    result.current.changeBackground(choice);
    expect(socket.emit).toHaveBeenCalledWith("set-tv-background", choice);

    unmount();
    expect(socket.off).toHaveBeenCalled();
  });

  it("waits for a connection", () => {
    const { result } = renderHook(() => useTVBackground(null));
    expect(result.current.choice).toBeNull();
  });
});

describe("useBackgroundScene", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const two = { selected: ["fairy-lights", "snowflakes"], shuffle: true };

  it("shows the one chosen scene, whatever is playing", () => {
    const choice = { selected: ["snowflakes"], shuffle: false };
    const { result, rerender } = renderHook(
      ({ song }) => useBackgroundScene(choice, song),
      { initialProps: { song: "a" } }
    );
    expect(result.current).toBe("snowflakes");
    rerender({ song: "b" });
    expect(result.current).toBe("snowflakes");
  });

  it("is plain for classic, unknown names and before the server answers", () => {
    for (const selected of [["classic"], ["from-the-future"]]) {
      const choice = { selected, shuffle: false };
      const { result } = renderHook(() => useBackgroundScene(choice, "a"));
      expect(result.current).toBeNull();
    }
    const { result } = renderHook(() => useBackgroundScene(null, "a"));
    expect(result.current).toBeNull();
  });

  it("changes scene with every song and after a while, without repeats", () => {
    const { result, rerender } = renderHook(
      ({ song }) => useBackgroundScene(two, song),
      { initialProps: { song: "0" } }
    );
    for (let i = 1; i < 10; i++) {
      const before = result.current;
      expect(two.selected).toContain(before);
      if (i % 2) rerender({ song: String(i) });
      else act(() => void vi.advanceTimersByTime(SHUFFLE_MS));
      expect(result.current).not.toBe(before);
    }
  });

  it("keeps the scene during the gap between songs", () => {
    const { result, rerender } = renderHook(
      ({ song }) => useBackgroundScene(two, song),
      { initialProps: { song: "a" as string | undefined } }
    );
    const before = result.current;
    rerender({ song: undefined });
    expect(result.current).toBe(before);
    rerender({ song: "b" });
    expect(result.current).not.toBe(before);
  });

  it("stays on the scene when only one is in the shuffle", () => {
    const choice = { selected: ["snowflakes"], shuffle: true };
    const { result } = renderHook(() => useBackgroundScene(choice, "a"));
    act(() => void vi.advanceTimersByTime(SHUFFLE_MS));
    expect(result.current).toBe("snowflakes");
  });
});
