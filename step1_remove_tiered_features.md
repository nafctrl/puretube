# STEP 1: Remove the Tiered-Feature Layer Entirely

**Context:** This is my own add-on. The tier/feature-gating layer (`background/plus/`, `shared/plus/`, and the related popup/content code) is broken and I've decided to remove it permanently. The add-on should become a clean project where every feature is simply a normal feature, with no tier, lock, or access-contract concepts left.

**Supersedes:** Step 0 (quarantine). All `[STEP0-QUARANTINED]` spots and `shared_flags.js` are removed in this step.

**Scope:** Only this repository's own source.

---

## 0. Safety

Backups are handled externally. No git branching, tagging, or commits are needed. Do not run any git commands.

---

## 1. Build a complete inventory first (do NOT delete yet)

The Step 0 pass only reached some popup files. Find *everything*:

```bash
rg -n "plus|Plus" --glob '!*.md' --glob '!_locales/**' > step1_inventory.txt
rg -n "background/plus|shared/plus|/plus/|plusAccessService|plusOptionMarker" > step1_importers.txt
rg -n "STEP0-QUARANTINED|STEP0_QUARANTINE_TIERS|shared_flags" > step1_step0_leftovers.txt
rg -n -i "isLocked|isFeatureAllowed|getCurrentTier|tier|entitle|contract|policy|upgrade|pro.?lock|lock.?badge" \
  --glob '!*.md' --glob '!_locales/**' >> step1_inventory.txt
```

Also list files by name:
```bash
rg --files | rg -i "plus|tier|lock|policy|contract|entitle"
```

Produce a table before touching anything:

| File/folder | Role (policy / contract / UI / message handler / storage / manifest) | Imported by | Safe to delete outright? |
|---|---|---|---|

---

## 2. Delete order (leaves first)

1. **Pure tier files** that nothing else needs: whole folders `background/plus/`, `shared/plus/`, plus `plusAccessService.js`, `plusOptionMarker.js`, `shared_flags.js` and any other file that exists only for tiering.
2. **Fix every importer** that now points at a deleted file (use `step1_importers.txt`):
   - Remove the `import` / `importScripts` / `<script src>` line.
   - Remove the initializer/call that used it.
3. **Collapse the call sites** (important, do not just delete the line):
   - `if (isLocked(x)) { ...locked path... } else { ...normal path... }` -> keep **only the normal path**.
   - `if (!isFeatureAllowed(x)) return;` -> remove the guard.
   - UI that was disabled/badged by tier state -> make it a plain enabled control.
4. **Message handlers:** remove tier-related cases (`GET_TIER`, `CHECK_FEATURE`, etc.) from `chrome.runtime.onMessage` and any matching `sendMessage` callers.
5. **Timers/network:** remove alarms, intervals, and fetches that only existed for entitlement/tier refresh. If `chrome.alarms` is no longer used anywhere, remove the `alarms` permission.
6. **UI & styles:** remove upgrade banners, lock badges, tier-related HTML (`popup.html`, `app.html`, `iframes/`), and their CSS rules. Delete unused lock/upgrade images from `images/`.
7. **Manifest:** remove content-script entries, `web_accessible_resources`, and permissions/hosts that only served the tier layer. Re-check each against remaining code before removing.
8. **Locales:** remove tier/upgrade/lock message keys from every `_locales/*/messages.json` (only keys with zero remaining references).
9. **Stored state:** add a one-time cleanup so existing installs don't keep stale tier data:
   ```js
   chrome.runtime.onInstalled.addListener(async () => {
     await chrome.storage.local.remove(["tier", "license", "lockState" /* actual keys */]);
   });
   ```
   Use the real key names found in the inventory.

---

## 3. Rules for the agent

- Delete only what the inventory classifies as tier-related. If a file mixes tier logic with core logic, **edit it; do not delete it**.
- Do not rewrite or refactor unrelated core code.
- Anything ambiguous goes into a "needs review" list instead of being deleted.
- Work phase by phase and report after each one.

---

## 4. Verification

**Zero-leftover check** (all should return nothing):
```bash
rg -n "STEP0|plus/|plusAccess|plusOption|isLocked|isFeatureAllowed|getCurrentTier|entitle" --glob '!*.md' --glob '!node_modules/**'
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"
```
Also check for broken references: any `import`/`<script src>`/manifest path pointing to a file that no longer exists.

**Runtime:**
- [ ] `chrome://extensions` -> Reload: no manifest errors
- [ ] Service worker, popup, and content-script consoles: no `ReferenceError`, failed imports, or "message port closed" errors
- [ ] Every feature that used to be gated now works normally
- [ ] No upgrade/lock UI anywhere
- [ ] Fresh install and update-from-previous-version both load cleanly
- [ ] Works after browser restart

---

## 5. Docs cleanup

Update  `CLEANUP_REPORT.md` t Add a short `## Removed` note in `CLEANUP_REPORT.md` listing deleted modules and why.

---

## 6. Deliverable summary (agent fills in)

| Phase | Files deleted | Files edited | Notes |
|-------|---------------|--------------|-------|
| 1 Inventory | - | - | |
| 2 Deletions | | | |
| 3 Call-site collapse | | | |
| 4 Manifest/locales/storage | | | |
| 5 Verification | | | |
