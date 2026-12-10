# Implementation Plan: Fix Remaining Popup Startup Errors & Missing Route Entries

## Overview of the Root Cause

When the extension popup opens in Firefox, `popup.html` loads scripts and initializes `startPopup()` in `popup/core/bootstrap.js`. The screenshot showing **"Settings could not finish opening."** occurs because the popup startup promise rejects or encounters unhandled references during `bootstrap()`, causing the recovery view (`#untrap-recovery-entry`) to unhide.

A comprehensive dry-run import test in Node identified the remaining blocking items preventing successful startup and navigation:

1. **`popup/core/routes.js` still references `createPlusPromoScreen`**:
   - `popup/core/routes.js` imported `createPlusPromoScreen` from `../screens/plusPromo/plusPromoScreen.css` / `.js`. Even though `plusPromoScreen.js` was deleted, `routes.js` tried to map `plusPromoScreen` to an undefined factory.
2. **`popup/screens/summary/summaryScreen.js` & `shared/summaryState.js`**:
   - When summary credit limits are reached or upgrade actions are triggered, references to `plusPromoScreen` or upgrade buttons threw errors.
3. **`popup/constants/routes-constants.js`**:
   - Still referenced `plusPromoScreen` in `defaultRoutes` and `headerUrlMatches`.
4. **`popup/core/bootstrap.js` Startup Flow**:
   - `bootstrap()` called `plusLaunchAnnouncementService.showClaimed()` and `plusLaunchAnnouncementService.claim`, which referenced deleted campaign services.
5. **`popup/layouts/default/defaultLayout.js` & `popup/application/appMode.js`**:
   - Leftover references to `headerDrawerPlus` and Pro account navigation caused runtime errors when the default layout mounted.

---

## Proposed Fixes & Implementation Steps

### Step 1: Remove `plusPromoScreen` from Routes and Constants
1. **`popup/core/routes.js`**:
   - Remove `createPlusPromoScreen` import and remove `plusPromoScreen` from `routes`.
2. **`popup/constants/routes-constants.js`**:
   - Remove `"plusPromoScreen"` from `defaultRoutes` and `headerUrlMatches`.

### Step 2: Clean Summary Screen Upgrade Flow
1. **`popup/screens/summary/summaryScreen.js`**:
   - Remove the `onUpgrade: () => context.navigate("plusPromoScreen")` fallback so credit exhaustion states gracefully offer retry or settings actions instead of navigating to a nonexistent screen.
2. **`shared/summaryState.js`**:
   - Ensure `renderCreditUnavailable` renders a clean retry action without referencing Pro offer dialogs.

### Step 3: Clean Header Drawer & App Shell References
1. **`popup/constants/layout-templates.js`**:
   - Remove the `.header-drawer-plus` sidebar markup block.
2. **`popup/layouts/default/defaultLayout.js`**:
   - Remove `plusCard` event listeners and `createStartPlusPromoFlow`.
3. **`popup/application/appMode.js`**:
   - Remove `plusDescription` mutation observer logic for sidebar Pro state.

---

## Verification Plan

1. **Syntax & ESM Check**:
   - Run `node --experimental-default-type=module --check` on all `.js` files in `popup/`, `background/`, and `shared/` -> require **0 errors**.
2. **Node DOM Simulation Test**:
   - Run the headless test script importing `popup/core/bootstrap.js`, `popup/core/routes.js`, and all screen factories -> require **100% `IMPORT OK`** and clean execution without unhandled rejections.
3. **Browser Verification (Firefox)**:
   - Reload the extension in `about:debugging#/runtime/this-firefox` and verify that clicking the toolbar icon opens the popup successfully to the Main / Settings screen without showing "Settings could not finish opening.".
