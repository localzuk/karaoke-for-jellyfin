import { vi } from "vitest";
import type { GameState } from "@/types";

/** A socket.io client stand-in that records what is sent. */
export function fakeSocket() {
  const handlers = new Map<string, Array<(...args: unknown[]) => void>>();
  return {
    on: vi.fn((event: string, fn: (...args: unknown[]) => void) => {
      handlers.set(event, [...(handlers.get(event) ?? []), fn]);
    }),
    off: vi.fn((event: string, fn: (...args: unknown[]) => void) => {
      handlers.set(
        event,
        (handlers.get(event) ?? []).filter(handler => handler !== fn)
      );
    }),
    emit: vi.fn(),
    fire(event: string, ...args: unknown[]) {
      (handlers.get(event) ?? []).forEach(fn => fn(...args));
    },
  };
}

export const OPTIONS = Array.from({ length: 8 }, (_, i) => ({
  title: `Song ${i + 1}`,
  artist: `Artist ${i + 1}`,
}));

export function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: "lobby",
    kind: "intro",
    round: 0,
    rounds: 5,
    remainingMs: null,
    totalMs: null,
    options: [],
    lyric: null,
    audio: null,
    answer: null,
    players: [],
    ...overrides,
  };
}

export const player = (
  name: string,
  score = 0,
  extra: Partial<GameState["players"][number]> = {}
) => ({
  name,
  score,
  connected: true,
  answered: false,
  choice: null,
  points: null,
  ...extra,
});
