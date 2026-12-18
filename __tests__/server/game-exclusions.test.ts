import { describe, it, expect } from "vitest";
import {
  cleanExclusions,
  createGameExclusions,
} from "../../server/game/exclusions";

describe("game exclusions", () => {
  it("keeps tidy, unique items and drops nonsense", () => {
    expect(
      cleanExclusions({
        artists: [
          { id: "a1", name: " Queen " },
          { id: "a1", name: "again" },
          { id: "bad id!", name: "x" },
          null,
        ],
        albums: "nope",
        songs: [{ id: "s1", name: "", detail: "Someone" }],
      })
    ).toEqual({
      artists: [{ id: "a1", name: "Queen" }],
      albums: [],
      songs: [{ id: "s1", name: "s1", detail: "Someone" }],
    });
    expect(cleanExclusions(undefined)).toEqual({
      artists: [],
      albums: [],
      songs: [],
    });
  });

  it("is kept in the settings", () => {
    const values: Record<string, unknown> = {};
    const settings = {
      get: (key: string) => values[key],
      set: (key: string, value: unknown) => {
        values[key] = value;
      },
    };
    const exclusions = createGameExclusions({ settings });
    const saved = exclusions.set({ songs: [{ id: "s1", name: "One" }] });
    expect(saved.songs).toEqual([{ id: "s1", name: "One" }]);
    expect(createGameExclusions({ settings }).get()).toEqual(saved);
  });
});
