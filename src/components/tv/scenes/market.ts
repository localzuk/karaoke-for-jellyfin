import {
  W,
  H,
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
import { fallingSnow, twinkling } from "./particles";
import { type Stall, townHouse, drawStall } from "./marketStalls";
import { bulbs, drawLantern } from "./marketLights";

const STALLS: Stall[] = [
  { x: 92, y: 650, s: 1.12, stripe: "#a3262f", goods: "baubles" },
  { x: 268, y: 628, s: 0.8, stripe: "#1f6b45", goods: "mugs" },
  { x: 1024, y: 628, s: 0.8, stripe: "#b07a2a", goods: "hearts" },
  { x: 1190, y: 650, s: 1.12, stripe: "#1f6b45", goods: "baubles" },
];

function paint(ctx: Ctx) {
  fillSky(ctx, "#080a1f", "#141638", "#2c2750");
  const random = randomFrom(83);
  for (let i = 0; i < 100; i++) {
    disc(
      ctx,
      random(0, W),
      random(0, 330),
      random(0.5, 1.3),
      `rgba(255,245,225,${random(0.2, 0.65)})`
    );
  }
  // The town round the square, tallest at the sides
  for (let x = -20; x < W; ) {
    const width = random(74, 112);
    const edge = Math.abs(x + width / 2 - W / 2) / (W / 2);
    townHouse(ctx, random, x, 610, width, 110 + edge * 200 + random(-20, 25));
    x += width - 2;
  }
  ctx.fillStyle = "#4b4a74";
  ctx.fillRect(0, 606, W, H);
  ctx.fillStyle = "rgba(20,18,48,0.35)"; // cobbles showing through the snow
  for (let i = 0; i < 260; i++)
    ctx.fillRect(random(0, W), random(632, H), random(8, 20), 3);
  STALLS.forEach(s => {
    glow(ctx, s.x, s.y + 8, 190 * s.s, "255,180,90", 0.4);
  });
  STALLS.forEach(s => drawStall(ctx, s));
  const hung = bulbs();
  ctx.strokeStyle = "#2b2748";
  ctx.lineWidth = 1.5;
  hung.forEach((bulb, i) => {
    const next = hung[i + 1];
    if (!next || next.x < bulb.x || next.x - bulb.x > 60) return;
    ctx.beginPath();
    ctx.moveTo(bulb.x, bulb.y - 4);
    ctx.lineTo(next.x, next.y - 4);
    ctx.stroke();
  });
}

function animate() {
  const lights = twinkling(
    bulbs(),
    ["255,206,110", "255,226,160", "255,176,84"],
    36
  );
  const snow = fallingSnow(170, 91);
  const warm = glowSprite("255,186,96");
  const lantern = sprite(40, drawLantern);
  const steam = sprite(64, ctx => glow(ctx, 32, 32, 32, "235,225,235", 0.45));
  return (ctx: Ctx, t: number) => {
    STALLS.forEach(({ x, y, s, goods }, n) => {
      stamp(
        ctx,
        warm,
        x,
        y - 74 * s,
        190 * s,
        0.4 + 0.04 * Math.sin(t * 3.1 + n * 2)
      );
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(x + side * 58 * s, y - 112 * s);
        ctx.rotate(Math.sin(t * 1.4 + n + side) * 0.1);
        ctx.drawImage(lantern, -16 * s, 0, 40 * s, 40 * s);
        stamp(
          ctx,
          warm,
          0,
          23 * s,
          74 * s,
          0.65 + 0.12 * Math.sin(t * 5 + n * 3 + side)
        );
        ctx.restore();
      }
      if (goods !== "mugs") return;
      for (let i = 0; i < 6; i++) {
        const age = (t * 0.3 + i / 6) % 1;
        stamp(
          ctx,
          steam,
          x - 26 * s + (i % 3) * 26 * s + Math.sin(age * 6 + i) * 5,
          y - (62 + age * 50) * s,
          12 + age * 24,
          (1 - age) * 0.8
        );
      }
    });
    lights(ctx, t);
    snow(ctx, t);
  };
}

export const market: Scene = {
  id: "christmas-market",
  name: "Christmas market",
  paint,
  animate,
};
