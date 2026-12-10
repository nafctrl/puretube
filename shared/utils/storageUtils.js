/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export function getChangedValues(changes, storageKey, ...path) {
  const change = changes[storageKey];
  if (!change) return null;

  const newValue = change.newValue ?? {};
  const oldValue = change.oldValue ?? {};

  const getNestedValue = (obj, pathArray) => {
    return pathArray.reduce((current, key) => current?.[key], obj);
  };

  return {
    newValue: getNestedValue(newValue, path),
    oldValue: getNestedValue(oldValue, path),
  };
}
