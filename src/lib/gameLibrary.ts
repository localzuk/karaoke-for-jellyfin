import type { ExcludedItem, GameExclusions, GameSong } from "@/types";

export interface LibrarySong {
  id: string;
  title: string;
  artistIds: string[];
}
export interface LibraryAlbum {
  id: string;
  name: string;
  songs: LibrarySong[];
}
export interface LibraryArtist {
  id: string;
  name: string;
  albums: LibraryAlbum[];
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, undefined, { sensitivity: "base" });

/** The songs the games can use, by artist and album, in name order. */
export function buildGameLibrary(songs: GameSong[]): LibraryArtist[] {
  const artists = new Map<string, LibraryArtist>();
  for (const song of songs) {
    const artistId = song.artistIds[0] ?? "";
    if (!artists.has(artistId)) {
      const name = song.artistNames[0] || song.artist || "Unknown artist";
      artists.set(artistId, { id: artistId, name, albums: [] });
    }
    const albums = artists.get(artistId)!.albums;
    let album = albums.find(found => found.id === song.albumId);
    if (!album) {
      album = {
        id: song.albumId,
        name: song.album || "Other songs",
        songs: [],
      };
      albums.push(album);
    }
    album.songs.push({
      id: song.id,
      title: song.title,
      artistIds: song.artistIds,
    });
  }
  const sorted = [...artists.values()].sort(byName);
  for (const artist of sorted) artist.albums.sort(byName);
  return sorted;
}

export type ListName = keyof GameExclusions;

/** Ways to ask what the host has left out of the games. */
export function leftOut(exclusions: GameExclusions) {
  const ids = (list: ListName) =>
    new Set(exclusions[list].map(item => item.id));
  const artists = ids("artists");
  const albums = ids("albums");
  const songs = ids("songs");
  return {
    artist: (id: string) => artists.has(id),
    album: (id: string) => albums.has(id),
    /** Whether a song can't come up, by itself or through its album or artists. */
    song: (song: LibrarySong, albumId: string) =>
      songs.has(song.id) ||
      albums.has(albumId) ||
      song.artistIds.some(id => artists.has(id)),
    songItself: (id: string) => songs.has(id),
  };
}

/** Leaves something out of the games, or puts it back. */
export function setLeftOut(
  exclusions: GameExclusions,
  list: ListName,
  item: ExcludedItem,
  out: boolean
): GameExclusions {
  const others = exclusions[list].filter(found => found.id !== item.id);
  return { ...exclusions, [list]: out ? [...others, item] : others };
}

/** How many songs can come up, out of how many there are. */
export function countSongs(
  library: LibraryArtist[],
  exclusions: GameExclusions
) {
  const check = leftOut(exclusions);
  let total = 0;
  let playable = 0;
  for (const artist of library) {
    for (const album of artist.albums) {
      for (const song of album.songs) {
        total++;
        if (!check.song(song, album.id)) playable++;
      }
    }
  }
  return { total, playable };
}
