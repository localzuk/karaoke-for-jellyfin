import {
  type Ctx,
  type Scene,
  W,
  H,
  randomFrom,
  fillSky,
  glow,
  disc,
  shape,
  sprite,
  glowSprite,
  stamp,
  wrap,
} from "./draw";
import { twinkling } from "./particles";
import { drawSleigh } from "./sleigh";
import { aurora } from "./aurora";

const SLEIGH_EVERY = 45; // seconds
const SLEIGH_TRIP = 24;

function pineRow(
  ctx: Ctx,
  seed: number,
  base: number,
  size: number,
  colour: string
) {
  const random = randomFrom(seed);
  for (let x = -20; x < W + 20; x += size * random(0.2, 0.42)) {
    const edge = Math.abs(x - W / 2) / (W / 2);
    const h = size * random(0.65, 1.1) * (0.5 + edge * 0.9); // taller at the sides
    for (let i = 0; i < 4; i++) {
      const top = base - h + (i * h) / 5;
      const half = h * (0.07 + i * 0.045);
      shape(ctx, colour, [
        [x, top],
        [x + half, top + h * 0.34],
        [x - half, top + h * 0.34],
      ]);
    }
    ctx.fillRect(x - 2, base - h * 0.2, 4, h * 0.25);
  }
}

function paint(ctx: Ctx) {
  fillSky(ctx, "#030714", "#071428", "#0d2b3f");
  const random = randomFrom(77);
  for (let i = 0; i < 260; i++) {
    disc(
      ctx,
      random(0, W),
      random(0, 540),
      random(0.4, 1.3),
      `rgba(255,255,255,${random(0.2, 0.75)})`
    );
  }
  pineRow(ctx, 3, 612, 120, "#0a2230");
  ctx.fillStyle = "#16384a";
  ctx.fillRect(0, 608, W, H);
  glow(ctx, W / 2, 625, 560, "70,190,160", 0.22); // the lights reflected in the ice
  pineRow(ctx, 13, 690, 190, "#04101a");
  shape(ctx, "#2c4a60", [
    [0, H],
    [0, 672],
    [260, 690],
    [640, 702],
    [1020, 688],
    [W, 670],
    [W, H],
  ]);
}

function animate() {
  const lights = aurora();
  const random = randomFrom(41);
  const stars = twinkling(
    Array.from({ length: 36 }, (_, i) => ({
      x: random(0, W),
      y: random(0, 330),
      colour: i,
    })),
    ["200,220,255", "255,240,210"],
    12
  );
  const sleigh = sprite(240, drawSleigh);
  const spark = glowSprite("255,214,120");
  return (ctx: Ctx, t: number) => {
    stars(ctx, t);
    lights(ctx, t);
    const trip = wrap(t + SLEIGH_TRIP * 0.75, SLEIGH_EVERY) / SLEIGH_TRIP;
    if (trip > 1) return;
    const path = (f: number) => [
      f * (W + 700) - 350,
      215 - Math.sin(f * Math.PI) * 130 + Math.sin(f * 22) * 6,
    ];
    for (let i = 1; i < 26; i++) {
      const [x, y] = path(trip - i * 0.0045 - 0.035);
      stamp(
        ctx,
        spark,
        x,
        y + 8 + Math.sin(i * 7 + t * 3) * 7,
        11 - i * 0.3,
        (1 - i / 26) * (0.6 + 0.4 * Math.sin(t * 9 + i * 2))
      );
    }
    const [x, y] = path(trip);
    ctx.drawImage(sleigh, x - 70, y - 48, 190, 190);
  };
}

export const northernLights: Scene = {
  id: "northern-lights",
  name: "Northern lights",
  paint,
  animate,
};
