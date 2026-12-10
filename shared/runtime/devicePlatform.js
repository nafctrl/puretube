/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export function detectClientPlatform(environment = globalThis.navigator) {
  const agent = String(environment?.userAgent ?? "");
  const touchPoints = Number(environment?.maxTouchPoints ?? 0);
  const iPadDesktopMode = environment?.platform === "MacIntel" && touchPoints > 1;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(agent) || iPadDesktopMode
    ? "mobile"
    : "desktop";
}
