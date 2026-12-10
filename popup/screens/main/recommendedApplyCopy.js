/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

import { normalizeSupportedLocale } from "../../constants/locales.js";

// [apply, applied] labels for the Recommended page button.
const labels = Object.freeze({
  ar: ["تطبيق الإعدادات الموصى بها", "تم تطبيق الإعدادات الموصى بها"],
  ca: ["Aplica la configuració recomanada", "Configuració recomanada aplicada"],
  "zh-CN": ["应用推荐设置", "已应用推荐设置"],
  "zh-TW": ["套用建議設定", "已套用建議設定"],
  hr: ["Primijeni preporučene postavke", "Preporučene postavke primijenjene"],
  cs: ["Použít doporučená nastavení", "Doporučená nastavení použita"],
  da: ["Anvend anbefalede indstillinger", "Anbefalede indstillinger anvendt"],
  nl: ["Aanbevolen instellingen toepassen", "Aanbevolen instellingen toegepast"],
  en: ["Apply recommended settings", "Recommended settings applied"],
  fi: ["Käytä suositeltuja asetuksia", "Suositellut asetukset käytössä"],
  fr: ["Appliquer les réglages recommandés", "Réglages recommandés appliqués"],
  de: ["Empfohlene Einstellungen anwenden", "Empfohlene Einstellungen angewendet"],
  el: ["Εφαρμογή προτεινόμενων ρυθμίσεων", "Οι προτεινόμενες ρυθμίσεις εφαρμόστηκαν"],
  he: ["החלת ההגדרות המומלצות", "ההגדרות המומלצות הוחלו"],
  hi: ["सुझाई गई सेटिंग लागू करें", "सुझाई गई सेटिंग लागू हो गईं"],
  hu: ["Ajánlott beállítások alkalmazása", "Az ajánlott beállítások alkalmazva"],
  id: ["Terapkan pengaturan yang disarankan", "Pengaturan yang disarankan diterapkan"],
  it: ["Applica le impostazioni consigliate", "Impostazioni consigliate applicate"],
  ja: ["おすすめの設定を適用", "おすすめの設定を適用済み"],
  ko: ["권장 설정 적용", "권장 설정 적용됨"],
  ms: ["Gunakan tetapan disyorkan", "Tetapan disyorkan telah digunakan"],
  nb: ["Bruk anbefalte innstillinger", "Anbefalte innstillinger brukt"],
  pl: ["Zastosuj zalecane ustawienia", "Zastosowano zalecane ustawienia"],
  pt: ["Aplicar as definições recomendadas", "Definições recomendadas aplicadas"],
  ro: ["Aplică setările recomandate", "Setările recomandate au fost aplicate"],
  ru: ["Применить рекомендуемые настройки", "Рекомендуемые настройки применены"],
  sk: ["Použiť odporúčané nastavenia", "Odporúčané nastavenia použité"],
  es: ["Aplicar los ajustes recomendados", "Ajustes recomendados aplicados"],
  sv: ["Använd rekommenderade inställningar", "Rekommenderade inställningar använda"],
  th: ["ใช้การตั้งค่าที่แนะนำ", "ใช้การตั้งค่าที่แนะนำแล้ว"],
  tr: ["Önerilen ayarları uygula", "Önerilen ayarlar uygulandı"],
  uk: ["Застосувати рекомендовані налаштування", "Рекомендовані налаштування застосовано"],
  vi: ["Áp dụng cài đặt đề xuất", "Đã áp dụng cài đặt đề xuất"],
});

export function getRecommendedApplyCopy(locale) {
  const supportedLocale = normalizeSupportedLocale(locale);
  const pair = labels[supportedLocale];
  if (!pair) {
    throw new RangeError(`Unsupported Recommended apply locale: ${locale}`);
  }
  return Object.freeze({ apply: pair[0], applied: pair[1] });
}

export const recommendedApplyLabels = labels;
