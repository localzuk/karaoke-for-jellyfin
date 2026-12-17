import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createTVBackground,
  registerTVBackground,
} from "../../server/tv-background";

const CLASSIC = { selected: ["classic"], shuffle: false };

function fakeSettings(values: Record<string, unknown> = {}) {
  return {
    get: (key: string) => values[key],
    set: (key: string, value: unknown) => {
      values[key] = value;
    },
  };
}

describe("TV background", () => {
  it("starts with the classic background, also when the file holds nonsense", () => {
    expect(createTVBackground({ settings: fakeSettings() }).get()).toEqual(
      CLASSIC
    );
    const settings = fakeSettings({ tvBackground: { selected: "oops" } });
    expect(createTVBackground({ settings }).get()).toEqual(CLASSIC);
  });

  it("remembers a shuffled selection without repeats", () => {
    const settings = fakeSettings();
    createTVBackground({ settings }).set({
      selected: ["a-b", "c", "a-b"],
      shuffle: true,
    });
    expect(createTVBackground({ settings }).get()).toEqual({
      selected: ["a-b", "c"],
      shuffle: true,
    });
  });

  it("keeps only one when not shuffling", () => {
    const background = createTVBackground({ settings: fakeSettings() });
    background.set({ selected: ["a", "b"], shuffle: false });
    expect(background.get()).toEqual({ selected: ["a"], shuffle: false });
  });

  it.each([undefined, null, {}, { selected: [] }, { selected: ["<b>", 5] }])(
    "rejects %j",
    choice => {
      const background = createTVBackground({ settings: fakeSettings() });
      expect(background.set(choice)).toBe(false);
      expect(background.get()).toEqual(CLASSIC);
    }
  );
});

describe("registerTVBackground", () => {
  const choice = { selected: ["snowflakes"], shuffle: false };
  let handlers: Record<string, (data?: unknown) => void>;
  let socket: { emit: ReturnType<typeof vi.fn>; on: unknown };
  let io: { emit: ReturnType<typeof vi.fn> };

  const connect = (inSession: boolean) =>
    registerTVBackground({
      io,
      socket,
      tvBackground: createTVBackground({ settings: fakeSettings() }),
      isInSession: () => inSession,
    });

  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    handlers = {};
    io = { emit: vi.fn() };
    socket = {
      emit: vi.fn(),
      on: (event: string, handler: () => void) => {
        handlers[event] = handler;
      },
    };
  });

  it("tells a client on connecting and when asked", () => {
    connect(false);
    handlers["get-tv-background"]();
    expect(socket.emit.mock.calls).toEqual([
      ["tv-background-changed", CLASSIC],
      ["tv-background-changed", CLASSIC],
    ]);
  });

  it("tells everyone about a change", () => {
    connect(true);
    handlers["set-tv-background"](choice);
    expect(io.emit).toHaveBeenCalledWith("tv-background-changed", choice);
  });

  it("ignores invalid choices and people who haven't joined", () => {
    connect(true);
    handlers["set-tv-background"]({ selected: [] });
    connect(false);
    handlers["set-tv-background"](choice);
    expect(io.emit).not.toHaveBeenCalled();
    expect(socket.emit).toHaveBeenCalledWith(
      "error",
      expect.objectContaining({ code: "NOT_IN_SESSION" })
    );
  });
});
