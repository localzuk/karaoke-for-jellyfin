import { describe, it, expect, vi } from "vitest";
import {
  aheadOfWaitingPlaylistSong,
  cleanChoice,
  createJukeboxPlaylist,
  removeWaitingPlaylistSongs,
} from "../../server/jukebox-playlist";
import { registerJukeboxPlaylist } from "../../server/jukebox-playlist-socket";
import { AUTOPLAY_SOURCE_ID } from "../../server/autoplay-playlist";

const ID = "d13b9d25052c73929678a4159df85844";
const OTHER = "a".repeat(32);
const SONGS = ["one", "two", "three"].map(id => ({ id, title: id }));

type Item = {
  status: string;
  addedByUserId?: string;
  mediaItem: { id: string };
};
type Session = { queue: Item[]; currentSong: Item | null };

function setup(songs = SONGS) {
  const store: Record<string, unknown> = {};
  const settings = {
    get: (key: string) => store[key],
    set: (key: string, value: unknown) => {
      store[key] = value;
    },
  };
  const fetchPlaylistSongs = vi.fn(async () => ({ songs }));
  const log = vi.fn();
  const jukebox = createJukeboxPlaylist({
    settings,
    fetchPlaylistSongs,
    random: () => 0,
    log,
  });
  const session: Session = { queue: [], currentSong: null };
  // Plays the waiting song to the end, as the TV would
  const play = async () => {
    const [item] = await jukebox.topUp(session);
    if (!item) return null;
    item.status = "completed";
    return item.mediaItem.id;
  };
  return { jukebox, session, fetchPlaylistSongs, log, store, play };
}

describe("cleanChoice", () => {
  it("keeps a sensible choice and turns down anything else", () => {
    expect(cleanChoice({ playlistId: ID, name: "", shuffle: 1 })).toEqual({
      playlistId: ID,
      name: "Playlist",
      shuffle: false,
      loop: false,
    });
    expect(cleanChoice({ playlistId: "../etc" })).toBeNull();
    expect(cleanChoice(null)).toBeNull();
    expect(cleanChoice({ playlistId: 5 })).toBeNull();
  });
});

describe("createJukeboxPlaylist", () => {
  it("does nothing until a playlist is chosen", async () => {
    const { jukebox, session } = setup();
    expect(jukebox.status()).toBeNull();
    expect(await jukebox.topUp(session)).toEqual([]);
    expect(jukebox.set({ playlistId: "nope" })).toBe(false);
  });

  it("plays the playlist in order, one song at a time, then stops", async () => {
    const { jukebox, session, play, fetchPlaylistSongs } = setup();
    jukebox.set({ playlistId: ID, name: "Christmas" });
    const first = await jukebox.topUp(session);
    expect(first[0]).toMatchObject({
      addedBy: "Christmas",
      addedByUserId: AUTOPLAY_SOURCE_ID,
      mediaItem: { id: "one" },
    });
    // Only one song waits at a time
    expect(await jukebox.topUp(session)).toEqual([]);
    first[0].status = "completed";
    expect(await play()).toBe("two");
    expect(jukebox.status()).toMatchObject({ played: 2, total: 3 });
    expect(await play()).toBe("three");
    expect(jukebox.status()?.finished).toBe(true);
    expect(await play()).toBeNull();
    expect(fetchPlaylistSongs).toHaveBeenCalledTimes(1);
    expect(fetchPlaylistSongs).toHaveBeenCalledWith(ID);
  });

  it("starts again at the end when it plays forever", async () => {
    const { jukebox, play } = setup();
    jukebox.set({ playlistId: ID, loop: true });
    const ids = [];
    for (let i = 0; i < 5; i++) ids.push(await play());
    expect(ids).toEqual(["one", "two", "three", "one", "two"]);
  });

  it("shuffles, and starts again when the order changes", async () => {
    const { jukebox, play } = setup();
    jukebox.set({ playlistId: ID, shuffle: true });
    expect(await play()).toBe("two");
    // Turning on looping carries on where it was
    jukebox.set({ playlistId: ID, shuffle: true, loop: true });
    expect(jukebox.status()?.played).toBe(1);
    jukebox.set({ playlistId: ID, shuffle: false, loop: true });
    expect(jukebox.status()?.played).toBe(0);
    expect(await play()).toBe("one");
    jukebox.set({ playlistId: OTHER, loop: true });
    expect(jukebox.status()).toMatchObject({ playlistId: OTHER, played: 0 });
    jukebox.restart();
    jukebox.set(null);
    expect(jukebox.status()).toBeNull();
  });

  it("waits while something is playing or queued", async () => {
    const { jukebox, session } = setup();
    jukebox.set({ playlistId: ID });
    const song = { status: "pending", mediaItem: { id: "x" } };
    session.queue.push(song);
    expect(await jukebox.topUp(session)).toEqual([]);
    song.status = "playing";
    session.currentSong = song;
    expect(await jukebox.topUp(session)).toEqual([]);
    expect(await jukebox.topUp(null as unknown as Session)).toEqual([]);
  });

  it("copes with an empty or unreadable playlist", async () => {
    const empty = setup([]);
    empty.jukebox.set({ playlistId: ID });
    expect(await empty.jukebox.topUp(empty.session)).toEqual([]);
    expect(empty.log).toHaveBeenCalledWith(
      expect.stringContaining("no playable songs")
    );
    const broken = setup();
    broken.fetchPlaylistSongs.mockRejectedValue(new Error("offline"));
    broken.jukebox.set({ playlistId: ID });
    expect(await broken.jukebox.topUp(broken.session)).toEqual([]);
    expect(broken.log).toHaveBeenCalledWith(
      expect.stringContaining("Couldn't read"),
      "offline"
    );
  });
});

describe("aheadOfWaitingPlaylistSong", () => {
  it("puts phone songs before the playlist's waiting song", () => {
    const queue = [
      { status: "playing", addedByUserId: AUTOPLAY_SOURCE_ID },
      { status: "pending", addedByUserId: "phone" },
      { status: "pending", addedByUserId: AUTOPLAY_SOURCE_ID },
    ];
    expect(aheadOfWaitingPlaylistSong(queue, 3)).toBe(2);
    expect(aheadOfWaitingPlaylistSong(queue, 1)).toBe(1);
    expect(aheadOfWaitingPlaylistSong(queue.slice(0, 2), 2)).toBe(2);
  });
});

describe("removeWaitingPlaylistSongs", () => {
  it("takes out only playlist songs that haven't started", () => {
    const session = {
      queue: [
        { status: "playing", addedByUserId: AUTOPLAY_SOURCE_ID },
        { status: "pending", addedByUserId: "phone" },
        { status: "pending", addedByUserId: AUTOPLAY_SOURCE_ID },
      ],
    };
    expect(removeWaitingPlaylistSongs(session)).toBe(true);
    expect(session.queue).toHaveLength(2);
    expect(session.queue[1]).toMatchObject({ position: 1 });
    expect(removeWaitingPlaylistSongs(session)).toBe(false);
    expect(removeWaitingPlaylistSongs(null)).toBe(false);
  });
});

describe("registerJukeboxPlaylist", () => {
  function connect(inSession = true) {
    const handlers: Record<string, (...args: unknown[]) => unknown> = {};
    const socket = {
      emit: vi.fn(),
      on: (event: string, fn: (...args: unknown[]) => unknown) => {
        handlers[event] = fn;
      },
    };
    const io = { emit: vi.fn() };
    const { jukebox } = setup();
    const onChange = vi.fn(async () => {});
    registerJukeboxPlaylist({
      io,
      socket,
      jukeboxPlaylist: jukebox,
      isInSession: () => inSession,
      onChange,
    });
    return { handlers, socket, io, jukebox, onChange };
  }

  it("tells the admin page, and lets the host change it", async () => {
    const { handlers, socket, io, onChange } = connect();
    expect(socket.emit).toHaveBeenCalledWith("jukebox-playlist", null);
    await handlers["set-jukebox-playlist"]({ playlistId: ID, name: "Xmas" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(io.emit).toHaveBeenCalledWith(
      "jukebox-playlist",
      expect.objectContaining({ playlistId: ID, name: "Xmas" })
    );
    await handlers["set-jukebox-playlist"]({ playlistId: "bad" });
    expect(onChange).toHaveBeenCalledTimes(1);
    await handlers["set-jukebox-playlist"](undefined);
    expect(io.emit).toHaveBeenLastCalledWith("jukebox-playlist", null);
    await handlers["restart-jukebox-playlist"]();
    expect(onChange).toHaveBeenCalledTimes(3);
    handlers["get-jukebox-playlist"]();
    expect(socket.emit).toHaveBeenLastCalledWith("jukebox-playlist", null);
  });

  it("turns away anyone not in the session", async () => {
    const { handlers, socket, onChange } = connect(false);
    await handlers["set-jukebox-playlist"]({ playlistId: ID });
    await handlers["restart-jukebox-playlist"]();
    expect(onChange).not.toHaveBeenCalled();
    expect(socket.emit).toHaveBeenLastCalledWith(
      "error",
      expect.objectContaining({ code: "NOT_IN_SESSION" })
    );
  });
});
