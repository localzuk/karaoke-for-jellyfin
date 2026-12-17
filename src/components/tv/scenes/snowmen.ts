import {
  W,
  type Ctx,
  type Scene,
  randomFrom,
  fillSky,
  disc,
  shape,
  glowSprite,
  stamp,
} from "./draw";
import { fallingSnow, type Light, twinkling } from "./particles";
import { hill, pine } from "./landscape";
import { type Snowman, drawSnowman, lamp } from "./snowmanDrawing";

const SNOWMEN: Snowman[] = [
  { x: 92, y: 660, s: 1.15, scarf: "#b5303a", hat: "#1d2233" },
  { x: 1130, y: 640, s: 0.72, scarf: "#2f7a4c", hat: "#7d1f2b" },
  { x: 1214, y: 668, s: 1.1, scarf: "#3564a3", hat: "#1d2233" },
];
const LAMPS = [
  { x: 232, y: 632, h: 128 },
  { x: 1042, y: 628, h: 122 },
];
const BULBS = ["255,90,80", "255,205,90", "90,220,130", "100,165,255"];

/** Bulbs strung from each lamp post out past the edge of the screen. */
function bulbs(): Light[] {
  return LAMPS.flatMap(({ x, y, h }, side) =>
    Array.from({ length: 9 }, (_, i) => {
      const f = i / 8;
      return {
        x: side ? x + f * 250 : x - f * 244,
        y: y - h - 4 + f * (1 - f) * 60 - f * 200,
        colour: i + side,
      };
    })
  );
}

function paint(ctx: Ctx) {
  fillSky(ctx, "#03141f", "#07303f", "#15566a");
  const random = randomFrom(29);
  for (let i = 0; i < 120; i++) {
    disc(
      ctx,
      random(0, W),
      random(0, 380),
      random(0.5, 1.5),
      `rgba(225,245,255,${random(0.2, 0.75)})`
    );
  }
  hill(ctx, 520, 18, 3.4, "#174a5f");
  for (let x = 20; x < W; x += random(36, 80))
    pine(ctx, x, 560 + random(-6, 10), random(50, 85));
  hill(ctx, 572, 12, 1.2, "#35718a");
  hill(ctx, 625, 8, 5, "#5d92aa");
  LAMPS.forEach(l => lamp(ctx, l));
  ctx.strokeStyle = "#10182a";
  ctx.lineWidth = 1.5;
  const strung = bulbs();
  for (const side of [strung.slice(0, 9), strung.slice(9)]) {
    ctx.beginPath();
    side.forEach(b => ctx.lineTo(b.x, b.y - 4));
    ctx.stroke();
  }
  SNOWMEN.forEach(s => drawSnowman(ctx, s));
}

function animate() {
  const snow = fallingSnow(190, 57);
  const lights = twinkling(bulbs(), BULBS, 34);
  const warm = glowSprite("255,196,110");
  return (ctx: Ctx, t: number) => {
    LAMPS.forEach((l, i) =>
      stamp(
        ctx,
        warm,
        l.x,
        l.y - l.h - 18,
        170,
        0.6 + 0.06 * Math.sin(t * 2.7 + i * 2)
      )
    );
    lights(ctx, t);
    ctx.lineCap = "round";
    SNOWMEN.forEach((m, i) => {
      for (const side of [-1, 1]) {
        // They take turns to wave the arm nearest the middle
        const waves =
          side === (m.x < W / 2 ? 1 : -1) && Math.sin(t * 0.5 + i * 2.1) > 0;
        const angle = waves
          ? -0.95 + Math.sin(t * 6) * 0.28
          : -0.3 + Math.sin(t * 0.9 + i) * 0.06;
        ctx.save();
        ctx.translate(m.x + side * 36 * m.s, m.y - 130 * m.s);
        ctx.scale(side * m.s, m.s);
        ctx.rotate(angle);
        ctx.strokeStyle = "#4a3226";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(48, 0);
        ctx.moveTo(38, 0);
        ctx.lineTo(50, -11);
        ctx.moveTo(40, 0);
        ctx.lineTo(51, 9);
        ctx.stroke();
        ctx.restore();
      }
      const flap = Math.sin(t * 2.2 + i) * 4;
      const tail = [
        [12, -152],
        [26, -150],
        [30 + flap, -112],
        [15 + flap, -110],
      ];
      shape(
        ctx,
        m.scarf,
        tail.map(([x, y]) => [m.x + x * m.s, m.y + y * m.s])
      );
    });
    snow(ctx, t);
  };
}

export const snowmen: Scene = {
  id: "snowmen",
  name: "Waving snowmen",
  paint,
  animate,
};
