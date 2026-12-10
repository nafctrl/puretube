/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

(function installEnvironmentOptimizationMessages(root) {
  root.UnTrapShared ??= {};
  if (root.UnTrapShared.environmentOptimizationMessages) return;

  root.UnTrapShared.environmentOptimizationMessages = Object.freeze({
    sessionStart: "untrapEnvironmentSessionStart",
    selectEnvironment: "untrapEnvironmentSessionChoice",
    startSession: "untrapStartEnvironmentSession",
    saveSessionDefaults: "untrapSaveEnvironmentSessionDefaults",
    sessionActivity: "untrapEnvironmentSessionActivity",
  });
})(globalThis);
