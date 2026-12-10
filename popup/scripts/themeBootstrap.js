/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

(function applyInitialSystemTheme() {
  const root = document.documentElement;
  const prefersDarkTheme = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;

  root.dataset.themeMode = "auto";
  root.dataset.theme = prefersDarkTheme ? "dark" : "light";
  root.dataset.surface = root.dataset.surface === "app" ? "app" :
    new URLSearchParams(window.location.search).get("surface") === "side-panel"
      ? "side-panel"
      : "popup";
})();
