/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { restrictToIntegerInput } from "../../shared/utils/domUtils.js";

export const formValidationService = {
  // inputs: Array<{ element: HTMLInputElement, min: number, max: number }>
  setNumberInputListeners: function ({ inputs, signal, onChange }) {
    inputs.forEach(({ element, min, max, inputCallback }) => {
      restrictToIntegerInput(element, signal);
      element.min = min;
      element.max = max;
      element.addEventListener(
        "blur",
        () => {
          const val = Number(element.value);
          if (val < min) element.value = min;
          else if (val > max) element.value = max;
          onChange?.();
          inputCallback?.();
        },
        { signal },
      );
    });
  },

  // inputs: Array<{ element: HTMLInputElement, min: number, max: number }>
  isNumberInputsValid: function (inputs) {
    return inputs.every(({ element, min }) => Number(element.value) >= min);
  },

  // radios: HTMLInputElement[]
  setRadioChangeListeners: function ({ radios, signal, onChange }) {
    radios.forEach((radio) => {
      radio.addEventListener("change", () => onChange?.(), { signal });
    });
  },

  // Returns true if any key in current differs from stored
  hasChanges: function ({ current, stored }) {
    return Object.keys(current).some((key) => current[key] !== stored[key]);
  },

  isTextAreaValid: function ({ element, minLength }) {
    return element.value.length >= minLength;
  },
};
