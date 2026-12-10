/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { messagingService } from "./messagingService.js";

export const summarizeService = {
  summarizeLimitsCheck: async function () {
    return await messagingService.userAuthSummaryLimits();
  },
};
