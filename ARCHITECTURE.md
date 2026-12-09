# Architecture & Technical Reference (ARCHITECTURE.md)

## 1. Extension Overview & Capabilities
**UnTrap for YouTube** (Version 12.4) is a comprehensive feature-rich browser extension designed to customize, clean, and optimize the YouTube experience across desktop and mobile browsers (`www.youtube.com` and `m.youtube.com`).

### Manifest & Core Configuration
- **Manifest Version**: MV3 (`manifest_version: 3`)
- **Default Locale**: `en`
- **Permissions**: `storage`, `activeTab`, `management`, `alarms`, `scripting`
- **Host Permissions**: `*://www.youtube.com/*`, `*://m.youtube.com/*`
- **Background Context**: Persistent page context (`background.html` loading `background/background.js`).
- **Options / Dashboard**: `popup/recovery/index.html` (configured as `options_ui` with `open_in_tab: true`).
- **Popup Action**: `popup.html` (`action.default_popup`).

---

## 2. Module Inventory & Directory Structure
```
├── manifest.json                     # Extension manifest
├── background.html                   # Background page entry point
├── background/                       # Background services & coordinators
│   ├── background.js                 # Main background entry & orchestrator
│   ├── auth/                         # Authentication & summary auth handlers
│   ├── core/                         # Lifecycle, event registrars, runtime diagnostics
│   ├── environments/                 # Environment activation & optimization
│   ├── gates/                        # Session gate coordinators
│   ├── messaging/                    # Message routers, ingress, and optional features
│   ├── platform/                     # Firefox lifecycle & platform bridging
│   ├── plus/                         # Plus access gates and campaigns (access policies, validation, coordination)
│   ├── sessions/                     # Session V2 management & migration
│   ├── settingsProtection/           # Settings protection & trusted time
│   ├── storage/                      # Storage repository, transaction & semantic mutation executors
│   ├── sync/                         # Cloud sync coordinator, alarm scheduler, adapters
│   ├── timers/                       # Extension timer coordinator
│   └── updates/                      # Options V3 update service & release committer
├── content/                          # Content scripts & DOM services
│   ├── css/                          # CSS stylesheets (block, desktop/mobile summarize, etc.)
│   ├── js/                           # Feature injections & managers (Dynamic, Filter, Summarize, etc.)
│   ├── runtime/                      # Runtime contracts, diagnostics, reload guards, optional loader
│   ├── server/                       # Server methods
│   ├── service/                      # Storage, style, summarize, media elements, block engine
│   ├── storage/                      # Content storage mutations & selectors
│   └── utils/                        # Content helper utilities
├── popup/                            # Popup UI and options dashboard
│   ├── popup.html                    # Toolbar popup UI
│   ├── popup.js                      # Popup controller logic
│   └── recovery/                     # Full options dashboard (`index.html`)
├── iframes/                          # Embedded iframe pages & styles
│   ├── privacy-policy.html           # Privacy policy page
│   ├── session-gate-v2.html          # Session gate UI
│   └── styles/                       # Iframe CSS files
├── shared/                           # Shared design system, UI components, & utilities
│   ├── auth/                         # Auth request/execution shared code
│   ├── design-system/                # Tokens, foundations, components, & patterns
│   ├── environments/                 # Environment optimization messages
│   ├── foundation/                   # Runtime feed budget & watched progress
│   ├── plus/                         # Plus access contract & access policy definitions
│   ├── sessions/                     # Session V2 messages
│   └── runtime/                      # Storage mutation contracts
├── _locales/                         # i18n translation strings (40+ locales)
└── images/                           # Icons and toolbar assets
```

---

## 3. Inter-Component Communication & Data Flow
The extension utilizes standard WebExtension messaging (`browser.runtime.sendMessage`, `browser.tabs.sendMessage`, `runtime.connect`) along with storage-driven reactivity (`browser.storage.onChanged`) and window post-messaging for iframe interaction.

### Message Catalog Table
| Action / Event Name | Sender File | Receiver File | Channel / Mechanism | Payload / Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `untrapLoadOptionalContentFeature` | Content script | `backgroundMessageIngress.js` | `browser.runtime.sendMessage` | Requests injection of `skipVideoAds` script modules. |
| `untrapPlusAccess` | Popup / Content | Background Plus Coordinator | `browser.runtime.sendMessage` | Checks Plus tier status, handles promo requests and navigation consumption. |
| `uninstall_extension` | UI / Popup | `firefoxLifecycle.js` | `browser.runtime.sendMessage` | Triggers `browser.management.uninstallSelf`. |
| Storage Change Events | Background / Content | Content / UI | `browser.storage.onChanged` | Broadcasts state changes to runtime listeners. |

---

## 4. State & Storage Schema
- **`browser.storage.local` / `browser.storage.sync`**: Stores user preferences, runtime snapshots (`runtimeSnapshot`), feature flags (e.g., `skipVideoAds`), session settings, sync state, and Plus access / pending mutation states (e.g., `untrap_plus_pending_mutation_v1`).
- **`localStorage` / `sessionStorage`**: UI-specific transient state in popup and options dashboard.

---

## 5. Pro / Premium Access Gate & Payment Architecture
The extension implements a tiered feature architecture ("UnTrap Plus" / Pro) managed via background policies (`background/plus/`) and shared access contracts (`shared/plus/`).

### How Free vs. Pro/Premium Works
1. **Feature Tiering & Baselines**:
   - Many core features (such as standard home feed suggestions hiding, basic shortcuts, and specific UI element removals) are free or include generous free allowances (e.g., up to 10 content filter rules, 1 preset).
   - Advanced features and bundles (such as full search page filters, strict scheduled blocking, preset optimization, advanced tweaks like global ad-skipping, and unlimited content filter rules) are classified as **Plus / Pro** features.
2. **Access Policy Enforcement (`plusAccessGate.js` & `plusAccessCoordinator.js`)**:
   - Whenever user options or semantic mutations are requested or committed, the background storage mutation pipeline evaluates whether the requested state transition crosses into Plus-only territory.
   - If a non-Plus user attempts to enable a Pro-restricted feature, the gate throws a structured validation error (`plus_required`) carrying public details (`plusFeature`, `plusReason`, `featureId`).
3. **Payment & Activation Flow**:
   - **External Verification / Licensing**: Plus entitlement and license activation are handled externally through secure backend authorization channels (managed via web authentication handlers in `background/auth/` and auth messaging contracts).
   - **Pending Mutations (`pendingPlusMutationHandler.js`)**: When users initiate a purchase flow or authorization intent while attempting to change settings, state changes are stored transiently (`untrap_plus_pending_mutation_v1`) with a TTL (30 minutes) and automatic claim/retry schedules (`CLAIM_DELAYS_MS`). Once purchase or entitlement recovery is confirmed from the backend server/identity flow, pending settings changes are automatically committed.
   - **Purchase Recovery**: Users can restore previous app purchases via the options/recovery UI (`purchaseRecoveryCopy`), triggering re-verification of entitlement against valid subscription records.

---

## 6. External Dependencies & Network Calls
- **YouTube Domains**: Interacts directly with `*://www.youtube.com/*` and `*://m.youtube.com/*`.
- **Payment & Auth API**: Communicates with external authentication and licensing backend endpoints when processing Pro/Plus status verification or license restoration.

---

## 7. Notable Constraints for Future Patching
- **Strict Extension ID**: Retains Gecko ID `{2662ff67-b302-4363-95f3-b050218bd72c}` in `manifest.json` as runtime messaging verifies `sender?.id === browserApi.runtime.id`.
- **Bundled Structure**: Clean, modular ES modules across background and content script contexts.
