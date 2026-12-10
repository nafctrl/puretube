# Step 0 Implementation Plan: UI Polish & Typography Standardization

## 1. Objective & Scope
Apply targeted visual refinements to the extension's UI (toolbar popup and options/dashboard pages) to achieve a cleaner, native Firefox-inspired light aesthetic, reduce overly rounded ("bubbly") shapes, and standardize label capitalization to **Sentence case**.

### Strict Guardrails (Do Not Violate)
- **Zero Logic Changes**: Do **not** modify any functional JavaScript behavior, event listeners, storage schemas, message passing, or access-control/business logic in `background/`, `content/`, or `shared/`.
- **Do Not Touch YouTube Content Styles**: Do **not** modify stylesheets inside `content/css/` (these style YouTube pages, not the extension UI).
- **Preserve Dark Mode**: Apply the new light palette (`#FFFFFF`, `#F8FAFC`, `#E2E8F0`) **only to light-theme tokens/rules**. Do not overwrite dark-theme CSS variables or `@media (prefers-color-scheme: dark)` / dark-mode selectors.
- **Preserve All Keys & Placeholders**: When updating label text, never rename i18n keys, DOM IDs, CSS class names used by JS, or interpolation placeholders (`$1`, `$COUNT$`, `%s`, etc.).

---

## 2. Target Changes Summary
1. **Native Firefox Light Palette**:
   - Main UI background: `#FFFFFF` (pure white).
   - Group cards / elevated container surfaces: `#F8FAFC` (subtle cool light gray).
   - Card borders / subtle dividers: `#E2E8F0`.
2. **Subtle Border-Radius Reduction (Less Bubbly)**:
   - Slightly decrease `border-radius` on **group cards** and **top control buttons** (subtle step down, e.g., ~25%–35% reduction—not sharp/boxy).
   - **Exception**: Do not break circular toggle switches, radio buttons, or purely circular icon badges.
3. **Sentence Case Label Standardization**:
   - Convert mixed Title Case labels (e.g., `"Hide All Shorts"`, `"Hide Watched Videos"`) and existing Sentence case labels (e.g., `"Disable infinite scrolling"`) into consistent **Sentence case** across the UI.
   - Audit CSS for `text-transform: capitalize` that might override string casing visually.

---

## 3. Step-by-Step Execution Plan

### Phase 1: UI Styling & String Source Discovery (Read-Only Audit)
Before editing any files, inspect the workspace and map exact targets:

1. **Locate Design Tokens & Stylesheets**:
   - Inspect `shared/design-system/` (tokens, foundations, components, patterns).
   - Inspect `popup/` (including `popup.html`, CSS files, and `popup/recovery/`).
   - Identify where theme colors (`background`, `surface`, `card`, `border`) and radius tokens (`--radius-*` or hardcoded `border-radius`) are defined.
   - Document how Light Mode vs. Dark Mode is switched (CSS variables, `[data-theme]`, class toggles, or media queries).
2. **Locate UI Label Sources**:
   - Check `_locales/en/messages.json` (and verify how labels are rendered in `popup/` and `shared/`).
   - Check if any UI labels are hardcoded directly in HTML (`popup.html`, `popup/recovery/index.html`) or JS arrays/metadata files.
   - Search CSS files in `shared/design-system/` and `popup/` for `text-transform: capitalize`.

---

### Phase 2: Native Firefox Light Surface & Border Palette
**Objective**: Establish a clean `#FFFFFF` canvas with `#F8FAFC` cards and `#E2E8F0` borders in Light Mode.

1. **Update Light Theme Design Tokens First**:
   - In `shared/design-system/` (or root theme CSS), update light-mode tokens:
     - Main canvas / page background -> `#FFFFFF`
     - Group card / section card background -> `#F8FAFC`
     - Card border & subtle container stroke -> `#E2E8F0`
2. **Audit Component-Level Overrides**:
   - Check `popup/` and `popup/recovery/` CSS for hardcoded background or border colors on group cards that bypass design tokens, and align them to the updated tokens (`#FFFFFF`, `#F8FAFC`, `#E2E8F0`).
   - Verify contrast: Ensure primary text, secondary descriptions, hover states, and input backgrounds inside `#F8FAFC` cards remain clearly legible and distinct.
   - Ensure Dark Mode tokens remain completely untouched.
3. **Commit**:
   - Commit with message: `style(ui): apply native Firefox light palette for background and group cards`

---

### Phase 3: Subtle Border-Radius Reduction
**Objective**: Tone down overly bubbly corners on group cards and top control buttons without making the UI look rigid or harsh.

1. **Target Components**:
   - **Group cards / section containers**: Step down softly (for example: `16px -> 10px` or `12px`, `12px -> 8px`, `10px -> 8px`).
   - **Top control buttons / header action buttons / segmented controls**: Step down softly (for example: `12px -> 8px`, `10px -> 6px`, or if top buttons use full pill `9999px`/`20px`, refine to `8px` or `6px` to match Firefox native toolbar controls).
2. **Guardrails**:
   - Keep inner elements proportionate (`innerRadius <= outerRadius - padding/2` where applicable).
   - Leave toggle switches (`switch` tracks/thumbs), circular avatars, and status dots unchanged so their geometry doesn't break.
3. **Commit**:
   - Commit with message: `style(ui): slightly reduce border-radius on group cards and top controls`

---

### Phase 4: Sentence Case Label Standardization
**Objective**: Make all English UI labels consistently use Sentence case for easier visual scanning.

1. **Check CSS Text Transforms**:
   - If any label selector in `shared/design-system/` or `popup/` uses `text-transform: capitalize`, remove or change it to `text-transform: none` so the underlying string casing controls rendering.
2. **Normalize English Labels**:
   - Audit `_locales/en/messages.json` (and any hardcoded English UI labels in `popup/` or `shared/`).
   - Convert Title Case option labels, section headings, toggles, and button labels to **Sentence case**:
     - *Example*: `"Hide All Shorts"` -> `"Hide all Shorts"` (or `"Hide all shorts"` — pick one consistent rule for YouTube feature nouns and apply uniformly)
     - *Example*: `"Hide Watched Videos"` -> `"Hide watched videos"`
     - *Example*: `"Disable Infinite Scrolling"` -> `"Disable infinite scrolling"`
     - *Example*: `"Show Video Duration"` -> `"Show video duration"`
3. **Capitalization Rules to Follow**:
   - Capitalize the **first word** of every label/sentence and the first word after a colon/period if it starts a new clause.
   - **Preserve proper nouns & standard acronyms**: `YouTube`, `Firefox`, `Chrome`, `Safari`, `URL`, `CSS`, `JSON`, `HTML`, `HD`, `4K`, `8K`, `HDR`, `FPS`, `TV`, `PiP`, `AI`, `RSS`, `ID`, `PIN`, `UI`.
   - **Do not touch**: JSON keys, placeholder tokens (`$1`, `$VALUE$`, `%s`), URLs, or non-English locale files (unless explicitly instructed later).
   - Validate JSON syntax of `_locales/en/messages.json` after editing.
4. **Commit**:
   - Commit with message: `style(copy): standardize English UI labels to Sentence case`

---

### Phase 5: Verification & Visual QA Checklist
Before finishing, perform the following automated and manual verification checks:

1. **Static & Syntax Validation**:
   - Validate JSON integrity for `_locales/en/messages.json` and `manifest.json`.
   - Check CSS syntax for unclosed braces or invalid property values.
   - Run `git diff --stat` to verify **zero** changes occurred inside `background/`, `content/`, or functional JS logic files.
2. **Report Summary for User**:
   - List all modified files with a brief summary of token/radius values before vs. after (e.g., `16px -> 10px`).
   - Show a sample table of updated labels (Before -> After).
   - Provide reload instructions for Firefox (`about:debugging#/runtime/this-firefox` -> click **Reload** on the temporary add-on) to inspect both Light Mode and Dark Mode visually.