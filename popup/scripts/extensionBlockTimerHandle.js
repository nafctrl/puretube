/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { storageService } from "../services/storageService.js";
import { uiStateService } from "../services/uiStateService.js";
import { messagingService } from "../services/messagingService.js";

export async function extensionBlockTimerHandler({ blockTime = 0, isDisable }) {
  if (isDisable) {
    await storageService.executeSemantic(
      storageService.semanticCommands.extensionSetEnabled,
      { enabled: false, blockTime },
    );

    uiStateService.setDisableState("true");

    if (blockTime !== 0) {
      await messagingService.startBlockTimerSignal();
    }
  } else {
    await storageService.executeSemantic(
      storageService.semanticCommands.extensionSetEnabled,
      { enabled: true },
    );

    uiStateService.setDisableState("false");

    await messagingService.stopBlockTimerSignal();
  }
}
