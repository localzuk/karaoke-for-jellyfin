// The socket messages for the music games.

function registerGame({ io, socket, game, exclusions, isInSession, onStart }) {
  const send = () => socket.emit("game-state", game.state());
  send();
  socket.on("get-game-state", send);
  socket.on("game-join", data => game.join(socket.id, data?.name));
  socket.on("game-answer", data =>
    game.answer(socket.id, data?.round, data?.choice)
  );
  socket.on("disconnect", () => game.leave(socket.id));

  // Only from someone in the session, like the admin page's other controls
  const hostOnly =
    action =>
    (...args) => {
      if (isInSession()) return action(...args);
      socket.emit("error", {
        code: "NOT_IN_SESSION",
        message: "You must join a session first",
      });
    };

  socket.on(
    "game-start",
    hostOnly(async settings => {
      onStart();
      const result = await game.start(settings);
      if (!result.ok) socket.emit("game-error", result.message);
    })
  );
  socket.on(
    "game-stop",
    hostOnly(() => game.stop())
  );
  socket.on("get-game-exclusions", () =>
    socket.emit("game-exclusions", exclusions.get())
  );
  socket.on(
    "set-game-exclusions",
    hostOnly(value => io.emit("game-exclusions", exclusions.set(value)))
  );
}

module.exports = { registerGame };
