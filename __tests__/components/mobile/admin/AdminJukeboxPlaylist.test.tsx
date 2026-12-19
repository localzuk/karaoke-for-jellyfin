import { describe, it, expect, vi, afterEach } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderHook } from "@testing-library/react";
import { AdminJukeboxPlaylist } from "@/components/mobile/admin/AdminJukeboxPlaylist";
import { useJukeboxPlaylist } from "@/hooks/useJukeboxPlaylist";
import type { JukeboxPlaylistStatus } from "@/types";
import type { Socket } from "socket.io-client";

const ID = "d13b9d25052c73929678a4159df85844";
const PLAYLISTS = [
  { jellyfinId: ID, name: "Christmas", trackCount: 137 },
  { jellyfinId: "b".repeat(32), name: "Party" },
];
const STATUS: JukeboxPlaylistStatus = {
  playlistId: ID,
  name: "Christmas",
  shuffle: false,
  loop: true,
  played: 12,
  total: 137,
  finished: false,
};

function show(status: JukeboxPlaylistStatus | null, body: unknown = PLAYLISTS) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ json: async () => ({ success: true, data: body }) }))
  );
  const control = { status, loaded: true, choose: vi.fn(), restart: vi.fn() };
  render(<AdminJukeboxPlaylist {...control} />);
  return control;
}

describe("AdminJukeboxPlaylist", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("chooses a playlist, which plays forever unless told otherwise", async () => {
    const { choose } = show(null);
    await screen.findByText("Party");
    expect(screen.getByRole("switch", { name: "Shuffle" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Playlist"), {
      target: { value: ID },
    });
    expect(choose).toHaveBeenCalledWith({
      playlistId: ID,
      name: "Christmas",
      shuffle: false,
      loop: true,
    });
    expect(screen.getByText("Christmas (137 songs)")).toBeInTheDocument();
  });

  it("shows how far it has got, and changes shuffle, looping and playlist", async () => {
    const { choose, restart } = show(STATUS);
    await screen.findByText("Party");
    expect(screen.getByTestId("jukebox-progress")).toHaveTextContent(
      "Song 12 of 137, then starts again."
    );
    fireEvent.click(screen.getByRole("switch", { name: "Shuffle" }));
    expect(choose).toHaveBeenLastCalledWith(
      expect.objectContaining({ shuffle: true, loop: true })
    );
    fireEvent.click(screen.getByRole("switch", { name: "Play forever" }));
    expect(choose).toHaveBeenLastCalledWith(
      expect.objectContaining({ shuffle: false, loop: false })
    );
    fireEvent.click(screen.getByText("Start again"));
    expect(restart).toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Playlist"), {
      target: { value: "" },
    });
    expect(choose).toHaveBeenLastCalledWith(null);
  });

  it("says when it has finished, or not started", async () => {
    show({ ...STATUS, loop: false, finished: true, played: 137 }, []);
    // A playlist no longer listed still shows by name
    expect(await screen.findByText("Christmas")).toBeInTheDocument();
    expect(
      screen.getByText("Reached the end of the playlist.")
    ).toBeInTheDocument();
    expect(screen.getByText("Play it again")).toBeInTheDocument();
  });

  it("waits for the playlist to be read", async () => {
    show({ ...STATUS, played: 0, total: 0 });
    expect(
      screen.getByText("Starts when the queue is empty.")
    ).toBeInTheDocument();
    expect(screen.queryByText("Start again")).not.toBeInTheDocument();
    await screen.findByText("Party");
  });

  it("copes with the playlists failing to load", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      })
    );
    render(
      <AdminJukeboxPlaylist
        status={null}
        loaded
        choose={vi.fn()}
        restart={vi.fn()}
      />
    );
    await waitFor(() =>
      expect(screen.getByText("No playlist")).toBeInTheDocument()
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ json: async () => ({ success: false }) }))
    );
    render(
      <AdminJukeboxPlaylist
        status={null}
        loaded
        choose={vi.fn()}
        restart={vi.fn()}
      />
    );
    await waitFor(() =>
      expect(screen.getAllByText("No playlist")).toHaveLength(2)
    );
  });
});

describe("useJukeboxPlaylist", () => {
  it("listens to the server and sends the host's changes", () => {
    const handlers: Record<string, (value: unknown) => void> = {};
    const socket = {
      on: vi.fn((event: string, fn: (value: unknown) => void) => {
        handlers[event] = fn;
      }),
      off: vi.fn(),
      emit: vi.fn(),
    } as unknown as Socket;
    const { result, unmount } = renderHook(() => useJukeboxPlaylist(socket));
    expect(result.current.loaded).toBe(false);
    expect(socket.emit).toHaveBeenCalledWith("get-jukebox-playlist");
    act(() => handlers["jukebox-playlist"](STATUS));
    expect(result.current).toMatchObject({ loaded: true, status: STATUS });
    result.current.choose(null);
    expect(socket.emit).toHaveBeenCalledWith("set-jukebox-playlist", null);
    result.current.restart();
    expect(socket.emit).toHaveBeenCalledWith("restart-jukebox-playlist");
    unmount();
    expect(socket.off).toHaveBeenCalled();
    renderHook(() => useJukeboxPlaylist(null));
  });
});
