// Choosing the songs for a music game round, and scoring the answers.

const OPTION_COUNT = 8;
const KINDS = ["intro", "lyrics"];
const MAX_ROUNDS = 50;

/** The host's choice of game, or null if it makes no sense. */
function checkSettings(settings) {
  const count = Math.round(Number(settings?.rounds));
  if (!KINDS.includes(settings?.kind)) return null;
  if (!(count >= 1 && count <= MAX_ROUNDS)) return null;
  return { kind: settings.kind, rounds: count };
}

const MIN_INTRO_SECONDS = 30;

/** Lower case, without brackets, accents or punctuation. */
function simplify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\(.*?\)|\[.*?\]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function isExcluded(song, exclusions) {
  const has = (list, id) => (list || []).some(item => item.id === id);
  return (
    has(exclusions.songs, song.id) ||
    has(exclusions.albums, song.albumId) ||
    song.artistIds.some(id => has(exclusions.artists, id))
  );
}

/** The songs that can be the answer to a round of this kind of game. */
function playableSongs(songs, exclusions, kind) {
  return songs.filter(
    song =>
      simplify(song.title) &&
      !isExcluded(song, exclusions) &&
      (kind === "lyrics" ? song.hasLyrics : song.duration >= MIN_INTRO_SECONDS)
  );
}

/** Who a song is by: its artists' ids, or its artist's name if it has none. */
function artistsOf(song) {
  return song.artistIds?.length ? song.artistIds : [simplify(song.artist)];
}

/** How many different artists there are, as each round needs eight. */
function countArtists(songs) {
  return new Set(songs.map(song => artistsOf(song)[0])).size;
}

/**
 * Eight songs, one of them the answer, each by a different artist with a
 * different title, so the artists give nothing away.
 */
function pickOptions(answer, songs, random) {
  const titles = new Set([simplify(answer.title)]);
  const artists = new Set(artistsOf(answer));
  const chosen = [];
  for (const song of shuffle(songs, random)) {
    if (chosen.length >= OPTION_COUNT - 1) break;
    const title = simplify(song.title);
    const by = artistsOf(song);
    if (!title || titles.has(title) || by.some(id => artists.has(id))) {
      continue;
    }
    titles.add(title);
    by.forEach(id => artists.add(id));
    chosen.push(song);
  }
  const index = Math.floor(random() * (chosen.length + 1));
  chosen.splice(index, 0, answer);
  return { options: chosen, index };
}

/**
 * A line of lyrics to ask about: one with a few words that doesn't contain
 * the title, if there is one.
 */
function pickLyricLine(lines, title, random) {
  const words = line => line.text.trim().split(/\s+/).length;
  const usable = (lines || []).filter(line => simplify(line.text));
  const name = simplify(title);
  const good = usable.filter(
    line => words(line) >= 4 && !simplify(line.text).includes(name)
  );
  const fallback = usable.filter(line => words(line) >= 3);
  const choices = good.length > 0 ? good : fallback;
  if (choices.length === 0) return null;
  return choices[Math.floor(random() * choices.length)];
}

/**
 * Points for a right answer: 1000 for an instant one, falling to 500 at the
 * end of the time.
 */
function scoreAnswer({ correct, elapsedMs, windowMs }) {
  if (!correct) return 0;
  const left = Math.max(0, Math.min(1, 1 - elapsedMs / windowMs));
  return Math.round(500 + 500 * left);
}

module.exports = {
  OPTION_COUNT,
  checkSettings,
  simplify,
  shuffle,
  isExcluded,
  playableSongs,
  countArtists,
  pickOptions,
  pickLyricLine,
  scoreAnswer,
};
