"use client";

import { useState } from "react";
import type { ExcludedItem } from "@/types";
import type { LibrarySong, ListName, leftOut } from "@/lib/gameLibrary";
import type { ShownArtist } from "@/lib/gameLibraryFilter";
import { Opener, Tick } from "./GameMusicParts";

export type SetLeftOut = (
  list: ListName,
  item: ExcludedItem,
  out: boolean
) => void;
type Check = ReturnType<typeof leftOut>;
type ShownAlbum = ShownArtist["albums"][number];

const songs = (count: number) => (count === 1 ? "1 song" : `${count} songs`);

function SongRow(props: {
  song: LibrarySong;
  albumId: string;
  artist: string;
  parentOut: boolean;
  check: Check;
  onSet: SetLeftOut;
}) {
  const { song, albumId, artist, parentOut, check, onSet } = props;
  const itself = check.songItself(song.id);
  // Left out some other way, e.g. through another artist singing on it
  const blocked = parentOut || (!itself && check.song(song, albumId));
  return (
    <li className="pl-10">
      <Tick
        name={song.title}
        checked={!itself && !blocked}
        disabled={blocked}
        onChange={checked =>
          onSet(
            "songs",
            { id: song.id, name: song.title, detail: artist },
            !checked
          )
        }
      />
    </li>
  );
}

function AlbumRow(props: {
  shown: ShownAlbum;
  artist: string;
  artistOut: boolean;
  check: Check;
  onSet: SetLeftOut;
}) {
  const { shown, artist, artistOut, check, onSet } = props;
  const [open, setOpen] = useState(shown.open);
  const album = shown.item;
  const out = artistOut || check.album(album.id);
  return (
    <li className="pl-6">
      <div className="flex items-center">
        <Opener open={open} onClick={() => setOpen(!open)} />
        <Tick
          name={album.name}
          detail={songs(album.songs.length)}
          checked={!out}
          disabled={artistOut || !album.id}
          onChange={checked =>
            onSet(
              "albums",
              { id: album.id, name: album.name, detail: artist },
              !checked
            )
          }
        />
      </div>
      {open && (
        <ul>
          {shown.songs.map(song => (
            <SongRow
              key={song.id}
              {...{ song, artist, check, onSet }}
              albumId={album.id}
              parentOut={out}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function ArtistRow(props: {
  shown: ShownArtist;
  check: Check;
  onSet: SetLeftOut;
}) {
  const { shown, check, onSet } = props;
  const [open, setOpen] = useState(shown.open);
  const artist = shown.item;
  const out = check.artist(artist.id);
  const count = artist.albums.reduce((sum, a) => sum + a.songs.length, 0);
  return (
    <li className="border-b border-gray-100">
      <div className="flex items-center">
        <Opener open={open} onClick={() => setOpen(!open)} />
        <Tick
          name={artist.name}
          detail={songs(count)}
          checked={!out}
          disabled={!artist.id}
          onChange={checked =>
            onSet("artists", { id: artist.id, name: artist.name }, !checked)
          }
        />
      </div>
      {open && (
        <ul className="pb-1">
          {shown.albums.map(album => (
            <AlbumRow
              key={album.item.id}
              shown={album}
              artist={artist.name}
              artistOut={out}
              {...{ check, onSet }}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
