"use client";

import { useCallback, useEffect, useState } from "react";
import { DARK_QUERY, THEME_KEY } from "@/lib/themeScript";

export type Theme = "light" | "dark";

/** The saved choice, or else whatever the phone itself is set to. */
function preferredTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage?.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.(DARK_QUERY)?.matches ? "dark" : "light";
}

/** Applies the theme to the page for as long as the component is mounted. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(preferredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  // Follow the phone switching, e.g. at sunset, unless a choice is saved
  useEffect(() => {
    const query = window.matchMedia?.(DARK_QUERY);
    const update = () => setTheme(preferredTheme());
    query?.addEventListener?.("change", update);
    return () => query?.removeEventListener?.("change", update);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    window.localStorage?.setItem(THEME_KEY, next);
    setTheme(next);
  }, [theme]);

  return { theme, toggleTheme };
}
