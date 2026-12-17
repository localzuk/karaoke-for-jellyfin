import {
  type Ctx,
  type Scene,
  W,
  H,
  randomFrom,
  fillSky,
  disc,
  shape,
  glowSprite,
  stamp,
} from "./draw";
import { twinkling } from "./particles";
import { TREE, treeLights, tree, present } from "./christmasTree";

const FIRE = { x: 165, y: 628 };
const LIGHT_COLOURS = ["255,205,100", "255,80,70", "90,220,130", "90,160,255"];

function wall(ctx: Ctx) {
  fillSky(ctx, "#1c0d10", "#2c1417", "#34191a");
  ctx.fillStyle = "rgba(255,190,140,0.025)";
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 32, 640);
  ctx.fillStyle = "#1f100c";
  ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = "#3d2118";
  ctx.fillRect(0, 632, W, 10);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  for (let y = 662; y < H; y += 22) ctx.fillRect(0, y, W, 2);
}

function fireplace(ctx: Ctx) {
  const random = randomFrom(4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(8, 390, 314, 250);
  ctx.clip();
  for (let row = 0; row < 12; row++) {
    for (let col = -1; col < 7; col++) {
      const shade = Math.floor(random(0, 22));
      ctx.fillStyle = `rgb(${84 + shade},${38 + shade / 2},${32 + shade / 2})`;
      ctx.fillRect(
        Math.max(8, 10 + col * 46 + (row % 2) * 23),
        396 + row * 20,
        43,
        17
      );
    }
  }
  ctx.restore();
  ctx.fillStyle = "#0c0505";
  ctx.beginPath();
  ctx.arc(FIRE.x, 520, 92, Math.PI, 0);
  ctx.lineTo(FIRE.x + 92, 640);
  ctx.lineTo(FIRE.x - 92, 640);
  ctx.fill();
  ctx.fillStyle = "#5b3222";
  ctx.fillRect(0, 372, 340, 24);
  ctx.fillStyle = "#7a4630";
  ctx.fillRect(0, 372, 340, 5);
  [
    [-40, 8],
    [0, -4],
    [34, 9],
  ].forEach(([dx, dy]) => {
    ctx.fillStyle = "#4b2817";
    ctx.fillRect(FIRE.x + dx - 36, FIRE.y + dy - 8, 72, 15);
    disc(ctx, FIRE.x + dx + 36, FIRE.y + dy, 7.5, "#9a6238");
  });
}

function stocking(ctx: Ctx, x: number, colour: string) {
  shape(ctx, colour, [
    [x - 13, 396],
    [x + 13, 396],
    [x + 13, 440],
    [x + 34, 452],
    [x + 32, 466],
    [x - 4, 466],
    [x - 13, 452],
  ]);
  ctx.fillStyle = "#a3968b";
  ctx.fillRect(x - 16, 392, 32, 12);
}

function paint(ctx: Ctx) {
  wall(ctx);
  fireplace(ctx);
  [
    ["#a3242b", 60],
    ["#2c6b45", 140],
    ["#a3242b", 220],
    ["#34568c", 296],
  ].forEach(([c, x]) => stocking(ctx, Number(x), String(c)));
  tree(ctx);
  present(ctx, 1000, 668, 78, 54, "#8f1f28", "#d8a640");
  present(ctx, 1172, 672, 88, 46, "#23506b", "#cfd6e4");
  present(ctx, 1092, 684, 62, 42, "#2f6b3e", "#b3262e");
}

function animate() {
  const lights = twinkling(treeLights(), LIGHT_COLOURS, 40);
  const random = randomFrom(9);
  const outer = glowSprite("255,96,20");
  const inner = glowSprite("255,200,80");
  const flames = Array.from({ length: 34 }, () => ({
    x: random(-56, 56),
    pace: random(0.7, 1.3),
    start: random(),
    size: random(46, 84),
  }));
  return (ctx: Ctx, t: number) => {
    const flicker = 0.34 + 0.06 * Math.sin(t * 7) + 0.05 * Math.sin(t * 11.3);
    stamp(ctx, outer, FIRE.x, FIRE.y - 50, 620, flicker);
    ctx.globalCompositeOperation = "lighter";
    for (const f of flames) {
      const age = (t * f.pace + f.start) % 1;
      const x =
        FIRE.x +
        f.x * (1 - age * 0.75) +
        Math.sin(t * 5 + f.start * 9) * 5 * age;
      const y = FIRE.y - 12 - age * (105 - Math.abs(f.x));
      stamp(ctx, outer, x, y, f.size * (1 - age * 0.6), (1 - age) * 0.75);
      stamp(ctx, inner, x, y + 5, f.size * 0.55 * (1 - age), (1 - age) * 0.8);
    }
    ctx.globalCompositeOperation = "source-over";
    stamp(
      ctx,
      inner,
      TREE.x,
      TREE.top - 6,
      130,
      0.5 + 0.18 * Math.sin(t * 1.7)
    );
    lights(ctx, t);
  };
}

export const fireside: Scene = {
  id: "cosy-fireside",
  name: "Cosy fireside",
  paint,
  animate,
};
