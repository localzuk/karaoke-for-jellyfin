import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { GameAudioPlayer } from "@/components/tv/game/GameAudioPlayer";
import type { GameAudio } from "@/types";

describe("GameAudioPlayer", () => {
  let play: ReturnType<typeof vi.fn<() => Promise<void>>>;
  let pause: ReturnType<typeof vi.fn<() => void>>;
  beforeEach(() => {
    play = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    pause = vi.fn<() => void>();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
  });
  afterEach(() => void vi.restoreAllMocks());

  const audio = (extra: Partial<GameAudio> = {}): GameAudio => ({
    songId: "s1",
    from: 0,
    until: 10,
    playing: false,
    ...extra,
  });
  const element = () => screen.getByTestId("game-audio") as HTMLAudioElement;

  it("waits, plays, stops at the end of the intro and carries on", async () => {
    const { rerender } = render(<GameAudioPlayer audio={audio()} />);
    expect(pause).toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
    await act(async () =>
      rerender(<GameAudioPlayer audio={audio({ playing: true })} />)
    );
    expect(play).toHaveBeenCalledTimes(1);

    element().currentTime = 10.2;
    pause.mockClear();
    fireEvent.timeUpdate(element());
    expect(pause).toHaveBeenCalled();

    // News of someone answering doesn't start it again
    await act(async () =>
      rerender(<GameAudioPlayer audio={audio({ playing: true })} />)
    );
    expect(play).toHaveBeenCalledTimes(1);

    await act(async () =>
      rerender(
        <GameAudioPlayer audio={audio({ playing: true, until: null })} />
      )
    );
    expect(play).toHaveBeenCalledTimes(2);
    expect(element().currentTime).toBe(10.2);
  });

  it("starts a song from its line", () => {
    render(<GameAudioPlayer audio={audio({ from: 42, until: null })} />);
    expect(element().currentTime).toBe(42);
    pause.mockClear();
    fireEvent.timeUpdate(element());
    expect(pause).not.toHaveBeenCalled();
  });

  it("goes quiet when there is nothing to play", () => {
    render(<GameAudioPlayer audio={null} />);
    expect(element()).not.toHaveAttribute("src");
    expect(pause).toHaveBeenCalled();
  });

  it("asks for a click when the browser blocks the sound", async () => {
    play.mockRejectedValueOnce(new Error("NotAllowedError"));
    render(<GameAudioPlayer audio={audio({ playing: true })} />);
    const button = await screen.findByText("Click to turn the sound on");
    play.mockRejectedValueOnce(new Error("still no"));
    await act(async () => fireEvent.click(button));
    expect(
      await screen.findByText("Click to turn the sound on")
    ).toBeInTheDocument();
    await act(async () =>
      fireEvent.click(screen.getByText("Click to turn the sound on"))
    );
    expect(
      screen.queryByText("Click to turn the sound on")
    ).not.toBeInTheDocument();
  });
});
