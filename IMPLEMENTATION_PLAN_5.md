# Phase 5: Root-Cause Trace & Fix Plan for "Settings could not finish opening." and Remaining Broken Plus/Layout References

## Why "Settings could not finish opening." Still Happens

Confirmed by running a Node ESM dry-run import of `popup/core/bootstrap.js` and inspecting every modified file:

1. **Immediate Module Load Blocker — `popup/core/routes.js:19`**
   - Line 19 still contains `import { createPlusPromoScreen } from "../screens/plusPromo/plusPromoScreen.js";`, even though `popup/screens/plusPromo/plusPromoScreen.js` was deleted.
   - Firefox fails to resolve the ES module graph of `popup/core/bootstrap.js` before a single line of `bootstrap.js` executes.
   - Because `untrap:popup-ready` is never dispatched, `popup/recovery/entry.js` catches the load error and displays **"Settings could not finish opening."** (`#untrap-recovery-entry`).

2. **Secondary Startup Crashes Inside `bootstrap()` (triggered as soon as `routes.js` is fixed)**
   - **`popup/core/bootstrap.js:168`**: Still calls `await plusLaunchAnnouncementService.showClaimed();` after `plusLaunchAnnouncementService` import was removed -> throws `ReferenceError: plusLaunchAnnouncementService is not defined`.
   - **`popup/services/initStateService.js:30`**: Still references `PLUS_FRESH_INSTALL_OPTION_DEFAULTS` when `!runtimeSnapshot` -> throws `ReferenceError: PLUS_FRESH_INSTALL_OPTION_DEFAULTS is not defined` on fresh install / uninitialized storage.
   - **`popup/layouts/default/defaultLayout.js:426-432`**: A previous edit accidentally deleted `screenId`, `drawerController`, `closeNavigationDrawer`, and the `menuButton` click/keydown handlers while removing `plusCard.addEventListener(...)`. Line 432 calls `syncRoute(screenId);`, which immediately throws **`ReferenceError: screenId is not defined`** during initial `navigate("mainScreen")` inside `bootstrap()` (and breaks the hamburger menu drawer!).
   - **`popup/screens/main/main.js:221`** (`appendPlusOptionMarker(labelContent, optObj.id)`) & **`popup/screens/options/options.js:194`** (`appendPlusOptionMarker(optionLabel, optionId)`) & **`popup/application/managedOptionsPresentation.js:37`** (`appendPlusOptionMarker(...)`): All 3 still call `appendPlusOptionMarker` whose import was deleted -> throw `ReferenceError: appendPlusOptionMarker is not defined` when mounting `mainScreen` / `optionsScreen`!

---

## Complete Inventory of All Remaining Broken / Dangling Items

### Group A: Fatal Startup & Screen-Mount Errors

| # | File | Line(s) | Broken Code / Issue | Proposed Fix |
|---|---|---|---|---|
| 1 | `popup/core/routes.js` | 19 | Imports deleted `../screens/plusPromo/plusPromoScreen.js` | Remove the dead `import { createPlusPromoScreen }` line |
| 2 | `popup/core/bootstrap.js` | 168 | Calls `await plusLaunchAnnouncementService.showClaimed();` | Remove line 168 (and remove dead `handleUserAuthSession` / `restoreUserSessionInBackground` call at lines 17, 104–108, 165) |
| 3 | `popup/services/initStateService.js` | 28–30 | Uses `PLUS_FRESH_INSTALL_OPTION_DEFAULTS` (undefined) | Replace with `const defaultOverrides = {};` |
| 4 | `popup/layouts/default/defaultLayout.js` | 426–432 (and 71–85) | Missing `screenId`, `drawerController`, `closeNavigationDrawer`, and `menuButton` listeners; line 432 throws `ReferenceError: screenId is not defined`; lines 71–85 have dead `createStartPlusPromoFlow` / `openPlusAccount` | Restore `screenId`, `drawerController`, `closeNavigationDrawer`, and `menuButton` click/keydown listeners; remove `createStartPlusPromoFlow`, `openPlusAccount`, and unused `nativeAppService` / `isBrowserSafari` if unused |
| 5 | `popup/screens/main/main.js` | 184–190, 221 | Line 221 calls undefined `appendPlusOptionMarker(labelContent, optObj.id)`; lines 184–190 append `"Pro"` `tweaksPlusBadge` | Remove line 221 (`appendPlusOptionMarker(...)`) and remove lines 184–190 (`tweaksPlusBadge`) |
| 6 | `popup/screens/options/options.js` | 194, 647–662 | Line 194 calls undefined `appendPlusOptionMarker(optionLabel, optionId)`; lines 647–662 toggle `browserFeaturesPlusBadge` and `data-plus-context` | Remove line 194 (`appendPlusOptionMarker(...)`) and remove `browserFeaturesPlusBadge` / `data-plus-context` logic |
| 7 | `popup/application/managedOptionsPresentation.js` | 33–40 | Line 37 calls undefined `appendPlusOptionMarker(...)` | Remove lines 34–38 (`bindings` / `appendPlusOptionMarker` loop), keep `options.onCategory?.(section, category);` |

### Group B: Broken Runtime Calls & Dead Plus References

| # | File | Line(s) | Broken Code / Issue | Proposed Fix |
|---|---|---|---|---|
| 8 | `popup/app.css` | 50 | `@import url("./screens/plusPromo/plusPromoScreen.css") layer(ut.surfaces);` (deleted file -> 404) | Remove line 50 |
| 9 | `popup/constants/routes-constants.js` | 21, 89 | Lists deleted `"plusPromoScreen"` in `defaultRoutes` and `headerUrlMatches` | Remove `"plusPromoScreen"` from both |
| 10 | `popup/services/messagingService.js` | 27–85 | 7 methods reference undefined `PLUS_LAUNCH_CAMPAIGN_MESSAGES` and `globalThis.UnTrapShared.plusAccessContract` (`claimPlusLaunchCampaign`, `presentPlusLaunchCampaign`, `deferPlusLaunchCampaign`, `completePlusLaunchCampaign`, `checkPlusAccess`, `consumePlusNavigationIntent`, `openPlusPromo`) | Remove all 7 methods |
| 11 | `popup/application/popupNavigationFlow.js` | 22–30 | References `globalThis.UnTrapShared.plusAccessContract` and `messagingService.consumePlusNavigationIntent()` | Remove lines 22–30 |
| 12 | `popup/application/verificationFlow.js` | 55–72 | Calls `messagingService.openPlusPromo()` and checks `isGetUnlimitedProPlanNonAuth` | Remove lines 55–72 |
| 13 | `popup/screens/account/profile/profileScreen.js` | 69–76 | Dead `createStartPlusPromoFlow` calls deleted `createPlusPromoFlow` and `messagingService.openPlusPromo` | Remove `createStartPlusPromoFlow` (and unused `messagingService` import if no longer used) |
| 14 | `popup/screens/contentFilter/contentFilter.js` | 37 | Dead `const plusContract = globalThis.UnTrapShared.plusAccessContract;` (evaluates to `undefined`) | Remove line 37 (and unused `selectNotSyncingState` / `isBrowserSafari` if unused) |
| 15 | `popup/screens/environmentOptimization/environmentOptimizationScreen.js` | 279 | `if (isPlusRequiredError(_saveError)) return;` (`isPlusRequiredError` import was deleted -> `ReferenceError` on save error) | Remove line 279 |
| 16 | `popup/screens/importExport/importExport.js` | 42–51, 227–230, 305–309 | Leftover no-op stubs `closeImportChoice`, `showImportChoice`, `stagePendingPlusImport`, `resumePendingPlusImport`, `PENDING_PLUS_IMPORT_*` and `mount()` still calls `resumePendingPlusImport()` | Remove dead stubs/constants and call `createStringWithSettings(root)` directly in `mount()` |
| 17 | `popup/screens/summary/summaryScreen.js` | 631 | `onUpgrade: () => context.navigate("plusPromoScreen")` navigates to a deleted screen | Remove `onUpgrade` (and in `shared/summaryState.js` hide/omit the upgrade button when `onUpgrade` is not provided so it doesn't render a dead `[data-open-plus-offer]` button) |
| 18 | `popup/screens/options/featureNavigator.js` | 462–476, 665–667 | Adds `"Pro"` badge (`featureNavigatorPlusBadge`, `data-plus-context`) to "All Features" heading | Remove `plusContext` badge creation and `plusContext: true` option |

### Group C: Dead Plus Markup & Styles

| # | File | Line(s) | Dead Markup / CSS | Proposed Fix |
|---|---|---|---|---|
| 19 | `popup/constants/layout-templates.js` | 240–251 | `<div class="header-drawer-plus">...#headerDrawerPlus...</div>` | Remove lines 240–251 |
| 20 | `popup/constants/html-templates.js` | 54, 531, 862–865, 929–982, 1263–1269, 1281, 1338–1382 | `.browserFeaturesPlusBadge`, `.account-email-badge`, `.contentFilterLimitStatus`, `plusPromoScreen`, `#plusSetupAlert`, `.pro-badge`, `.plusPromotionCard` | Remove these dead Plus/Pro blocks cleanly |

---

## Verification Plan (To Run After Applying Fixes)

1. **Static & Syntax Check**:
   - Confirm 0 matches for `plusPromo`, `plusLaunchAnnouncement`, `plusAccessContract`, `PLUS_FRESH_INSTALL_OPTION_DEFAULTS`, `PLUS_LAUNCH_CAMPAIGN`, `appendPlusOptionMarker`, `isPlusRequiredError`, `TOKEN_SESSION_STORAGE_KEY`, `validateHideAllAdsFreeBundle`, `countUniqueStringRulesAcrossKeys` in JS/HTML/CSS.
   - Run `node --check` / `node --experimental-default-type=module --check` on every `.js` file -> require **0 errors**.
2. **Node Dry-Run Startup & Route Check**:
   - Load `popup.html` classic scripts + import `popup/core/bootstrap.js`, `popup/core/routes.js`, and all screen modules -> require **0 `IMPORT FAIL`**.
   - Execute `bootstrap()` / `startPopup()` and instantiate/mount `createDefaultLayout`, `createMainScreen`, `createOptionsScreen`, `createContentFilterScreen`, `createImportExportScreen`, `createProfileScreen`, `createEnvironmentsScreen`, `createEnvironmentOptimizationScreen` in Node DOM shim -> verify **`untrap:popup-ready` fires** and **0 `ReferenceError` / `TypeError`**.
   - Test `background/background.js` `ensureRuntimeReady`, `rebuildRuntimeSnapshot`, `getRuntimeUpdateDiagnostics`, `untrapSessionV2GetState`, and `hideAllAdsAndRefresh` -> verify `ready: true`.
3. **Firefox Reload Test**:
   - Reload temporary add-on in `about:debugging#/runtime/this-firefox` -> verify popup opens directly to Home/Main screen with working hamburger drawer, options toggles, Hide All Ads, Content Filter, Presets, and Import/Export.
