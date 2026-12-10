/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export const productConfig = Object.freeze({
  id: "untrap",
  name: "PureTube for YouTube",
  storagePrefix: "untrap",
  supportedHosts: Object.freeze(["youtube.com"]),
  capabilities: Object.freeze({
    authentication: true,
    cloudSync: true,
    entitlement: true,
    timers: true,
  }),
});
