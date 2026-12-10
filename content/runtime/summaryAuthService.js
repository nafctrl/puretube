/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

/** Opens the extension-owned authentication surface without collecting page credentials. */
(function installSummaryAuthService(root) {
  root.UnTrapContentRuntime ??= {};
  if (root.UnTrapContentRuntime.summaryAuthService) return;

  root.UnTrapContentRuntime.summaryAuthService = Object.freeze({
    getStatus: async () => {
      const contract = root.UnTrapShared.summaryAuthMessages;
      return await browser.runtime.sendMessage({
        action: contract.action,
        command: contract.commands.getStatus,
      });
    },
    openNativeApp: () => {
      root.open("untrapforyt://account");
      return { ok: true, opened: true };
    },
    openExtensionAuth: async () => {
      const contract = root.UnTrapShared.summaryAuthMessages;
      return await browser.runtime.sendMessage({
        action: contract.action,
        command: contract.commands.openPopup,
      });
    },
  });
})(globalThis);
