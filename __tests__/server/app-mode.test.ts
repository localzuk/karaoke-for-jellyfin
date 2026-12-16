import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { createAppMode, isStaleSongEnd } from "../../server/app-mode";

describe("app mode", () => {
  let dir: string;
  let file: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-mode-"));
    file = path.join(dir, "data", "settings.json");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it("starts in karaoke mode", () => {
    expect(createAppMode({ file }).get()).toBe("karaoke");
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("remembers the mode across restarts", () => {
    expect(createAppMode({ file }).set("jukebox")).toBe(true);
    expect(createAppMode({ file }).get()).toBe("jukebox");
  });

  it("rejects unknown modes", () => {
    const appMode = createAppMode({ file });
    expect(appMode.set("disco")).toBe(false);
    expect(appMode.set(undefined)).toBe(false);
    expect(appMode.get()).toBe("karaoke");
  });

  it("falls back to karaoke when the file is damaged", () => {
    fs.mkdirSync(path.dirname(file));
    fs.writeFileSync(file, "{nope");
    expect(createAppMode({ file }).get()).toBe("karaoke");
  });

  it("still switches when the file can't be saved", () => {
    fs.writeFileSync(path.join(dir, "data"), "a file, not a folder");
    const appMode = createAppMode({ file });
    expect(appMode.set("jukebox")).toBe(true);
    expect(appMode.get()).toBe("jukebox");
    expect(console.warn).toHaveBeenCalled();
  });
});

describe("isStaleSongEnd", () => {
  it("is true only when a different song is playing", () => {
    expect(isStaleSongEnd({ songId: "a" }, { id: "b" })).toBe(true);
    expect(isStaleSongEnd({ songId: "a" }, { id: "a" })).toBe(false);
  });

  it("trusts clients that don't say which song ended", () => {
    expect(isStaleSongEnd(undefined, { id: "b" })).toBe(false);
    expect(isStaleSongEnd({}, { id: "b" })).toBe(false);
  });
});
