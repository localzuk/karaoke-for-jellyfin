const fs = require("fs");
const path = require("path");

const APP_MODES = ["karaoke", "jukebox"];
const DEFAULT_MODE = "karaoke";

/**
 * The host's choice of what happens when a song ends:
 * - "karaoke": score, applause and a next-up splash, then the next song
 * - "jukebox": the next song straight away
 *
 * Kept in a small file so it survives restarts. If the file can't be read or
 * written the mode still works, it just isn't remembered.
 */
function createAppMode({ file }) {
  let mode = DEFAULT_MODE;
  try {
    const saved = JSON.parse(fs.readFileSync(file, "utf8")).mode;
    if (APP_MODES.includes(saved)) mode = saved;
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.warn(`Could not read ${file}:`, error.message);
    }
  }

  return {
    get: () => mode,
    /** Returns false, changing nothing, if newMode isn't a known mode. */
    set(newMode) {
      if (!APP_MODES.includes(newMode)) return false;
      mode = newMode;
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify({ mode }));
      } catch (error) {
        console.warn(`Could not save ${file}:`, error.message);
      }
      return true;
    },
  };
}

/**
 * True if a TV's "song-ended" message is about a song that is no longer
 * playing, e.g. from a second TV display finishing slightly later. Older
 * clients don't say which song ended, so those are trusted.
 */
function isStaleSongEnd(data, currentSong) {
  return Boolean(data?.songId && data.songId !== currentSong?.id);
}

module.exports = { createAppMode, isStaleSongEnd };
