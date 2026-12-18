// A music quiz: rounds of eight songs to choose from, played on the phones
// while the TV asks the questions.
const { checkSettings } = require("./rounds");
const { createPlayers } = require("./players");
const { createGameSongs } = require("./songs");
const { gameView } = require("./view");

const TIMING = {
  countdownMs: 4000,
  questionMs: 20000,
  revealMs: 12000,
  introSeconds: 10,
  /** Once everyone has answered, the answer is shown this soon after. */
  allAnsweredMs: 1500,
};
function createGame({
  loadSongs,
  loadLyrics,
  getExclusions,
  broadcast,
  timing = TIMING,
  now = Date.now,
  random = Math.random,
  timers = { setTimeout, clearTimeout },
  log = console.log,
}) {
  const players = createPlayers();
  const songs = createGameSongs({
    loadSongs,
    loadLyrics,
    getExclusions,
    random,
  });
  const game = { phase: "lobby", kind: null, round: 0, rounds: 0 };
  Object.assign(game, { endsAt: null, totalMs: null, current: null });
  let timer = null;
  let generation = 0;

  const state = () => gameView(game, players.all, timing, now());
  const send = () => broadcast(state());

  function enter(phase, ms = null, next = null) {
    timers.clearTimeout(timer);
    timer = next ? timers.setTimeout(next, ms) : null;
    Object.assign(game, { phase, totalMs: ms, closing: false });
    game.endsAt = ms === null ? null : now() + ms;
    send();
  }

  async function nextRound(run) {
    const current = await songs.next();
    if (run !== generation) return;
    if (!current) {
      log("Game: no usable song for the next round, so it ends here");
      enter("final");
      return;
    }
    Object.assign(game, { current, round: game.round + 1 });
    players.clearAnswers();
    enter("countdown", timing.countdownMs, () => ask(run));
  }

  function ask(run) {
    game.askedAt = now();
    enter("question", timing.questionMs, () => reveal(run));
  }

  function reveal(run) {
    if (run !== generation || game.phase !== "question") return;
    players.score({
      answer: game.current.index,
      askedAt: game.askedAt,
      windowMs: timing.questionMs,
    });
    const last = game.round >= game.rounds;
    enter("reveal", timing.revealMs, () =>
      last ? enter("final") : nextRound(run)
    );
  }

  /** Shows the answer early once everyone playing has picked one. */
  function checkEveryoneAnswered() {
    const playing = players.connected();
    if (game.phase !== "question" || game.closing || playing.length === 0) {
      return;
    }
    if (playing.some(player => player.choice === null)) return;
    const run = generation;
    timers.clearTimeout(timer);
    timer = timers.setTimeout(() => reveal(run), timing.allAnsweredMs);
    game.closing = true;
    game.endsAt = now() + timing.allAnsweredMs;
  }

  async function start(settings) {
    const chosen = checkSettings(settings);
    if (!chosen) return { ok: false, message: "Choose a game and its rounds" };
    const run = ++generation;
    Object.assign(game, chosen, { round: 0, current: null });
    players.reset();
    enter("starting");
    const problem = await songs.load(chosen.kind).catch(error => {
      log("Game: couldn't read the music library:", error.message);
      return "Couldn't read the music library";
    });
    if (run !== generation) return { ok: false, message: "Game stopped" };
    if (problem) {
      enter("lobby");
      return { ok: false, message: problem };
    }
    nextRound(run);
    return { ok: true };
  }

  return {
    state,
    start,
    /** Back to the lobby, wherever the game had got to. */
    stop() {
      generation++;
      Object.assign(game, { round: 0, rounds: 0, current: null });
      players.reset();
      enter("lobby");
    },
    join(socketId, name) {
      if (players.join(socketId, name)) send();
    },
    leave(socketId) {
      if (!players.leave(socketId, game.phase === "lobby")) return;
      checkEveryoneAnswered();
      send();
    },
    answer(socketId, round, choice) {
      const player = players.bySocket(socketId);
      const options = game.current?.options.length ?? 0;
      if (game.phase !== "question" || round !== game.round) return;
      if (!player || player.choice !== null) return;
      if (!Number.isInteger(choice) || choice < 0 || choice >= options) return;
      Object.assign(player, { choice, answeredAt: now() });
      checkEveryoneAnswered();
      send();
    },
  };
}

module.exports = { createGame, TIMING };
