/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { getConst } from "../../shared/constants/storageKeys.js";
import { tryToSyncFromServer } from "../scripts/syncMethods.js";
import { isBrowserSafari } from "./optionsCatalog.js";
import { loadBundledOptionsProjection } from "./optionsCatalog.js";
import {
  storageMutations,
  storageSelectors,
} from "../core/storageContext.js";
import { storageService } from "../services/storageService.js";
import { messagingService } from "../services/messagingService.js";

// Compatibility fallback for browsers/builds where background readiness failed.
export async function checkUpdates() {
  const {
    [getConst.remoteOptionsData]: remoteOptionsData = {
      desktop: [],
      mobile: [],
    },
  } = await storageService.get(getConst.remoteOptionsData);

  if (!remoteOptionsData.desktop.length || !remoteOptionsData.mobile.length) {
    await fillRemoteOptionsFromBundle();
  }
}

export async function handleUserAuthSession() {
  const safari = isBrowserSafari();

  if (!safari) {
    try {
      const tokenStatus = await messagingService.userAuthStatus();
      if (tokenStatus?.ok === true && tokenStatus.active === true) {
        tryToSyncFromServer();
        return;
      }
    } catch (error) {
      console.error("Token session restore unavailable:", error);
    }
  }
  if (safari && (await storageSelectors.getUserUuid())) {
    tryToSyncFromServer();
  }
}

async function fillRemoteOptionsFromBundle() {
  try {
    const { catalog, remoteOptionsData } = await loadBundledOptionsProjection();
    await storageService.executeSemantic(
      storageService.semanticCommands.catalogReplace,
      remoteOptionsData,
    );
    await storageMutations.setCurrentSettingsReleaseVersion(catalog.catalogVersion);
  } catch (error) {
    console.warn("Failed to load remote options from bundle during checkUpdates:", error);
  }
}
