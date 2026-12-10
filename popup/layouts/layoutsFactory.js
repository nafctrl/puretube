/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { createBlankLayout } from "./blank/blankLayout.js";
import { createDefaultLayout } from "./default/defaultLayout.js";

const layouts = {
  default: createDefaultLayout,
  blank: createBlankLayout,
};

export function getLayout(name, context) {
  const factory = layouts[name] ?? layouts.default;
  return () => factory(context);
}
