import {
  type Ctx,
  type Scene,
  W,
  H,
  randomFrom,
  fillSky,
  glow,
  disc,
  glowSprite,
  stamp,
} from "./draw";
import { type Light, twinkling } from "./particles";

const COLOURS = [
  "255,70,70",
  "255,196,70",
  "70,220,120",
  "80,150,255",
  "255,110,210",
];

// Garlands hang from points along the top and down both sides, where there's no text
const SWAGS = [
  [-30, 40, 190, 26, 74],
  [190, 26, 430, -2, 30],
  [430, -2, 640, -8, 14],
  [640, -8, 850, -2, 14],
  [850, -2, 1090, 26, 30],
  [1090, 26, 1310, 40, 74],
];

const swagPoint = ([x1, y1, x2, y2, drop]: number[], f: number) => ({
  x: x1 + (x2 - x1) * f,
  y: y1 + (y2 - y1) * f + drop * 4 * f * (1 - f),
});

/** The light strings: along the garlands and hanging down the two sides. */
function layOutLights() {
  const garland: Light[] = [];
  SWAGS.forEach(swag => {
    const count = Math.round((swag[2] - swag[0]) / 34);
    for (let i = 0; i < count; i++) {
      const p = swagPoint(swag, (i + 0.5) / count);
      garland.push({ x: p.x, y: p.y + 8, colour: garland.length });
    }
  });
  const strings: Light[] = [];
  [18, 56, 94, 1186, 1224, 1262].forEach((x, s) => {
    const length = [600, 470, 340, 340, 470, 600][s];
    for (let y = 110; y < 110 + length; y += 34) {
      strings.push({
        x: x + Math.sin(y / 60 + s) * 5,
        y: y + (s % 2) * 15,
        colour: strings.length + s,
      });
    }
  });
  return { garland, strings };
}

function needles(ctx: Ctx) {
  const random = randomFrom(31);
  const greens = ["#0f3d26", "#17553a", "#1f6b45", "#0b2f1e"];
  ctx.lineWidth = 2;
  SWAGS.forEach(swag => {
    const steps = Math.round((swag[2] - swag[0]) * 6);
    for (let i = 0; i < steps; i++) {
      const p = swagPoint(swag, i / steps);
      const angle = random(0, Math.PI * 2);
      const length = random(8, 27);
      ctx.strokeStyle = greens[Math.floor(random(0, 3.99))];
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(
        p.x + Math.cos(angle) * length,
        p.y + Math.sin(angle) * length * 0.8
      );
      ctx.stroke();
    }
  });
}

function wires(ctx: Ctx, strings: Light[]) {
  ctx.strokeStyle = "#1c4a38";
  ctx.lineWidth = 1.5;
  strings.forEach((light, i) => {
    const next = strings[i + 1];
    if (!next || next.y < light.y) return; // the end of a string
    ctx.beginPath();
    ctx.moveTo(light.x, light.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
  });
}

function paint(ctx: Ctx) {
  fillSky(ctx, "#04130f", "#08231d", "#0c2f2a");
  glow(ctx, W / 2, H + 60, 640, "40,120,90", 0.35);
  const { garland, strings } = layOutLights();
  wires(ctx, strings);
  needles(ctx);
  [...garland, ...strings].forEach(l => {
    ctx.fillStyle = "#0a2a1c";
    ctx.fillRect(l.x - 3, l.y - 9, 6, 6);
    disc(ctx, l.x, l.y, 4.5, `rgba(${COLOURS[l.colour % COLOURS.length]},0.6)`);
  });
}

function animate() {
  const { garland, strings } = layOutLights();
  const lights = twinkling([...garland, ...strings], COLOURS, 46);
  const random = randomFrom(8);
  const sprites = COLOURS.map(glowSprite);
  // Out-of-focus lights floating far behind, mostly along the bottom
  const blurs = Array.from({ length: 26 }, (_, i) => ({
    x: random(0, W),
    y: H - random(0, 1) ** 2 * 420,
    size: random(90, 230),
    image: sprites[i % sprites.length],
    pace: random(0.15, 0.5),
    phase: random(0, 6.3),
  }));
  return (ctx: Ctx, t: number) => {
    for (const b of blurs) {
      const level =
        0.12 + 0.2 * (0.5 + 0.5 * Math.sin(t * b.pace * 2 + b.phase));
      stamp(
        ctx,
        b.image,
        b.x + Math.sin(t * b.pace + b.phase) * 30,
        b.y + Math.cos(t * b.pace) * 14,
        b.size,
        level
      );
    }
    lights(ctx, t);
  };
}

export const fairyLights: Scene = {
  id: "fairy-lights",
  name: "Fairy lights",
  paint,
  animate,
};
