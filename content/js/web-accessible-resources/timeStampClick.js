/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

(function () {
  const runtimeKey = "__untrapTimestampClickRuntime";
  if (globalThis[runtimeKey]) return;

  const clickHandler = (event) => {
    const timestamp = event.target?.closest?.(
      ".summary-timestamp__time[data-time]",
    );
    if (!timestamp?.closest("#videoSummarizeWindowContainer")) return;

    const seconds = Number(timestamp.getAttribute("data-time"));
    if (!Number.isFinite(seconds) || seconds < 0) return;

    const player = document.getElementById("movie_player");
    if (!player || typeof player.seekTo !== "function") return;

    player.seekTo(seconds, true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.addEventListener("click", clickHandler);
  globalThis[runtimeKey] = { clickHandler };
})();
