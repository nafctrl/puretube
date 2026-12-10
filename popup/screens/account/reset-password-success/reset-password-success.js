/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { htmlTemplates } from "../../../constants/html-templates.js";

import { setBackButtonListener } from "../../../scripts/extensionHelpers.js";

export function createResetPasswordSuccessdfulScreen(context) {
  const root = document.createElement("div");
  root.className = "ut-screen";

  root.id = "resetPasswordSuccessfulScreen";
  root.innerHTML = htmlTemplates.resetPasswordSuccessfulScreen;

  const resetPasswordSuccessdfulScreenController = new AbortController();
  const { signal } = resetPasswordSuccessdfulScreenController;

  function mount() {
    setBackButtonListener({
      root,
      context,
      signal,
      screenName: "proLoginScreen",
    });
  }

  function unmount() {
    resetPasswordSuccessdfulScreenController.abort();
  }

  return {
    element: root,
    mount,
    unmount,
  };
}
