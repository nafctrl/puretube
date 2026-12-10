/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { popupStateStore } from "./popupStateStore.js";

export async function runPopupStateMutation({ patches, mutation }) {
  const transaction = popupStateStore.beginOptimistic(patches);
  try {
    const result = await mutation();
    popupStateStore.commitOptimistic(transaction);
    return result;
  } catch (error) {
    popupStateStore.rollbackOptimistic(transaction);
    throw error;
  }
}
