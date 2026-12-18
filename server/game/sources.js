// Songs and lyrics for the games, through the app's own API routes.
const nodeFetch = require("node-fetch");

function createGameSources({ appBaseUrl, fetchImpl = nodeFetch }) {
  const getJson = async url => {
    const response = await fetchImpl(url);
    if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
    return response.json();
  };
  return {
    loadSongs: async () => (await getJson(`${appBaseUrl}/api/game/songs`)).data,
    loadLyrics: async songId => {
      const id = encodeURIComponent(`jellyfin_${songId}`);
      const lyrics = await getJson(`${appBaseUrl}/api/lyrics/${id}`);
      return lyrics.data?.lines || [];
    },
  };
}

module.exports = { createGameSources };
