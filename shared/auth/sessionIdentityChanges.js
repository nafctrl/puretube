/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

(function installSessionIdentityChanges(root) {
  root.UnTrapShared ??= {};
  if (root.UnTrapShared.sessionIdentityChanges) return;
  const storageKey = "untrap_user_auth_session_v2";
  function changed(changes, keys) {
    const session = changes[storageKey];
    if (session && (
      session.oldValue?.sessionId !== session.newValue?.sessionId ||
      session.oldValue?.user?.uuid !== session.newValue?.user?.uuid
    )) return true;
    const system = changes[keys.system];
    return Boolean(system &&
      system.oldValue?.[keys.sharedState]?.[keys.userUniqueIdentifier] !==
      system.newValue?.[keys.sharedState]?.[keys.userUniqueIdentifier]);
  }
  root.UnTrapShared.sessionIdentityChanges = Object.freeze({ storageKey, changed });
})(globalThis);
