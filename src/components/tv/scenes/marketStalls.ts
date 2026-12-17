// The wooden stalls and the town houses of the Christmas market.
import { type Ctx, disc, shape } from "./draw";

export interface Stall {
  x: number;
  y: number;
  s: number;
  stripe: string;
  goods: "baubles" | "mugs" | "hearts";
}

type Random = (min?: number, max?: number) => number;

export function townHouse(
  ctx: Ctx,
  random: Random,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const walls = ["#2c2a4d", "#33284a", "#283150", "#3a2c48"];
  ctx.fillStyle = walls[Math.floor(random(0, 3.99))];
  ctx.fillRect(x, y - h, w, h);
  const roof = random(34, 58);
  shape(ctx, "#1d1a36", [
    [x - 4, y - h],
    [x + w / 2, y - h - roof],
    [x + w + 4, y - h],
  ]);
  shape(ctx, "#7d7ba6", [
    [x - 4, y - h],
    [x + w / 2, y - h - roof],
    [x + w / 2, y - h - roof + 11],
    [x + 12, y - h],
  ]);
  for (let wy = y - h + 16; wy < y - 50; wy += 36) {
    for (let wx = x + 13; wx < x + w - 18; wx += 25) {
      ctx.fillStyle = random() > 0.45 ? "#c98f45" : "#1d1a36";
      ctx.fillRect(wx, wy, 12, 18);
    }
  }
}

function heart(ctx: Ctx, x: number, y: number, r: number) {
  disc(ctx, x - r * 0.5, y, r * 0.6, "#9a5a2c");
  disc(ctx, x + r * 0.5, y, r * 0.6, "#9a5a2c");
  shape(ctx, "#9a5a2c", [
    [x - r * 1.05, y + r * 0.2],
    [x + r * 1.05, y + r * 0.2],
    [x, y + r * 1.3],
  ]);
  disc(ctx, x, y + r * 0.25, r * 0.3, "#e9d9c2");
}

function drawGoods(ctx: Ctx, goods: Stall["goods"]) {
  const colours = ["#b5303a", "#d3a94f", "#3b6ca8", "#2f7a4c"];
  if (goods === "baubles") {
    for (let i = 0; i < 9; i++)
      disc(ctx, -52 + i * 13, -57 - (i % 2) * 5, 7, colours[i % 4]);
    for (let i = 0; i < 6; i++)
      disc(ctx, -40 + i * 16, -98 + (i % 2) * 9, 5.5, colours[(i + 2) % 4]);
  } else if (goods === "mugs") {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = colours[i];
      ctx.fillRect(-40 + i * 30, -64, 15, 14);
      ctx.fillRect(-26 + i * 30, -61, 6, 7);
    }
  } else {
    for (let i = 0; i < 4; i++) heart(ctx, -42 + i * 28, -92 + (i % 2) * 8, 9);
    for (let i = 0; i < 5; i++) disc(ctx, -44 + i * 22, -56, 8, "#8a5228");
  }
}

/** A stall with its counter at the front, standing at x, y. */
export function drawStall(ctx: Ctx, { x, y, s, stripe, goods }: Stall) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#7a4a26"; // lit back wall
  ctx.fillRect(-68, -122, 136, 84);
  ctx.fillStyle = "rgba(40,20,10,0.3)";
  for (let i = 0; i < 5; i++) ctx.fillRect(-68, -118 + i * 16, 136, 2);
  drawGoods(ctx, goods);
  ctx.fillStyle = "#4a2a18"; // counter and posts
  ctx.fillRect(-76, -50, 152, 56);
  ctx.fillStyle = "#6b4126";
  ctx.fillRect(-82, -52, 164, 8);
  for (let i = -76; i < 76; i += 19) ctx.fillRect(i, -42, 2, 48);
  ctx.fillRect(-74, -124, 6, 74);
  ctx.fillRect(68, -124, 6, 74);
  for (let i = 0; i < 8; i++) {
    const colour = i % 2 ? "#cfc3b4" : stripe;
    const top = -56 + i * 14;
    const low = -88 + i * 22;
    shape(ctx, colour, [
      [top, -164],
      [top + 14, -164],
      [low + 22, -124],
      [low, -124],
    ]);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(low + 11, -124, 11, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = "#aeb4d3"; // snow on the roof
  ctx.beginPath();
  ctx.ellipse(0, -164, 60, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
