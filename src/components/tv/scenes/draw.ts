// Shared pieces for the animated TV backgrounds.
//
// Scenes are drawn on a 1280x720 grid. Each has a still part, painted once,
// and a moving part drawn on top many times a second, so the moving part has
// to stay cheap: glows are small pictures made in advance, not live blurs.

export const W = 1280;
export const H = 720;

export type Ctx = CanvasRenderingContext2D;
/** Draws one moment of the animation; t is in seconds. */
export type Frame = (ctx: Ctx, t: number) => void;

export interface Scene {
  id: string;
  name: string;
  paint: (ctx: Ctx) => void;
  /** Prepares the moving part and returns its drawing function. */
  animate: () => Frame;
}

/** Random numbers that come out the same every time, so scenes look the same. */
export function randomFrom(seed: number) {
  let state = seed;
  return (min = 0, max = 1) => {
    state = (state * 16807) % 2147483647;
    return min + ((state - 1) / 2147483646) * (max - min);
  };
}

export function fillSky(ctx: Ctx, ...colours: string[]) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  colours.forEach((colour, i) =>
    sky.addColorStop(i / (colours.length - 1), colour)
  );
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
}

/** A soft round glow, strongest in the middle. Colour is "r,g,b". */
export function glow(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  colour: string,
  alpha = 1
) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, `rgba(${colour},${alpha})`);
  light.addColorStop(0.35, `rgba(${colour},${alpha * 0.35})`);
  light.addColorStop(1, `rgba(${colour},0)`);
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function disc(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  colour: string
) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function shape(
  ctx: Ctx,
  colour: string | CanvasGradient,
  points: number[][]
) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
}

/** Makes a small picture once, to be stamped many times. */
export function sprite(
  size: number,
  draw: (ctx: Ctx) => void,
  height = size
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  return canvas;
}

export const glowSprite = (colour: string) =>
  sprite(64, ctx => glow(ctx, 32, 32, 32, colour));

export function stamp(
  ctx: Ctx,
  image: HTMLCanvasElement,
  x: number,
  y: number,
  size: number,
  alpha = 1
) {
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, x - size / 2, y - size / 2, size, size);
  ctx.globalAlpha = 1;
}

/** Positions wrap round, so things leaving one edge return at the other. */
export const wrap = (value: number, length: number) =>
  ((value % length) + length) % length;

/**
 * How strongly to draw something that drifts across the screen: fully at the
 * sides, faintly in the middle, so it never competes with the lyrics.
 */
export const behindText = (x: number) =>
  0.4 + 0.6 * Math.min(1, Math.abs(x - W / 2) / (W / 2)) ** 2;
