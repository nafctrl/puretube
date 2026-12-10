/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import {
  globalMainOptionList,
  tweaksOptionIds,
} from "../../constants/main-options-list.js";
import { getLocalizedNameByClass } from "../../application/optionsCatalog.js";

export const TWEAKS_CATEGORY_ID = "tweaks";
const TWEAKS_TITLE_CLASS = ".optimize-tweaks-section-title";

function tweakOption(id) {
  return globalMainOptionList.find((option) => option.id === id) ?? null;
}

function localizedLabel(labelClass) {
  return labelClass ? getLocalizedNameByClass(`.${labelClass}`) : "";
}

function toCategoryOption(option) {
  const selects = (option.selects ?? []).map((choice) => ({
    id: choice.value ?? choice.id,
    name: choice.text ?? localizedLabel(choice.labelClass),
  }));
  return {
    id: option.id,
    name: localizedLabel(option.labelClass),
    type: option.type,
    defaultValue: option.defaultValue,
    ...(selects.length ? { selects } : {}),
    ...(option.badgeClass
      ? { badgeClass: option.badgeClass, badgeVariant: option.badgeVariant }
      : {}),
  };
}

// The Tweaks page is a regular category for Browse features, built from the
// same option definitions the Recommended page used to render.
export function createTweaksCategory() {
  const options = tweaksOptionIds
    .map(tweakOption)
    .filter(Boolean)
    .map(toCategoryOption)
    .filter((option) => option.name);
  return {
    categoryId: TWEAKS_CATEGORY_ID,
    categoryName: getLocalizedNameByClass(TWEAKS_TITLE_CLASS) || "Tweaks",
    categoryGroups: [
      {
        groupId: `${TWEAKS_CATEGORY_ID}-group`,
        groupName: getLocalizedNameByClass(TWEAKS_TITLE_CLASS) || "Tweaks",
        parentCategoryId: TWEAKS_CATEGORY_ID,
        options,
      },
    ],
  };
}

export function getTweakDefaultValue(id) {
  return tweaksOptionIds.includes(id) ? tweakOption(id)?.defaultValue : undefined;
}

// Some tweaks do more than store a value (for example telling the open YouTube
// tab to change quality). Run that action after the value is saved.
export async function runTweakCallback(id, value) {
  if (!tweaksOptionIds.includes(id)) return;
  const callback = tweakOption(id)?.callback;
  if (typeof callback === "function") await callback(value);
}
