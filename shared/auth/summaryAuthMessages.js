/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

(function installSummaryAuthMessages(root) {
  root.UnTrapShared ??= {};
  if (root.UnTrapShared.summaryAuthMessages) return;

  root.UnTrapShared.summaryAuthMessages = Object.freeze({
    action: "untrapSummaryAuth",
    commands: Object.freeze({
      openPopup: "openPopup",
      getStatus: "getStatus",
      consumeNavigationIntent: "consumeNavigationIntent",
    }),
    navigationIntent: Object.freeze({
      route: "proLoginScreen",
      source: "video_summary",
      maxAgeMs: 30_000,
    }),
  });
})(globalThis);
