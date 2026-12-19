// The socket messages for the jukebox playlist on the admin page.

function registerJukeboxPlaylist({
  io,
  socket,
  jukeboxPlaylist,
  isInSession,
  onChange,
}) {
  const send = () => socket.emit("jukebox-playlist", jukeboxPlaylist.status());
  send();
  socket.on("get-jukebox-playlist", send);

  const hostOnly =
    action =>
    (...args) => {
      if (isInSession()) return action(...args);
      socket.emit("error", {
        code: "NOT_IN_SESSION",
        message: "You must join a session first",
      });
    };

  const changed = async () => {
    await onChange();
    io.emit("jukebox-playlist", jukeboxPlaylist.status());
  };

  socket.on(
    "set-jukebox-playlist",
    hostOnly(async value => {
      if (jukeboxPlaylist.set(value ?? null)) await changed();
    })
  );
  socket.on(
    "restart-jukebox-playlist",
    hostOnly(async () => {
      jukeboxPlaylist.restart();
      await changed();
    })
  );
}

module.exports = { registerJukeboxPlaylist };
