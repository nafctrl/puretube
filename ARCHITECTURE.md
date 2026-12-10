# Architecture & Technical Reference (ARCHITECTURE.md)

## 1. Extension Overview & Capabilities
**PureTube for YouTube** (Version 12.4) is a browser extension designed to customize, clean, and optimize the YouTube experience across desktop and mobile browsers (`www.youtube.com` and `m.youtube.com`).

Following the Phase 3–6 cleanup, all **PureTube Plus / Pro** paywalls, feature tier gates, and external auth/licensing modules were removed so core customization, content filtering, presets, session timers, and blocking features operate locally without tier restrictions.

### Manifest & Core Configuration
- **Manifest Version**: MV3 (`manifest_version: 3`)
- **Default Locale**: `en`
- **Permissions**: `storage`, `activeTab`, `management`, `alarms`, `scripting`
- **Host Permissions**: `*://www.youtube.com/*`, `*://m.youtube.com/*`
- **Background Context**: Persistent page context (`background.html` loading `background/background.js`).
- **Options / Recovery UI**: `popup/recovery/index.html` (configured as `options_ui` with `open_in_tab: true`).
- **Popup & Full-Tab App Surfaces**: `popup.html` (`action.default_popup`) and `app.html` (full-tab mode), both loading `popup/core/bootstrap.js`.

---

## 2. Module Inventory & Directory Structure
```
├── manifest.json                     # Extension manifest (MV3)
├── background.html                   # Background page entry point
├── popup.html                        # Toolbar popup entry point
├── app.html                          # Full-tab App Mode entry point
├── background/                       # Background services & coordinators
│   ├── background.js                 # Main background entry & orchestrator
│   ├── access/                       # Session/blocking access policy manager (Temporary & Scheduled Blocks)
│   ├── automation/                   # Automation control hooks
│   ├── core/                         # Lifecycle, event registrars, snapshot rebuilds, runtime diagnostics
│   ├── environments/                 # Preset (environment) activation & optimization scheduler
│   ├── gates/                        # Session gate coordinators
│   ├── messaging/                    # Message ingress, core router, active-tab proxy, optional feature loader
│   ├── platform/                     # Firefox lifecycle & Safari bridge (unregistered)
│   ├── services/                     # Bundled options loader & effective options cache
│   ├── sessions/                     # Session V2 management, calendar wakeup & migration
│   ├── settingsProtection/           # Password/phrase protection & trusted recovery time
│   ├── storage/                      # Storage repository, transactions, mutation policy & semantic executor
│   ├── sync/                         # Cloud sync stubs (auth disabled; ineligible in runtime)
│   ├── timers/                       # Extension enable/disable countdown timer coordinator
│   ├── ui/                           # Action surface (popup vs side panel) coordinator
│   └── updates/                      # Options V3 update service & release committer
├── content/                          # Content scripts & DOM services
│   ├── constants/                    # Storage key constants for content scripts
│   ├── css/                          # Block & summarize stylesheets
│   ├── js/                           # Feature injections & DOM managers (Dynamic, ContentFilter, SessionV2, Summarize, etc.)
│   ├── runtime/                      # Runtime contracts, diagnostics, reload guards, storage broker, optional loader
│   ├── server/                       # Server method helpers
│   ├── service/                      # Storage, style, summarize, media elements, iframe, timer, block engine
│   ├── storage/                      # Content storage mutations & selectors
│   └── utils/                        # Content helper utilities
├── popup/                            # Popup & App Mode UI
│   ├── application/                  # Flows, option catalog, diagnostics, startup timeline, UI actions
│   ├── constants/                    # HTML/layout templates, route metadata, option lists, review links
│   ├── core/                         # Bootstrap, router, routes, storage context
│   ├── css/                          # Global popup stylesheets
│   ├── iframes/                      # Session Gate V2 & configurator iframe scripts/styles
│   ├── layouts/                      # Default & App shell layouts (`defaultLayout.js`)
│   ├── recovery/                     # Startup recovery entry (`entry.js`) & recovery page (`index.html`)
│   ├── screens/                      # Screen modules (Main, Options, ContentFilter, Presets, SessionFeatures, Blocking, More, Import/Export, Shortcuts, Account, Summary)
│   ├── scripts/                      # App vars, translations, helpers, sync/timer wrappers
│   ├── services/                     # Storage, runtime, messaging, options, protection, timer, environment services
│   └── state/                        # Reactive popup state store, selectors & actions
├── iframes/                          # Embedded iframe pages & styles
│   ├── privacy-policy.html           # Privacy policy page
│   ├── session-gate-v2.html          # Session gate UI
│   └── styles/                       # Iframe CSS files
├── shared/                           # Shared design system, runtime & contracts
│   ├── access/                       # Session/blocking access policy models
│   ├── api/                          # HTTP client helper
│   ├── auth/                         # Remaining shared auth/summary message contracts (no active background handlers)
│   ├── constants/                    # Storage keys, flags, styles, URLs, enums, state buckets
│   ├── design-system/                # Tokens, foundations, components, & patterns
│   ├── environments/                 # Environment & optimization models/messages
│   ├── foundation/                   # Runtime feed budget, watched progress & diagnostic timeline/report
│   ├── gates/                        # Session gate state helpers
│   ├── lifecycle/                    # Lifecycle constants & message names
│   ├── migrations/                   # Legacy storage migration planner
│   ├── options/                      # Options Domain V3 runtime, bundle client, managed renderer & bundled JSON catalog
│   ├── product/                      # Product config
│   ├── runtime/                      # Storage mutation contract, platform detection & snapshot builder
│   ├── schedule/                     # Weekly schedule engine & validation
│   ├── sessions/                     # Session V2 models & messages
│   ├── settingsProtection/           # Protection contracts, crypto verifier & legacy transfer
│   ├── storage/                      # Backup serialization/validation & selectors/mutations
│   ├── sync/                         # Sync serialization/filtering/apply helpers
│   ├── ui/                           # Reusable UI primitives (dialog, overlayController, diagnosticFeedback, button, etc.)
│   └── utils/                        # DOM, object & storage utilities
├── _locales/                         # i18n translation strings (40+ locales)
└── images/                           # Icons and toolbar assets
```

---

## 3. Inter-Component Communication & Data Flow
The extension uses WebExtension messaging (`browser.runtime.sendMessage`, `browser.tabs.sendMessage`), `browser.storage.onChanged` reactivity, and `window.postMessage` for `iframes/session-gate-v2.html`.

### Active Message Catalog Table
| Action / Message | Sender | Receiver | Channel | Summary |
| :--- | :--- | :--- | :--- | :--- |
| `ensureRuntimeReady` / `rebuildRuntimeSnapshot` | Popup / Content | `backgroundMessageRouter.js` | `browser.runtime.sendMessage` | Ensures storage schema/snapshot readiness and returns active `runtimeSnapshot` revision. |
| `storageMutationContract.action` / `diagnosticsAction` | Popup / Content | `backgroundMessageRouter.js` -> `backgroundStateCoordinator` | `browser.runtime.sendMessage` | Validates and executes serialized semantic storage mutations and diagnostics. |
| `untrapLoadOptionalContentFeature` | Content script | `backgroundMessageRouter.js` -> `optionalContentFeatures.js` | `browser.runtime.sendMessage` | Loads optional scripts (e.g., `skipVideoAds`) on demand. |
| `untrapSessionV2*` (`getState`, `startSession`, `endSession`, `confirmEntry`, `activateTemporaryBlock`, etc.) | Content / Popup | `backgroundMessageRouter.js` -> `sessionArchitectureV2` | `browser.runtime.sendMessage` | Manages Session Gate V2, cooldowns, temporary blocks, and scheduled blocks. |
| `untrapSaveEnvironmentSessionDefaults` | Content (`sessionGateHost.js`) | `backgroundMessageRouter.js` -> `environmentOptimizationCoordinator` | `browser.runtime.sendMessage` | Saves preset session defaults. |
| `startBlockingExtension` / `stopBlockingTimer` / `startEnableExtension` / `stopEnableTimer` | Popup (`messagingService.js`) | `backgroundMessageRouter.js` -> `extensionTimerCoordinator` | `browser.runtime.sendMessage` | Controls timed extension pause/re-enable alarms. |
| `SETTINGS_PROTECTION_MESSAGES.verify` | Popup / Recovery | `backgroundMessageRouter.js` -> `settingsProtectionGate` | `browser.runtime.sendMessage` | Verifies password/phrase protection before guarded mutations. |
| `getAppContext` / `selectAppContextTab` / `getAppContextTabs` | App Mode UI | `backgroundMessageRouter.js` -> `appContextTracker` | `browser.runtime.sendMessage` | Tracks and selects target YouTube tabs for App Mode. |
| `getRuntimeUpdateDiagnostics` | Popup (`runtimeDiagnosticReport.js`) | `backgroundMessageRouter.js` -> `runtimeUpdateDiagnostics` | `browser.runtime.sendMessage` | Returns background lifecycle/update diagnostic evidence. |
| `uninstall_extension` | UI / Popup | `firefoxLifecycle.js` | `browser.runtime.sendMessage` | Triggers `browser.management.uninstallSelf`. |
| `applyRuntime` / `activateAdditionalOptions` / `resetSettingsSignal` | Popup (`messagingService.js`) | Content scripts | `browser.tabs.sendMessage` | Delivers updated `runtimeSnapshot` revisions to active YouTube tabs. |

---

## 4. State & Storage Schema
- **`browser.storage.local`**: Stores `untrap_options_state`, derived `untrap_runtime_snapshot`, `untrap_remote_options_data`, `untrap_system_config` (shared/UI/YouTube page/summarize buckets), `untrap_not_syncing_state` (theme, language, extension enabled/timers, protection config), `untrap_environment_state` (Presets), `untrap_environment_optimization_settings`, `untrap_session_runtime`, `untrap_access_policy_config`, and `untrap_lifecycle_meta`.
- **Unrestricted Option & Backup Execution**:
  - `initStateService.setStorageByDefault()` and `lifecycleCoordinator` initialize defaults with `{}` overrides (no Plus-restricted defaults).
  - `storageSemanticMutationExecutor` processes `optionApplyValues` and `optionApplyFreeBundle` (`payload?.values ?? payload`) without Plus gating, and `importExport.js` runs full `settingsImport` directly.

---

## 5. Deleted, Disabled & Corrupted Features

To decouple the broken tier/auth/licensing system and keep all core features working offline/locally, the following subsystems were removed or left intentionally disabled, alongside a few remaining non-blocking/corrupted edge artifacts:

### A. Permanently Deleted Subsystems (Plus / Tiering / Licensing)
- **Removed Directories & Modules**:
  - `background/plus/` (`plusAccessCoordinator.js`, `plusAccessGate.js`, `pendingPlusMutationHandler.js`, `plusLaunchCampaignCoordinator.js`)
  - `background/auth/` (`authorizedAccess.js`, `authStatePublisher.js`, `tokenSessionCoordinator.js`, `userAuthMessageHandler.js`, `safariSummaryTokenProvider.js`, `nativeIdentityVerifier.js`, `summaryApi.js`, `summaryAuthPopupCoordinator.js`, `summaryExecutionCoordinator.js`, `summaryExecutionSession.js`, `summaryMessageHandler.js`)
  - `shared/plus/` (`plusAccessContract.js`, `plusAccessPolicy.js`, `plusLaunchCampaignContract.js`, `safariLocalAccessPolicy.js`)
  - `content/ui/plusPromo.js` (content-page Pro upsell overlay)
  - `popup/application/plusOptionMarker.js`, `plusPromoCopy.js`, `plusPromoDialogView.js`, `plusPromoFlow.js`
  - `popup/services/plusAccessService.js`, `plusPromoModalService.js`, `plusLaunchAnnouncementService.js`, `plusLaunchAnnouncementCopy.js`, `plusLaunchAnnouncementConfig.js`, `plusCommunicationTranslations.js`
  - `popup/screens/plusPromo/` (`plusPromoScreen.js`, `plusPromoScreen.css`)
- **Removed UI Gates & Badges**:
  - Pro lock icons (`appendPlusOptionMarker`), Tweaks/Category Pro badges (`tweaksPlusBadge`, `browserFeaturesPlusBadge`, `featureNavigatorPlusBadge`), header drawer Pro card (`#headerDrawerPlus`), Content Filter free-rule limit banner/CTA, Profile Pro promo card (`#profilePlusCta`), and Settings Import Pro/Free choice gate.
  - All previously Pro-locked features (all options, unlimited Content Filter rules, multiple Presets, Preset Optimization schedules, and full settings import/export) are unlocked by default.

### B. Disabled / Non-Functional Features (No Active Background Backend)
- **User Account / Login / Signup / Password Reset (`popup/screens/account/`, `popup/services/authService.js`)**:
  - Account screens and client service still exist in `popup/`, but `background/auth/` was deleted and `backgroundMessageRouter.js` no longer handles `USER_AUTH_MESSAGE_ACTION`. Any login, signup, email verification, password update, or account deletion attempt fails gracefully with unavailable errors.
- **Cloud Sync (`background/sync/cloudSyncComposition.js`, `popup/scripts/syncMethods.js`, `profileScreen.js`)**:
  - `cloudSyncComposition.js` uses a stubbed `authorizedRequest` returning `{ ok: false, error: "auth_disabled" }`, and `backgroundMessageRouter.js` returns `{ synced: false, reason: "disabled" }` / `{ synced: false, crossPlatformEnabled: false }` for cloud sync messages. Cross-device sync is non-functional.
- **Video Summarize API Execution (`popup/screens/summary/`, `content/js/VideoSummarize/`)**:
  - The Summary UI tabs and reading views remain intact, but `backgroundMessageRouter.js` no longer handles `summaryRequestMessages` or `summaryAuthMessages` because `background/auth/` was removed. Generating remote AI summaries/transcripts/key-insights from the backend API will not succeed without restoring an unauthenticated/custom summary backend.
- **Safari Native Entitlement Bridge (`background/platform/safariEntitlementBridge.js`)**:
  - No longer registered in `background/background.js`; `appleMethods.js` remains a Safari-only listener that is inert on Firefox/Chrome.

### C. Known Remaining Corrupted / Lingering Artifacts
- **`popup/services/messagingService.js` (Lines 27–33)**:
  - During cleanup, `consumeSummaryAuthNavigationIntent` was overwritten with a duplicate `ensureRuntimeReady` method name (subsequently shadowed by the real `ensureRuntimeReady` at line 123). As a result, `messagingService.consumeSummaryAuthNavigationIntent` is `undefined`; `popupNavigationFlow.js` catches this `TypeError` silently on startup and falls back to `null`.
- **`popup/constants/html-templates.js` & CSS**:
  - Unused `plusPromoScreen` template HTML (lines 929–976), `#plusSetupAlert`, `.account-email-badge`, and `.plusPromotionCard` markup/CSS rules still exist in `html-templates.js` and `profileScreen.css`, though their JS handlers/routes were disconnected.
- **`popup/screens/summary/summaryScreen.js` (Line 623)**:
  - The `requiresAuthentication` error branch still navigates to `proLoginScreen` (non-functional auth screen).
- **`popup/screens/environments/environmentsScreen.js` (Line 343) & `environmentOptimizationScreen.js` (Line 426)**:
  - Error action handler labels still reference `copy.plusError` strings.
- **Headless DOM Compatibility Patches (`shared/ui/overlayController.js`, `shared/ui/diagnosticFeedback.js`)**:
  - Modified with optional chaining (`documentRef?.addEventListener?.`, `defaultView ?? globalThis.window`) and host `prepend`/`appendChild` checks to support Node dry-run verification.

---

## 6. External Dependencies & Network Calls
- **YouTube Domains**: Content scripts run on `*://www.youtube.com/*` and `*://m.youtube.com/*`.
- **Options V3 (local-only)**: Options load solely from the bundled catalog in `shared/options/bundle/`. Remote update checks are disabled (the updater is no longer started in `background/background.js`, and `createLoader()` ignores any cached remote release). The bundle's size/SHA-256 fingerprints in `release.json` are not verified (`verifyIntegrity: false`), so the bundle can be edited freely; JSON parsing and structural validation still apply. The updater modules in `background/updates/` and `createRemoteStore()` remain in the tree but unused.
- **Disabled Endpoints**: Auth/Cloud Sync/Summary API calls (`userAuthApi.js`, `untrap.app/api/analytics/plus-communication`) are either unrouted or removed.

---

## 7. Notable Constraints for Future Patching
- **Strict Extension ID**: Retains Gecko ID `{2662ff67-b302-4363-95f3-b050218bd72c}` in `manifest.json` as runtime messaging verifies extension origin/ID.
- **Dual Module Model**: `background/` and `popup/` use native ES modules (`<script type="module">`), while `content/` and several `shared/` runtime scripts (loaded via `manifest.json` `content_scripts` and `<script>` tags in `popup.html`) use classic IIFE globals attaching to `globalThis.UnTrapShared`, `globalThis.UnTrapUiCopy`, etc.
- **Centralized Storage Mutations**: All persistent storage writes from popup/content must go through `storageMutationContract` -> `backgroundStateCoordinator` -> `storageSemanticMutationExecutor` so `runtimeSnapshot` rebuilds stay consistent.
