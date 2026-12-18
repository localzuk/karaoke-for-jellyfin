import type { GameKind } from "@/types";

export const GAME_NAMES: Record<GameKind, string> = {
  intro: "Name that intro",
  lyrics: "Name that lyric",
};

export const GAME_RULES: Record<GameKind, string> = {
  intro:
    "Listen to the first ten seconds and pick the song. The faster you answer, the more points you get.",
  lyrics:
    "Read the line on the TV and pick the song it comes from. The faster you answer, the more points you get.",
};

/** 1st, 2nd, 3rd, 4th... */
export function ordinal(place: number): string {
  const tens = place % 100;
  const suffix =
    tens >= 11 && tens <= 13
      ? "th"
      : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[place % 10] ||
        "th";
  return `${place}${suffix}`;
}

export const points = (value: number) => value.toLocaleString("en-GB");

/** Places with ties shared: scores 9, 7, 7, 3 come 1st, 2nd, 2nd, 4th. */
export function places(scores: number[]): number[] {
  return scores.map(score => scores.filter(other => other > score).length + 1);
}
