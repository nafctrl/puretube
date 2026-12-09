# Product Requirements Document (PRD)
## Project: Firefox Extension Reverse-Engineering, De-Signing & Clean Baseline Preparation

### 1. Background & Objective
The original source code for this Firefox WebExtension has been lost. The current workspace contains the raw, extracted contents of the production `.xpi` package downloaded directly from Firefox Add-ons (AMO).

Before applying any custom patches or feature modifications (which will be specified in a future phase), the codebase must be thoroughly reverse-engineered, documented, stripped of all Mozilla signing/store artifacts, and converted into a clean, readable, unpacked development baseline.

### 2. Core Goals
1. **Complete Codebase Understanding**: Analyze every directory and file to map out how the extension works end-to-end, including execution lifecycles, DOM interactions, storage, external calls, and inter-component messaging.
2. **De-Signing & Artifact Stripping**: Safely remove all Mozilla cryptographic signatures, store packaging metadata, and distribution-specific locks so the extension behaves like a clean, raw, unsigned local WebExtension.
3. **Zero Functional Regression**: Maintain 100% behavioral parity with the original extension during this preparation phase. **No business logic, UI features, or functional patches should be altered yet.**
4. **Patch-Ready Baseline**: Establish a clean workspace structure (with formatted code if minified, and clear documentation) so upcoming patches can be implemented safely and accurately.

### 3. Workspace Scope (Observed File Structure)
The extracted extension currently contains:
- `manifest.json` — Extension manifest and configuration.
- `META-INF/` — Mozilla Add-on signing certificates and file hashes.
- `store-package.json` — Suspected store/build metadata.
- `background.html` & `background/` — Background execution context and scripts.
- `content/` — Content scripts injected into web pages.
- `popup.html` & `popup/` — Toolbar popup UI and logic.
- `app.html` — Standalone extension page (dashboard, options, or full-page app).
- `iframes/` — Embedded iframe documents/scripts.
- `shared/` — Shared utilities, constants, messaging helpers, or state.
- `privacy-policy-script-loader.js` — Root-level loader script.
- `_locales/` — Internationalization (i18n) translation strings.
- `images/` — Static image/icon assets.

### 4. Functional Requirements

#### FR-1: Version Control & Safety Snapshot
- Preserve the untouched original `.xpi` extraction state before making any edits or deletions so every cleanup step is fully auditable and reversible.

#### FR-2: Signature & Store Artifact Removal (De-Signing)
- Remove the `META-INF/` directory completely (`manifest.mf`, `mozilla.rsa`, `mozilla.sf`, etc.).
- Audit `store-package.json` and check via global search whether it is fetched or referenced at runtime. Remove it if it is strictly a packaging/store artifact.
- Audit `manifest.json` for distribution/store-bound fields (e.g., `update_url`, strict `browser_specific_settings.gecko.id` / `applications.gecko.id`, `key`, or telemetry/store flags).
  - *Constraint*: Do **not** blindly delete the add-on ID if runtime code depends on `browser.runtime.id`, `chrome.runtime.id`, native messaging, or scoped storage/OAuth redirects. Instead, document all dependencies on the extension ID and flag them clearly.
- Scan the entire JavaScript codebase for self-integrity checks, tamper detection, signature validation, or hardcoded AMO/store URLs.

#### FR-3: Readability & De-Minification Assessment
- Inspect JavaScript, HTML, and CSS files across `background/`, `content/`, `popup/`, `iframes/`, `shared/`, and root scripts to determine whether they are hand-written, transpiled, bundled (e.g., Webpack, Rollup, Parcel), or minified.
- If minified, safely format/beautify the code to make it human- and AI-readable **without changing runtime semantics or breaking bundled references**.

#### FR-4: Architectural & Inter-File Communication Analysis
Produce a comprehensive technical reference (`ARCHITECTURE.md`) detailing:
1. **Manifest & Capabilities**: Manifest version (MV2 vs. MV3), permissions, host permissions, Content Security Policy (CSP), `web_accessible_resources`, and entry points.
2. **Module Inventory**: Responsibility of every directory and key file (including `app.html`, `privacy-policy-script-loader.js`, `iframes/`, and `shared/`).
3. **Inter-Component Communication Map**:
   - Message passing channels (`browser.runtime.sendMessage`, `tabs.sendMessage`, `runtime.connect` ports, `window.postMessage` for `iframes/`, `BroadcastChannel`, custom DOM events).
   - Exact message action names/types, sender -> receiver flow, and payload structures.
4. **State & Storage Schema**: All keys read/written in `browser.storage.local`, `browser.storage.sync`, `localStorage`, `sessionStorage`, or `IndexedDB`.
5. **External Dependencies & Network Calls**: All external API endpoints, domains, third-party scripts, or analytics/telemetry hooks.

#### FR-5: Cleanup Audit Trail
Produce a `CLEANUP_REPORT.md` documenting:
- Every file deleted or modified during de-signing.
- Any `manifest.json` fields changed or flagged for user decision.
- Any detected anti-tamper mechanisms, hardcoded extension IDs, or bundled/obfuscated sections that could affect future patching.

### 5. Non-Functional Requirements & Guardrails
- **Strict Scope Boundary**: Do NOT implement functional patches, refactor working logic, or migrate Manifest V2 to Manifest V3 during this phase.
- **No Broken References**: Before deleting or renaming any file, run a workspace-wide string search to verify zero runtime references exist.
- **Local Loadability**: The resulting directory must be immediately loadable in Firefox via `about:debugging#/runtime/this-firefox` -> "Load Temporary Add-on..." by selecting `manifest.json`.

### 6. Deliverables
1. Clean, de-signed, unpacked extension workspace.
2. `ARCHITECTURE.md` (with Mermaid diagrams for component communication and data flow).
3. `CLEANUP_REPORT.md` (summary of stripped artifacts, ID dependencies, and readiness status).