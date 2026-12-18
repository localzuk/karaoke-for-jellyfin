import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { GameMusicPicker } from "@/components/mobile/admin/games/GameMusicPicker";
import type { GameExclusions } from "@/types";

const LIBRARY = [
  {
    id: "q",
    name: "Queen",
    albums: [
      {
        id: "ano",
        name: "A Night at the Opera",
        songs: [
          { id: "1", title: "Bohemian Rhapsody", artistIds: ["q"] },
          { id: "2", title: "Under Pressure", artistIds: ["q", "b"] },
        ],
      },
    ],
  },
  {
    id: "",
    name: "Unknown artist",
    albums: [
      {
        id: "",
        name: "Other songs",
        songs: [{ id: "3", title: "Loose", artistIds: [] }],
      },
    ],
  },
];
const NONE: GameExclusions = { artists: [], albums: [], songs: [] };

function Harness({ start = NONE, onChange = vi.fn(), onClose = vi.fn() }) {
  const [exclusions, setExclusions] = useState(start);
  return (
    <GameMusicPicker
      exclusions={exclusions}
      onChange={next => {
        onChange(next);
        setExclusions(next);
      }}
      onClose={onClose}
    />
  );
}

const reply = (body: unknown) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ json: async () => body }))
  );
const box = (name: string) =>
  within(screen.getByText(name, { exact: true }).closest("label")!).getByRole(
    "checkbox"
  );
const open = (name: string) =>
  fireEvent.click(
    within(screen.getByText(name, { exact: true }).closest("div")!).getByRole(
      "button"
    )
  );

describe("GameMusicPicker", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("ticks everything that can come up, and unticks to leave out", async () => {
    reply({ success: true, data: LIBRARY });
    const onChange = vi.fn();
    render(
      <Harness
        onChange={onChange}
        start={{ ...NONE, artists: [{ id: "b", name: "Bowie" }] }}
      />
    );
    expect(await screen.findByText("Queen")).toBeInTheDocument();
    expect(screen.getByText(/2 of 3 songs can come up/)).toBeInTheDocument();
    expect(box("Unknown artist")).toBeDisabled();

    open("Queen");
    open("A Night at the Opera");
    // Under Pressure is out because Bowie sings on it
    expect(box("Under Pressure")).not.toBeChecked();
    expect(box("Under Pressure")).toBeDisabled();

    fireEvent.click(box("Bohemian Rhapsody"));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        songs: [{ id: "1", name: "Bohemian Rhapsody", detail: "Queen" }],
      })
    );
    fireEvent.click(box("Bohemian Rhapsody"));
    expect(box("Bohemian Rhapsody")).toBeChecked();

    fireEvent.click(box("A Night at the Opera"));
    expect(box("Bohemian Rhapsody")).toBeDisabled();
    fireEvent.click(box("A Night at the Opera"));

    fireEvent.click(box("Queen"));
    expect(box("A Night at the Opera")).toBeDisabled();
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        artists: [
          { id: "b", name: "Bowie" },
          { id: "q", name: "Queen" },
        ],
      })
    );
    open("A Night at the Opera");
    expect(screen.queryByText("Bohemian Rhapsody")).not.toBeInTheDocument();
  });

  it("filters, and shows only what is left out", async () => {
    reply({ success: true, data: LIBRARY });
    render(
      <Harness
        start={{ ...NONE, songs: [{ id: "1", name: "Bohemian Rhapsody" }] }}
      />
    );
    await screen.findByText("Queen");
    fireEvent.change(screen.getByPlaceholderText(/Filter/), {
      target: { value: "loose" },
    });
    expect(screen.getByText("Loose")).toBeInTheDocument();
    expect(screen.queryByText("Queen")).not.toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/Filter/), {
      target: { value: "nothing like it" },
    });
    expect(screen.getByText("Nothing matches.")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Left out"));
    expect(screen.getByText("Bohemian Rhapsody")).toBeInTheDocument();
    expect(screen.queryByText("Under Pressure")).not.toBeInTheDocument();
    fireEvent.click(box("Bohemian Rhapsody"));
    expect(screen.getByText("Bohemian Rhapsody")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Everything"));
    fireEvent.click(screen.getByText("Left out"));
    expect(screen.getByText("Nothing is left out.")).toBeInTheDocument();
  });

  it("says when the library can't be read, and closes", async () => {
    reply({ success: false });
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    expect(await screen.findByText(/Couldn't read/)).toBeInTheDocument();
    fireEvent.click(screen.getByText("Done"));
    expect(onClose).toHaveBeenCalled();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      })
    );
    render(<Harness />);
    await waitFor(() =>
      expect(screen.getAllByText(/Couldn't read/)).toHaveLength(2)
    );
  });
});
