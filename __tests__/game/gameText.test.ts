import { describe, it, expect } from "vitest";
import {
  GAME_NAMES,
  ordinal,
  places,
  points,
} from "@/components/game/gameText";

describe("game wording", () => {
  it("names the games and numbers places", () => {
    expect(GAME_NAMES.intro).toBe("Name that intro");
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101].map(ordinal)).toEqual([
      "1st",
      "2nd",
      "3rd",
      "4th",
      "11th",
      "12th",
      "13th",
      "21st",
      "22nd",
      "23rd",
      "101st",
    ]);
    expect(places([9, 7, 7, 3])).toEqual([1, 2, 2, 4]);
    expect(points(12345)).toBe("12,345");
  });
});
