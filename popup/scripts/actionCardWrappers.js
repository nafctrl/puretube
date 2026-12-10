/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

/**
 * Dependency-free action-card wrappers.
 */
export const linkActionCardWrapper = ({
  sectionId,
  href,
  content,
}) => /*html*/ `
    <a
      class="ut-action-card ut-navigation-card"
      id="${sectionId}"
      href="${href}"
      target="_blank"
    >${content}
    </a>`;
