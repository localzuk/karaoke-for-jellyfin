// The cottages and church of the snowy village.
import { type Ctx, disc, glow, shape } from "./draw";

/** x, ground y, size, wall colour */
export type House = [number, number, number, string];

export function house(ctx: Ctx, [x, y, s, wall]: House) {
  const w = 52 * s;
  const eaves = y - 52 * s;
  ctx.fillStyle = "#2a2233";
  ctx.fillRect(x + 20 * s, eaves - 46 * s, 14 * s, 36 * s);
  ctx.fillStyle = "#93a5c9";
  ctx.fillRect(x + 18 * s, eaves - 50 * s, 18 * s, 6 * s);
  shape(ctx, wall, [
    [x - w, y + 8],
    [x - w, eaves],
    [x, eaves - 44 * s],
    [x + w, eaves],
    [x + w, y + 8],
  ]);
  shape(ctx, "#93a5c9", [
    [x - w - 10 * s, eaves + 6 * s],
    [x, eaves - 54 * s],
    [x + w + 10 * s, eaves + 6 * s],
    [x + w + 4 * s, eaves + 10 * s],
    [x, eaves - 38 * s],
    [x - w - 4 * s, eaves + 10 * s],
  ]);
  ctx.fillStyle = "#2b1a1f";
  ctx.fillRect(x - 9 * s, y - 28 * s, 18 * s, 36 * s);
  for (const side of [-1, 1]) {
    const wx = x + side * 30 * s - 10 * s;
    ctx.fillStyle = "#ffc766";
    ctx.fillRect(wx, y - 38 * s, 20 * s, 22 * s);
    ctx.fillStyle = wall;
    ctx.fillRect(wx + 9 * s, y - 38 * s, 2 * s, 22 * s);
    ctx.fillRect(wx, y - 28 * s, 20 * s, 2 * s);
  }
  disc(ctx, x, y - 34 * s, 5 * s, "#3f7a4c");
  disc(ctx, x, y - 34 * s, 2.4 * s, wall);
}

export function church(ctx: Ctx, x: number, y: number) {
  glow(ctx, x, y - 20, 90, "255,176,80", 0.25);
  shape(ctx, "#2c3052", [
    [x - 12, y + 30],
    [x - 12, y - 70],
    [x, y - 125],
    [x + 12, y - 70],
    [x + 12, y - 30],
    [x + 34, y - 48],
    [x + 58, y - 28],
    [x + 58, y + 30],
  ]);
  shape(ctx, "#8296bd", [
    [x - 15, y - 68],
    [x, y - 128],
    [x + 15, y - 68],
    [x, y - 108],
  ]);
  shape(ctx, "#8296bd", [
    [x + 10, y - 28],
    [x + 34, y - 52],
    [x + 62, y - 26],
    [x + 34, y - 42],
  ]);
  ctx.fillStyle = "#ffc766";
  ctx.fillRect(x - 4, y - 56, 8, 16);
  ctx.fillRect(x + 22, y - 16, 7, 18);
  ctx.fillRect(x + 40, y - 16, 7, 18);
}
