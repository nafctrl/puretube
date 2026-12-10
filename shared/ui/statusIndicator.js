/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

/** Informational metadata; its containing row owns all interaction. */
export function createStatusIndicator({ label, id, appearance = "plain" }) {
  const element = document.createElement("span");
  element.className = "ut-status-indicator";
  if (appearance === "badge") {
    element.classList.add("ut-badge");
    element.dataset.variant = "active";
  }
  if (id) element.id = id;
  element.dataset.appearance = appearance;
  const dot = document.createElement("span");
  dot.className = "ut-status-indicator__dot";
  dot.setAttribute("aria-hidden", "true");
  const text = document.createElement("span");
  text.textContent = label;
  if (appearance !== "badge") element.append(dot);
  element.append(text);
  return element;
}
