"use client";

import { useEffect, useRef } from "react";
import { findScene } from "@/components/tv/scenes";
import { Scene, W, H } from "@/components/tv/scenes/draw";

/** Smooth enough for snow, and leaves a small projector time for the rest. */
const FRAME_MS = 1000 / 30;
/** The still part is drawn at 1920x1080, as it costs nothing once painted. */
const STILL_SCALE = 1.5;

function startScene(
  scene: Scene,
  still: HTMLCanvasElement,
  moving: HTMLCanvasElement
) {
  const stillCtx = still.getContext("2d");
  const ctx = moving.getContext("2d");
  if (!stillCtx || !ctx) return;

  stillCtx.setTransform(STILL_SCALE, 0, 0, STILL_SCALE, 0, 0);
  scene.paint(stillCtx);

  const drawFrame = scene.animate();
  let last = -Infinity;
  let request = 0;
  const loop = (now: number) => {
    request = requestAnimationFrame(loop);
    if (now - last < FRAME_MS - 4) return;
    last = now;
    ctx.clearRect(0, 0, W, H);
    drawFrame(ctx, now / 1000);
  };
  request = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(request);
}

/**
 * The chosen scene, full screen behind everything else on the TV page. The
 * dark layer over it and the rules for .tv-scene in globals.css keep the text
 * readable on every scene.
 */
export function TVBackground({ sceneId }: { sceneId: string | null }) {
  const stillRef = useRef<HTMLCanvasElement>(null);
  const movingRef = useRef<HTMLCanvasElement>(null);
  const scene = findScene(sceneId);

  useEffect(() => {
    if (!scene || !stillRef.current || !movingRef.current) return;
    return startScene(scene, stillRef.current, movingRef.current);
  }, [scene]);

  if (!scene) return null;

  return (
    <div
      key={scene.id}
      data-testid="tv-scene"
      data-scene={scene.id}
      aria-hidden="true"
      className="tv-scene"
    >
      <canvas ref={stillRef} width={W * STILL_SCALE} height={H * STILL_SCALE} />
      <canvas ref={movingRef} width={W} height={H} />
      <div className="tv-scene-shade" />
    </div>
  );
}
