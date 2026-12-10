/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export async function copyTextToClipboard(
  text,
  { navigatorRef = globalThis.navigator } = {},
) {
  const clipboard = navigatorRef?.clipboard;
  if (typeof clipboard?.writeText !== "function") {
    throw new Error("clipboard_unavailable");
  }

  await clipboard.writeText(String(text ?? ""));
}
