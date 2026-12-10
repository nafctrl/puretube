/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { createGuardedTabReloadCoordinator } from "../../shared/foundation/runtime/guardedTabReload.js";
export { shouldReloadTabsForInstallReason } from "../../shared/foundation/runtime/guardedTabReload.js";
export { reloadMatchingDocument as reloadMatchingYouTubeDocument } from "../../shared/foundation/runtime/guardedTabReload.js";
export const PREPARE_RUNTIME_RELOAD = "untrapPrepareRuntimeReload";

// Exact document hosts, not the broader manifest permission inventory.
export const RUNTIME_UPDATE_POLICY = Object.freeze({
  hosts: Object.freeze(["www.youtube.com", "m.youtube.com"]),
  excludedPathPrefixes: Object.freeze(["/signin", "/oops"]),
  preservePinnedTabs: true,
});

export function createTabRuntimeUpdateCoordinator({ browserApi }) {
  return createGuardedTabReloadCoordinator({ browserApi, policy: RUNTIME_UPDATE_POLICY });
}
