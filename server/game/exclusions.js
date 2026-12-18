// The artists, albums and songs the host has left out of the music games.

const LISTS = ["artists", "albums", "songs"];
const MAX_PER_LIST = 1000;

const text = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function cleanList(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const items = [];
  for (const entry of list) {
    const id = text(entry?.id, 64);
    if (!/^[\w-]+$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    const item = { id, name: text(entry.name, 200) || id };
    const detail = text(entry.detail, 200);
    if (detail) item.detail = detail;
    items.push(item);
  }
  return items.slice(0, MAX_PER_LIST);
}

/** Tidies up a set of exclusions, leaving out anything that makes no sense. */
function cleanExclusions(value) {
  return Object.fromEntries(
    LISTS.map(list => [list, cleanList(value?.[list])])
  );
}

function createGameExclusions({ settings }) {
  return {
    get: () => cleanExclusions(settings.get("gameExclusions")),
    set(value) {
      const cleaned = cleanExclusions(value);
      settings.set("gameExclusions", cleaned);
      return cleaned;
    },
  };
}

module.exports = { cleanExclusions, createGameExclusions };
