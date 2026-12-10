/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { summarizeStateSettingsList } from "../constants/stateBuckets.js";

const SENSITIVE_LEGACY_KEYS = new Set([
  "untrap_passwordLockingPasswordData02092023",
  "untrap_passwordLockingResetFinalDateData02092023",
  "untrap_locked_disable_extension_promt",
]);

function notEqualDefaultValue(value) {
  return (
    value !== false &&
    value !== "" &&
    value !== "0" &&
    value !== "default" &&
    value !== "hqdefault" &&
    value !== null &&
    value !== undefined &&
    value !== "auto" &&
    value !== "off" &&
    (!Array.isArray(value) || value.length > 0) &&
    (typeof value !== "object" ||
      value === null ||
      Object.keys(value).length > 0)
  );
}

export function filterSyncValue(obj, key) {
  if (obj === null || obj === undefined) return undefined;
  if (SENSITIVE_LEGACY_KEYS.has(key)) return undefined;

  if (typeof obj !== "object") {
    return key === "untrap_is_user_pro" ||
      summarizeStateSettingsList.includes(key) ||
      notEqualDefaultValue(obj)
      ? obj
      : undefined;
  }

  if (Array.isArray(obj)) {
    const filtered = obj
      .map((item) => filterSyncValue(item))
      .filter((item) => item !== undefined);
    return filtered.length ? filtered : undefined;
  }

  const result = {};
  for (const [childKey, value] of Object.entries(obj)) {
    const filteredValue = filterSyncValue(value, childKey);
    if (filteredValue !== undefined) result[childKey] = filteredValue;
  }
  return Object.keys(result).length ? result : undefined;
}
