/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export function createBackgroundOperations({
  lifecycleCoordinator,
  cloudSyncCoordinator,
}) {
  function runCloudSync(operation) {
    return cloudSyncCoordinator[operation]().catch((error) => {
      console.error(`Cloud sync ${operation} failed:`, error);
      return { synced: false, error: error.message ?? "cloud_sync_failed" };
    });
  }

  async function restoreCloudSyncOrPull() {
    try {
      const result = await cloudSyncCoordinator.retryPending();
      if (result.reason === "no_retry") return await runCloudSync("pull");
      return result;
    } catch (error) {
      console.error("Cloud sync startup failed:", error);
      return { synced: false, error: error.message ?? "cloud_sync_failed" };
    }
  }

  function ensureRuntimeReady(options) {
    return lifecycleCoordinator.ensureRuntimeReady(options).catch((error) => {
      console.error("Runtime readiness failed:", error);
      throw error;
    });
  }

  return Object.freeze({
    runCloudSync,
    restoreCloudSyncOrPull,
    ensureRuntimeReady,
  });
}
