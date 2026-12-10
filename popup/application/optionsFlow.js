/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { getConst } from "../../shared/constants/storageKeys.js";
import { ACTUAL_CATEGORIES } from "../constants/general-constants.js";
import { listOfFilteringKeyWords } from "../constants/general-constants.js";
import { previousTerms } from "../constants/general-constants.js";

import { storageService } from "../services/storageService.js";
import { runtimeService } from "../services/runtimeService.js";
import { optionsService } from "../services/optionsService.js";
import {
  mergeOptionsDomainV3Catalog,
  sameOptionsCatalogValue,
  optionsDomainV3Service,
  SHORTS_HIDE_EVERYWHERE_CAPABILITY,
} from "../services/optionsDomainV3Service.js";
import { recommendedValues } from "../constants/recommended-values.js";
import { storageMutations } from "../core/storageContext.js";
import { runPopupStateMutation } from "../state/popupStateActions.js";
import { POPUP_STATE_DOMAINS } from "../state/popupStateStoreCore.js";
import { selectOptionsState } from "../state/popupStateSelectors.js";

const optionPatches = (values) =>
  Object.entries(values).map(([key, value]) => ({
    domain: POPUP_STATE_DOMAINS.options,
    key,
    value,
  }));

async function applyOptionsDomainPlan(plan, { optionId, extraValues = {} }) {
  const stored = await storageService.get(getConst.remoteOptionsData);
  const catalog = mergeOptionsDomainV3Catalog(
    stored[getConst.remoteOptionsData],
    plan.catalogEntries,
    { releaseId: plan.releaseId },
  );
  const patch = {
    ...Object.fromEntries(
      plan.operations.map((operation) => {
        if (operation.path.length !== 1) {
          throw new Error("options_domain_v3_untrap_path_invalid");
        }
        return [operation.path[0], operation.value];
      }),
    ),
    ...extraValues,
  };
  await storageMutations.replaceOptionsCatalog(catalog);
  const mutationResult = await runPopupStateMutation({
    patches: optionPatches(patch),
    mutation: () =>
      storageMutations.applyOptionsPayload(patch, {
        sync: true,
        rebuildRuntime: true,
      }),
  });
  await runtimeService.reSnapshotRuntimeConfig({
    optionId,
    readiness: mutationResult?.runtimeReadiness,
  });
  return plan;
}

export async function bootstrapManagedOptionsCatalog(managedCatalog) {
  const entries = managedCatalog?.catalogEntries ?? [];
  if (!entries.length) return false;
  const stored = await storageService.get([
    getConst.remoteOptionsData,
    getConst.optionsState,
  ]);
  const currentCatalog = stored[getConst.remoteOptionsData];
  const nextCatalog = mergeOptionsDomainV3Catalog(currentCatalog, entries, {
    releaseId: managedCatalog.releaseId,
    replaceManaged: true,
  });
  const catalogChanged = !sameOptionsCatalogValue(nextCatalog, currentCatalog);
  const optionsState = stored[getConst.optionsState] ?? {};
  const entryBindingIds = new Set(entries.map((entry) => entry.bindingId));
  const patch = {};
  for (const binding of managedCatalog.bindings ?? []) {
    if (!entryBindingIds.has(binding.id) || binding.storage.path.length !== 1) continue;
    const key = binding.storage.path[0];
    if (key in optionsState) continue;
    const previousPath = (binding.previousStoragePaths ?? []).find(
      (path) => path.length === 1 && path[0] in optionsState,
    );
    patch[key] = previousPath
      ? optionsState[previousPath[0]]
      : binding.defaultsByPlatform?.[managedCatalog.platform] ??
        binding.defaultsByPlatform?.all ??
        false;
  }
  if (catalogChanged) await storageMutations.replaceOptionsCatalog(nextCatalog);
  if (Object.keys(patch).length) {
    await storageService.executeSemantic(
      storageService.semanticCommands.optionApplyValues,
      { values: patch, onlyMissing: true },
      { sync: true },
    );
  }
  if (catalogChanged || Object.keys(patch).length) {
    await runtimeService.reSnapshotRuntimeConfig({ optionId: "options_domain_v3_bootstrap" });
    return true;
  }
  return false;
}

export async function updateManagedOptionAndRefreshFlow(descriptor, value) {
  const plan = descriptor.capabilityKind === "composite" || descriptor.capabilityKind === "preset"
    ? await optionsDomainV3Service.resolveCapability(descriptor.capabilityId, value)
    : await optionsDomainV3Service.resolveBinding(descriptor.bindingId, value);
  if (!plan) throw new Error("options_domain_v3_managed_control_unavailable");
  return applyOptionsDomainPlan(plan, { optionId: descriptor.localOptionId });
}

export function initKeywordsFlow() {
  previousTerms.value = [];
}

export async function updateFilteringOptionAndRefreshFlow({ id, newValue }) {
  await runPopupStateMutation({
    patches: optionPatches({ [id]: newValue }),
    mutation: () => storageMutations.setOptionValue({ id, newValue }),
  });

  const keywords = await optionsService.getMergedKeywords();
  const optionsState = { ...selectOptionsState() };

  const previousOptionsState = { ...optionsState };

  optionsService.filterCategories(ACTUAL_CATEGORIES, keywords, optionsState);

  const changedOptions = Object.fromEntries(
    Object.entries(optionsState).filter(
      ([key, value]) => value !== previousOptionsState[key],
    ),
  );
  await runPopupStateMutation({
    patches: optionPatches(changedOptions),
    mutation: () =>
      storageService.executeSemantic(
        storageService.semanticCommands.optionApplyValues,
        { values: optionsState },
        { sync: true },
      ),
  });

  await runtimeService.reSnapshotRuntimeConfig({ optionId: id });
}

export async function updateOptionAndRefreshFlow({
  id,
  newValue,
  optionId = id,
}) {
  await updateOptionsAndRefreshFlow({ [id]: newValue }, { optionId });
}

export async function updateOptionsAndRefreshFlow(
  values,
  { optionId } = {},
) {
  const mutationResult = await runPopupStateMutation({
    patches: optionPatches(values),
    mutation: () =>
      storageService.executeSemantic(
        storageService.semanticCommands.optionApplyValues,
        { values },
        { sync: true, rebuildRuntime: true },
      ),
  });

  await runtimeService.reSnapshotRuntimeConfig({
    optionId,
    readiness: mutationResult?.runtimeReadiness,
  });
}

export async function hideAllShortsAndRefresh(value) {
  const mainRoot = document
    .getElementById("app")
    ?.querySelector("#mainScreen");

  if (mainRoot) {
    mainRoot
      .querySelectorAll(
        `.ut-switch__input[id*="${listOfFilteringKeyWords.untrap_global_hide_all_shorts}"]:not([id*="exclude"])`,
      )
      .forEach((checkbox) => {
        checkbox.checked = value;
      });
  }

  const capabilityPlan = await optionsDomainV3Service.resolveBooleanPlan(
    SHORTS_HIDE_EVERYWHERE_CAPABILITY,
    value,
  );
  if (capabilityPlan) {
    try {
      await applyOptionsDomainPlan(capabilityPlan, {
        optionId: "untrap_global_hide_all_shorts",
      });
      return;
    } catch {
      // A stale or unsupported server graph falls back to the bundled flow.
    }
  }

  await updateFilteringOptionAndRefreshFlow({
    id: "untrap_global_hide_all_shorts",
    newValue: value,
  });
}

// Turns on every Recommended setting in one save, so the page refreshes once
// and Settings protection asks at most once. Hide all Shorts expands into
// several stored settings, so it is resolved through its capability plan.
export async function applyRecommendedOptionsAndRefresh({ platform } = {}) {
  const extraValues = Object.fromEntries(
    Object.entries(recommendedValues).filter(
      ([id]) => platform !== "mobile" || id !== "untrap_home_suggestions_columns_count",
    ),
  );
  const shortsPlan = await optionsDomainV3Service.resolveBooleanPlan(
    SHORTS_HIDE_EVERYWHERE_CAPABILITY,
    true,
  );
  if (!shortsPlan) throw new Error("recommended_options_shorts_unavailable");
  await applyOptionsDomainPlan(shortsPlan, {
    optionId: "untrap_recommended_settings",
    extraValues,
  });
  return Object.keys(extraValues).length + shortsPlan.operations.length;
}

export function hideAllAdsAndRefresh(value) {
  const optionId = "untrap_global_hide_all_ads";
  const currentOptionsState = { ...selectOptionsState() };
  const optionsState = {
    ...currentOptionsState,
    [optionId]: value,
  };

  return optionsService.getMergedKeywords(optionsState).then(async (keywords) => {
    optionsService.filterCategories(ACTUAL_CATEGORIES, keywords, optionsState);
    const values = Object.fromEntries(
      Object.entries(optionsState).filter(
        ([key, nextValue]) => nextValue !== currentOptionsState[key],
      ),
    );
    values[optionId] = value;

    const mutationResult = await runPopupStateMutation({
      patches: optionPatches(values),
      mutation: () =>
        storageService.executeSemantic(
          storageService.semanticCommands.optionApplyValues,
          { values },
          { sync: true, rebuildRuntime: true },
        ),
    });

    await runtimeService.reSnapshotRuntimeConfig({
      optionId,
      readiness: mutationResult?.runtimeReadiness,
    });
  });
}
