# IMPLEMENTATION_PLAN_4.md
## Phase 4: Fix Firefox Load Blocker, ESM Syntax Errors, and Dangling Plus/Auth References

**Objective**: Fix every issue currently preventing the extension from loading in Firefox (`about:debugging#/runtime/this-firefox`) and running without `SyntaxError` / `ReferenceError` in background, popup, and content contexts, while keeping all core features working cleanly without Plus/tier/auth locks.

---

### Root Causes Found
1. **Hard Install Blocker in `manifest.json`**:
   - `manifest.json` still lists `"shared/plus/plusAccessContract.js"` in 3 `content_scripts` blocks (lines 48, 159, 219), even though `shared/plus/` was deleted. Firefox rejects the temporary add-on immediately when any manifest path does not exist on disk.
   - `manifest.json` also lists `"content/ui/plusPromo.js"` (lines 160, 220), which throws `TypeError` on load (`root.UnTrapShared.plusAccessContract`) once `plusAccessContract.js` is gone.
2. **5 ES Module `SyntaxError`s** (introduced by line-filtering imports/statements without removing enclosing blocks):
   - `background/background.js` (broken object literals/ternaries/blocks + dangling auth/plus symbols)
   - `background/messaging/backgroundMessageRouter.js` (unclosed `import { ...` block + broken `plusMessages` call sites)
   - `background/platform/safariEntitlementBridge.js` (unclosed `import { ...` block + dangling policy helpers)
   - `popup/screens/environments/environmentsScreen.js` (empty `if ()` at lines 342–344)
   - `popup/screens/environmentOptimization/environmentOptimizationScreen.js` (unclosed `import { ...` at line 20 + empty `if ()` at lines 427–429)
3. **Dangling Undefined Symbols (`ReferenceError` at Runtime)** across 11 additional files where `import` lines were removed but usages remained.

---

### Step 1: Fix `manifest.json` & Content Script Promo Stub
1. **`manifest.json`**:
   - Remove `"shared/plus/plusAccessContract.js"` from all 3 `content_scripts` `js` arrays.
   - Remove `"content/ui/plusPromo.js"` from both desktop and mobile `content_scripts` `js` arrays (and delete `content/ui/plusPromo.js` or guard `globalThis.UnTrapPlusPromo` callers in `content/service/contentStorageService.js`).
   - Clean `content/js/VideoSummarize/summarize-utils.js` (no-op or remove `[data-open-plus-offer]` handler).

### Step 2: Repair Background Syntax & Decouple Auth/Plus Cleanly
1. **`background/background.js`**:
   - Restore clean syntax and remove all deleted `background/auth/*` and `background/plus/*` instantiations (`authStatePublisher`, `tokenSessionCoordinator`, `plusAccessCoordinator`, `authorizedCloudRequest`, `withSummaryAccess`, `summaryAuthPopupCoordinator`, `summaryExecutionSession`, `guardedSummaryAccess`, `handleSummaryRequestMessage`, `handleUserAuthMessage`).
   - Provide local inline stubs/no-ops only where needed (`isSafariRuntime = () => false`, `defaultOptionOverrides = {}`, `cloudSyncCoordinator` disabled or stubbed cleanly).
2. **`background/storage/backgroundStateComposition.js` & `background/plus/plusAccessGate.js`**:
   - Remove `plusAccessGate` import/call from `backgroundStateComposition.js` and delete the leftover `background/plus/` stub directory.
3. **`background/messaging/backgroundMessageRouter.js`**:
   - Close/remove the broken `import` block.
   - Remove the `PLUS_LAUNCH_CAMPAIGN_MESSAGES`, `plusMessages`, `summaryAuthMessages`, `summaryRequestMessages`, and `USER_AUTH_MESSAGE_ACTION` branches (or return `{ ok: false, error: "disabled" }` cleanly without referencing removed variables).
4. **`background/platform/safariEntitlementBridge.js`**:
   - Fix the unclosed `import` block and inline simple defaults (`safariLocalAccessExceptionEnabled = false`, `effectiveSafariLocalAccess = (v) => v`), or make `registerSafariEntitlementBridge` a clean no-op on non-Safari.
5. **`background/storage/storageSemanticMutationExecutor.js`**:
   - Replace `validateHideAllAdsFreeBundle(payload)` (line 417) with `payload?.values ?? payload` so the `optionApplyFreeBundle` command works normally without restriction.
6. **`background/sync/cloudSyncComposition.js`**:
   - Remove the deleted `TOKEN_SESSION_STORAGE_KEY` references (lines 45–46, 56) or disable cloud sync eligibility cleanly since `background/auth/` is removed.

### Step 3: Repair Popup Syntax & Collapse Remaining Plus/Auth Call Sites
1. **`popup/screens/environments/environmentsScreen.js`**:
   - Collapse the broken `if ()` at lines 342–344 so clicking Create always navigates directly to `navigate("environmentsScreen", { mode: "create" })`.
2. **`popup/screens/environmentOptimization/environmentOptimizationScreen.js`**:
   - Remove `isPlusRequiredError` from the broken `import` at lines 19–22 and remove any `isPlusRequiredError` branches.
   - Collapse the broken `if ()` at lines 427–429 so clicking Add always navigates directly to `navigate("environmentOptimizationScreen", { mode: "create" })`.
3. **`popup/screens/main/main.js`, `popup/screens/options/options.js`, `popup/application/managedOptionsPresentation.js`**:
   - Remove the 3 remaining `appendPlusOptionMarker(...)` calls.
4. **`popup/screens/contentFilter/contentFilter.js`**:
   - Remove the rule-limit banner logic (`countUniqueStringRulesAcrossKeys`, `plusContract`, `plusPromoModalService`) so `syncContentFilterLimit` hides `.contentFilterLimitStatus` (`status.hidden = true`) and all filter rules are unrestricted.
5. **`popup/services/initStateService.js`**:
   - Replace `PLUS_FRESH_INSTALL_OPTION_DEFAULTS` with `{}` (no Plus-restricted defaults).
6. **`popup/services/messagingService.js`, `popup/services/plusLaunchAnnouncementService.js`, `popup/application/plusPromoCopy.js`, `popup/core/bootstrap.js`, `popup/services/storageService.js`**:
   - Clean up `PLUS_LAUNCH_CAMPAIGN_MESSAGES`, `PLUS_COMMUNICATION`, and `UnTrapShared.plusAccessContract` usages so popup startup, promo modals (disabled/no-op), and auth calls fail gracefully or no-op without throwing `ReferenceError`.

### Step 4: Full Verification Gate
1. **Manifest Check**: Verify JSON validity and that **0 paths** in `manifest.json` are missing on disk.
2. **Syntax Check (ESM + Classic)**: Run `node --experimental-default-type=module --check` on every `.js` file in `background/`, `popup/`, `shared/`, `iframes/`, and root, plus `node --check` on `content/**/*.js` — require **0 errors**.
3. **Import & HTML/CSS Asset Check**: Verify **0 broken JS imports**, **0 broken HTML `<script>`/`<link>` tags**, and **0 broken CSS `@import`s**.
4. **Firefox Load Test**: Load `manifest.json` via `about:debugging#/runtime/this-firefox` -> *Load Temporary Add-on...* and verify no background/popup console errors.
