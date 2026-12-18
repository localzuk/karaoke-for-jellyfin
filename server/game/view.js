// What everyone is told about the game. The answer stays secret until it is
// shown, as the phones get the same message as the TV.

const ASKING = ["question", "reveal"];
const WITH_AUDIO = ["countdown", "question", "reveal"];

/**
 * What the TV plays: an intro, which carries on once the answer is shown; or
 * the song from the line, once shown. The TV only moves to `from` when it
 * changes, so an intro carries on from wherever it got to.
 */
function audioFor(game, timing) {
  const round = game.current;
  if (!round || !WITH_AUDIO.includes(game.phase)) return null;
  const songId = round.answer.id;
  if (game.kind === "intro") {
    const reveal = game.phase === "reveal";
    return {
      songId,
      from: 0,
      until: reveal ? null : timing.introSeconds,
      playing: game.phase !== "countdown",
    };
  }
  // Start a moment before the line, so it can be heard in full
  const from = Math.max(0, round.line.timestamp / 1000 - 1);
  return { songId, from, until: null, playing: game.phase === "reveal" };
}

function answerFor(round) {
  const { answer, index } = round;
  return {
    index,
    title: answer.title,
    artist: answer.artist,
    album: answer.album,
    imageUrl: answer.imageUrl,
  };
}

function playersFor(game, players) {
  const reveal = game.phase === "reveal";
  return [...players.values()]
    .filter(player => player.sockets.size > 0 || game.phase !== "lobby")
    .map(player => ({
      name: player.name,
      score: player.score,
      connected: player.sockets.size > 0,
      answered: player.choice !== null,
      choice: reveal ? player.choice : null,
      points: reveal ? player.points : null,
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

function gameView(game, players, timing, now) {
  const asking = ASKING.includes(game.phase);
  const round = game.current;
  return {
    phase: game.phase,
    kind: game.kind,
    round: game.round,
    rounds: game.rounds,
    remainingMs: game.endsAt === null ? null : Math.max(0, game.endsAt - now),
    totalMs: game.totalMs,
    options: asking
      ? round.options.map(song => ({ title: song.title, artist: song.artist }))
      : [],
    lyric: asking && round.line ? round.line.text.trim() : null,
    audio: audioFor(game, timing),
    answer: game.phase === "reveal" ? answerFor(round) : null,
    players: playersFor(game, players),
  };
}

module.exports = { gameView };
