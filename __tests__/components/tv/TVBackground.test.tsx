import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { TVBackground } from "@/components/tv/TVBackground";
import { SCENES } from "@/components/tv/scenes";

/** Accepts any drawing, and notes coordinates that aren't real numbers. */
function fakeContext(bad: unknown[]) {
  const calls: string[] = [];
  const gradient = { addColorStop: () => {} };
  const ctx: Record<string, unknown> = new Proxy(
    {},
    {
      get: (target: Record<string, unknown>, name: string) => {
        if (name in target) return target[name];
        return (...args: unknown[]) => {
          calls.push(name);
          args.forEach(a => {
            if (a === undefined || Number.isNaN(a)) bad.push([name, ...args]);
          });
          return gradient;
        };
      },
    }
  );
  return { ctx, calls };
}

describe("TVBackground", () => {
  let frames: FrameRequestCallback[];
  let bad: unknown[];
  let drawn: string[];

  beforeEach(() => {
    frames = [];
    bad = [];
    const { ctx, calls } = fakeContext(bad);
    drawn = calls;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      ctx as never
    );
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      frames.push(callback)
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each(SCENES.map(scene => [scene.id]))("animates %s", id => {
    const { unmount } = render(<TVBackground sceneId={id} />);
    expect(screen.getByTestId("tv-scene")).toHaveAttribute("data-scene", id);

    // Several moments, so things that only happen now and then are covered
    for (const seconds of [1, 9, 20, 35, 5000]) {
      drawn.length = 0;
      frames.pop()?.(seconds * 1000);
      expect(drawn).toContain("drawImage");
    }
    expect(bad).toEqual([]);

    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });

  it("limits how often it draws", () => {
    render(<TVBackground sceneId="snowflakes" />);
    frames.pop()?.(1000);
    drawn.length = 0;
    frames.pop()?.(1016);
    expect(drawn).toEqual([]);
    frames.pop()?.(1034);
    expect(drawn).not.toEqual([]);
  });

  it("shows nothing for the plain background", () => {
    const { container } = render(<TVBackground sceneId={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("copes with a browser that can't draw", () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    render(<TVBackground sceneId="snowflakes" />);
    expect(frames).toEqual([]);
  });

  it("gives every scene its own valid name", () => {
    const ids = SCENES.map(scene => scene.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach(id => expect(id).toMatch(/^[a-z-]{1,40}$/)); // server's rule
  });
});
