const APP_MODES = ["karaoke", "jukebox", "games"];
const DEFAULT_MODE = "karaoke";

/**
 * The host's choice of what happens when a song ends:
 * - "karaoke": score, applause and a next-up splash, then the next song
 * - "jukebox": the next song straight away
 * - "games": no songs, but music quiz games on the TV and phones
 */
function createAppMode({ settings }) {
  return {
    get() {
      const mode = settings.get("mode");
      return APP_MODES.includes(mode) ? mode : DEFAULT_MODE;
    },
    /** Returns false, changing nothing, if newMode isn't a known mode. */
    set(newMode) {
      if (!APP_MODES.includes(newMode)) return false;
      settings.set("mode", newMode);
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
