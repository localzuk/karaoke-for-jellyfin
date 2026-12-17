// Snowy ground and trees, used by several scenes.
import { W, H, type Ctx, randomFrom, shape } from "./draw";

/** A rolling slope across the whole screen, down to the bottom. */
export function hill(
  ctx: Ctx,
  base: number,
  swell: number,
  offset: number,
  colour: string
) {
  const points = [[0, H]];
  for (let x = 0; x <= W; x += 20) {
    const dip = Math.cos(((x - W / 2) / W) * Math.PI) * 26; // lower in the middle
    points.push([x, base + dip + Math.sin(x / 170 + offset) * swell]);
  }
  points.push([W, H]);
  shape(ctx, colour, points);
}

/** A snow-topped pine standing at x, y. */
export function pine(ctx: Ctx, x: number, y: number, h: number) {
  for (let i = 0; i < 4; i++) {
    const top = y - h + (i * h) / 5;
    const half = h * (0.14 + i * 0.07);
    const low = top + h * 0.36;
    shape(ctx, "#12263a", [
      [x, top],
      [x + half, low],
      [x - half, low],
    ]);
    const cap = half * 0.62;
    shape(ctx, "#8296bd", [
      [x, top],
      [x + cap, top + h * 0.22],
      [x + cap * 0.3, top + h * 0.17],
      [x - cap * 0.4, top + h * 0.23],
      [x - cap, top + h * 0.2],
    ]);
  }
}

export function mountains(
  ctx: Ctx,
  seed: number,
  base: number,
  height: number,
  rock: string,
  snow: string
) {
  const random = randomFrom(seed);
  for (let x = -60; x < W + 60; x += random(110, 190)) {
    const h = height * random(0.65, 1.1);
    const half = h * 1.05;
    shape(ctx, rock, [
      [x - half, base],
      [x, base - h],
      [x + half, base],
    ]);
    shape(ctx, snow, [
      [x, base - h],
      [x + half * 0.3, base - h * 0.7],
      [x + half * 0.1, base - h * 0.76],
      [x - half * 0.08, base - h * 0.66],
      [x - half * 0.3, base - h * 0.7],
    ]);
  }
}
