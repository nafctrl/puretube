/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { getConst } from "../../shared/constants/storageKeys.js";
export { recommendedValues } from "./recommended-values.js";

import { messagingService } from "../services/messagingService.js";
import {
  hideAllAdsAndRefresh,
  hideAllShortsAndRefresh,
} from "../application/optionsFlow.js";

export const globalMainOptionList = [
  {
    id: getConst.hideAllShorts,
    type: "checkbox",
    labelClass: "mainGlobalOptions-translate-hideAllShorts",
    defaultValue: false,
    callback: hideAllShortsAndRefresh,
  },
  {
    id: getConst.hidePopUps,
    type: "checkbox",
    labelClass: "mainGlobalOptions-translate-hide-pop-ups",
    defaultValue: false,
    callback: async () => {},
  },
  {
    id: getConst.hideAllAds,
    type: "checkbox",
    labelClass: "mainGlobalOptions-translate-hideAllBannerAds",
    defaultValue: false,
    callback: hideAllAdsAndRefresh,
  },
  {
    id: getConst.skipVideoAds,
    type: "checkbox",
    labelClass: "mainGlobalOptions-translate-skipVideoAds",
    badgeClass: "experimental-badge-text",
    badgeVariant: "experimental",
    defaultValue: false,
    noteClass: "note-text",
    callback: async (value) =>
      await messagingService.skipYoutubeVideoAds(value),
  },
  {
    id: getConst.addSummarizeButtonState,
    type: "checkbox",
    labelClass: "mainGlobalOptions-translate-addSumarizeButton",
    defaultValue: false,
    callback: async (value) => await messagingService.addSummarizeButton(value),
  },
  {
    id: getConst.disableAutoplay,
    type: "checkbox",
    labelClass: "mainGlobalOptions-translate-disableVideoAutoplay",
    defaultValue: false,
    callback: async (value) => await messagingService.setVideoAutoPlay(value),
  },
  {
    id: getConst.videoQuality,
    type: "select",
    labelClass: "mainGlobalOptions-translate-videoQuality",
    defaultValue: "auto",
    selects: [
      {
        value: "auto",
        labelClass: "mainGlobalOptions-translate-videoQuality-defaultValue",
      },
      {
        value: "lowest",
        labelClass: "mainGlobalOptions-translate-videoQuality-lowest",
      },
      { value: "tiny", text: "144p" },
      { value: "small", text: "240p" },
      { value: "medium", text: "360p" },
      { value: "large", text: "480p" },
      { value: "hd720", text: "720p" },
      { value: "hd1080", text: "1080p" },
      { value: "hd1440", text: "1440p" },
      { value: "hd2160", text: "2160p (4K)" },
      { value: "highres", text: "4320p (8K)" },
      {
        value: "highest",
        labelClass: "mainGlobalOptions-translate-videoQuality-highest",
      },
    ],
    callback: async (value) => await messagingService.setVideoQuality(value),
  },
  {
    id: getConst.showNativePlayer,
    type: "checkbox",
    labelClass: "mainGlobalOptions-translate-showNativeVideoPlayer",
    defaultValue: false,
    callback: async (value) => messagingService.setNativeVideoPlayer(value),
  },
];

export const optimizeOptionList = [
  {
    groupName: "shortsPage",
    className: ".short-main-page-section-title",
    options: {
      desktopOptionsIdList: [
        "untrap_global_hide_all_shorts",
        "untrap_redirect_shorts_to_exclude_player",
      ],
      mobileOptionsIdList: [
        "untrap_global_hide_all_shorts",
        "untrap_redirect_shorts_to_exclude_player",
      ],
    },
  },
  {
    groupName: "homePage",
    options: {
      desktopOptionsIdList: [
        "untrap_home_disable_infinity_scroll",
        "untrap_home_suggestions_columns_count",
      ],
      mobileOptionsIdList: ["untrap_home_disable_infinity_scroll"],
    },
  },
  {
    groupName: "videoCard",
    options: {
      desktopOptionsIdList: [
        "untrap_hide_video_card_grayscale_author_avatar",
        "untrap_video_card_grayscale_thumbnail",
      ],
      mobileOptionsIdList: [
        "untrap_hide_video_card_grayscale_author_avatar",
        "untrap_video_card_grayscale_thumbnail",
      ],
    },
  },
  {
    groupName: "videoPage",
    options: {
      desktopOptionsIdList: ["untrap_video_page_hide_related_videos"],
      mobileOptionsIdList: ["untrap_video_page_hide_related_videos"],
    },
  },
];

// Options that used to live on the Recommended page. They now form the
// "Tweaks" category in Browse features.
export const tweaksOptionIds = Object.freeze([
  "untrap_global_hide_pop_ups",
  "untrap_global_hide_all_ads",
  "untrap_global_skip_video_ads",
  "untrap_global_add_summarize_button",
  "untrap_global_video_quality",
  "untrap_global_disable_video_autoplay",
  "untrap_global_show_native_video_player",
]);
