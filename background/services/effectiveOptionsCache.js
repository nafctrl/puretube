/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export function createEffectiveOptionsCache({ repository, loadOptions, resetLoader }) {
  let pending = null;
  let generation = 0;
  return Object.freeze({
    get generation() { return generation; },
    async load() {
      // The underlying bundle loader reads browser storage directly. Cross the
      // writer queue first so a cache miss cannot observe an admitted journal
      // before its release overlay and related settings have been installed.
      await repository.get([]);
      if (!pending) {
        const request = loadOptions().catch(error => {
          if (pending === request) pending = null;
          throw error;
        });
        pending = request;
      }
      return pending;
    },
    invalidate() {
      generation += 1;
      resetLoader();
      pending = null;
    },
  });
}
