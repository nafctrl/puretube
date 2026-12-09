# Implementation Plan
## Phase 1: Reverse-Engineering, De-Signing & Baseline Setup

> **Execution Rule for AI Agent**: Execute phases strictly in order. Do not skip verification steps. Do not alter core extension features or business logic. Stop after Phase 5 and await user patching instructions.

---

### Phase 0: Workspace Snapshot & Inventory
**Objective**: Establish a safe rollback point and catalog all files.



---

### Phase 1: Manifest & Root-Level Entry Analysis
**Objective**: Understand how Firefox boots and wires the extension.

1. **Inspect `manifest.json`**:
   - Record `manifest_version`, `name`, `version`, `permissions`, `optional_permissions`, `content_security_policy`, and `web_accessible_resources`.
   - Map all entry points:
     - Background (`background.html` / scripts / service worker)
     - UI (`popup.html`, `app.html`, `options_ui`, `sidebar_action`)
     - Content scripts (`matches`, `js`, `css`, `run_at`, `all_frames`)
   - Identify signing/distribution fields: `browser_specific_settings` (or `applications`), `update_url`, `key`, etc.
2. **Inspect Root Files**:
   - Read `background.html`, `popup.html`, and `app.html` to trace script/style loading order.
   - Read `privacy-policy-script-loader.js` and determine where/how it is loaded or referenced.
   - Read `store-package.json` to determine its purpose (build info, AMO metadata, or runtime config).

---

### Phase 2: De-Signing & Stripping Store Artifacts
**Objective**: Convert the signed `.xpi` extraction into a clean, unsigned development add-on.

1. **Remove Cryptographic Signatures**:
   - Delete the entire `META-INF/` directory.
   - Verify no other `.sf`, `.rsa`, `.mf`, or `.sig` signature files exist anywhere in the tree.
2. **Evaluate & Clean Store Metadata**:
   - Search the entire codebase for references to `store-package.json`.
   - If zero runtime references exist, delete `store-package.json` and log its contents/removal in `CLEANUP_REPORT.md`. If referenced, keep it and document how it is used.
3. **Sanitize `manifest.json` & Check for Hardcoded Locks**:
   - Search the codebase for `runtime.id`, the exact Gecko ID string found in `manifest.json`, `amo`, `addons.mozilla.org`, or `update_url`.
   - Remove `update_url` from `manifest.json` if present (prevents auto-update hijacking during local testing).
   - For `browser_specific_settings.gecko.id` / `applications.gecko.id`:
     - If nothing in the code relies on a fixed ID, keep a clean dev-friendly note (or retain it for `storage` / IndexedDB / temporary add-on compatibility, while documenting how to change it if deploying a fork).
     - Never remove it silently if APIs like `storage.sync`, `identity`, or `nativeMessaging` depend on it—document this explicitly in `CLEANUP_REPORT.md`.
   - Check if `privacy-policy-script-loader.js` contains telemetry/store-specific hooks or is required by the extension's UI/consent flow. Do **not** delete it if referenced; document its exact behavior instead.
4. **Commit De-Signing Step**:
   - Validate `manifest.json` is valid JSON.
   - Commit changes with message: `chore: strip META-INF signatures and store artifacts`.

---

### Phase 3: Readability & Safe Formatting (Conditional)
**Objective**: Ensure code is easy to read, search, and patch in the next phase.

1. **Assess Minification**:
   - If JS/CSS files in `background/`, `content/`, `popup/`, `iframes/`, `shared/`, or root are minified:
     - Format them cleanly (e.g., via Prettier or standard JS beautifier) **without modifying AST logic, variable bindings, or string literals**.
     - Check whether source maps (`.map`) exist or if Webpack module boundaries (`__webpack_require__`) are present; note this in `ARCHITECTURE.md`.
   - If files are already readable, skip reformatting to preserve clean diffs.
2. **Commit Formatting Step (if performed)**:
   - Commit separately with message: `style: format minified extension source files for readability`.

---

### Phase 4: Deep-Dive Reverse-Engineering & Documentation
**Objective**: Fully map how the extension works and how files communicate.

1. **Component-by-Component Analysis**:
   - **`background/` & `background.html`**: Map initialization sequence, event listeners (`onInstalled`, `tabs`, `webRequest`, `alarms`, `contextMenus`), internal state, and API handlers.
   - **`content/`**: Map target websites, DOM observers/injections, UI overlays, iframe creation, and message bridges.
   - **`iframes/`**: Trace how iframes are injected (via `web_accessible_resources` or `src`), what UI they render, and how they talk to parent content scripts or background scripts.
   - **`popup/` & `popup.html`**: Map UI actions, data fetching from background/storage, and user settings controls.
   - **`app.html`**: Determine how it is opened (`tabs.create`, `runtime.openOptionsPage`, etc.) and its full role.
   - **`shared/`**: Catalog shared constants, utilities, message types, and storage wrappers.
   - **`_locales/`**: Summarize supported languages and key naming conventions.
2. **Inter-File Communication & Data Flow Tracing**:
   - Grep and trace all occurrences of:
     - `sendMessage`, `onMessage`, `connect`, `onConnect`
     - `postMessage`, `addEventListener('message'`
     - `CustomEvent`, `dispatchEvent`
     - `storage.local`, `storage.sync`, `storage.onChanged`, `localStorage`, `sessionStorage`
     - `fetch`, `XMLHttpRequest`, `WebSocket`
   - Build a **Message Catalog Table** (`Action/Event Name` | `Sender File` | `Receiver File` | `Channel` | `Payload/Response Summary`).
3. **Generate Documentation**:
   - Write `ARCHITECTURE.md` at the workspace root containing:
     - High-level overview of what the extension does.
     - Annotated directory/file map.
     - Mermaid architecture & message-flow diagram (`flowchart` or `sequenceDiagram`).
     - Message Catalog Table.
     - Storage & State Schema.
     - External network calls & third-party dependencies.
     - Notable constraints for future patching (e.g., CSP limits, bundled files, framework used like React/Vue/Vanilla JS).
   - Write `CLEANUP_REPORT.md` summarizing everything stripped/audited in Phase 2, any hardcoded IDs/tamper checks found, and verification steps.
4. **Commit Documentation**:
   - Commit with message: `docs: add reverse-engineered architecture and cleanup report`.

---

### Phase 5: Verification & Handoff
**Objective**: Confirm the extension is clean, intact, and ready for user-directed patching.

1. **Integrity Checks**:
   - Verify `manifest.json` is valid JSON and all paths referenced in `manifest.json` (`scripts`, `css`, `html`, `icons`, `web_accessible_resources`, `default_locale`) exist on disk.
   - Verify `META-INF/` is completely absent.
   - Verify no syntax errors were introduced during formatting (e.g., quick JS syntax parse check using `node --check` where applicable).
2. **Manual Load Verification Instructions**:
   - Present a concise summary to the user including:
     - Confirmation of what was stripped.
     - High-level summary of how the extension works.
     - Instructions to test-load the clean baseline in Firefox (`about:debugging#/runtime/this-firefox` -> *Load Temporary Add-on* -> select `manifest.json`).
     - Any important caveats discovered (e.g., minified Webpack bundles or hardcoded extension IDs).
3. **Stop & Wait**:
   - Pause execution and ask the user for their specific patching requirements (Phase 2).