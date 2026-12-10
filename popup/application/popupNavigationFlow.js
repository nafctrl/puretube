/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

/** Consumes only the allowlisted, background-owned popup deep link. */
export async function consumeInitialPopupRoute({ messagingService, contract }) {
  try {
    const result = await messagingService.consumeSummaryAuthNavigationIntent();
    if (
      result?.ok === true &&
      result.route === contract.navigationIntent.route
    ) {
      return result.route;
    }
  } catch (_error) {
    // A regular toolbar popup remains available if the intent cannot be read.
  }
  return null;
}
