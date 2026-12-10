/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { getConst } from "../../../../shared/constants/storageKeys.js";
import { formatScheduleGroups } from "../../../../shared/schedule/scheduleFormatting.js";
import { htmlTemplates } from "../../../constants/html-templates.js";

import { storageService } from "../../../services/storageService.js";

function scheduleBlockExtension(root) {
  storageService.get(getConst.system).then((result) => {
    const systemState = result[getConst.system] ?? {};

    const youtubePageState = systemState[getConst.youtubePageState] ?? {};

    const stringToDisplay = formatScheduleGroups({
      groups: youtubePageState[getConst.youtubeBlockingScheduleGroupsData],
      days: youtubePageState[getConst.youtubeBlockingScheduleDaysData],
      intervals:
        youtubePageState[getConst.youtubeBlockingScheduleTimeIntervalsData],
    });

    root.querySelector("#scheduleBlockingDaysSpan").textContent =
      stringToDisplay;
  });
}

export function createScheduleLockedScreen(context) {
  const root = document.createElement("div");
  root.className = "ut-screen";

  root.id = "scheduleLockedScreen";
  root.innerHTML = htmlTemplates.scheduleLockedScreen;

  function mount() {
    scheduleBlockExtension(root);
  }

  function unmount() {}

  return {
    element: root,
    mount,
    unmount,
  };
}
