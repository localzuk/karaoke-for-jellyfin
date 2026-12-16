import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AdminModeSelector } from "@/components/mobile/admin/AdminModeSelector";

describe("AdminModeSelector", () => {
  it("shows which mode is active", () => {
    render(<AdminModeSelector mode="jukebox" onModeChange={vi.fn()} />);
    expect(screen.getByTestId("mode-jukebox")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByTestId("mode-karaoke")).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.getByText(/straight to the next song/)).toBeInTheDocument();
  });

  it("asks for the mode that was tapped", () => {
    const onModeChange = vi.fn();
    render(<AdminModeSelector mode="karaoke" onModeChange={onModeChange} />);
    fireEvent.click(screen.getByTestId("mode-jukebox"));
    expect(onModeChange).toHaveBeenCalledWith("jukebox");
  });

  it("is disabled until the server reports the mode", () => {
    render(<AdminModeSelector mode={null} onModeChange={vi.fn()} />);
    expect(screen.getByTestId("mode-karaoke")).toBeDisabled();
    expect(screen.getByTestId("mode-jukebox")).toBeDisabled();
  });
});
