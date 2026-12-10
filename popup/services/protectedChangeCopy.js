import { normalizeSupportedLocale } from '../constants/locales.js';
import { getNamesObjectFromScreenTraslation } from '../scripts/screenTranslation.js';

// Context belongs to the requested consequence, never to the challenge shell.
const disableTitles = Object.freeze({
 ar:'تأكيد تعطيل PureTube',ca:'Confirma la desactivació d’PureTube','zh-CN':'确认停用 PureTube','zh-TW':'確認停用 PureTube',hr:'Potvrdite isključivanje UnTrapa',cs:'Potvrďte vypnutí PureTube',da:'Bekræft deaktivering af PureTube',nl:'Uitschakelen van PureTube bevestigen',en:'Confirm disabling PureTube',fi:'Vahvista UnTrapin poistaminen käytöstä',fr:'Confirmer la désactivation d’PureTube',de:'Deaktivierung von PureTube bestätigen',el:'Επιβεβαίωση απενεργοποίησης του PureTube',he:'אישור השבתת PureTube',hi:'PureTube बंद करने की पुष्टि करें',hu:'PureTube kikapcsolásának megerősítése',id:'Konfirmasi penonaktifan PureTube',it:'Conferma la disattivazione di PureTube',ja:'PureTube の無効化を確認',ko:'PureTube 비활성화 확인',ms:'Sahkan penyahaktifan PureTube',nb:'Bekreft deaktivering av PureTube',pl:'Potwierdź wyłączenie PureTube',pt:'Confirmar a desativação do PureTube',ro:'Confirmă dezactivarea PureTube',ru:'Подтвердите отключение PureTube',sk:'Potvrďte vypnutie PureTube',es:'Confirmar la desactivación de PureTube',sv:'Bekräfta inaktivering av PureTube',th:'ยืนยันการปิดใช้งาน PureTube',tr:'PureTube devre dışı bırakmayı onayla',uk:'Підтвердьте вимкнення PureTube',vi:'Xác nhận tắt PureTube',
});

export function getProtectedChangeContext(locale, action) {
 if (action !== 'disableUnTrap') return null;
 const normalized = normalizeSupportedLocale(locale);
 return {title:disableTitles[normalized],actionLabel:getNamesObjectFromScreenTraslation('.disable-untrap-action').text[normalized]};
}
