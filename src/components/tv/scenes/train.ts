import {
  W,
  type Ctx,
  type Scene,
  randomFrom,
  fillSky,
  glow,
  disc,
  sprite,
  glowSprite,
  stamp,
  wrap,
  behindText,
} from "./draw";
import { fallingSnow } from "./particles";
import { hill, pine, mountains } from "./landscape";
import {
  TRAIN_LENGTH,
  CARRIAGE_WINDOWS,
  WHEELS,
  drawTrain,
} from "./trainEngine";

const TRACK = 566;
const SPEED = 62;
const PUFFS_A_SECOND = 2.5;

function viaduct(ctx: Ctx) {
  ctx.fillStyle = "#3a2c48";
  ctx.fillRect(0, TRACK - 8, W, 170);
  ctx.fillStyle = "#2a1c38";
  for (let x = -20; x < W; x += 110) {
    ctx.beginPath();
    ctx.arc(x + 55, TRACK + 62, 40, Math.PI, 0);
    ctx.lineTo(x + 95, 720);
    ctx.lineTo(x + 15, 720);
    ctx.fill();
  }
  ctx.fillStyle = "#8f86ad"; // snow along the edge
  ctx.fillRect(0, TRACK, W, 5);
  ctx.fillStyle = "#55436a";
  ctx.fillRect(0, TRACK + 5, W, 7);
}

function paint(ctx: Ctx) {
  fillSky(ctx, "#120d30", "#31194d", "#6b2f58", "#a3525a");
  const random = randomFrom(19);
  for (let i = 0; i < 90; i++) {
    disc(
      ctx,
      random(0, W),
      random(0, 260),
      random(0.5, 1.4),
      `rgba(255,235,220,${random(0.2, 0.7)})`
    );
  }
  glow(ctx, 1110, 500, 330, "255,170,110", 0.4); // where the sun went down
  mountains(ctx, 5, 560, 190, "#3d2352", "#7d5f8e");
  mountains(ctx, 23, 590, 120, "#2c1a42", "#5d4879");
  viaduct(ctx);
  hill(ctx, 672, 8, 2, "#6f6a98");
  for (const [x, y, h] of [
    [30, 690, 150],
    [118, 704, 105],
    [1170, 702, 110],
    [1250, 694, 155],
  ])
    pine(ctx, x, y, h);
}

function animate() {
  const train = sprite(TRAIN_LENGTH, drawTrain, 110);
  const snow = fallingSnow(130, 33);
  const warm = glowSprite("255,196,100");
  const puff = sprite(64, ctx => glow(ctx, 32, 32, 32, "228,216,236", 0.95));
  const frontAt = (t: number) => wrap(t * SPEED + 700, W + TRAIN_LENGTH + 60);
  return (ctx: Ctx, t: number) => {
    const front = frontAt(t);
    const back = front - TRAIN_LENGTH;
    // Each puff stays where the chimney was when it came out
    const newest = Math.floor(t * PUFFS_A_SECOND);
    for (let i = 0; i < 14; i++) {
      const born = (newest - i) / PUFFS_A_SECOND;
      const age = (t - born) / (14 / PUFFS_A_SECOND);
      const chimney = front - 41 - (t - born) * SPEED;
      if (age >= 0 && age < 1) {
        stamp(
          ctx,
          puff,
          chimney - age * 12,
          TRACK - 92 - age * 62,
          22 + age * 78,
          (1 - age) * 0.8 * behindText(chimney - age * 12)
        );
      }
    }
    ctx.drawImage(train, back, TRACK - 92);
    for (const x of CARRIAGE_WINDOWS)
      stamp(
        ctx,
        warm,
        back + x,
        TRACK - 45,
        44,
        0.4 + 0.08 * Math.sin(t * 3 + x)
      );
    stamp(ctx, warm, front + 4, TRACK - 42, 120, 0.5);
    ctx.strokeStyle = "#b9a7c9";
    ctx.lineWidth = 2;
    for (const [x, r] of WHEELS) {
      const turn = (t * SPEED) / r;
      ctx.beginPath();
      for (const a of [turn, turn + Math.PI / 2]) {
        ctx.moveTo(
          back + x - Math.cos(a) * r * 0.75,
          TRACK - r - Math.sin(a) * r * 0.75
        );
        ctx.lineTo(
          back + x + Math.cos(a) * r * 0.75,
          TRACK - r + Math.sin(a) * r * 0.75
        );
      }
      ctx.stroke();
    }
    snow(ctx, t);
  };
}

export const train: Scene = {
  id: "christmas-train",
  name: "Christmas train",
  paint,
  animate,
};
