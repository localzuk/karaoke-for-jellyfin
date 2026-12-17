import {
  W,
  type Ctx,
  type Scene,
  randomFrom,
  fillSky,
  glow,
  disc,
  sprite,
  glowSprite,
  stamp,
} from "./draw";
import { hill } from "./landscape";
import {
  SWEETS,
  gingerbreadHouse,
  candyCane,
  gumdrop,
  drawLollipop,
} from "./sweets";
import { fallingSugar } from "./sugar";

// x, height of the middle, radius, colour
const LOLLIPOPS: [number, number, number, string][] = [
  [262, 520, 30, "#d8486a"],
  [322, 562, 21, "#4aa3a0"],
  [34, 560, 24, "#e0a03c"],
  [1010, 512, 32, "#8a5cc4"],
  [948, 566, 20, "#d8486a"],
  [1256, 566, 22, "#4aa3a0"],
];

function paint(ctx: Ctx) {
  fillSky(ctx, "#1d0a2e", "#43174f", "#7b2f63");
  glow(ctx, W / 2, 620, 620, "255,140,170", 0.2);
  const random = randomFrom(63);
  for (let i = 0; i < 80; i++) {
    disc(
      ctx,
      random(0, W),
      random(0, 420),
      random(0.6, 1.7),
      `rgba(255,225,240,${random(0.2, 0.6)})`
    );
  }
  hill(ctx, 548, 22, 1.4, "#6b2c63");
  hill(ctx, 598, 14, 3.6, "#96507f");
  LOLLIPOPS.forEach(([x, y]) => {
    ctx.fillStyle = "#d9c8d4";
    ctx.fillRect(x - 2.5, y, 5, 660 - y);
  });
  gingerbreadHouse(ctx, 142, 640, 1.1);
  gingerbreadHouse(ctx, 1142, 636, 1.02);
  hill(ctx, 648, 7, 0.6, "#c491b4"); // icing
  for (const [x, flip] of [
    [30, 1],
    [246, -1],
    [1048, 1],
    [1244, -1],
  ])
    candyCane(ctx, x, 668, flip);
  for (let x = 14, i = 0; x < W; x += random(44, 92), i++) {
    gumdrop(
      ctx,
      x,
      690 + random(0, 18),
      random(10, 17),
      SWEETS[i % SWEETS.length]
    );
  }
}

function animate() {
  const tops = LOLLIPOPS.map(([x, y, r, colour]) => ({
    x,
    y,
    r,
    image: sprite(128, ctx => drawLollipop(ctx, colour)),
  }));
  const warm = glowSprite("255,200,110");
  const puff = sprite(64, ctx => glow(ctx, 32, 32, 32, "255,190,215", 0.5));
  const sugar = fallingSugar(150, 37);
  return (ctx: Ctx, t: number) => {
    tops.forEach((l, i) => {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(t * (i % 2 ? -0.5 : 0.4) + i);
      stamp(ctx, l.image, 0, 0, l.r * 2);
      ctx.restore();
    });
    [
      [142, 640, 1.1],
      [1142, 636, 1.02],
    ].forEach(([x, y, s], n) => {
      for (const side of [-1, 1])
        stamp(
          ctx,
          warm,
          x + side * 42 * s,
          y - 62 * s,
          84 * s,
          0.5 + 0.08 * Math.sin(t * 2.6 + n * 2 + side)
        );
      for (let i = 0; i < 6; i++) {
        const age = (t * 0.12 + i / 6 + n * 0.4) % 1;
        stamp(
          ctx,
          puff,
          x + 46 * s + Math.sin(age * 6 + n) * 11,
          y - (190 + age * 90) * s,
          16 + age * 48,
          (1 - age) * 0.7
        );
      }
    });
    sugar(ctx, t);
  };
}

export const gingerbread: Scene = {
  id: "gingerbread-land",
  name: "Gingerbread land",
  paint,
  animate,
};
