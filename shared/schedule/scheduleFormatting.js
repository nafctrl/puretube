/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { normalizeScheduleGroups } from "./scheduleValidation.js";

export function formatScheduleGroups(configuration) {
  return normalizeScheduleGroups(configuration)
    .map((group) => {
      const days = Array.isArray(group?.days) ? group.days.join(", ") : "";
      const intervals = Array.isArray(group?.intervals)
        ? group.intervals.map((interval) => `${interval.from} - ${interval.to}`)
        : [];
      return [days, ...intervals].filter(Boolean).join("\n");
    })
    .filter(Boolean)
    .join("\n\n");
}
