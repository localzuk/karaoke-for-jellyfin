import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AdminBackgroundSelector } from "@/components/mobile/admin/AdminBackgroundSelector";
import { SCENES } from "@/components/tv/scenes";
import type { TVBackgroundChoice } from "@/types";

describe("AdminBackgroundSelector", () => {
  const change = vi.fn();
  const show = (choice: TVBackgroundChoice | null) =>
    render(
      <AdminBackgroundSelector choice={choice} changeBackground={change} />
    );
  const tap = (id: string) =>
    fireEvent.click(screen.getByTestId(`background-${id}`));

  beforeEach(() => {
    change.mockClear();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });
  afterEach(() => void vi.restoreAllMocks());

  it("offers the scenes and the classic background, marking the chosen one", () => {
    show({ selected: ["snowflakes"], shuffle: false });
    expect(screen.getAllByRole("button")).toHaveLength(SCENES.length + 1);
    expect(screen.getByTestId("background-snowflakes")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByTestId("background-classic")).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("switches to the tapped background", () => {
    show({ selected: ["snowflakes"], shuffle: false });
    tap("fairy-lights");
    expect(change).toHaveBeenCalledWith({
      selected: ["fairy-lights"],
      shuffle: false,
    });
  });

  it("adds and removes backgrounds when shuffling", () => {
    show({ selected: ["snowflakes", "classic"], shuffle: true });
    expect(screen.getByText(/Shuffling 2/)).toBeInTheDocument();
    tap("fairy-lights");
    expect(change).toHaveBeenLastCalledWith({
      selected: ["snowflakes", "classic", "fairy-lights"],
      shuffle: true,
    });
    tap("classic");
    expect(change).toHaveBeenLastCalledWith({
      selected: ["snowflakes"],
      shuffle: true,
    });
  });

  it("never leaves the shuffle empty", () => {
    const choice = { selected: ["snowflakes"], shuffle: true };
    show(choice);
    expect(screen.getByText(/Tap more/)).toBeInTheDocument();
    tap("snowflakes");
    expect(change).toHaveBeenCalledWith(choice);
  });

  it("turns shuffle on and off", () => {
    show({ selected: ["snowflakes"], shuffle: false });
    fireEvent.click(screen.getByRole("switch"));
    expect(change).toHaveBeenCalledWith({
      selected: ["snowflakes"],
      shuffle: true,
    });
  });

  it("waits for the server", () => {
    show(null);
    expect(screen.getByText("Connecting...")).toBeInTheDocument();
    expect(screen.getByRole("switch")).toBeDisabled();
  });
});
