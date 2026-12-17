// The glowing curtains of the northern lights.
import { type Ctx, W, sprite } from "./draw";

const SHRINK = 16;

export function aurora() {
  const strip = (colour: string, top: string) =>
    sprite(64, ctx => {
      const fade = ctx.createLinearGradient(0, 0, 0, 64);
      fade.addColorStop(0, `rgba(${top},0)`);
      fade.addColorStop(0.45, `rgba(${top},0.35)`);
      fade.addColorStop(0.86, `rgba(${colour},0.8)`);
      fade.addColorStop(1, `rgba(${colour},0)`);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 64, 64);
    });
  const curtains = [
    {
      image: strip("60,235,160", "110,80,220"),
      y: 400,
      height: 330,
      speed: 0.1,
      phase: 0,
    },
    {
      image: strip("50,200,210", "190,70,200"),
      y: 290,
      height: 260,
      speed: 0.14,
      phase: 2.5,
    },
  ];
  // Drawn small and then enlarged, which blends the strips into soft curtains
  const small = document.createElement("canvas");
  small.width = W / SHRINK;
  small.height = 480 / SHRINK;
  const ctx = small.getContext("2d");
  return (target: Ctx, t: number) => {
    if (!ctx) return;
    ctx.setTransform(1 / SHRINK, 0, 0, 1 / SHRINK, 0, 0);
    ctx.clearRect(0, 0, W, 480);
    for (const c of curtains) {
      for (let x = 0; x < W; x += SHRINK) {
        const wave =
          Math.sin(x / 210 + t * c.speed * 2 + c.phase) * 46 +
          Math.sin(x / 83 - t * c.speed * 3) * 15;
        const ray =
          0.5 +
          0.5 * Math.sin(x / 31 + t * 0.5 + Math.sin(x / 57 - t * 0.3) * 2);
        const patch = 0.5 + 0.5 * Math.sin(x / 260 - t * c.speed + c.phase);
        const height = c.height * (0.7 + ray * 0.3);
        ctx.globalAlpha = (0.2 + 0.45 * ray) * (0.35 + 0.65 * patch);
        ctx.drawImage(c.image, x, c.y + wave - height, SHRINK, height);
      }
    }
    target.drawImage(small, 0, 0, W, 480);
  };
}
