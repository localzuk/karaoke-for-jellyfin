// The people playing, by name, so a phone that reconnects keeps its score.
const { scoreAnswer } = require("./rounds");

const MAX_NAME = 40;

function createPlayers() {
  const players = new Map();

  const bySocket = socketId =>
    [...players.values()].find(player => player.sockets.has(socketId));

  return {
    all: players,
    bySocket,
    connected: () => [...players.values()].filter(p => p.sockets.size > 0),
    /** Returns false if the name is no use. */
    join(socketId, name) {
      const cleanName = typeof name === "string" ? name.trim() : "";
      if (!cleanName) return false;
      const key = cleanName.slice(0, MAX_NAME);
      bySocket(socketId)?.sockets.delete(socketId);
      if (!players.has(key)) {
        players.set(key, {
          name: key,
          score: 0,
          sockets: new Set(),
          choice: null,
          answeredAt: null,
          points: null,
        });
      }
      players.get(key).sockets.add(socketId);
      return true;
    },
    /** Returns false if the socket wasn't playing. */
    leave(socketId, forget) {
      const player = bySocket(socketId);
      if (!player) return false;
      player.sockets.delete(socketId);
      if (forget && player.sockets.size === 0) players.delete(player.name);
      return true;
    },
    /** Gives everyone their points for the round just played. */
    score({ answer, askedAt, windowMs }) {
      for (const player of players.values()) {
        player.points =
          player.choice === null
            ? 0
            : scoreAnswer({
                correct: player.choice === answer,
                elapsedMs: player.answeredAt - askedAt,
                windowMs,
              });
        player.score += player.points;
      }
    },
    clearAnswers() {
      for (const player of players.values()) {
        player.choice = null;
        player.answeredAt = null;
        player.points = null;
      }
    },
    /** A new game: no scores, and nobody who has gone. */
    reset() {
      for (const [name, player] of players) {
        if (player.sockets.size === 0) players.delete(name);
        player.score = 0;
      }
      this.clearAnswers();
    },
  };
}

module.exports = { createPlayers };
