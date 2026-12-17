// Things that move in several scenes: falling snow and twinkling lights.
import {
  type Frame,
  W,
  H,
  disc,
  glow,
  glowSprite,
  randomFrom,
  sprite,
  stamp,
  wrap,
  behindText,
} from "./draw";

export function fallingSnow(count: number, seed: number): Frame {
  const random = randomFrom(seed);
  const flake = sprite(32, ctx => {
    glow(ctx, 16, 16, 16, "255,255,255", 0.6);
    disc(ctx, 16, 16, 6, "rgba(255,255,255,0.9)");
  });
  const flakes = Array.from({ length: count }, () => {
    const depth = random(); // nearer flakes are bigger and faster
    return {
      x: random(0, W),
      y: random(0, H),
      size: 5 + depth * depth * 13,
      speed: 22 + depth * 50,
      drift: random(-6, 14),
      sway: random(8, 26),
      pace: random(0.3, 0.9),
      phase: random(0, 6.3),
      alpha: 0.35 + depth * 0.5,
    };
  });
  return (ctx, t) => {
    for (const f of flakes) {
      const sway = Math.sin(t * f.pace + f.phase) * f.sway;
      const x = wrap(f.x + f.drift * t + sway, W + 40) - 20;
      const y = wrap(f.y + f.speed * t, H + 40) - 20;
      stamp(ctx, flake, x, y, f.size, f.alpha * behindText(x));
    }
  };
}

export interface Light {
  x: number;
  y: number;
  /** Which of the colours, counting round. */
  colour: number;
}

/** Lights that brighten and fade, each in its own time. */
export function twinkling(
  lights: Light[],
  colours: string[],
  size: number,
  seed = 5
): Frame {
  const random = randomFrom(seed);
  const sprites = colours.map(glowSprite);
  const core = glowSprite("255,255,255");
  const timed = lights.map(light => ({
    ...light,
    image: sprites[light.colour % sprites.length],
    pace: random(0.8, 2.4),
    phase: random(0, 6.3),
  }));
  return (ctx, t) => {
    for (const l of timed) {
      const level = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * l.pace + l.phase));
      stamp(ctx, l.image, l.x, l.y, size, level);
      stamp(ctx, core, l.x, l.y, size * 0.3, level);
    }
  };
}
