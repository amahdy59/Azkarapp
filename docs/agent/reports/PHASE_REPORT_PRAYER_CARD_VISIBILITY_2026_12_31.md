# Phase Report — Reversible five-card prayer visibility preference

## Objective

Let readers who only want the next prayer hide the five-card timetable from Home while preserving the next-prayer summary, timetable entry point, and a safe return path through Settings.

## Scope completed

- Added `settings.showPrayerCards`, defaulting to `true` for existing behavior.
- Normalized the value for old snapshots and kept it device-local during state merges.
- Added an Appearance setting with Arabic and English labels and a native switch target.
- Hid only the five-card grid when disabled; the next-prayer summary remains visible and the timetable route remains available.
- Added unit and browser persistence coverage.

## Files changed

- `src/app/types.ts`
- `src/app/state.ts`
- `src/app/App.tsx`
- `src/app/screens/HomeScreen.tsx`
- `src/app/components/HomePrayerOverview.tsx`
- `src/app/screens/settings/SettingsScreen.types.ts`
- `src/app/screens/settings/SettingsScreen.tsx`
- `src/app/screens/settings/AppearancePanel.tsx`
- `src/app/i18n/en.ts`
- `src/app/i18n/ar.ts`
- `src/app/components/HomePrayerOverview.test.tsx`
- `src/app/screens/settings/AppearancePanel.test.tsx`
- `src/app/state.test.ts`
- `e2e/prayer-strip-variants.spec.ts`
- `docs/agent/reports/PHASE_REPORT_PRAYER_CARD_VISIBILITY_2026_12_31.md`

## Components added or modified

- `AppearancePanel`: added the five-card visibility switch.
- `HomePrayerOverview`: accepts the visibility preference while retaining the summary shell.
- `HomeScreen` and `App`: pass and persist the setting.
- State normalization/merge boundaries: preserve legacy defaults and local preference behavior.

## User-visible changes

Readers can open Settings → Appearance and turn off “Show the five prayer cards”. Home still shows the next-prayer countdown and keeps the “View prayer times” route available. Turning the switch back on restores the existing five-card strip.

## Accessibility work

- Uses the existing `SettingsToggleRow` switch semantics, labels, focus treatment, and 44px target.
- The hidden grid is removed from the DOM rather than left as inert visual content, so screen readers do not encounter stale card actions.
- The persistent next-prayer summary remains available with its existing timer and disclosure semantics.

## Tests added or updated

- `HomePrayerOverview.test.tsx`: verifies the grid can be hidden without removing the overview shell.
- `state.test.ts`: verifies default-visible normalization and preservation of `false`.
- `AppearancePanel.test.tsx`: verifies the Arabic and English switch labels and callback.
- `e2e/prayer-strip-variants.spec.ts`: verifies the setting through UI, reload persistence, and retained next-prayer summary in Arabic/English on Chromium/Firefox smoke.

## Commands run

| Command                                                                                                                                                                     | Result                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `pnpm test:run src/app/components/HomePrayerOverview.test.tsx src/app/state.test.ts src/app/screens/settings/AppearancePanel.test.tsx`                                      | **3 files, 119/119 tests passed** |
| `pnpm typecheck`                                                                                                                                                            | Passed                            |
| `pnpm lint`                                                                                                                                                                 | Passed with zero warnings         |
| `node scripts/run-browser-tests.mjs test e2e/prayer-strip-variants.spec.ts --grep "desktop uses one prayer row" --project=desktop-chromium --project=desktop-firefox-smoke` | **4/4 passed in 2.1 minutes**     |

## Visual/manual evidence

The browser check exercises the live settings route, Arabic and English labels, reload persistence, and the retained summary. No deployment or remote browser run was used.

## Documentation updated

This report records the preference contract, accessibility behavior, and exact test evidence.

## Decisions recorded

- The timetable remains visible by default for continuity with the current release.
- The next-prayer summary is never hidden by this preference.
- The cards were not swapped with the summary; the next-prayer answer remains first in the visual hierarchy.

## Known limitations or remaining risks

- The preference hides the five-card grid; it does not yet alter the separate morning-times row when that row is active.
- Shorouk, Dhuha, and last-third start are not yet modeled as first-class next-countdown targets. That needs a shared timed-moment model and dedicated clock/edge-case tests.
- Physical-device and screen-reader acceptance remain manual release checks.

## Recommended next step

Add the shared `PrayerMoment` target model for prayer, Shorouk, Dhuha, and last-third start. Keep the target selection pure and dated, then update the summary timer copy/icon without changing the existing five-card schedule or persisted prayer records.
