import type { Scene } from "./draw";
import { village } from "./village";
import { fairyLights } from "./fairyLights";
import { fireside } from "./fireside";
import { northernLights } from "./northernLights";
import { snowflakes } from "./snowflakes";
import { train } from "./train";
import { candles } from "./candles";
import { snowmen } from "./snowmen";
import { market } from "./market";
import { gingerbread } from "./gingerbread";

/** The plain background with glowing orbs; not a scene, just their absence. */
export const CLASSIC = "classic";

/** Every animated TV background. Add one here and the admin page offers it. */
export const SCENES: Scene[] = [
  village,
  fairyLights,
  fireside,
  northernLights,
  snowflakes,
  train,
  candles,
  snowmen,
  market,
  gingerbread,
];

export const findScene = (id: string | null) =>
  SCENES.find(scene => scene.id === id);
