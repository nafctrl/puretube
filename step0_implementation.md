# STEP 0: Quarantine Broken Tier Modules (Dev Stabilization)

**Context:** This is my own add-on. After the latest update, the tier/feature-gating layer is malfunctioning: the policy modules in `background/plus/` and the shared access contracts in `shared/plus/`. These failures block testing of the rest of the add-on.

**Goal:** Temporarily isolate (comment out or neutralize) the malfunctioning gating code so the core add-on loads and runs cleanly, letting me patch and test the core immediately. The gating layer will be repaired and re-enabled in Step 1.

**Scope:** Only the add-on's own source in this repository. Nothing here involves third-party code, servers, or other people's services.

**Principle:** Non-destructive. Nothing is deleted. Every change is tagged, logged, and reversible with a single search.

---

## 0. Ground rules

1. **Branch/backup first.**
   ```bash
   git checkout -b step0-quarantine-tiers
   # no git? copy the whole add-on folder to ../addon_backup_pre_step0
   ```
2. **One tag everywhere** so changes can be found and reverted quickly:

   | Context | Tag format |
   |---|---|
   | JS line | `// [STEP0-QUARANTINED] reason` |
   | JS block | `/* [STEP0-QUARANTINED-START] ... [STEP0-QUARANTINED-END] */` |
   | HTML | `<!-- [STEP0-QUARANTINED] ... -->` |
   | CSS | `/* [STEP0-QUARANTINED] ... */` |
   | JSON (no comments) | rename key to `"_STEP0_QUARANTINED_<key>"`, or just log it in section 6 |

3. **Prefer neutralizing the module's entry points over editing every caller.** If a broken function is called from many places, comment out its *body* and return a safe default (section 3). Fewer edits, fewer new bugs.
4. **Log every change** in the change log (section 6).
5. **Do not refactor or fix** the quarantined code in this step. Only isolate it. Fixes belong to Step 1.

---

## 1. Inventory the affected code

Run from the add-on root.

**PowerShell (Windows):**
```powershell
Get-ChildItem -Recurse -Include *.js,*.html,*.json,*.css |
  Select-String -Pattern "plus|tier|premium|license|lock|locked|upgrade|entitle|subscription|quota|limit|feature.?flag|policy|contract" |
  Select-Object Path, LineNumber, Line | Out-File step0_inventory.txt
```

**ripgrep / grep:**
```bash
rg -n -i "plus|tier|premium|license|lock(ed)?|upgrade|entitle|subscription|quota|policy|contract" \
  --glob '!*.md' --glob '!_locales/**' > step0_inventory.txt
rg -n "background/plus|shared/plus|/plus/" > step0_plus_importers.txt
```

Sort the hits into the layers below.

---

## 2. Layers to review

### A. `background/plus/` (policy modules)
- Policy evaluators ("is feature X available under tier Y?")
- Entitlement/license state handling
- Scheduled work: `chrome.alarms`, `setInterval`, startup / `onInstalled` refresh logic
- Usage counters, quotas, trial-expiry logic
- Network calls made by these modules

### B. `shared/plus/` (shared access contracts)
- Tier constants/enums
- Contract definitions (feature -> required tier)
- Helpers imported by background, popup, and content scripts

> **Note:** there is no top-level `shared/` folder in the current directory listing. If `shared/plus/` lives elsewhere (e.g. inside `background/`), locate it with `rg -l "plus" --glob "*.js"` and apply the same steps.

### C. Background entry points
- `background.html` / service worker and any `importScripts(...)` or `import ... from` that load `plus/` modules
- `chrome.runtime.onMessage` / `onConnect` handlers that answer tier or feature-availability queries
- `chrome.storage` reads/writes of tier or lock state

### D. Consumers (UI + injected code)
- `popup/`, `popup.html`, `app.html`: locked states, badges, upgrade prompts
- `content/`, `iframes/`: availability checks before running injected logic
- `images/`: leave as-is (unused icons are harmless)

### E. Manifest & misc
- `manifest.json`: entries only used by the plus modules (content scripts, `web_accessible_resources`)
- `privacy-policy-script-loader.js`: only touch it if it actually participates in the gating logic
- `_locales/`: leave untouched

---

## 3. Quarantine patterns

### Pattern 1: Neutralize the broken function (preferred)
Return a safe default so callers keep working while the real logic is parked.
```js
// BEFORE
export function isFeatureAllowed(feature) {
  const tier = getCurrentTier();
  return CONTRACT[feature].includes(tier);
}

// AFTER
export function isFeatureAllowed(feature) {
  // [STEP0-QUARANTINED] policy check malfunctioning; returning safe default for dev testing
  // const tier = getCurrentTier();
  // return CONTRACT[feature].includes(tier);
  return true;
}
```
Same for related helpers:
```js
export function isLocked(feature) { /* [STEP0-QUARANTINED] */ return false; }
export function getCurrentTier()  { /* [STEP0-QUARANTINED] */ return "plus"; }
```

### Pattern 2: Single dev flag (optional)
One switch makes Step 1 re-enablement trivial:
```js
// shared/step0_flags.js
export const STEP0_QUARANTINE_TIERS = true; // [STEP0-QUARANTINED] set false in Step 1
```
```js
import { STEP0_QUARANTINE_TIERS } from "../shared/step0_flags.js";
export function isFeatureAllowed(feature) {
  if (STEP0_QUARANTINE_TIERS) return true;
  /* original logic untouched below */
}
```
Best where the original function body is long.

### Pattern 3: Comment out imports and initializers
```js
// [STEP0-QUARANTINED] import { initPolicies } from "./plus/policies.js";
// [STEP0-QUARANTINED] initPolicies();
// [STEP0-QUARANTINED] importScripts("plus/license.js");
```
**Careful:** if anything still references a commented-out import you get a `ReferenceError`. Either keep the import and neutralize the function (Pattern 1), or stub it.

### Pattern 4: Stub message handlers
Keep responding so callers never hang:
```js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_TIER")      { sendResponse({ tier: "plus" }); return; } // [STEP0-QUARANTINED]
  if (msg.type === "CHECK_FEATURE") { sendResponse({ allowed: true });  return; } // [STEP0-QUARANTINED]
  /* ...rest unchanged... */
});
```

### Pattern 5: Alarms, timers, and network calls from the plus modules
```js
// [STEP0-QUARANTINED] chrome.alarms.create("entitlementRefresh", { periodInMinutes: 60 });
// [STEP0-QUARANTINED] chrome.alarms.onAlarm.addListener(handleEntitlementAlarm);
```
Also park any `fetch(...)` calls made by these modules, since they may be a source of the errors.

### Pattern 6: UI
```html
<!-- [STEP0-QUARANTINED] <div class="upgrade-banner">...</div> -->
```
```js
// [STEP0-QUARANTINED] button.disabled = isLocked(feature);
```

### Pattern 7: `manifest.json`
- Leave permissions/hosts alone (harmless).
- If an entry points to a file you no longer load and Chrome reports an error, rename the key to `_STEP0_QUARANTINED_...` and log it.

### Pattern 8: Stale stored state
Old tier/lock values in `chrome.storage` can keep causing odd behavior. While testing, clear once:
```js
chrome.storage.local.clear();  // service worker console, testing only
```
or remove and reload the unpacked extension.

---

## 4. Suggested order of work

1. Backup/branch.
2. Run the inventory searches; save outputs.
3. Neutralize `shared/plus/` helpers (Pattern 1/2).
4. Quarantine `background/plus/` initializers, timers, network calls, and message handlers.
5. Clean up background entry points (`background.html`, service worker imports).
6. Quarantine UI/content-script checks.
7. Review `manifest.json` (usually unchanged).
8. Reload and run the verification checklist.
9. Re-run `rg "STEP0-QUARANTINED"` to confirm the change log is complete.

---

## 5. Verification checklist

**Load & errors**
- [ ] `chrome://extensions` -> Reload; no manifest errors
- [ ] Service worker console: no `ReferenceError`, `Uncaught (in promise)`, or failed imports
- [ ] Popup console (right-click popup -> Inspect): clean
- [ ] Content script console on a target page: clean

**Behavior**
- [ ] Core add-on features load and run without the plus modules
- [ ] No errors originating from `background/plus/` or `shared/plus/`
- [ ] No network requests coming from the quarantined modules
- [ ] Works after browser restart and after clearing extension storage

**Hygiene**
- [ ] `rg "STEP0-QUARANTINED"` lists every edit
- [ ] Change log below is complete

---

## 6. Change log (fill in while working)

| # | File | Line(s) | What was quarantined | Pattern used | Notes for Step 1 |
|---|------|---------|----------------------|--------------|------------------|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

---

## 7. Reverting / handing off to Step 1

- List all quarantined spots: `rg -n "STEP0-QUARANTINED"`
- Flip the dev flag (if used): `STEP0_QUARANTINE_TIERS = false`
- Or revert wholesale: `git checkout main -- .` / restore from backup
- **Before any release:** every `STEP0-QUARANTINED` tag must be removed or intentionally resolved. This is a dev-only stabilization build, not a releasable state, because feature gating is intentionally inactive.

### Open questions for Step 1 (repair)
- What exactly fails in `background/plus/` and `shared/plus/`: load-time errors, wrong tier resolution, or contract/policy mismatch?
- Do contract definitions and policy evaluators still agree on feature and tier names after the update?
- Is the entitlement state (storage / remote source) still valid and in the expected format?
- Should gating be consolidated behind a single API to avoid scattered checks?
