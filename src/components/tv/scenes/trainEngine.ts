// The steam train, facing right. Wheels and lights are drawn by the scene.
import { type Ctx, disc, shape } from "./draw";

export const TRAIN_LENGTH = 620;
const RAIL = 92; // height of the rails in the picture
const CARRIAGES = [4, 140, 276];
const COLOURS = ["#7d1f2b", "#1f5a3c", "#7d1f2b"];

export const CARRIAGE_WINDOWS = CARRIAGES.flatMap(x =>
  [22, 50, 78, 106].map(w => x + w)
);

/** x and radius of every wheel */
export const WHEELS: [number, number][] = [
  ...CARRIAGES.flatMap((x): [number, number][] => [
    [x + 24, 9],
    [x + 104, 9],
  ]),
  [426, 9],
  [460, 9],
  [500, 14],
  [534, 14],
  [572, 14],
  [600, 8],
];

function carriage(ctx: Ctx, x: number, colour: string) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, RAIL - 64, 128, 50);
  ctx.fillStyle = "#d3a94f";
  ctx.fillRect(x, RAIL - 30, 128, 3);
  ctx.fillStyle = "#dcae5e";
  for (const w of [12, 40, 68, 96]) ctx.fillRect(x + w, RAIL - 57, 20, 20);
  ctx.fillStyle = "#2a1c26";
  ctx.fillRect(x - 4, RAIL - 70, 136, 7);
  ctx.fillStyle = "#b9b3d1"; // snow on the roof
  ctx.fillRect(x - 2, RAIL - 74, 132, 5);
  ctx.fillStyle = "#1a1220";
  ctx.fillRect(x + 4, RAIL - 14, 120, 5);
  ctx.fillRect(x + 126, RAIL - 18, 14, 4);
}

function tender(ctx: Ctx) {
  ctx.fillStyle = "#16402c";
  ctx.fillRect(412, RAIL - 46, 62, 33);
  // Presents instead of coal
  const presents: [number, number, number, string][] = [
    [416, 16, 18, "#b5303a"],
    [434, 18, 24, "#d3a94f"],
    [454, 16, 16, "#3b6ca8"],
  ];
  for (const [x, w, h, colour] of presents) {
    ctx.fillStyle = colour;
    ctx.fillRect(x, RAIL - 46 - h, w, h);
    ctx.fillStyle = "#efe3cf";
    ctx.fillRect(x + w / 2 - 1.5, RAIL - 46 - h, 3, h);
  }
  ctx.fillStyle = "#1a1220";
  ctx.fillRect(408, RAIL - 16, 74, 4);
}

function engine(ctx: Ctx) {
  ctx.fillStyle = "#9c2531"; // cab
  ctx.fillRect(482, RAIL - 72, 44, 58);
  ctx.fillStyle = "#dcae5e";
  ctx.fillRect(491, RAIL - 63, 24, 20);
  ctx.fillStyle = "#2a1c26";
  ctx.fillRect(476, RAIL - 78, 56, 7);
  ctx.fillStyle = "#b9b3d1";
  ctx.fillRect(478, RAIL - 82, 52, 5);
  ctx.fillStyle = "#1c4a34"; // boiler
  ctx.fillRect(526, RAIL - 54, 72, 34);
  ctx.beginPath();
  ctx.arc(598, RAIL - 37, 17, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = "#d3a94f";
  for (const x of [540, 562, 592]) ctx.fillRect(x, RAIL - 54, 3, 34);
  disc(ctx, 553, RAIL - 55, 8, "#d3a94f");
  shape(ctx, "#1a1220", [
    [572, RAIL - 52],
    [574, RAIL - 78],
    [568, RAIL - 88],
    [592, RAIL - 88],
    [586, RAIL - 78],
    [588, RAIL - 52],
  ]);
  ctx.fillStyle = "#9c2531";
  ctx.fillRect(482, RAIL - 20, 122, 7);
  shape(ctx, "#d3a94f", [
    [600, RAIL - 18],
    [618, RAIL - 2],
    [600, RAIL - 2],
  ]);
  disc(ctx, 612, RAIL - 42, 5, "#ecd08e");
  // A wreath on the front
  disc(ctx, 600, RAIL - 37, 10, "#2f7a48");
  disc(ctx, 600, RAIL - 37, 5, "#1c4a34");
  disc(ctx, 600, RAIL - 28, 2.5, "#d8343f");
}

export function drawTrain(ctx: Ctx) {
  CARRIAGES.forEach((x, i) => carriage(ctx, x, COLOURS[i]));
  tender(ctx);
  engine(ctx);
  for (const [x, r] of WHEELS) {
    disc(ctx, x, RAIL - r, r, "#1a1220");
    disc(ctx, x, RAIL - r, r * 0.78, "#5a2430");
  }
}
