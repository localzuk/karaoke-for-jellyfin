"use client";

import { useEffect, useRef, useState } from "react";
import type { GameAudio } from "@/types";

/** True once an intro has played as far as it should. */
const pastEnd = (element: HTMLAudioElement, audio: GameAudio | null) =>
  audio?.until != null && element.currentTime >= audio.until;

/**
 * Moves the player to where the game wants it, then starts or stops it. It
 * only moves when the song or start changes, so an intro carries on from
 * wherever it got to once the answer is shown.
 */
function steer(
  element: HTMLAudioElement,
  audio: GameAudio | null,
  placed: { current: string }
): Promise<void> | null {
  const place = audio ? `${audio.songId}@${audio.from}` : "";
  if (audio && place !== placed.current) element.currentTime = audio.from;
  placed.current = place;
  if (!audio?.playing || pastEnd(element, audio)) {
    element.pause();
    return null;
  }
  return element.play();
}

/** Plays the game's music on the TV: an intro, then the rest of the song. */
export function GameAudioPlayer({ audio }: { audio: GameAudio | null }) {
  const ref = useRef<HTMLAudioElement>(null);
  /** The song and start the player last moved to. */
  const placed = useRef("");
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    steer(ref.current, audio, placed)?.then(
      () => setBlocked(false),
      () => setBlocked(true)
    );
  }, [audio]);

  const stopAtEnd = () => {
    if (ref.current && pastEnd(ref.current, audio)) ref.current.pause();
  };

  return (
    <>
      <audio
        ref={ref}
        data-testid="game-audio"
        src={audio ? `/api/stream/${audio.songId}` : undefined}
        preload="auto"
        onTimeUpdate={stopAtEnd}
      />
      {blocked && (
        <button
          onClick={() => {
            setBlocked(false);
            ref.current?.play().catch(() => setBlocked(true));
          }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-purple-600 px-6 py-3 text-lg font-semibold text-white"
        >
          Click to turn the sound on
        </button>
      )}
    </>
  );
}
