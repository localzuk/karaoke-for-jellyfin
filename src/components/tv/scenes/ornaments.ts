// The snowflakes and baubles, each drawn once as a 128x128 picture.
import { type Ctx, disc } from "./draw";

/** One of three lacy six-armed snowflakes. */
export function drawFlake(ctx: Ctx, style: number) {
  ctx.translate(64, 64);
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineCap = "round";
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const branches = [
    [
      [20, 12],
      [34, 15],
      [46, 9],
    ],
    [
      [14, 10],
      [28, 20],
    ],
    [
      [24, 8],
      [33, 11],
      [42, 14],
    ],
  ][style];
  for (let arm = 0; arm < 6; arm++) {
    ctx.lineWidth = 3.4;
    line(0, 0, 0, -56);
    ctx.lineWidth = 2.6;
    branches.forEach(([at, size]) => {
      line(0, -at, size * 0.8, -at - size * 0.62);
      line(0, -at, -size * 0.8, -at - size * 0.62);
    });
    if (style !== 1) line(0, -16, 13.8, -8); // joins up into a hexagon
    if (style === 1) disc(ctx, 0, -56, 4.5, "#fff");
    ctx.rotate(Math.PI / 3);
  }
}

export function drawBauble(ctx: Ctx, light: string, dark: string) {
  const ball = ctx.createRadialGradient(48, 48, 4, 64, 68, 56);
  ball.addColorStop(0, "#ffffff");
  ball.addColorStop(0.18, light);
  ball.addColorStop(1, dark);
  ctx.fillStyle = "#c9a24a";
  ctx.fillRect(55, 4, 18, 14);
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(64, 70, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 3;
  for (const y of [58, 82]) {
    ctx.beginPath();
    ctx.ellipse(64, y, 51, 9, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
}
