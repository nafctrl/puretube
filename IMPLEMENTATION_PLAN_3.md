# IMPLEMENTATION_PLAN_3.md
## Phase 3: Finalizing Removal of Plus / Tier / Auth Layers & Fixing Remaining Missing References

**Objective**: With `shared/` core files successfully restored, resolve the final 21 missing module targets (principally `background/auth/`, `background/plus/`, `shared/plus/`, and `popup/services/plusAccessService.js`) by completely decoupling and stripping the optional Pro/Auth/Plus layers while maintaining 100% functional parity for all core extension features.

---

### Step 1: Clean Manifest & HTML References
1. **`manifest.json`**:
   - Verify all content script paths and web accessible resources exist on disk.
2. **`popup.html` & `app.html`**:
   - Remove `<script src="shared/plus/plusAccessContract.js"></script>` from both files.

### Step 2: Remove Dead Plus/Auth Background Modules
Delete directories and files that are no longer used or needed:
- `background/plus/`
- `background/auth/`
- `shared/plus/`
- `popup/services/plusAccessService.js`
- `popup/application/plusOptionMarker.js`

### Step 3: Refactor Background & Popup Connectors
1. **`background/background.js`**:
   - Remove imports and instantiations of `createPlusAccessCoordinator`, `createPendingPlusMutationHandler`, `createAuthorizedAccess`, `createAuthStatePublisher`, `tokenSessionCoordinator`, `userAuthApi`, and related auth message handlers.
   - Wire background message router and state management directly without Plus/Auth gating.
2. **`background/messaging/backgroundMessageRouter.js`**:
   - Remove handlers for Plus campaigns and Plus access checks.
3. **Popup Screen References**:
   - Clean up remaining imports or calls to `plusAccessService` and `plusOptionMarker` in popup screens (`environmentsScreen.js`, `environmentOptimizationScreen.js`, `managedOptionsPresentation.js`, `main.js`, `options.js`).

### Step 4: Verification & Local Testing
1. Run automated import and file reference check (`node` script) to guarantee zero missing files.
2. Verify `manifest.json` is valid JSON.
3. Load extension in Firefox via `about:debugging#/runtime/this-firefox` -> *Load Temporary Add-on...* -> select `manifest.json`.
