// The snowmen and lamp posts.
import { type Ctx, glow, disc, shape } from "./draw";

export interface Snowman {
  x: number;
  y: number;
  s: number;
  scarf: string;
  hat: string;
}

function ball(ctx: Ctx, x: number, y: number, r: number) {
  const snow = ctx.createRadialGradient(
    x - r * 0.35,
    y - r * 0.4,
    r * 0.1,
    x,
    y,
    r
  );
  snow.addColorStop(0, "#e3ebf8");
  snow.addColorStop(0.6, "#b4c3de");
  snow.addColorStop(1, "#7486ae");
  ctx.fillStyle = snow;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSnowman(ctx: Ctx, { x, y, s, scarf, hat }: Snowman) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ball(ctx, 0, -50, 56);
  ball(ctx, 0, -122, 40);
  ball(ctx, 0, -180, 29);
  for (const by of [-138, -122, -106]) disc(ctx, 2, by, 3.6, "#1d2233");
  for (const ex of [-9, 10]) disc(ctx, ex, -187, 3.6, "#1d2233");
  [-10, -5, 0.5, 6, 11].forEach((mx, i) =>
    disc(ctx, mx, -168 + [0, 3, 4, 3, 0][i], 1.8, "#1d2233")
  );
  shape(ctx, "#e0812f", [
    [-1, -183],
    [-1, -175],
    [27, -176],
  ]);
  ctx.fillStyle = scarf;
  ctx.beginPath();
  ctx.ellipse(0, -154, 29, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hat;
  ctx.fillRect(-32, -208, 64, 7);
  ctx.fillRect(-20, -246, 40, 40);
  ctx.fillStyle = scarf;
  ctx.fillRect(-20, -217, 40, 9);
  ctx.restore();
}

export function lamp(
  ctx: Ctx,
  { x, y, h }: { x: number; y: number; h: number }
) {
  glow(ctx, x, y, 150, "255,190,100", 0.35); // light on the snow
  ctx.fillStyle = "#10182a";
  ctx.fillRect(x - 3, y - h, 6, h);
  ctx.fillRect(x - 9, y - 12, 18, 12);
  ctx.fillRect(x - 11, y - h - 2, 22, 5);
  shape(ctx, "#ffd88a", [
    [x - 10, y - h - 34],
    [x + 10, y - h - 34],
    [x + 7, y - h - 2],
    [x - 7, y - h - 2],
  ]);
  shape(ctx, "#10182a", [
    [x - 15, y - h - 33],
    [x, y - h - 48],
    [x + 15, y - h - 33],
  ]);
  disc(ctx, x, y - h + 12, 9, "#2f7a4c");
  disc(ctx, x, y - h + 12, 4, "#10182a");
  disc(ctx, x, y - h + 20, 3, "#d8343f");
}
