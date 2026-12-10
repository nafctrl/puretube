/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export function createBlankLayout(context) {
  const root = document.createElement("div");
  root.className = "layout layout--blank";

  const outlet = document.createElement("div");
  outlet.className = "outlet";

  root.appendChild(outlet);

  function mount() {}

  function unmount() {}

  return {
    element: root,
    outlet,
    mount,
    unmount,
  };
}
