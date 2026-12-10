/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { CLOUD_SYNC_ALARM } from "./cloudSyncConstants.js";

export function createCloudSyncAlarmScheduler(browserApi) {
  return async function scheduleCloudSyncRetry(when) {
    if (!browserApi.alarms?.create) return;
    await browserApi.alarms.create(CLOUD_SYNC_ALARM, { when });
  };
}
