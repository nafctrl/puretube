/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export function isRuntimeAcknowledged(response, expectedRevision) {
  return Number.isSafeInteger(expectedRevision) && expectedRevision >= 0 &&
    response?.applied === true &&
    !response.error && (response.errors === undefined || response.errors === 0) &&
    Number.isSafeInteger(response.revision) &&
    response.revision >= expectedRevision;
}

export function isTransientRuntimeTransportError(error) {
  return /message (?:port|channel) closed|receiving end does not exist|could not establish connection/i.test(
    error?.message ?? "",
  );
}
