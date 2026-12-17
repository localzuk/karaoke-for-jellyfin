import {
  W,
  H,
  type Ctx,
  type Scene,
  fillSky,
  sprite,
  glowSprite,
  stamp,
} from "./draw";
import { fallingSnow } from "./particles";
import { hill, pine } from "./landscape";
import {
  SILL,
  PANES,
  curtain,
  frost,
  holly,
  drawCandle,
} from "./windowDressing";

// x, height, width, colour
const CANDLES: [number, number, number, string][] = [
  [58, 150, 44, "#d8cbb4"],
  [118, 96, 40, "#a3262f"],
  [172, 128, 36, "#d8cbb4"],
  [226, 62, 40, "#a3262f"],
  [1050, 70, 40, "#a3262f"],
  [1104, 134, 36, "#d8cbb4"],
  [1160, 100, 40, "#a3262f"],
  [1222, 160, 44, "#d8cbb4"],
];

function paint(ctx: Ctx) {
  fillSky(ctx, "#081230", "#12224d", "#2a3b70");
  hill(ctx, 520, 14, 1, "#2f4174");
  hill(ctx, 566, 10, 3, "#41558a");
  for (const [x, y, h] of [
    [330, 575, 110],
    [395, 580, 80],
    [900, 578, 95],
    [965, 580, 125],
  ])
    pine(ctx, x, y, h);
  frost(ctx);
  ctx.fillStyle = "#3b2419"; // window frame
  for (const x of [108, 450, 810, 1152]) ctx.fillRect(x, 0, 20, SILL);
  for (const y of [292, 612]) ctx.fillRect(108, y, 1064, 20);
  curtain(ctx, 1);
  curtain(ctx, -1);
  ctx.fillStyle = "#4a2d1e";
  ctx.fillRect(0, SILL, W, H);
  ctx.fillStyle = "#6b432c";
  ctx.fillRect(0, SILL, W, 6);
  holly(ctx);
}

function animate() {
  const snow = fallingSnow(170, 45);
  const halo = glowSprite("255,160,60");
  const hot = glowSprite("255,236,170");
  const candles = CANDLES.map(([x, h, w, colour], i) => ({
    x,
    y: SILL + 4 - h,
    w,
    phase: i * 1.9,
    image: sprite(w, ctx => drawCandle(ctx, h, w, colour), h + 14),
  }));
  return (ctx: Ctx, t: number) => {
    ctx.save(); // snow only falls outside the window
    ctx.beginPath();
    for (const [x, y, w, h] of PANES) ctx.rect(x, y, w, h);
    ctx.clip();
    snow(ctx, t);
    ctx.restore();
    for (const c of candles) {
      const flicker =
        Math.sin(t * 6 + c.phase) * 0.5 +
        Math.sin(t * 13.7 + c.phase * 2) * 0.5;
      const sway = Math.sin(t * 2.3 + c.phase) * 2;
      stamp(
        ctx,
        halo,
        c.x,
        c.y - 12,
        210 + flicker * 12,
        0.42 + flicker * 0.05
      );
      ctx.drawImage(c.image, c.x - c.w / 2, c.y - 12);
      for (let i = 0; i < 5; i++) {
        const up = i / 5;
        const size = (24 - i * 3.4) * (1 + flicker * 0.05);
        stamp(
          ctx,
          i < 2 ? halo : hot,
          c.x + sway * up,
          c.y - 12 - up * (26 + flicker * 4),
          size,
          1
        );
      }
      stamp(ctx, hot, c.x + sway * 0.4, c.y - 20, 26, 1);
    }
  };
}

export const candles: Scene = {
  id: "candlelit-window",
  name: "Candlelit window",
  paint,
  animate,
};
