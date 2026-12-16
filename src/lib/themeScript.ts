export const THEME_KEY = "karaoke-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Runs before the phone page is first drawn, so it doesn't flash white before
 * useTheme takes over. The TV and admin pages have a single look.
 */
export const THEME_SCRIPT = `try {
  if (location.pathname === "/") {
    var saved = localStorage.getItem("${THEME_KEY}");
    if (saved === "dark" || (saved !== "light" && matchMedia("${DARK_QUERY}").matches))
      document.documentElement.dataset.theme = "dark";
  }
} catch (e) {}`;
