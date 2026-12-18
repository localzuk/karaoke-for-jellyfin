// The songs a game can use, and the song, line and choices for each round.
const rounds = require("./rounds");

/** If a song's lyrics are no use, try this many others before giving up. */
const SONG_TRIES = 8;

function createGameSongs({ loadSongs, loadLyrics, getExclusions, random }) {
  const used = new Set();
  let kind = null;
  let pool = [];
  let decoys = [];

  function pickAnswer() {
    const fresh = pool.filter(song => !used.has(song.id));
    if (fresh.length === 0) used.clear();
    const candidates = fresh.length > 0 ? fresh : pool;
    const answer = candidates[Math.floor(random() * candidates.length)];
    used.add(answer.id);
    return answer;
  }

  return {
    /** Reads the library for a new game; says why it can't be played, if so. */
    async load(gameKind) {
      const songs = await loadSongs();
      const exclusions = getExclusions();
      kind = gameKind;
      pool = rounds.playableSongs(songs, exclusions, kind);
      decoys = songs.filter(
        song =>
          rounds.simplify(song.title) && !rounds.isExcluded(song, exclusions)
      );
      if (pool.length > 0 && rounds.countArtists(decoys) >= 8) return null;
      return kind === "lyrics"
        ? "There aren't enough songs with lyrics to play this game"
        : "There aren't enough songs to play this game";
    },
    /** The next round's answer, its line of lyrics and the eight choices. */
    async next() {
      for (let i = 0; i < SONG_TRIES; i++) {
        const answer = pickAnswer();
        let line = null;
        if (kind === "lyrics") {
          const lines = await loadLyrics(answer.id).catch(() => []);
          line = rounds.pickLyricLine(lines, answer.title, random);
          if (!line) continue;
        }
        return { answer, line, ...rounds.pickOptions(answer, decoys, random) };
      }
      return null;
    },
  };
}

module.exports = { createGameSongs };
