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
import { storageService } from "../services/storageService.js";
import { createPopupStateStore } from "./popupStateStoreCore.js";

const storageKeys = Object.freeze({
  system: getConst.system,
  options: getConst.optionsState,
  notSyncing: getConstNotSyncing.notSyncingState,
  youtubePage: getConst.youtubePageState,
  extensionUi: getConst.extensionUiState,
  shared: getConst.sharedState,
});

export const popupStateStore = createPopupStateStore({
  storageKeys,
  readInitialState: () =>
    storageService.get([
      storageKeys.system,
      storageKeys.options,
      storageKeys.notSyncing,
    ]),
  subscribeToStorage: (listener) => storageService.subscribe(listener),
  unsubscribeFromStorage: (listener) => storageService.unsubscribe(listener),
});
