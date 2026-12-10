/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

/** A deadline is not cancellation or evidence that a background write failed. */
export async function withStartupDeadline(operation, {
  timeoutMs = 10_000,
  errorCode = "popup_startup_timeout",
} = {}) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(errorCode);
      error.code = errorCode;
      reject(error);
    }, timeoutMs);
  });
  try {
    return await Promise.race([Promise.resolve().then(operation), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
