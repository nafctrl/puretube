/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

const DELEGATE_ACTION = "delegateToBackground";

export function registerActiveTabMessageProxy({ browserApi }) {
  browserApi.runtime.onMessage.addListener(
    (message, _sender, sendResponse) => {
      if (message?.action !== DELEGATE_ACTION) return undefined;

      void browserApi.tabs
        .query({ currentWindow: true, active: true })
        .then((tabs) => {
          const tabId = tabs[0]?.id;
          if (tabId === undefined) return null;
          return browserApi.tabs.sendMessage(tabId, message.payload);
        })
        .then(sendResponse)
        .catch(() => sendResponse(null));

      return true;
    },
  );
}
