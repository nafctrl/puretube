/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { createStorageTransactions } from "./storageTransactions.js";

export function createBackgroundStorageRepository(browserApi) {
  const storage = browserApi.storage.local;
  const retryDelays = [25, 75];
  async function call(method, value) {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await storage[method](value);
      } catch (error) {
        if (attempt === retryDelays.length) throw error;
        await new Promise(resolve => setTimeout(resolve, retryDelays[attempt]));
      }
    }
  }
  // Repeat only identical, idempotent storage operations while the transaction
  // owns the queue. Never rerun semantic commands, guards or their side effects.
  return createStorageTransactions({
    get: keys => call("get", keys),
    set: patch => call("set", patch),
    remove: keys => call("remove", keys),
  });
}
