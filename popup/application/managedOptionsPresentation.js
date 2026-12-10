/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import "../../shared/options/managedOptionsRenderer.js";

const presentation = Object.freeze({
  categoryAttribute: "data-category-id",
  groupBodyClass: "ut-option-group ut-settings-list",
  rowClass: "ut-option-row",
  labelClass: "ut-control-label",
  titleClass: "ut-option-row__label",
  switchClass: "ut-switch",
  switchInputClass: "ut-switch__input",
  switchTrackClass: "ut-switch__track",
  selectContainerClass: "ut-select-wrap",
  selectClass: "ut-select",
  selectAttributes: Object.freeze({
    "data-variant": "compact",
    "data-options-control": "select",
  }),
  selectIconClass: "",
});

export function renderManagedOptions(options) {
  return globalThis.UnTrapGroupOptionsDomain.managedOptionsRenderer.render({
    ...options,
    presentation,
    onCategory(section, category) {
      options.onCategory?.(section, category);
    },
    getUpdateFailureMessage: () => globalThis.UnTrapUiCopy.get("options.updateFailed"),
  });
}
