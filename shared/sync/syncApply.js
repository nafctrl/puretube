/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export function canUseCloudSync({
  appIsPro,
  uuid,
  isCloudSyncing,
  isEnableExtension,
}) {
  return (
    Boolean(appIsPro) &&
    Boolean(uuid) &&
    isCloudSyncing &&
    Boolean(isEnableExtension)
  );
}

export function shouldApplyRemoteSettings({
  remoteLastModified,
  localLastSync,
}) {
  return Number(remoteLastModified) > Number(localLastSync ?? "0");
}

export function getSyncFields() {
  return ["untrap_LastSettingsModified", "untrap_FeaturesSettings"];
}
