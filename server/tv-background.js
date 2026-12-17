const DEFAULT_BACKGROUND = { selected: ["classic"], shuffle: false };
const MAX_SELECTED = 50;

/**
 * Tidies up a background choice, or returns null if it makes no sense. The
 * scenes themselves live in the browser (src/components/tv/scenes), which
 * ignores any name it doesn't know, so only the shape is checked here.
 */
function cleanBackground(choice) {
  if (!Array.isArray(choice?.selected)) return null;
  const names = choice.selected.filter(
    name => typeof name === "string" && /^[a-z-]{1,40}$/.test(name)
  );
  const selected = [...new Set(names)].slice(0, MAX_SELECTED);
  if (selected.length === 0) return null;
  return choice.shuffle === true
    ? { selected, shuffle: true }
    : { selected: selected.slice(0, 1), shuffle: false };
}

/** Which background(s) the host picked for the TV page. */
function createTVBackground({ settings }) {
  return {
    get: () =>
      cleanBackground(settings.get("tvBackground")) || DEFAULT_BACKGROUND,
    /** Returns false, changing nothing, if the choice is invalid. */
    set(choice) {
      const cleaned = cleanBackground(choice);
      if (!cleaned) return false;
      settings.set("tvBackground", cleaned);
      return true;
    },
  };
}

/** Tells a client the current background and lets the host change it. */
function registerTVBackground({ io, socket, tvBackground, isInSession }) {
  const send = () => socket.emit("tv-background-changed", tvBackground.get());

  // A page may start listening after the connection is made, so it can ask too
  send();
  socket.on("get-tv-background", send);

  socket.on("set-tv-background", choice => {
    if (!isInSession()) {
      socket.emit("error", {
        code: "NOT_IN_SESSION",
        message: "You must join a session first",
      });
      return;
    }
    if (tvBackground.set(choice)) {
      console.log("TV background set to:", tvBackground.get());
      io.emit("tv-background-changed", tvBackground.get());
    }
  });
}

module.exports = { createTVBackground, registerTVBackground };
