/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { getConst } from "../../shared/constants/storageKeys.js";
import { MIN_LENGTH_LOCKED_PROMT } from "../constants/general-constants.js";
import { selectExtensionUiState } from "../state/popupStateSelectors.js";

export const textAreaService = {
  showLockedExtensionPromtError: function ({
    errorElement,
    successElement,
    text,
    button,
    dynamicCount,
  }) {
    if (text.length < MIN_LENGTH_LOCKED_PROMT) {
      if (successElement) successElement.hidden = true;
      errorElement.hidden = false;
      if (button) button.disabled = true;
      if (dynamicCount) dynamicCount.dataset.state = "error";
    } else {
      errorElement.hidden = true;
      if (button) button.disabled = false;
      if (dynamicCount) delete dynamicCount.dataset.state;
    }
  },

  getLockedDisableExtensionPromt: function ({
    textArea,
    countSymbolsElement,
    button,
  }) {
    const extensionUiState = selectExtensionUiState();

    const promt = extensionUiState[getConst.lockedDisableExtensionPromt] ?? "";

    if (promt) {
      textArea.value = promt;
      countSymbolsElement.textContent = promt.length;
      if (button) button.disabled = false;
    } else {
      countSymbolsElement.textContent = textArea.value.length;
    }
  },

  setLockedDisableExtensionPromt: async function ({
    successElement,
    text,
    onSave,
  }) {
    if (text.length >= MIN_LENGTH_LOCKED_PROMT) {
      if (successElement) successElement.hidden = false;
      await onSave();
    }
  },
};
