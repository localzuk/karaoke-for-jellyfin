const fs = require("fs");
const path = require("path");

/**
 * The host's choices from the admin page, kept in a small JSON file so they
 * survive restarts. If the file can't be read or written the choices still
 * work, they just aren't remembered.
 */
function createSettings({ file }) {
  let values = {};
  try {
    values = { ...JSON.parse(fs.readFileSync(file, "utf8")) };
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.warn(`Could not read ${file}:`, error.message);
    }
  }

  return {
    get: key => values[key],
    set(key, value) {
      values[key] = value;
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(values));
      } catch (error) {
        console.warn(`Could not save ${file}:`, error.message);
      }
    },
  };
}

module.exports = { createSettings };
