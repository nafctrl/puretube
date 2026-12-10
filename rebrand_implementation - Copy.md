# Implementation Plan: Comprehensive Rebranding from UnTrap to PureTube

## Overview & Scope of Rebranding

To fully rebrand **UnTrap for YouTube** to **PureTube**, we must update user-visible branding, HTML titles, UI headers, i18n locales, product configuration, and documentation, while carefully **preserving internal code identifiers, storage keys (`untrap_*`), and bundle identifiers (`product: "untrap"`, storage namespaces)** to ensure 100% functional continuity with existing user storage and MV3 extension mechanics.

---

## 1. Inventory of Files & Strings to Update

### A. Manifest & Core Config
1. **`manifest.json`**:
   - `__MSG_extension_name__` / default name (`"PureTube for YouTube"` or `"PureTube"`).
   - `__MSG_extension_description__`.
2. **`shared/product/productConfig.js`**:
   - `name: "PureTube for YouTube"`.
   - Keep `id: "untrap"` and `storagePrefix: "untrap"` (ensures stored user settings in `browser.storage.local` remain readable without data migration breakage).

### B. HTML & UI Entry Points
1. **`app.html`**: `<title>PureTube</title>`
2. **`popup.html`** / **`background.html`** / **`background/runtime-reset.html`**: Titles & tooltips.
3. **`iframes/privacy-policy.html`**: `<title>Privacy Notice - PureTube for YouTube</title>`
4. **`iframes/session-gate-v2.html`**: `<title>PureTube Session</title>`
5. **`popup/recovery/index.html`**: `<title>PureTube recovery</title>`, heading `PureTube recovery`.
6. **`popup/application/appMode.js`**: Brand title text (`PureTube`).
7. **`popup/constants/layout-templates.js`**: Header drawer title (`PureTube`).
8. **`popup/screens/more/more.js`**: `PureTube ${version}` string.
9. **`popup/iframes/sessionGateV2/interventionShared.js`**: `alt="PureTube"`.

### C. Locales (`_locales/**/*.json`)
1. Update `extension_name` and `extension_description` across all 60+ language folders in `_locales/*/messages.json` to **PureTube for YouTube**.

### D. Documentation & Implementation Reports
1. **`ARCHITECTURE.md`**, **`PRD.md`**, **`IMPLEMENTATION_REPORT.md`**, **`IMPLEMENTATION_REPORT_6.md`**, etc.
   - Update references from UnTrap to PureTube.

---

## 2. What NOT to Change (Preserving Core Functionality)
- **Storage Keys**: `untrap_options_state`, `untrap_runtime_snapshot`, `untrap_not_syncing_state`, etc. (changing storage keys would wipe all user settings and session timers).
- **Internal IDs & Schema Registries**: `product: "untrap"` inside `shared/options/bundle/core.json` and release metadata (used by Options V3 runtime schema validation).
- **Message Action Names / DOM Custom Events**: `untrapLoadOptionalContentFeature`, `untrapSessionV2*`, etc.

---

## 3. Step-by-Step Implementation Steps

1. **Update `manifest.json` & `shared/product/productConfig.js`**.
2. **Update HTML Titles & UI Branding Strings** (`app.html`, `background.html`, `runtime-reset.html`, `privacy-policy.html`, `session-gate-v2.html`, `index.html`, `appMode.js`, `layout-templates.js`, `more.js`, `interventionShared.js`, `recovery/copy.js`).
3. **Batch Update `_locales/*/messages.json`** (`extension_name`).
4. **Update Documentation (`ARCHITECTURE.md`, `PRD.md`, Markdown reports)**.
5. **Verify Syntax & Runtime Integrity**: Run `--check` on all updated modules and execute headless test suite.
