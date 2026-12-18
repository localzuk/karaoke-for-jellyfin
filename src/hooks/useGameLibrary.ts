"use client";

import { useEffect, useState } from "react";
import type { LibraryArtist } from "@/lib/gameLibrary";

/** The music the games can use, read once; null while loading. */
export function useGameLibrary() {
  const [library, setLibrary] = useState<LibraryArtist[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    fetch("/api/game/library")
      .then(response => response.json())
      .then(body => {
        if (!current) return;
        if (body.success) setLibrary(body.data);
        else setFailed(true);
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, []);

  return { library, failed };
}
