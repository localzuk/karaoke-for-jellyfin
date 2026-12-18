import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Socket } from "socket.io-client";
import { TVGameScreen } from "@/components/tv/game/TVGameScreen";
import { fakeSocket, makeGame, OPTIONS, player } from "./fakes";

vi.mock("@/components/tv/QRCode", () => ({
  QRCode: ({ size }: { size: number }) => <div data-testid={`qr-${size}`} />,
}));

describe("TVGameScreen", () => {
  let socket: ReturnType<typeof fakeSocket>;
  const show = (state: Parameters<typeof makeGame>[0]) => {
    render(
      <TVGameScreen
        socket={socket as unknown as Socket}
        isConnected
        backgroundScene={null}
      />
    );
    act(() => socket.fire("game-state", makeGame(state)));
  };

  beforeEach(() => {
    socket = fakeSocket();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  });
  afterEach(() => void vi.restoreAllMocks());

  it("shows a big code to join with and who has joined", () => {
    show({ players: [player("Ann"), player("Bob")] });
    expect(screen.getByTestId("qr-300")).toBeInTheDocument();
    expect(screen.getByText("Players (2)")).toBeInTheDocument();
    expect(screen.queryByText("Scan to join")).not.toBeInTheDocument();
  });

  it("says when nobody has joined, and when songs are being picked", () => {
    show({ phase: "starting" });
    expect(screen.getByText("Nobody has joined yet")).toBeInTheDocument();
    expect(screen.getByText("Picking the songs...")).toBeInTheDocument();
  });

  it("counts down to a round", () => {
    show({ phase: "countdown", round: 2, remainingMs: 3500, totalMs: 4000 });
    expect(screen.getByText("Round 2 of 5")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Get ready to listen...")).toBeInTheDocument();
    expect(screen.getByText("Scan to join")).toBeInTheDocument();
  });

  it("asks a lyrics question with eight songs", () => {
    show({
      phase: "question",
      kind: "lyrics",
      round: 1,
      remainingMs: 3000,
      totalMs: 20000,
      lyric: "A line to guess",
      options: OPTIONS,
      players: [player("Ann", 0, { answered: true }), player("Bob")],
    });
    expect(screen.getByText(/A line to guess/)).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    expect(screen.getByText("1 of 2 answered")).toBeInTheDocument();
    expect(screen.getByTestId("game-timer")).toHaveTextContent("3");
  });

  it("plays an intro while nobody watches", () => {
    show({
      phase: "question",
      options: OPTIONS,
      audio: { songId: "s1", from: 0, until: 10, playing: true },
    });
    expect(screen.getByText("Listen...")).toBeInTheDocument();
    expect(screen.getByText("Scan the code to play along")).toBeInTheDocument();
    expect(screen.getByTestId("game-audio")).toHaveAttribute(
      "src",
      "/api/stream/s1"
    );
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
  });

  it("shows the answer and the scores", () => {
    const answer = {
      index: 0,
      title: "The Song",
      artist: "The Band",
      album: "The Album",
      imageUrl: "/art.jpg",
    };
    show({
      phase: "reveal",
      round: 1,
      answer,
      players: [
        player("Ann", 900, { choice: 0, points: 900 }),
        player("Bob", 0, { choice: 3, points: 0 }),
      ],
    });
    expect(screen.getByText("The Song")).toBeInTheDocument();
    expect(screen.getByText("Got it: Ann")).toBeInTheDocument();
    expect(screen.getByText("+900")).toBeInTheDocument();
  });

  it("says when nobody got it, or nobody played", () => {
    const answer = { index: 0, title: "T", artist: "A", album: "" };
    show({ phase: "reveal", answer, players: [player("Ann")] });
    expect(screen.getByText("Nobody got it!")).toBeInTheDocument();
    act(() => socket.fire("game-state", makeGame({ phase: "reveal", answer })));
    expect(screen.getByText("Nobody played this round.")).toBeInTheDocument();
  });

  it("crowns the winners at the end", () => {
    show({
      phase: "final",
      players: ["Ann", "Bob", "Cat", "Dan"].map((name, i) =>
        player(name, 4000 - i * 1000)
      ),
    });
    expect(screen.getByText("🥇")).toBeInTheDocument();
    expect(screen.getByText("Dan")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    act(() => socket.fire("game-state", makeGame({ phase: "final" })));
    expect(screen.getByText("Nobody played this time.")).toBeInTheDocument();
  });

  it("ignores an answer with nothing to show", () => {
    show({ phase: "reveal" });
    expect(screen.queryByTestId("game-reveal")).not.toBeInTheDocument();
  });
});
