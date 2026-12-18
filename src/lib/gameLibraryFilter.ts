import type { GameExclusions } from "@/types";
import {
  leftOut,
  type LibraryAlbum,
  type LibraryArtist,
  type LibrarySong,
} from "./gameLibrary";

/** An artist or album in the list, and whether to show what's inside. */
export interface Shown<T> {
  item: T;
  open: boolean;
}
export interface ShownArtist extends Shown<LibraryArtist> {
  albums: Array<Shown<LibraryAlbum> & { songs: LibrarySong[] }>;
}

const simple = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const whole = (artist: LibraryArtist): ShownArtist => ({
  item: artist,
  open: false,
  albums: artist.albums.map(album => ({
    item: album,
    open: false,
    songs: album.songs,
  })),
});

/**
 * Narrows the list down: to artists, albums and songs whose names match, or
 * to what's left out. An artist or album shown only for something inside it
 * starts open, so that can be seen.
 */
export function filterLibrary(
  library: LibraryArtist[],
  query: string,
  exclusions: GameExclusions | null
): ShownArtist[] {
  const wanted = simple(query.trim());
  const check = exclusions && leftOut(exclusions);
  const matchesName = (name: string) =>
    check ? false : simple(name).includes(wanted);
  const matchesSong = (song: LibrarySong) =>
    check ? check.songItself(song.id) : simple(song.title).includes(wanted);
  if (!wanted && !check) return library.map(whole);

  const shown: ShownArtist[] = [];
  for (const artist of library) {
    if (matchesName(artist.name) || check?.artist(artist.id)) {
      shown.push(whole(artist));
      continue;
    }
    const albums = artist.albums.flatMap(album => {
      if (matchesName(album.name) || check?.album(album.id)) {
        return [{ item: album, open: false, songs: album.songs }];
      }
      const songs = album.songs.filter(matchesSong);
      return songs.length > 0 ? [{ item: album, open: true, songs }] : [];
    });
    if (albums.length > 0) shown.push({ item: artist, open: true, albums });
  }
  return shown;
}
