// The window in the candlelit scene: curtains, frost, holly and candles.
import { W, type Ctx, randomFrom, glow, disc, shape } from "./draw";

export const SILL = 628;

export const PANES = [
  [128, 0, 322, 292],
  [470, 0, 340, 292],
  [830, 0, 322, 292],
  [128, 312, 322, 300],
  [470, 312, 340, 300],
  [830, 312, 322, 300],
];

export function curtain(ctx: Ctx, side: 1 | -1) {
  const edge = side === 1 ? 0 : W;
  for (let i = 0; i < 7; i++) {
    const fold = ctx.createLinearGradient(
      edge + side * i * 20,
      0,
      edge + side * (i + 1) * 20,
      0
    );
    fold.addColorStop(0, "#4a0f18");
    fold.addColorStop(0.5, "#7c1d29");
    fold.addColorStop(1, "#3d0c14");
    const top = edge + side * i * 24;
    const low = edge + side * i * 15;
    shape(ctx, fold, [
      [top, 0],
      [top + side * 25, 0],
      [low + side * 22, 470],
      [low + side * 16, SILL],
      [low, SILL],
      [low, 470],
    ]);
  }
  ctx.fillStyle = "#c99b45";
  ctx.fillRect(side === 1 ? 0 : W - 112, 462, 112, 9);
}

export function frost(ctx: Ctx) {
  for (const [x, y, w, h] of PANES) {
    for (const [cx, cy] of [
      [x, y + h],
      [x + w, y + h],
    ]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      glow(ctx, cx, cy, 120, "190,215,245", 0.4);
      ctx.restore();
    }
  }
}

export function holly(ctx: Ctx) {
  const random = randomFrom(71);
  for (let x = -10; x < W + 20; x += 17) {
    const y = SILL + 12 + Math.sin(x / 40) * 7;
    for (const tilt of [-0.7, 0.5]) {
      ctx.save();
      ctx.translate(x, y + random(-5, 5));
      ctx.rotate(tilt + random(-0.5, 0.5));
      shape(ctx, random() > 0.5 ? "#1c5133" : "#133d27", [
        [-19, 0],
        [-12, -5],
        [-9, -9],
        [-3, -6],
        [3, -10],
        [8, -5],
        [19, 0],
        [8, 5],
        [3, 10],
        [-3, 6],
        [-9, 9],
        [-12, 5],
      ]);
      ctx.restore();
    }
    if (random() > 0.55) {
      for (const [dx, dy] of [
        [-4, 0],
        [4, 1],
        [0, -6],
      ]) {
        disc(ctx, x + dx, y + dy, 4.2, "#b7242f");
        disc(ctx, x + dx - 1.2, y + dy - 1.4, 1.2, "rgba(255,255,255,0.7)");
      }
    }
  }
}

export function drawCandle(ctx: Ctx, h: number, w: number, colour: string) {
  const wax = ctx.createLinearGradient(0, 0, w, 0);
  wax.addColorStop(0, colour);
  wax.addColorStop(1, "#54332a");
  ctx.fillStyle = wax;
  ctx.fillRect(0, 12, w, h);
  ctx.beginPath();
  ctx.ellipse(w / 2, 12, w / 2, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#f3d9a4";
  ctx.fill();
  ctx.fillStyle = colour; // drips
  ctx.fillRect(w * 0.12, 12, 6, 30);
  disc(ctx, w * 0.12 + 3, 42, 3.5, colour);
  ctx.fillRect(w * 0.6, 12, 5, 18);
  disc(ctx, w * 0.6 + 2.5, 30, 3, colour);
  ctx.fillStyle = "#2a1a14";
  ctx.fillRect(w / 2 - 1, 2, 2, 10);
}
