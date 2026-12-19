// A Jellyfin playlist that plays in Jukebox mode whenever nobody has queued
// anything, chosen on the admin page: in order or shuffled, once or forever.
// It queues one song at a time, so songs from phones always play next.
const {
  AUTOPLAY_SOURCE_ID,
  shuffleArray,
  buildQueueItems,
} = require("./autoplay-playlist");

const JELLYFIN_ID = /^[0-9a-f]{32}$/i;

/** Tidies up the host's choice, or returns null if it makes no sense. */
function cleanChoice(value) {
  const id = typeof value?.playlistId === "string" ? value.playlistId : "";
  if (!JELLYFIN_ID.test(id)) return null;
  const name = typeof value.name === "string" ? value.name.slice(0, 200) : "";
  return {
    playlistId: id,
    name: name || "Playlist",
    shuffle: value.shuffle === true,
    loop: value.loop === true,
  };
}

/** Takes the playlist's songs that are still waiting out of the queue. */
function removeWaitingPlaylistSongs(session) {
  if (!session) return false;
  const before = session.queue.length;
  session.queue = session.queue.filter(
    item =>
      !(item.status === "pending" && item.addedByUserId === AUTOPLAY_SOURCE_ID)
  );
  session.queue.forEach((item, index) => {
    item.position = index;
  });
  return session.queue.length !== before;
}

/** Moves a phone's song in front of a playlist song that hasn't started. */
function aheadOfWaitingPlaylistSong(queue, index) {
  const waiting = queue.findIndex(
    item =>
      item.status === "pending" && item.addedByUserId === AUTOPLAY_SOURCE_ID
  );
  return waiting === -1 ? index : Math.min(index, waiting);
}

function createJukeboxPlaylist({
  settings,
  fetchPlaylistSongs,
  random = Math.random,
  log = console.log,
}) {
  // This pass through the playlist, and how far it has got
  let order = [];
  let next = 0;
  let passes = 0;
  let inFlight = null;

  const get = () => cleanChoice(settings.get("jukeboxPlaylist"));
  const restart = () => {
    order = [];
    next = 0;
    passes = 0;
  };
  const finished = choice => passes > 0 && next >= order.length && !choice.loop;

  async function nextSong(choice) {
    if (next >= order.length) {
      if (finished(choice)) return null;
      const { songs } = await fetchPlaylistSongs(choice.playlistId);
      if (!songs || songs.length === 0) {
        log(`Jukebox playlist "${choice.name}" has no playable songs`);
        return null;
      }
      order = choice.shuffle ? shuffleArray(songs, random) : songs;
      next = 0;
      passes++;
    }
    return order[next++];
  }

  async function addNext(session, choice) {
    try {
      const song = await nextSong(choice);
      if (!song) return [];
      const items = buildQueueItems([song], choice.name, session.queue.length);
      session.queue.push(...items);
      return items;
    } catch (error) {
      log(`Couldn't read jukebox playlist "${choice.name}":`, error.message);
      return [];
    } finally {
      inFlight = null;
    }
  }

  return {
    get,
    /** Null turns it off. Returns false, changing nothing, if invalid. */
    set(value) {
      const choice = value === null ? null : cleanChoice(value);
      if (value !== null && !choice) return false;
      const old = get();
      settings.set("jukeboxPlaylist", choice);
      // A new playlist or order starts from the top; looping or not doesn't
      if (
        old?.playlistId !== choice?.playlistId ||
        old?.shuffle !== choice?.shuffle
      ) {
        restart();
      }
      return true;
    },
    restart,
    /** The choice, and how far through the playlist it has got. */
    status() {
      const choice = get();
      if (!choice) return null;
      return {
        ...choice,
        played: next,
        total: order.length,
        finished: finished(choice),
      };
    },
    /** Queues the playlist's next song if nothing is playing or waiting. */
    topUp(session) {
      const choice = get();
      const busy =
        !session ||
        session.currentSong ||
        session.queue.some(item => item.status === "pending");
      if (!choice || busy) return Promise.resolve([]);
      if (!inFlight) inFlight = addNext(session, choice);
      return inFlight;
    },
  };
}

module.exports = {
  aheadOfWaitingPlaylistSong,
  cleanChoice,
  createJukeboxPlaylist,
  removeWaitingPlaylistSongs,
};
