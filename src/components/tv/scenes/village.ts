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
} from "./draw";
import { fallingSnow } from "./particles";
import { type House, pine, house, church } from "./villageBuildings";

const HOUSES: House[] = [
  [70, 612, 1.15, "#4a2c3a"],
  [215, 590, 0.9, "#3b3350"],
  [1205, 608, 1.2, "#50303a"],
  [1062, 590, 0.85, "#34385a"],
];
const CHURCH = { x: 330, y: 560 };
const TREES = [
  [10, 640, 120],
  [146, 628, 95],
  [282, 606, 80],
  [395, 588, 60],
  [900, 585, 60],
  [985, 600, 88],
  [1130, 622, 110],
  [1275, 650, 135],
];

function hill(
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

function paint(ctx: Ctx) {
  fillSky(ctx, "#070b22", "#101a44", "#27336a");
  const random = randomFrom(11);
  for (let i = 0; i < 130; i++) {
    disc(
      ctx,
      random(0, W),
      random(0, 430),
      random(0.5, 1.5),
      `rgba(255,255,255,${random(0.25, 0.8)})`
    );
  }
  glow(ctx, 170, 175, 190, "190,205,255", 0.4);
  disc(ctx, 170, 175, 40, "#e8edff");
  disc(ctx, 158, 165, 8, "#cfd8f5");
  disc(ctx, 183, 186, 6, "#cfd8f5");
  disc(ctx, 176, 158, 4, "#cfd8f5");
  hill(ctx, 500, 16, 0.5, "#26346a");
  hill(ctx, 555, 12, 2.2, "#35467f");
  church(ctx, CHURCH.x, CHURCH.y);
  hill(ctx, 592, 10, 4, "#4a5c94");
  // Light from the windows on the snow
  HOUSES.forEach(([x, y, s]) =>
    glow(ctx, x, y - 10 * s, 120 * s, "255,176,80", 0.35)
  );
  TREES.forEach(([x, y, h]) => pine(ctx, x, y, h));
  HOUSES.forEach(h => house(ctx, h));
  hill(ctx, 648, 7, 1, "#6075ac");
}

function animate() {
  const snow = fallingSnow(210, 21);
  const warm = glowSprite("255,190,90");
  const puff = sprite(64, ctx => glow(ctx, 32, 32, 32, "190,200,230", 0.5));
  return (ctx: Ctx, t: number) => {
    HOUSES.forEach(([x, y, s], n) => {
      for (const side of [-1, 1]) {
        const flicker =
          0.4 +
          0.14 * Math.sin(t * 2.1 + n * 2 + side) +
          0.08 * Math.sin(t * 5.3 + n);
        stamp(ctx, warm, x + side * 30 * s, y - 27 * s, 62 * s, flicker);
      }
      for (let i = 0; i < 6; i++) {
        const age = (t * 0.11 + i / 6 + n * 0.13) % 1;
        const drift = Math.sin(age * 5 + n) * 10 + age * 34;
        stamp(
          ctx,
          puff,
          x + 27 * s + drift,
          y - (104 + age * 105) * s,
          (14 + age * 52) * s,
          (1 - age) * 0.6
        );
      }
    });
    snow(ctx, t);
  };
}

export const village: Scene = {
  id: "snowy-village",
  name: "Snowy village",
  paint,
  animate,
};
