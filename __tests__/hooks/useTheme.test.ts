import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTheme } from "@/hooks/useTheme";

describe("useTheme", () => {
  let store: Record<string, string>;
  let phoneIsDark: boolean;
  let phoneChanged: () => void;
  const shown = () => document.documentElement.dataset.theme;

  beforeEach(() => {
    store = {};
    phoneIsDark = false;
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => (store[key] = value),
    });
    vi.stubGlobal("matchMedia", () => ({
      matches: phoneIsDark,
      addEventListener: (_: string, fn: () => void) => (phoneChanged = fn),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => vi.unstubAllGlobals());

  it("follows the phone until a choice is made", () => {
    phoneIsDark = true;
    renderHook(() => useTheme());
    expect(shown()).toBe("dark");

    phoneIsDark = false;
    act(() => phoneChanged());
    expect(shown()).toBe("light");
  });

  it("saves the choice and keeps it when the phone changes", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    expect(shown()).toBe("dark");
    expect(store["karaoke-theme"]).toBe("dark");

    act(() => phoneChanged());
    expect(shown()).toBe("dark");
  });

  it("prefers a saved choice over the phone's setting", () => {
    phoneIsDark = true;
    store["karaoke-theme"] = "light";
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("light");
  });

  it("leaves other pages alone once the phone page is gone", () => {
    phoneIsDark = true;
    const { unmount } = renderHook(() => useTheme());
    unmount();
    expect(shown()).toBeUndefined();
  });
});
