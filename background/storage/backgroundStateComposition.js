/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { createSettingsProtectionGate } from "../settingsProtection/settingsProtectionGate.js";
import { createBackgroundStateCoordinator } from "./backgroundStateCoordinator.js";
import { createStorageMutationPolicy } from "./storageMutationPolicy.js";
import { createStorageSemanticMutationExecutor } from "./storageSemanticMutationExecutor.js";

// Every semantic command and its access checks use the same buffered view.
export function createBackgroundStateServices({ repository, contract }) {
  const settingsProtectionGate = createSettingsProtectionGate({
    repository,
    contract,
  });
  const backgroundStateCoordinator = createBackgroundStateCoordinator({
    repository,
    contract,
    policy: createStorageMutationPolicy({
      contract,
    }),
    mutationGuard: {
      async beforeMutation(command, context, view) {
        await settingsProtectionGate.beforeMutation(command, context, view);
      },
    },
    semanticExecutor: createStorageSemanticMutationExecutor({
      contract,
    }),
  });
  return { settingsProtectionGate, backgroundStateCoordinator };
}
