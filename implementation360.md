# Simplify the Recommended page

Status: decisions made, waiting for approval to build. No code has been changed.

## Goal

1. Cut the Recommended page from 9 sections to 4, with 7 settings in total.
2. Add one button at the top that turns them all on.
3. Move Tweaks to its own page, opened from Browse features like any other category.

### Recommended page

```
[ Apply recommended settings ]

Shorts
  Hide all Shorts                       [ on/off ]
  Redirect Shorts to normal player      [ on/off ]

Home page
  Disable infinite scrolling            [ on/off ]
  Columns                               [ 2 ]
  See all 12 options →

Video item
  Grayscale channel avatar              [ on/off ]
  Shade of gray for thumbnails          [ 90% ]
  See all 25 options →

Video page
  Hide related videos                   [ on/off ]
  See all 86 options →
```

Shown after the button is pressed. Before that, Columns and Shade of gray show "Default".

### Browse features

```
Quick access
  Recommended              0 / 7
  Active features          0

All features
  Home page                0 / 12
  ...
  Decoration               0 / 3
  Tweaks                   0 / 7     ← new
```

### Tweaks page

```
Hide pop-ups                            [ on/off ]
Hide all banner ads                     [ on/off ]
Skip video ads  (Experimental)          [ on/off ]
Add 'Summary' button on video page      [ on/off ]
Video quality                           [ Default ]
Disable video autoplay                  [ on/off ]
Show native video player                [ on/off ]
```

## Decisions

| Question | Decision |
|---|---|
| Where do the Tweaks settings go? | Their own page in Browse features |
| When do 2 columns and 90% gray apply? | Only when the button is pressed. Until then YouTube looks normal. |

Tweaks needs its own page because most of its settings appear only on the Recommended page today. Simply removing them would leave any that are on with no switch to turn them off.

## The 7 recommended settings

All of them already exist, so nothing changes in how they affect YouTube.

| Section | Setting | Option ID | Value the button sets |
|---|---|---|---|
| Shorts | Hide all Shorts | `untrap_global_hide_all_shorts` | `true` |
| Shorts | Redirect Shorts to normal player | `untrap_redirect_shorts_to_exclude_player` | `true` |
| Home page | Disable infinite scrolling | `untrap_home_disable_infinity_scroll` | `true` |
| Home page | Columns (desktop only) | `untrap_home_suggestions_columns_count` | `"2"` |
| Video item | Grayscale channel avatar | `untrap_hide_video_card_grayscale_author_avatar` | `true` |
| Video item | Shade of gray for thumbnails | `untrap_video_card_grayscale_thumbnail` | `"9"` (= 90%) |
| Video page | Hide related videos | `untrap_video_page_hide_related_videos` | `true` |

YouTube's mobile site has no Columns setting, so the mobile page shows 6 settings.

## Changes

### 1. `popup/constants/main-options-list.js`

- Reduce `optimizeOptionList` to the 4 sections above, in that order.
- Add a `recommendedValues` map holding the values in the table.
- Move the 7 Tweaks IDs to a new `tweaksOptionIds` list.
- Keep `globalMainOptionList`: Hide all Shorts and Tweaks still use it.

### 2. Recommended button

**`popup/constants/html-templates.js`**: add the button above `.optimizeOptionsContainer`, inside `.homeRecommended`, so it shows only on the Recommended page.

**`popup/application/optionsFlow.js`**: add `applyRecommendedOptionsAndRefresh(platform)`.

- Hide all Shorts is really 10 stored settings (home, search, sidebar, channel and so on). Get them from the existing `optionsDomainV3Service.resolveBooleanPatch(...)`.
- Combine them with the other values and save once through the existing `updateOptionsAndRefreshFlow(...)`.
- If the Shorts settings can't be resolved, stop without saving anything.

One save means one page refresh, and at most one unlock prompt if Settings protection is on.

**`popup/screens/main/main.js`**

- Connect the button, and disable it while saving.
- When every setting already matches, show "Recommended settings applied" and keep it disabled. If any setting is changed, it becomes available again.
- Remove the Tweaks-only "Pro" badge code, which is no longer used here.
- The switches and dropdowns already follow saved values, so they need no new code.

**`popup/screens/main/recommendedApplyCopy.js`** (new): the two button labels in all 33 languages, following `recommendedSectionLinkCopy.js`.

**`popup/screens/main/main.css`**: a small spacing rule. The button uses the existing `ut-button` style, so light and dark modes both work.

### 3. Tweaks page

Browse features builds its list and pages from category data. Tweaks becomes one more category in that data, not a separate screen.

**`popup/screens/options/tweaksCategory.js`** (new): builds a category with the ID `tweaks` from `tweaksOptionIds`. It reuses the existing translations for the title, setting names and Video quality choices, so no new translations are needed.

**`popup/screens/options/options.js`**

- Add the Tweaks category after the bundled ones, on the home screen only. Its row, counter, page, search results and place in Active features then come from the existing code.
- **Run each setting's extra action after saving.** Normal categories only save a value. Tweaks must also do what the Recommended page does today, such as telling the open YouTube tab to change video quality, or updating the related ad settings. Without this, some Tweaks would save but not take effect straight away.
- Read default values from `globalMainOptionList` for these IDs, because they aren't in the bundled categories.
- Show the "Experimental" badge on Skip video ads, as now.

## What stays the same

- **"See all … options" links:** same code and counts. Shorts has no such link today, so it won't gain one.
- **Saved settings:** nothing is reset. Settings removed from Recommended keep working if they are on, and can be found in their own category or in Tweaks.
- **Other settings:** the button changes only the settings in the table. It saves to the active preset, as individual switches do.
- `background/`, `content/` and the options bundle are not edited.

## Good to know

- **No undo:** the button doesn't remember earlier values. Each setting can still be changed back individually.
- **Conflicting settings:** if "Hide suggestions" is already on, Columns and infinite scrolling have no visible effect. If "Hide thumbnail" is on, the gray shade has none. The button leaves both alone; they are under "See all".
- **Active features will count Tweaks.** Today it leaves them out, so the number may go up after the update even though no setting changed.
- **"Pro" badge:** the Browse features button shows "Pro" when any category is open, so it will for Tweaks too. The Tweaks heading already has that badge today.
- **Reopening the popup:** it returns to Recommended or Active features, whichever was chosen last. Tweaks isn't remembered, the same as other categories.

## Verification

Already checked against the current bundle: the six catalog settings load with the expected control types, the values `"2"` and `"9"` are valid, and Hide all Shorts resolves to 10 settings.

After implementing:

1. Run syntax checks, and confirm every listed ID resolves on desktop and mobile.
2. Test in Node that the button's save contains exactly the expected settings: 16 on desktop and 15 on mobile.
3. Test in Node that the Tweaks category has all 7 settings with a name in every language, and that each change saves once and runs its extra action once.

In Firefox:

4. Recommended shows only the 4 sections, and the three "See all" links open the right category.
5. Press the button. All 7 controls should update, and an open YouTube tab should show 2 columns, gray thumbnails and no Shorts.
6. Change one setting and confirm the button becomes available again.
7. Open Tweaks from Browse features. Change Video quality and Disable video autoplay, and confirm a playing video follows.
8. Search for "autoplay" and confirm the Tweaks result opens the Tweaks page at that setting.
9. Turn on a Tweak and confirm it appears in Active features and can be turned off there.
10. Close and reopen the popup, confirm the values were kept, and check both light and dark modes.

Steps 4–10 need your Firefox session.
