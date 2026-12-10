/** UnTrap — PureTube All good bro. */
import { normalizeSupportedLocale } from "../../../constants/locales.js";
const keys = ["account", "accountDescription", "passwordDescription", "actions", "actionsDescription"];
const messages = {
 en: ["Account", "Your account is used to sync your settings across devices.", "Choose a new password for your PureTube account.", "Account actions", "Sign out or permanently delete your account."],
 ru: ["Аккаунт", "Аккаунт используется для синхронизации настроек между устройствами.", "Выберите новый пароль для аккаунта PureTube.", "Действия с аккаунтом", "Выйдите из аккаунта или удалите его навсегда."],
 uk: ["Обліковий запис", "Обліковий запис використовується для синхронізації налаштувань між пристроями.", "Виберіть новий пароль для облікового запису PureTube.", "Дії з обліковим записом", "Вийдіть з облікового запису або видаліть його назавжди."],
 de: ["Konto", "Dein Konto synchronisiert deine Einstellungen zwischen Geräten.", "Wähle ein neues Passwort für dein PureTube-Konto.", "Kontoaktionen", "Melde dich ab oder lösche dein Konto dauerhaft."],
 fr: ["Compte", "Votre compte synchronise vos paramètres entre vos appareils.", "Choisissez un nouveau mot de passe pour votre compte PureTube.", "Actions du compte", "Déconnectez-vous ou supprimez définitivement votre compte."],
 es: ["Cuenta", "Tu cuenta sincroniza tus ajustes entre dispositivos.", "Elige una nueva contraseña para tu cuenta de PureTube.", "Acciones de la cuenta", "Cierra sesión o elimina tu cuenta permanentemente."],
 it: ["Account", "Il tuo account sincronizza le impostazioni tra i dispositivi.", "Scegli una nuova password per il tuo account PureTube.", "Azioni dell’account", "Esci o elimina definitivamente il tuo account."],
 pt: ["Conta", "Sua conta sincroniza as configurações entre dispositivos.", "Escolha uma nova senha para sua conta PureTube.", "Ações da conta", "Saia ou exclua sua conta permanentemente."],
 nl: ["Account", "Je account synchroniseert je instellingen tussen apparaten.", "Kies een nieuw wachtwoord voor je PureTube-account.", "Accountacties", "Log uit of verwijder je account definitief."],
 pl: ["Konto", "Konto służy do synchronizacji ustawień między urządzeniami.", "Wybierz nowe hasło do konta PureTube.", "Działania na koncie", "Wyloguj się lub trwale usuń konto."],
 cs: ["Účet", "Účet slouží k synchronizaci nastavení mezi zařízeními.", "Zvolte nové heslo pro svůj účet PureTube.", "Akce účtu", "Odhlaste se nebo trvale smažte svůj účet."],
 sk: ["Účet", "Účet slúži na synchronizáciu nastavení medzi zariadeniami.", "Vyberte nové heslo pre svoj účet PureTube.", "Akcie účtu", "Odhláste sa alebo natrvalo odstráňte svoj účet."],
 hr: ["Račun", "Račun služi za sinkronizaciju postavki između uređaja.", "Odaberite novu lozinku za svoj PureTube račun.", "Radnje računa", "Odjavite se ili trajno izbrišite račun."],
 ro: ["Cont", "Contul sincronizează setările între dispozitive.", "Alege o parolă nouă pentru contul PureTube.", "Acțiuni pentru cont", "Deconectează-te sau șterge definitiv contul."],
 hu: ["Fiók", "A fiókod szinkronizálja a beállításokat az eszközök között.", "Válassz új jelszót az PureTube-fiókodhoz.", "Fiókműveletek", "Jelentkezz ki, vagy töröld véglegesen a fiókodat."],
 da: ["Konto", "Din konto synkroniserer dine indstillinger mellem enheder.", "Vælg en ny adgangskode til din PureTube-konto.", "Kontohandlinger", "Log ud, eller slet din konto permanent."],
 sv: ["Konto", "Ditt konto synkroniserar dina inställningar mellan enheter.", "Välj ett nytt lösenord för ditt PureTube-konto.", "Kontoåtgärder", "Logga ut eller radera ditt konto permanent."],
 nb: ["Konto", "Kontoen din synkroniserer innstillinger mellom enheter.", "Velg et nytt passord for PureTube-kontoen din.", "Kontohandlinger", "Logg ut eller slett kontoen din permanent."],
 fi: ["Tili", "Tilisi synkronoi asetukset laitteiden välillä.", "Valitse uusi salasana PureTube-tilillesi.", "Tilin toiminnot", "Kirjaudu ulos tai poista tilisi pysyvästi."],
 ca: ["Compte", "El compte sincronitza la configuració entre dispositius.", "Tria una contrasenya nova per al compte d’PureTube.", "Accions del compte", "Tanca la sessió o suprimeix el compte permanentment."],
 el: ["Λογαριασμός", "Ο λογαριασμός συγχρονίζει τις ρυθμίσεις μεταξύ συσκευών.", "Επιλέξτε νέο κωδικό για τον λογαριασμό PureTube.", "Ενέργειες λογαριασμού", "Αποσυνδεθείτε ή διαγράψτε οριστικά τον λογαριασμό σας."],
 tr: ["Hesap", "Hesabınız ayarlarınızı cihazlar arasında eşitler.", "PureTube hesabınız için yeni bir parola seçin.", "Hesap İşlemleri", "Çıkış yapın veya hesabınızı kalıcı olarak silin."],
 ar: ["الحساب", "يُستخدم حسابك لمزامنة إعداداتك بين الأجهزة.", "اختر كلمة مرور جديدة لحسابك في PureTube.", "إجراءات الحساب", "سجّل الخروج أو احذف حسابك نهائيًا."],
 he: ["חשבון", "החשבון שלך משמש לסנכרון ההגדרות בין מכשירים.", "בחרו סיסמה חדשה לחשבון PureTube שלכם.", "פעולות בחשבון", "התנתקו או מחקו את החשבון לצמיתות."],
 hi: ["खाता", "आपका खाता डिवाइसों के बीच सेटिंग सिंक करने के लिए उपयोग होता है।", "अपने PureTube खाते के लिए नया पासवर्ड चुनें।", "खाते की कार्रवाइयाँ", "साइन आउट करें या अपना खाता स्थायी रूप से हटाएँ।"],
 id: ["Akun", "Akun Anda menyinkronkan pengaturan antarperangkat.", "Pilih kata sandi baru untuk akun PureTube Anda.", "Tindakan Akun", "Keluar atau hapus akun Anda secara permanen."],
 ms: ["Akaun", "Akaun anda menyegerakkan tetapan antara peranti.", "Pilih kata laluan baharu untuk akaun PureTube anda.", "Tindakan Akaun", "Log keluar atau padam akaun anda secara kekal."],
 vi: ["Tài khoản", "Tài khoản được dùng để đồng bộ cài đặt giữa các thiết bị.", "Chọn mật khẩu mới cho tài khoản PureTube của bạn.", "Thao tác tài khoản", "Đăng xuất hoặc xóa tài khoản vĩnh viễn."],
 th: ["บัญชี", "บัญชีของคุณใช้ซิงค์การตั้งค่าระหว่างอุปกรณ์", "เลือกรหัสผ่านใหม่สำหรับบัญชี PureTube ของคุณ", "การดำเนินการกับบัญชี", "ออกจากระบบหรือลบบัญชีของคุณอย่างถาวร"],
 ja: ["アカウント", "アカウントはデバイス間で設定を同期するために使用されます。", "PureTubeアカウントの新しいパスワードを選んでください。", "アカウント操作", "ログアウトするか、アカウントを完全に削除します。"],
 ko: ["계정", "계정은 기기 간 설정을 동기화하는 데 사용됩니다.", "PureTube 계정의 새 비밀번호를 선택하세요.", "계정 작업", "로그아웃하거나 계정을 영구 삭제하세요."],
 "zh-CN": ["账户", "您的账户用于在设备之间同步设置。", "为您的 PureTube 账户设置新密码。", "账户操作", "退出登录或永久删除您的账户。"],
 "zh-TW": ["帳戶", "您的帳戶用於在裝置之間同步設定。", "為您的 PureTube 帳戶設定新密碼。", "帳戶操作", "登出或永久刪除您的帳戶。"],
};
const passwordLabels = {
 en: ["Change password", "Current password"], ru: ["Сменить пароль", "Текущий пароль"], uk: ["Змінити пароль", "Поточний пароль"],
 ar: ["تغيير كلمة المرور", "كلمة المرور الحالية"], he: ["שינוי סיסמה", "הסיסמה הנוכחית"], ca: ["Canvia la contrasenya", "Contrasenya actual"],
 "zh-CN": ["更改密码", "当前密码"], "zh-TW": ["變更密碼", "目前密碼"], hr: ["Promjena lozinke", "Trenutačna lozinka"],
 cs: ["Změnit heslo", "Aktuální heslo"], da: ["Skift adgangskode", "Nuværende adgangskode"], nl: ["Wachtwoord wijzigen", "Huidig wachtwoord"],
 fi: ["Vaihda salasana", "Nykyinen salasana"], fr: ["Modifier le mot de passe", "Mot de passe actuel"], de: ["Passwort ändern", "Aktuelles Passwort"],
 el: ["Αλλαγή κωδικού", "Τρέχων κωδικός"], hi: ["पासवर्ड बदलें", "वर्तमान पासवर्ड"], hu: ["Jelszó módosítása", "Jelenlegi jelszó"],
 id: ["Ubah Kata Sandi", "Kata sandi saat ini"], it: ["Modifica password", "Password attuale"], ja: ["パスワードを変更", "現在のパスワード"],
 ko: ["비밀번호 변경", "현재 비밀번호"], ms: ["Tukar Kata Laluan", "Kata laluan semasa"], nb: ["Endre passord", "Nåværende passord"],
 pl: ["Zmień hasło", "Obecne hasło"], pt: ["Alterar senha", "Senha atual"], ro: ["Schimbă parola", "Parola actuală"],
 sk: ["Zmeniť heslo", "Aktuálne heslo"], es: ["Cambiar contraseña", "Contraseña actual"], sv: ["Ändra lösenord", "Nuvarande lösenord"],
 th: ["เปลี่ยนรหัสผ่าน", "รหัสผ่านปัจจุบัน"], tr: ["Parolayı Değiştir", "Mevcut parola"], vi: ["Đổi mật khẩu", "Mật khẩu hiện tại"],
};
export function getAccountCopy(locale) {
  const values = messages[normalizeSupportedLocale(locale)] ?? messages.en;
  const [passwordTitle, currentPassword] = passwordLabels[normalizeSupportedLocale(locale)] ?? passwordLabels.en;
  return { ...Object.fromEntries(keys.map((key, index) => [key, values[index]])), passwordTitle, currentPassword };
}
