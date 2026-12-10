/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { attachBackgroundMessageRouter } from "./messaging/backgroundMessageIngress.js";
import "../shared/runtime/storageMutationContract.js";
import { CURRENT_RUNTIME_CONTRACT_VERSION } from "../shared/lifecycle/lifecycleConstants.js";
import { getConstNotSyncing } from "../shared/constants/storageKeys.js";
import { userAuthApi } from "../shared/auth/userAuthApi.js";
import { installAutomationControl } from "./automation/automationControl.js";
import { createBackgroundOperations } from "./core/backgroundOperations.js";
import { createAppContextTracker } from "./core/appContextTracker.js";
import { registerBackgroundEvents } from "./core/backgroundEventRegistrar.js";
import { createLifecycleCoordinator } from "./core/lifecycleCoordinator.js";
import { createRuntimeUpdateDiagnostics } from "./core/runtimeUpdateDiagnostics.js";
import { createSnapshotRebuildScheduler } from "./core/snapshotRebuildScheduler.js";
import { createTabRuntimeUpdateCoordinator } from "./core/tabRuntimeUpdateCoordinator.js";
import { registerActiveTabMessageProxy } from "./messaging/activeTabMessageProxy.js";
import { createBackgroundMessageRouter } from "./messaging/backgroundMessageRouter.js";
import { createOptionalContentFeatureLoader } from "./messaging/optionalContentFeatures.js";
import { registerFirefoxLifecycle } from "./platform/firefoxLifecycle.js";
import { getSettingsProtectionIgnoredSyncBindings } from "./settingsProtection/settingsProtectionGate.js";
import { loadBundledOptions, resetBundledOptionsLoader } from "./services/bundledOptionsService.js";
import { createBackgroundStateServices } from "./storage/backgroundStateComposition.js";
import { createBackgroundStorageRepository } from "./storage/backgroundStorageRepository.js";
import { createBackgroundCloudSyncCoordinator } from "./sync/cloudSyncComposition.js";
import { createExtensionTimerCoordinator } from "./timers/extensionTimerCoordinator.js";
import { createEffectiveOptionsCache } from "./services/effectiveOptionsCache.js";
import { createEnvironmentOptimizationCoordinator } from "./environments/environmentOptimizationCoordinator.js";
import { createSessionArchitectureV2 } from "./sessions/sessionArchitectureV2.js";

globalThis.browser ??= globalThis.chrome;
const browser = globalThis.browser;
const contracts = globalThis.UnTrapShared;
registerFirefoxLifecycle({ browserApi: browser });
registerActiveTabMessageProxy({ browserApi: browser });

const repository = createBackgroundStorageRepository(browser);
const { settingsProtectionGate, backgroundStateCoordinator } = createBackgroundStateServices({
  repository,
  contract: contracts.storageMutationContract,
});

const extensionTimerCoordinator = createExtensionTimerCoordinator({
  browserApi: browser,
  patchNotSyncingState: (patch) =>
    backgroundStateCoordinator.enqueue(
      contracts.storageMutationContract.createSemanticCommand(
        contracts.storageMutationContract.semanticCommands.timerPatchState,
        { localPatch: patch },
      ),
      { source: "background" },
    ),
});

const tabRuntimeUpdateCoordinator = createTabRuntimeUpdateCoordinator({
  browserApi: browser,
});

const runtimeUpdateDiagnostics = createRuntimeUpdateDiagnostics({
  storageArea: browser.storage.local,
  runtimeVersion: browser.runtime.getManifest().version,
  runtimeContractVersion: CURRENT_RUNTIME_CONTRACT_VERSION,
});

const effectiveOptions = createEffectiveOptionsCache({
  repository,
  loadOptions: () => loadBundledOptions(browser),
  resetLoader: resetBundledOptionsLoader,
});

const getBundledOptions = effectiveOptions.load;

const lifecycleCoordinator = createLifecycleCoordinator({
  repository,
  loadOptions: getBundledOptions,
  getOptionsGeneration: () => effectiveOptions.generation,
  extensionVersion: browser.runtime.getManifest().version,
  runtimeUpdateDiagnostics,
  defaultOptionOverrides: {},
});

const snapshotRebuildScheduler = createSnapshotRebuildScheduler({
  rebuild: () =>
    lifecycleCoordinator.ensureRuntimeReady({ forceSnapshot: true }),
  debounceMs: 100,
});

let ensureSessionRuntimeReady = async () => undefined;

installAutomationControl({
  repository,
  stateCoordinator: backgroundStateCoordinator,
  contract: contracts.storageMutationContract,
  snapshotRebuildScheduler,
  ensureRuntimeReady: () => ensureSessionRuntimeReady(),
});

const environmentOptimizationCoordinator =
  createEnvironmentOptimizationCoordinator({
    browserApi: browser,
    repository,
    stateCoordinator: backgroundStateCoordinator,
    storageMutationContract: contracts.storageMutationContract,
    rebuildRuntimeSnapshot: (reason) => snapshotRebuildScheduler.flush(reason),
  });

const sessionArchitectureV2 = createSessionArchitectureV2({
  browserApi: browser,
  repository,
  environmentOptimizationCoordinator,
  rebuildRuntimeSnapshot: (reason) => snapshotRebuildScheduler.flush(reason),
  ensureRuntimeReady: () => ensureSessionRuntimeReady(),
});

const cloudSyncCoordinator = createBackgroundCloudSyncCoordinator({
  repository,
  api: userAuthApi,
  authorizedRequest: async () => ({ ok: false, error: "auth_disabled" }),
  loadCatalog: async () => (await getBundledOptions()).catalog,
  getCatalogGeneration: () => effectiveOptions.generation,
  getIgnoredRemoteBindingIds: getSettingsProtectionIgnoredSyncBindings,
  rebuildRuntimeSnapshot: () =>
    snapshotRebuildScheduler.flush("cloud-pull"),
  browserApi: browser,
});

const { runCloudSync, restoreCloudSyncOrPull, ensureRuntimeReady } = createBackgroundOperations({
  lifecycleCoordinator,
  cloudSyncCoordinator,
});

ensureSessionRuntimeReady = ensureRuntimeReady;

const messageRouter = createBackgroundMessageRouter({
  appContextTracker: createAppContextTracker({ browserApi: browser }),
  loadOptionalContentFeature: createOptionalContentFeatureLoader({ browserApi: browser, repository, ensureRuntimeReady }),
  browserApi: browser,
  contracts,
  backgroundStateCoordinator,
  extensionTimerCoordinator,
  ensureRuntimeReady,
  snapshotRebuildScheduler,
  runCloudSync,
  cloudSyncCoordinator,
  runtimeUpdateDiagnostics,
  settingsProtectionGate,
  environmentOptimizationCoordinator,
  sessionArchitectureV2,
});

attachBackgroundMessageRouter(messageRouter);
void runtimeUpdateDiagnostics.recordBackgroundStart();

registerBackgroundEvents({
  browserApi: browser,
  runtimeUpdateDiagnostics,
  tabRuntimeUpdateCoordinator,
  ensureRuntimeReady,
  runCloudSync,
  restoreCloudSyncOrPull,
  cloudSyncCoordinator,
  extensionTimerCoordinator,
  snapshotRebuildScheduler,
  backgroundStateCoordinator,
  storageMutationContract: contracts.storageMutationContract,
  sessionArchitectureV2,
});
