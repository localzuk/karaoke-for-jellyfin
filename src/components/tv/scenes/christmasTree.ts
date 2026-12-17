// The tree in the cosy fireside scene, and the presents under it.
import type { Light } from "./particles";
import { type Ctx, disc, randomFrom, shape } from "./draw";

export const TREE = { x: 1125, top: 215, bottom: 640, half: 150 };

/** Half the tree's width at a height: 0 at the top to 1 at the bottom. */
const treeHalf = (f: number) => TREE.half * (f * 0.86 + ((f * 5) % 1) * 0.14);

/** Where the fairy lights sit, in rows across the tree. */
export function treeLights(): Light[] {
  const lights: Light[] = [];
  for (let row = 1; row < 11; row++) {
    const f = row / 11;
    const count = 2 + Math.floor(row * 0.8);
    for (let i = 0; i < count; i++) {
      const across = ((i + 0.5 + (row % 2) * 0.25) / count) * 2 - 1;
      lights.push({
        x: TREE.x + across * treeHalf(f) * 0.86,
        y: TREE.top + f * (TREE.bottom - TREE.top) + across * across * 12,
        colour: lights.length * 3 + row,
      });
    }
  }
  return lights;
}

export function tree(ctx: Ctx) {
  ctx.fillStyle = "#3b2114";
  ctx.fillRect(TREE.x - 13, TREE.bottom - 10, 26, 34);
  const random = randomFrom(17);
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4200; i++) {
    const f = Math.sqrt(random());
    const across = random(-1, 1);
    const x = TREE.x + across * treeHalf(f);
    const y = TREE.top + f * (TREE.bottom - TREE.top);
    ctx.strokeStyle = ["#0c3a22", "#125030", "#1a6640", "#0a2d1b"][i % 4];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + across * 14, y + random(6, 17));
    ctx.stroke();
  }
  for (let i = 0; i < 34; i++) {
    const f = 0.16 + ((i + 0.5) / 34) ** 0.7 * 0.76;
    const x = TREE.x + (((i * 0.618) % 1) * 1.6 - 0.8) * treeHalf(f);
    const y = TREE.top + f * (TREE.bottom - TREE.top);
    disc(ctx, x, y, 8, ["#b3262e", "#c8952f", "#7d8fb3"][i % 3]);
    disc(ctx, x - 3, y - 3, 2.2, "rgba(255,255,255,0.6)");
  }
  const star = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 9 : 23;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    return [TREE.x + Math.cos(a) * r, TREE.top - 6 + Math.sin(a) * r];
  });
  shape(ctx, "#ffd666", star);
}

export function present(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  box: string,
  ribbon: string
) {
  ctx.fillStyle = box;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = ribbon;
  ctx.fillRect(x + w / 2 - 5, y - h, 10, h);
  ctx.fillRect(x, y - h / 2 - 4, w, 8);
  shape(ctx, ribbon, [
    [x + w / 2, y - h],
    [x + w / 2 - 18, y - h - 15],
    [x + w / 2 - 20, y - h - 2],
    [x + w / 2 + 20, y - h - 2],
    [x + w / 2 + 18, y - h - 15],
  ]);
}
