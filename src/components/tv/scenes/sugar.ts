import { W, H, type Frame, randomFrom, wrap, behindText } from "./draw";

/** Sugar and hundreds-and-thousands, falling where other scenes have snow. */
export function fallingSugar(count: number, seed: number): Frame {
  const random = randomFrom(seed);
  const colours = ["#ffffff", "#ffb3cc", "#a9e5dc", "#ffe0a0"];
  const sugar = Array.from({ length: count }, (_, i) => ({
    x: random(0, W),
    y: random(0, H),
    size: random(1.5, 3.6),
    long: i % 3 === 0,
    speed: random(18, 52),
    sway: random(6, 22),
    pace: random(0.4, 1.1),
    phase: random(0, 6.3),
    colour: colours[i % 4],
  }));
  return (ctx, t) => {
    for (const g of sugar) {
      ctx.save();
      const x = wrap(g.x + Math.sin(t * g.pace + g.phase) * g.sway, W);
      ctx.translate(x, wrap(g.y + g.speed * t, H + 20) - 10);
      ctx.rotate(t * g.pace + g.phase);
      ctx.globalAlpha = 0.8 * behindText(x);
      ctx.fillStyle = g.colour;
      ctx.fillRect(
        -g.size / 2,
        -g.size / 2,
        g.long ? g.size * 2.6 : g.size,
        g.size
      );
      ctx.restore();
    }
  };
}
