/** UnTrap — PureTube All good bro. */
const en = {
 imported: "Settings imported.",
 importedFree: "Free settings imported. Pro settings were skipped.",
 applyUnconfirmed: "The changes could not be confirmed on the page. Reload YouTube to apply the saved settings.",
 title: "Backup & Reset", exportTitle: "Export", importTitle: "Import",
 exportDescription: "Save a copy of your current PureTube settings.",
 importDescription: "Restore settings from a previous PureTube export.",
 resetDescription: "Restore all PureTube settings to their defaults.",
 exportButton: "Export Settings", importButton: "Import Settings", resetButton: "Reset Settings",
 placeholder: "Paste exported settings here…", copied: "✓ Copied",
 invalid: "This doesn't look like a valid PureTube export.",
 resetTitle: "Reset all settings?", resetConfirm: "This will restore all PureTube settings to their defaults. This action can't be undone.",
 cancel: "Cancel", failed: "Couldn't complete this action. Please try again.",
};
const localized = {
 ru: {imported:"Настройки импортированы.",importedFree:"Бесплатные настройки импортированы. Настройки Pro пропущены.",applyUnconfirmed:"Не удалось подтвердить изменения на странице. Перезагрузите YouTube, чтобы применить сохранённые настройки.",title:"Резервная копия и сброс",exportTitle:"Экспорт",importTitle:"Импорт",exportDescription:"Сохраните копию текущих настроек PureTube.",importDescription:"Восстановите настройки из предыдущего экспорта PureTube.",resetDescription:"Восстановите настройки PureTube по умолчанию.",exportButton:"Экспорт настроек",importButton:"Импорт настроек",resetButton:"Сбросить настройки",placeholder:"Вставьте экспортированные настройки…",copied:"✓ Скопировано",invalid:"Это не похоже на корректный экспорт PureTube.",resetTitle:"Сбросить все настройки?",resetConfirm:"Все настройки PureTube будут восстановлены по умолчанию. Это действие нельзя отменить.",cancel:"Отмена",failed:"Не удалось выполнить действие. Попробуйте снова."},
 uk: {imported:"Налаштування імпортовано.",importedFree:"Безкоштовні налаштування імпортовано. Налаштування Pro пропущено.",applyUnconfirmed:"Не вдалося підтвердити зміни на сторінці. Перезавантажте YouTube, щоб застосувати збережені налаштування.",title:"Резервна копія та скидання",exportTitle:"Експорт",importTitle:"Імпорт",exportDescription:"Збережіть копію поточних налаштувань PureTube.",importDescription:"Відновіть налаштування з попереднього експорту PureTube.",resetDescription:"Відновіть стандартні налаштування PureTube.",exportButton:"Експорт налаштувань",importButton:"Імпорт налаштувань",resetButton:"Скинути налаштування",placeholder:"Вставте експортовані налаштування…",copied:"✓ Скопійовано",invalid:"Це не схоже на коректний експорт PureTube.",resetTitle:"Скинути всі налаштування?",resetConfirm:"Усі налаштування PureTube буде відновлено до стандартних. Цю дію неможливо скасувати.",cancel:"Скасувати",failed:"Не вдалося виконати дію. Спробуйте ще раз."},
};
export const getBackupCopy = locale => localized[String(locale).split('-')[0]] ?? en;
