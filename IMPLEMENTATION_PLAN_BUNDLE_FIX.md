# Fix `options_bundle_catalog_unavailable`: skip the bundle check and use local options only

## Context

The popup and background fail at startup because the options files in `shared/options/bundle/` no longer match the sizes and SHA-256 fingerprints in `release.json`. All 37 files had their `_legal` text edited; nothing else in them changed.

You chose to stop checking the bundled files and turn off option updates from untrap.app, rather than restore the originals. Afterwards the bundle can be edited freely, and PureTube's options come only from this folder.

## Why updates must go too

Downloaded updates are patches on top of the original bundled files. With edited files a patch fails its own check, and the lookups used when changing a setting have no fallback. This install already has one cached (`untrap-1.0.27-40b7f7b945fc`), so the loader must also ignore that cached copy.

## Changes

### 1. `shared/options/optionsDomainV3Runtime.js`: make the check optional

- Add a `verifyIntegrity` setting to `createRuntime()`, on by default.
- Pass it to `verifyArtifact()` from both callers: `loadBundle()` and `loadLocale()`.
- When it is `false`, skip only the size and SHA-256 comparison. Still parse the JSON and run the existing structure checks (`validateManifest`, `validateBundle`, `validateLocaleDocument`).

### 2. `shared/options/optionsBundleClient.js`: always use the bundled files

In `createLoader()`, which the background and popup all go through:

- Create `bundledClient` with `verifyIntegrity: false`.
- Remove `remoteStore`, `remoteClient`, `remoteReleaseId` and `effectiveClient()`.
- Point `loadCatalog`, `resolveCapability`, `resolveBinding`, `resolveLocalOption` and `resetCache` directly at `bundledClient`.
- Keep throwing `options_bundle_catalog_unavailable` if the catalog can't be loaded.

Nothing outside `createLoader()` uses the loader's `remoteStore` property.

### 3. `background/background.js`: stop update checks

- Remove the `createOptionsV3UpdateService(...)` block and the `registerOptionsV3UpdateEvents(...)` call.
- Remove what becomes unused: both imports, `resetEffectiveOptions`, and `getConst`.

### 4. Documentation

- `ARCHITECTURE.md`: replace the "Options V3 Remote Updates" entry; say the bundle is local-only and its fingerprints are not checked.
- Save this document in the repo as `IMPLEMENTATION_PLAN_BUNDLE_FIX.md`.

## Deliberately left alone

- **Bundle JSON files:** no edits needed. The fingerprints in `release.json` stay out of date and are ignored.
- **Updater files in `background/updates/` and `createRemoteStore()`:** unused, but kept with their checks intact so this is easy to reverse.
- **Saved settings and the cached update:** nothing is deleted from storage.
- **Other untrap.app uses:** video summaries, settings-recovery time and support/privacy links are separate from option updates.

## What you give up

- Fixes for YouTube layout changes no longer arrive; you update the bundle yourself.
- Any option fixes in the cached update stop applying, because options return to the version in this folder. If an option exists only in that update, its value is set aside in storage, not deleted.
- A damaged file that is still valid JSON with the right structure may load with wrong options.

## Verification

Already tested in memory with the real code and current bundle files, without editing anything:

| Check | Result |
|---|---|
| Catalogs, all 33 languages on desktop and mobile | 66 of 66 load, 338 entries each |
| On/off settings resolve | 323 of 323 |
| Web requests, reads of the cached update | 0 and 0 |
| Broken JSON | Still rejected |

After implementing:

1. Run `node --check` on the three JavaScript files (`background.js` as a module).
2. Repeat the tests above against the files on disk.
3. Confirm nothing still imports the updater and no removed name is still referenced.
4. In Firefox, reload the extension from `about:debugging`. Don't remove it, so saved settings are kept.
5. Open the popup: it should start without the error and show your settings.
6. Reload a YouTube tab, toggle an option and confirm it applies.
7. Confirm the background console shows no requests to `untrap.app/api/v3/options`.

Steps 4–7 need your Firefox session.
