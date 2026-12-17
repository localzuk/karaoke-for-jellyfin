// Santa crossing the sky every so often in the northern lights scene.
import { type Ctx, disc, shape } from "./draw";

/** Bright enough to see, dim enough to pass behind the song title. */
const GOLD = "#94733f";

/** Santa and three reindeer in outline, 220 x 60, facing right. */
export function drawSleigh(ctx: Ctx) {
  ctx.translate(0, 26);
  ctx.fillStyle = ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  const line = (...p: number[][]) => {
    ctx.beginPath();
    p.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
  };
  shape(ctx, GOLD, [
    [4, 20],
    [2, 30],
    [12, 46],
    [48, 46],
    [58, 32],
    [52, 31],
    [44, 37],
    [24, 35],
    [16, 20],
  ]);
  line([6, 53], [52, 53], [62, 44]);
  line([16, 46], [16, 53]);
  line([42, 46], [42, 53]);
  disc(ctx, 14, 24, 11, GOLD); // sack
  disc(ctx, 33, 28, 9, GOLD);
  disc(ctx, 35, 15, 5.5, GOLD);
  shape(ctx, GOLD, [
    [30, 13],
    [40, 11],
    [27, 3],
  ]);
  line([40, 27], [200, 22]);
  for (const x of [84, 130, 176]) {
    ctx.beginPath();
    ctx.ellipse(x, 28, 13, 6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    shape(ctx, GOLD, [
      [x + 7, 25],
      [x + 15, 12],
      [x + 25, 15],
      [x + 24, 18],
      [x + 17, 19],
      [x + 13, 30],
    ]);
    line([x + 16, 13], [x + 12, 3], [x + 8, 1]);
    line([x + 13, 6], [x + 18, 1]);
    line([x - 9, 31], [x - 19, 40]);
    line([x - 6, 32], [x - 12, 44]);
    line([x + 8, 31], [x + 19, 37], [x + 17, 44]);
    line([x + 5, 32], [x + 13, 42]);
  }
}
