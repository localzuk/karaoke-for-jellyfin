import { describe, it, expect, beforeEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Socket } from "socket.io-client";
import { PhoneGame } from "@/components/mobile/game/PhoneGame";
import { fakeSocket, makeGame, OPTIONS, player } from "./fakes";

describe("PhoneGame", () => {
  let socket: ReturnType<typeof fakeSocket>;
  const show = (isConnected = true) =>
    render(
      <PhoneGame
        socket={socket as unknown as Socket}
        isConnected={isConnected}
        userName=" Ann "
      />
    );
  const state = (overrides: Parameters<typeof makeGame>[0]) =>
    act(() => socket.fire("game-state", makeGame(overrides)));

  beforeEach(() => {
    socket = fakeSocket();
  });

  it("joins the game and waits for it to start", () => {
    show();
    expect(socket.emit).toHaveBeenCalledWith("game-join", { name: "Ann" });
    expect(screen.getByText("You're in!")).toBeInTheDocument();
    state({ players: [player("Ann")] });
    expect(screen.getByText(/1 player so far/)).toBeInTheDocument();
    state({ phase: "starting", players: [player("Ann"), player("Bob")] });
    expect(screen.getByText(/about to start/)).toBeInTheDocument();
    expect(screen.getByText(/2 players so far/)).toBeInTheDocument();
  });

  it("only joins once connected", () => {
    show(false);
    expect(socket.emit).not.toHaveBeenCalledWith(
      "game-join",
      expect.anything()
    );
  });

  it("explains the round, then takes one answer", () => {
    show();
    state({ phase: "countdown", kind: "lyrics", round: 1 });
    expect(screen.getByText("Get ready!")).toBeInTheDocument();
    expect(screen.getByText(/Read the line on the TV/)).toBeInTheDocument();

    state({
      phase: "question",
      round: 1,
      remainingMs: 9500,
      options: OPTIONS,
      players: [player("Ann")],
    });
    expect(screen.getByText(/Round 1 of 5 · 10s/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("game-option-3"));
    expect(socket.emit).toHaveBeenCalledWith("game-answer", {
      round: 1,
      choice: 3,
    });
    expect(screen.getByText(/Locked in/)).toBeInTheDocument();
    expect(screen.getByTestId("game-option-0")).toBeDisabled();
  });

  it("remembers an answer given before a reload", () => {
    show();
    state({
      phase: "question",
      round: 2,
      options: OPTIONS,
      players: [player("Ann", 0, { answered: true })],
    });
    expect(screen.getByTestId("game-option-0")).toBeDisabled();
  });

  it("says how the round went", () => {
    show();
    const answer = {
      index: 2,
      title: "The Song",
      artist: "The Band",
      album: "",
    };
    state({
      phase: "reveal",
      round: 1,
      answer,
      players: [player("Ann", 950, { choice: 2, points: 950 }), player("Bob")],
    });
    expect(screen.getByText("Correct! +950")).toBeInTheDocument();
    expect(screen.getByText("1st")).toBeInTheDocument();
    state({
      phase: "reveal",
      round: 2,
      answer,
      players: [player("Bob", 900), player("Ann", 0, { choice: 1, points: 0 })],
    });
    expect(screen.getByText("Not this time")).toBeInTheDocument();
    state({ phase: "reveal", answer, players: [player("Ann")] });
    expect(screen.getByText("Too slow!")).toBeInTheDocument();
  });

  it("gives the final place", () => {
    show();
    state({
      phase: "final",
      players: [player("Bob", 2000), player("Ann", 1000)],
    });
    expect(screen.getByText("Game over!")).toBeInTheDocument();
    expect(screen.getByText(/You finished/)).toBeInTheDocument();
    expect(screen.getByText("2nd")).toBeInTheDocument();
    state({ phase: "final", players: [] });
    expect(screen.queryByText(/You finished/)).not.toBeInTheDocument();
  });
});
