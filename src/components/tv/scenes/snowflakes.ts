import {
  type Ctx,
  type Scene,
  W,
  H,
  randomFrom,
  fillSky,
  glow,
  disc,
  sprite,
  glowSprite,
  stamp,
  wrap,
  behindText,
} from "./draw";
import { twinkling } from "./particles";
import { drawFlake, drawBauble } from "./ornaments";

// x, length of ribbon, radius, colours
const BAUBLES: [number, number, number, string, string][] = [
  [52, 250, 40, "#f0c65a", "#8a5a12"],
  [132, 120, 27, "#f1f3fa", "#7c86a3"],
  [205, 62, 19, "#e0474f", "#5e0c14"],
  [1084, 66, 20, "#f1f3fa", "#7c86a3"],
  [1150, 205, 31, "#e0474f", "#5e0c14"],
  [1230, 330, 42, "#f0c65a", "#8a5a12"],
];

function paint(ctx: Ctx) {
  fillSky(ctx, "#3a060e", "#4d0a14", "#2c040b");
  glow(ctx, 0, 0, 620, "190,40,50", 0.3);
  glow(ctx, W, H, 620, "190,40,50", 0.3);
  const random = randomFrom(51);
  for (let i = 0; i < 90; i++) {
    disc(
      ctx,
      random(0, W),
      random(0, H),
      random(0.6, 2),
      `rgba(255,214,130,${random(0.12, 0.45)})`
    );
  }
}

function animate() {
  const random = randomFrom(62);
  const styles = [0, 1, 2].map(style =>
    sprite(128, ctx => drawFlake(ctx, style))
  );
  const flakes = Array.from({ length: 46 }, (_, i) => {
    const depth = random();
    return {
      image: styles[i % 3],
      x: random(0, W),
      y: random(0, H),
      size: 16 + depth * depth * 62,
      speed: 12 + depth * 26,
      sway: random(10, 40),
      pace: random(0.2, 0.5),
      phase: random(0, 6.3),
      spin: random(-0.35, 0.35),
      alpha: 0.26 + depth * 0.3,
    };
  });
  const sparkles = twinkling(
    Array.from({ length: 44 }, (_, i) => ({
      x: random(0, W),
      y: random(0, H),
      colour: i,
    })),
    ["255,206,110", "255,236,190"],
    20
  );
  const baubles = BAUBLES.map(([x, length, r, light, dark]) => ({
    x,
    length,
    r,
    image: sprite(128, ctx => drawBauble(ctx, light, dark)),
  }));
  const shine = glowSprite("255,255,255");
  return (ctx: Ctx, t: number) => {
    sparkles(ctx, t);
    for (const f of flakes) {
      ctx.save();
      const x = f.x + Math.sin(t * f.pace + f.phase) * f.sway;
      ctx.translate(x, wrap(f.y + f.speed * t, H + 100) - 50);
      ctx.rotate(t * f.spin + f.phase);
      stamp(ctx, f.image, 0, 0, f.size, f.alpha * (0.4 + behindText(x) * 0.6));
      ctx.restore();
    }
    baubles.forEach((b, i) => {
      ctx.save();
      ctx.translate(b.x, -10);
      ctx.rotate(Math.sin(t * 0.8 + i * 1.7) * 0.035);
      ctx.fillStyle = "#d9b35c";
      ctx.fillRect(-1, 0, 2, b.length);
      stamp(ctx, b.image, 0, b.length + b.r, b.r * 2.3);
      stamp(
        ctx,
        shine,
        -b.r * 0.35,
        b.length + b.r * 0.7,
        b.r,
        0.35 + 0.3 * Math.sin(t * 1.3 + i)
      );
      ctx.restore();
    });
  };
}

export const snowflakes: Scene = {
  id: "snowflakes",
  name: "Snowflakes and baubles",
  paint,
  animate,
};
