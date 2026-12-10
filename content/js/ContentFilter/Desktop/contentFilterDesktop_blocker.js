/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

/**
 * UnTrap for YouTube
 * PureTube All good bro.
 */

const desktopContentFilterRuntime =
  globalThis.UnTrapContentRuntime.createContentFilterRuntime({
    featureId: "contentFilterDesktop",
    classifyElement(element) {
      const tagName = element.tagName.toLowerCase();
      if (tagName === "ytd-comment-thread-renderer") return "comment";
      if (element.querySelector("#post")) return "post";
      if (
        ((element.querySelector("#thumbnail") ||
          tagName === "ytd-channel-renderer") &&
          tagName !== "ytd-watch-metadata") ||
        tagName === "ytd-rich-item-renderer" ||
        tagName === "yt-lockup-view-model"
      ) {
        return "card";
      }
      return null;
    },
  });

function filterYouTubeContent(element) {
  if (element) desktopContentFilterRuntime.hideElement(element);
  else desktopContentFilterRuntime.scheduleFilter();
}

function restoreYouTubeContent(element) {
  desktopContentFilterRuntime.restoreElement(element);
}
