// The bulbs and lanterns of the Christmas market.
import { type Ctx, shape } from "./draw";
import { type Light } from "./particles";

// Strings of bulbs across the square: high in the middle, lower at the sides
const STRINGS = [
  [-20, 150, 420, -12, 60],
  [-20, 60, 250, -12, 30],
  [860, -12, 1300, 150, 60],
  [1030, -12, 1300, 60, 30],
  [330, -14, 950, -14, 34],
];

/** Every bulb, string by string. */
export function bulbs(): Light[] {
  return STRINGS.flatMap(([x1, y1, x2, y2, drop], n) => {
    const count = Math.round((x2 - x1) / 36);
    return Array.from({ length: count }, (_, i) => {
      const f = (i + 0.5) / count;
      return {
        x: x1 + (x2 - x1) * f,
        y: y1 + (y2 - y1) * f + drop * 4 * f * (1 - f),
        colour: n + i,
      };
    });
  });
}

export function drawLantern(ctx: Ctx) {
  ctx.fillStyle = "#1a1526";
  ctx.fillRect(15, 0, 2, 10);
  shape(ctx, "#1a1526", [
    [6, 14],
    [16, 6],
    [26, 14],
  ]);
  ctx.fillStyle = "#ffd382";
  ctx.fillRect(8, 14, 16, 18);
  ctx.fillStyle = "#1a1526";
  ctx.fillRect(6, 32, 20, 4);
  ctx.fillRect(15, 14, 2, 18);
}
