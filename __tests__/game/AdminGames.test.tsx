import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AdminGamesTab } from "@/components/mobile/admin/AdminGamesTab";
import type { GameControl } from "@/hooks/useGame";
import type { GameExclusions } from "@/types";
import { makeGame, player } from "./fakes";

const NONE: GameExclusions = { artists: [], albums: [], songs: [] };

function control(overrides: Partial<GameControl> = {}): GameControl {
  return {
    game: makeGame(),
    deadline: null,
    error: null,
    join: vi.fn(),
    answer: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    ...overrides,
  };
}

function show(
  game: GameControl,
  exclusions: GameExclusions | null = NONE,
  save = vi.fn()
) {
  render(
    <AdminGamesTab
      appMode="karaoke"
      onModeChange={vi.fn()}
      game={game}
      gameExclusions={{ exclusions, save }}
    />
  );
  return save;
}

describe("admin games tab", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("starts the chosen game with the chosen rounds", () => {
    const game = control();
    show(game);
    expect(screen.getByText(/pauses the songs/)).toBeInTheDocument();
    expect(screen.getByText(/No players yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("game-kind-lyrics"));
    fireEvent.click(screen.getByRole("button", { name: "15" }));
    fireEvent.click(screen.getByTestId("game-start"));
    expect(game.start).toHaveBeenCalledWith({ kind: "lyrics", rounds: 15 });
  });

  it("follows a game being played and stops it", () => {
    const game = control({
      game: makeGame({
        phase: "question",
        round: 2,
        players: [player("Ann", 1500), player("Bob", 0, { connected: false })],
      }),
    });
    show(game);
    expect(screen.getByText(/round 2 of 5/)).toBeInTheDocument();
    expect(screen.getByText("1,500")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("game-stop"));
    expect(game.stop).toHaveBeenCalled();
  });

  it("says when songs are being picked, why a game didn't start, and offers another", () => {
    show(control({ game: makeGame({ phase: "starting" }) }));
    expect(screen.getByText(/picking the songs/)).toBeInTheDocument();
  });

  it("offers to play again, and shows problems", () => {
    show(control({ game: makeGame({ phase: "final" }), error: "Too few" }));
    expect(screen.getByText("Play again")).toBeInTheDocument();
    expect(screen.getByText("Too few")).toBeInTheDocument();
  });

  it("sums up what is left out and opens the list", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {}))
    );
    show(control(), {
      artists: [{ id: "q", name: "Queen" }],
      albums: [],
      songs: [
        { id: "s", name: "Song" },
        { id: "t", name: "Tune" },
      ],
    });
    expect(
      screen.getByText("Left out: 1 artist, 2 songs.")
    ).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("choose-game-music"));
    expect(screen.getByText("Loading the music...")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Done"));
    expect(screen.queryByTestId("game-music-picker")).not.toBeInTheDocument();
  });

  it("says when all the music can come up", () => {
    show(control());
    expect(screen.getByText("All your music can come up.")).toBeInTheDocument();
  });

  it("waits for the server before showing the lists", () => {
    show(control({ game: null }), null);
    expect(screen.queryByTestId("game-exclusions")).not.toBeInTheDocument();
    expect(screen.getByTestId("game-start")).toBeDisabled();
  });
});
