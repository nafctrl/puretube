/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import {
  getConst,
  getConstNotSyncing,
} from "../../shared/constants/storageKeys.js";
import { defaultValuesArray } from "../../shared/constants/styles.js";

import { storageService } from "./storageService.js";
import { uiStateService } from "./uiStateService.js";
import { runtimeService } from "./runtimeService.js";
import { isBrowserSafari } from "../application/optionsCatalog.js";

export const initStateService = {
  setStorageByDefault: async function () {
    const result = await storageService.get(getConst.runtimeSnapshot);
    const runtimeSnapshot = result[getConst.runtimeSnapshot] ?? null;

    if (!runtimeSnapshot) {
      const cssStyleArray = [];
      const optionState = {};
      const defaultOverrides = {};

      defaultValuesArray.forEach((item) => {
        optionState[item.id] = Object.hasOwn(defaultOverrides, item.id)
          ? defaultOverrides[item.id]
          : true;

        if (optionState[item.id] === true && item.styles.length) {
          item.styles.forEach((style) => {
            cssStyleArray.push(style);
          });
        }
      });

      const cssNormalizingArray = runtimeService.processStyles(cssStyleArray);

      await storageService.executeSemantic(
        storageService.semanticCommands.initializeDefaults,
        {
          runtimeSnapshot: {
            css: cssNormalizingArray,
            flags: {},
          },
          optionValues: optionState,
        },
      );

      // initializeDefaults is only a storage seed. Always replace it with a
      // complete, revisioned snapshot and wait for content acknowledgement.
      await runtimeService.reSnapshotRuntimeConfig();

    }
  },

  setProStatusToHtml: async function () {
    const result = await storageService.get(getConstNotSyncing.notSyncingState);
    const notSyncingState = result[getConstNotSyncing.notSyncingState] ?? {};
    const isPro = notSyncingState[getConstNotSyncing.isUserPro] ?? false;
    uiStateService.setProState(isPro);
  },

  initExtensionDate: async function () {
    const result = await storageService.get(getConstNotSyncing.notSyncingState);
    const notSyncingState = result[getConstNotSyncing.notSyncingState] ?? {};

    const isInitExtensionDate =
      notSyncingState[getConstNotSyncing.initExtensionDate] ?? "";

    if (!isInitExtensionDate) {
      const formattedDate = new Date().toLocaleDateString("uk-UA");

      await storageService.executeSemantic(
        storageService.semanticCommands.lifecycleInitializeDate,
        { date: formattedDate },
      );
    }
  },

  incrementPopupOpened: async function () {
    await storageService.executeSemantic(
      storageService.semanticCommands.lifecycleIncrementPopupOpened,
    );
  },
};
