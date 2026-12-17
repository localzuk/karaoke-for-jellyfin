// Houses and sweets for gingerbread land.
import { type Ctx, disc, shape } from "./draw";

export const SWEETS = ["#d8486a", "#4aa3a0", "#e0a03c", "#8a5cc4", "#5fae5a"];
const ICING = "#dccbd8";

/** A row of rounded blobs of icing between two points. */
function piping(
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: number
) {
  const steps = Math.round(Math.hypot(x2 - x1, y2 - y1) / (r * 1.4));
  for (let i = 0; i <= steps; i++) {
    disc(
      ctx,
      x1 + ((x2 - x1) * i) / steps,
      y1 + ((y2 - y1) * i) / steps,
      r,
      ICING
    );
  }
}

export function gingerbreadHouse(ctx: Ctx, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#7a431f";
  ctx.fillRect(34, -186, 24, 60);
  piping(ctx, 34, -186, 58, -186, 5);
  shape(ctx, "#955428", [
    [-80, 12],
    [-80, -100],
    [0, -178],
    [80, -100],
    [80, 12],
  ]);
  ctx.fillStyle = "rgba(70,32,12,0.25)";
  for (let i = 0; i < 5; i++) ctx.fillRect(-80, -88 + i * 20, 160, 2);
  // Roof edge with sweets stuck in the icing
  for (const side of [-1, 1]) {
    piping(ctx, 0, -184, side * 96, -92, 8.5);
    for (let i = 1; i < 6; i++)
      disc(
        ctx,
        (side * 96 * i) / 6,
        -184 + (92 * i) / 6,
        5.5,
        SWEETS[(i + (side > 0 ? 2 : 0)) % 5]
      );
    ctx.fillStyle = "#ffd27d"; // window
    ctx.fillRect(side * 42 - 15, -78, 30, 32);
    ctx.fillStyle = ICING;
    ctx.fillRect(side * 42 - 1.5, -78, 3, 32);
    ctx.fillRect(side * 42 - 15, -63, 30, 3);
    piping(ctx, side * 42 - 17, -44, side * 42 + 17, -44, 4);
    piping(ctx, side * 80, 8, side * 80, -92, 4);
  }
  ctx.fillStyle = "#54290f"; // door
  ctx.beginPath();
  ctx.arc(0, -34, 17, Math.PI, 0);
  ctx.lineTo(17, 12);
  ctx.lineTo(-17, 12);
  ctx.fill();
  disc(ctx, 9, -14, 3, "#e0a03c");
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    disc(ctx, Math.cos(a) * 21, -34 + Math.sin(a) * 21, 3.6, ICING);
  }
  disc(ctx, 0, -118, 14, ICING);
  disc(ctx, 0, -118, 10, "#d8486a");
  ctx.restore();
}

export function candyCane(ctx: Ctx, x: number, y: number, flip: number) {
  const cane = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -82);
    ctx.arc(17, -82, 17, Math.PI, 0);
    ctx.lineTo(34, -70);
    ctx.stroke();
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.lineCap = "round";
  ctx.strokeStyle = "#e6dbe2";
  ctx.lineWidth = 11;
  cane();
  ctx.lineCap = "butt";
  ctx.strokeStyle = "#c22f45";
  ctx.setLineDash([8, 10]);
  cane();
  ctx.restore();
}

export function gumdrop(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  colour: string
) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.6, r, Math.PI, 0);
  ctx.lineTo(x + r * 1.15, y + r * 0.4);
  ctx.lineTo(x - r * 1.15, y + r * 0.4);
  ctx.fill();
  disc(ctx, x - r * 0.35, y - r, r * 0.22, "rgba(255,255,255,0.5)");
}

/** The swirly top of a lollipop, as a 128x128 picture. */
export function drawLollipop(ctx: Ctx, colour: string) {
  ctx.translate(64, 64);
  disc(ctx, 0, 0, 62, "#e6d3de");
  ctx.fillStyle = colour;
  for (let arm = 0; arm < 6; arm++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(36, -14, 58, 22);
    ctx.arc(0, 0, 62, 0.36, 0.88);
    ctx.quadraticCurveTo(26, 8, 0, 0);
    ctx.fill();
  }
  disc(ctx, -20, -26, 9, "rgba(255,255,255,0.35)");
}
