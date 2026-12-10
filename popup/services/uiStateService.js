/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export const uiStateService = {
  setLocalAccess: function (access) {
    document.documentElement.dataset.localAccess =
      ["paidDistribution", "legacy", "free", "unavailable"].includes(access)
        ? access : "unavailable";
    document.dispatchEvent(new Event("native-local-access-changed"));
  },

  setAttribute: function ({ element, key, value }) {
    if (element) {
      element.setAttribute(key, value);
    }
  },

  setProState: function (isPro) {
    document.documentElement.dataset.plusState = isPro ? "active" : "free";
  },

  setDisableState: function (isDisabled) {
    const disabled = isDisabled === true || isDisabled === "true";
    document.documentElement.dataset.extensionState = disabled
      ? "disabled"
      : "enabled";
  },

  setIsLoginState: function (value) {
    const isSignedIn = value === true || value === "true";
    document.documentElement.dataset.authState = isSignedIn
      ? "signed-in"
      : "signed-out";
  },

  getRootState: function (name) {
    return document.documentElement.dataset[name];
  },
};
