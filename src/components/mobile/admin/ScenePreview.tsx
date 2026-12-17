"use client";

import { useEffect, useRef } from "react";
import { W, H, type Scene } from "@/components/tv/scenes/draw";

const WIDTH = 320;
const HEIGHT = (WIDTH * H) / W;
/** A moment that looks good in every scene. */
const PREVIEW_AT = 35;

/** A still picture of a scene, drawn by the scene itself. */
export function ScenePreview({ scene }: { scene: Scene }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(WIDTH / W, 0, 0, HEIGHT / H, 0, 0);
    scene.paint(ctx);
    scene.animate()(ctx, PREVIEW_AT);
  }, [scene]);

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      className="w-full aspect-video"
    />
  );
}
