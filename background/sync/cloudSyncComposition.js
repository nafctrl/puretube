/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { getConst, getConstNotSyncing } from "../../shared/constants/storageKeys.js";
import { canUseCloudSync } from "../../shared/sync/syncApply.js";
import { filterSyncValue } from "../../shared/sync/syncFilter.js";
import {
  createSettingsSyncV2Coordinator,
  detectSettingsSyncPlatform,
} from "../../shared/sync/settingsSyncV2.js";
import { createCloudSyncAlarmScheduler } from "./cloudSyncAlarmScheduler.js";
import { createCloudSyncMeta, getCloudSyncRetryDelay } from "./cloudSyncConstants.js";
import { createCloudSettingsAdapter } from "./cloudSettingsAdapter.js";
import { prepareEnvironmentSyncCommit } from "./environmentSyncCommit.js";

export function createBackgroundCloudSyncCoordinator({
  repository,
  api,
  authorizedRequest,
  loadCatalog,
  getCatalogGeneration,
  getIgnoredRemoteBindingIds,
  rebuildRuntimeSnapshot,
  browserApi,
  createCoordinator = createSettingsSyncV2Coordinator,
}) {
  const adapter = createCloudSettingsAdapter({ api, authorizedRequest });
  return createCoordinator({
    repository,
    fetchSnapshot: adapter.fetchSync,
    mergeSnapshot: adapter.mergeSync,
    loadCatalog,
    getCatalogGeneration,
    sessionPaths: [
      [getConst.system, getConst.sharedState, getConst.userUniqueIdentifier],
      [getConstNotSyncing.notSyncingState, getConstNotSyncing.isUserPro],
      [getConstNotSyncing.notSyncingState, getConstNotSyncing.isCloudSyncingData],
      [getConstNotSyncing.notSyncingState, getConstNotSyncing.extensionIsEnabledData],
    ],
    getContext(store) {
      const system = store[getConst.system] ?? {};
      const local = store[getConstNotSyncing.notSyncingState] ?? {};
      const uuid =
        system[getConst.sharedState]?.[getConst.userUniqueIdentifier] ?? "";
      return {
        local,
        uuid,
        sessionId: "",
        eligible: canUseCloudSync({
          appIsPro: local[getConstNotSyncing.isUserPro] ?? false,
          uuid,
          isCloudSyncing:
            local[getConstNotSyncing.isCloudSyncingData] ?? false,
          isEnableExtension:
            local[getConstNotSyncing.extensionIsEnabledData] ?? true,
        }),
      };
    },
    createMeta: createCloudSyncMeta,
    retryDelay: getCloudSyncRetryDelay,
    platform: detectSettingsSyncPlatform(),
    optionsStorageKey: getConst.optionsState,
    systemStorageKey: getConst.system,
    systemBuckets: [
      getConst.extensionUiState,
      getConst.youtubePageState,
      getConst.summarizeWindowState,
    ],
    localStorageKey: getConstNotSyncing.notSyncingState,
    lastSyncKey: getConstNotSyncing.lastSyncingDateData,
    metaStorageKey: getConst.cloudSyncMeta,
    filterValue: filterSyncValue,
    prepareRelatedSettings: prepareEnvironmentSyncCommit,
    getIgnoredRemoteBindingIds,
    rebuildRuntimeSnapshot,
    scheduleRetry: createCloudSyncAlarmScheduler(browserApi),
  });
}
