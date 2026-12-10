/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { browser } from "../../shared/globalHelpers.js";

let _syncHook = null;
let _protectionHandler = null;
let _protectionGrant = null;
let _plusHandler = null;
let _entitlementRefreshHandler = null;
const _storageListeners = new Set();
let _storageChangeSubscribed = false;
const _storageMutationContract =
  globalThis.UnTrapShared.storageMutationContract;

async function _sendWithProtection(message) {
  const send = (grant = _protectionGrant) =>
    browser.runtime.sendMessage(
      grant ? { ...message, protectionGrant: grant } : message,
    );
  let response = await send();
  if (
    response?.ok !== true &&
    response?.error === "settings_protection_required" &&
    _protectionHandler
  ) {
    const grant = await _protectionHandler(response);
    if (!grant) {
      throw new Error("settings_protection_cancelled");
    }
    _protectionGrant = grant;
    response = await send(grant);
  }
  return response;
}

async function _sendStorageMutation(command, options) {
  const response = await _sendWithProtection(command, options);
  if (response?.ok !== true) {
    const error = new Error(response?.error ?? "storage_mutation_failed");
    error.code = response?.error ?? "storage_mutation_failed";
    error.details = response;
    throw error;
  }
  return response;
}

function _dispatchStorageChange(changes, areaName) {
  for (const listener of [..._storageListeners]) {
    try {
      listener(changes, areaName);
    } catch (_error) {
      // Storage consumers are isolated so one UI listener cannot block others.
    }
  }
}

function _startStorageDispatcher() {
  if (_storageChangeSubscribed || _storageListeners.size === 0) return;
  browser.storage.onChanged.addListener(_dispatchStorageChange);
  _storageChangeSubscribed = true;
}

function _stopStorageDispatcher() {
  if (!_storageChangeSubscribed || _storageListeners.size !== 0) return;
  browser.storage.onChanged.removeListener(_dispatchStorageChange);
  _storageChangeSubscribed = false;
}

export const storageService = {
  semanticCommands: _storageMutationContract.semanticCommands,

  executeSemantic: async function (
    command,
    payload = {},
    { sync = false, rebuildRuntime = false } = {},
  ) {
    const mutation = _storageMutationContract.createSemanticCommand(
      command,
      payload,
    );
    const response = await _sendStorageMutation(
      rebuildRuntime
        ? { ...mutation, rebuildRuntimeSnapshot: true }
        : mutation,
    );
    if (sync && _syncHook) {
      // Keep the popup alive until the background acknowledges the push. This
      // is especially important in Safari, where dismissing/suspending the
      // extension popup can otherwise abandon the fire-and-forget message
      // after the local storage mutation has already succeeded.
      await _syncHook();
    }
    return response;
  },

  setSyncHook: function (fn) {
    _syncHook = fn;
  },

  setProtectionHandler: function (fn) {
    _protectionHandler = typeof fn === "function" ? fn : null;
  },

  sendProtectedMessage: async function (message) {
    return await _sendWithProtection(message);
  },

  get: async function (keys) {
    return await browser.storage.local.get(keys);
  },

  subscribe: function (listener) {
    if (typeof listener !== "function" || _storageListeners.has(listener)) {
      return;
    }
    _storageListeners.add(listener);
    _startStorageDispatcher();
  },

  unsubscribe: function (listener) {
    if (!_storageListeners.delete(listener)) return;
    _stopStorageDispatcher();
  },

  get subscriberCount() {
    return _storageListeners.size;
  },

  get physicalSubscriptionActive() {
    return _storageChangeSubscribed;
  },

  getAll: async function () {
    return await browser.storage.local.get(null);
  },
};
