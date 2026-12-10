/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

const summarizeService = {
  summarizeRequest: async function ({
    body,
    controller,
    fetchUrl,
    timeoutMs = 900_000,
  }) {
    return await summarizeFetchFunction(body, controller, fetchUrl, timeoutMs);
  },
};
