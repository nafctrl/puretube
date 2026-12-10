/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

function removeOldFont() {
  const fontLink = document.querySelector(".untrapFontLink");

  if (fontLink) {
    fontLink.remove();
  }

  const fontStyle = document.querySelector(".untrapFontStyle");

  if (fontStyle) {
    fontStyle.remove();
  }
}

function setFont() {
  runtimeSnapshotService.ready.then(() => {
    const { flags = {} } = runtimeSnapshotService.getCurrent() ?? {};
    const fontToSet = flags["untrap_appearance_font"] ?? "default";

    validateFont(fontToSet);
  });
}

function validateFont(fontToSet) {
  if (fontToSet != "default") {
    removeOldFont();

    const fontLink = document.createElement("link");
    fontLink.classList.add("untrapFontLink");
    fontLink.rel = "stylesheet";
    fontLink.href = "//fonts.googleapis.com/css2?family=" + fontToSet;

    const fontStyle = document.createElement("style");
    fontStyle.classList.add("untrapFontStyle");
    fontStyle.textContent = '*{font-family:"' + fontToSet + '" !important}';

    document.head.appendChild(fontLink);
    document.head.appendChild(fontStyle);
  } else {
    removeOldFont();
  }
}
