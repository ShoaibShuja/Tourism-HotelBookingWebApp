export const THEME_STORAGE_KEY = "afghan-tourism-theme-v1";
export const THEME_COOKIE_NAME = "afghan-tourism-theme";

export const THEME_BOOTSTRAP_SCRIPT = `(() => {
  try {
    const stored = localStorage.getItem("${THEME_STORAGE_KEY}");
    const cookie = document.cookie.match(/(?:^|; )${THEME_COOKIE_NAME}=(light|dark)(?:;|$)/)?.[1];
    const theme = stored === "light" || stored === "dark"
      ? stored
      : cookie === "light" || cookie === "dark"
        ? cookie
        : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {
    const theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }
})();`;

export type ColorTheme = "light" | "dark";
