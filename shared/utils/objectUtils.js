/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { summarizeStateSettingsList } from "../constants/stateBuckets.js";

export function notEqualDefaultValue(value) {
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

export function filterObjectRecursively(obj, key) {
  if (obj === null || obj === undefined) {
    return undefined;
  }

  if (typeof obj !== "object") {
    return key === "untrap_is_user_pro" ||
      summarizeStateSettingsList.includes(key) ||
      notEqualDefaultValue(obj)
      ? obj
      : undefined;
  }

  if (Array.isArray(obj)) {
    const filtered = obj
      .map((item) => filterObjectRecursively(item))
      .filter((item) => item !== undefined);
    return filtered.length > 0 ? filtered : undefined;
  }

  const result = {};
  for (const objKey of Object.keys(obj)) {
    const filteredValue = filterObjectRecursively(obj[objKey], objKey);
    if (filteredValue !== undefined) {
      result[objKey] = filteredValue;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}
