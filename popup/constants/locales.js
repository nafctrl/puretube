/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export const locales = [
  "ar",
  "ca",
  "zh-CN",
  "zh-TW",
  "hr",
  "cs",
  "da",
  "nl",
  "en",
  "fi",
  "fr",
  "de",
  "el",
  "he",
  "hi",
  "hu",
  "id",
  "it",
  "ja",
  "ko",
  "ms",
  "nb",
  "pl",
  "pt",
  "ro",
  "ru",
  "sk",
  "es",
  "sv",
  "th",
  "tr",
  "uk",
  "vi",
];

const localeAliases = Object.freeze({
  iw: "he",
  no: "nb",
});

export function normalizeSupportedLocale(value) {
  const normalized = String(value ?? "").trim().replaceAll("_", "-");
  if (!normalized) return null;

  const exact = locales.find(
    (locale) => locale.toLowerCase() === normalized.toLowerCase(),
  );
  if (exact) return exact;

  const lower = normalized.toLowerCase();
  const primary = lower.split("-")[0];
  if (primary === "zh") {
    return /(?:^|-)(?:tw|hk|mo|hant)(?:-|$)/.test(lower)
      ? "zh-TW"
      : "zh-CN";
  }

  const candidate = localeAliases[primary] ?? primary;
  return locales.includes(candidate) ? candidate : null;
}
