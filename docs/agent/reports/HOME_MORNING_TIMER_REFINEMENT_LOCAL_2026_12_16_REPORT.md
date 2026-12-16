# Phase Report — Home morning times and timer refinement

## Objective

Simplify the Home prayer presentation, add contextual Shorouk and approximate Duha times, and improve the compact timer's alignment and Qiblah feedback.

## Scope completed

The five tracked prayers now sit on a shared, quieter rail. A separate Fajr, Shorouk and approximate Duha strip appears from Fajr until one hour before Dhuhr. The phone header uses a centered next-prayer label above its countdown, an inline Qiblah control, and an icon-only location action.

## Files changed

`src/app/prayerCardModels.ts`, `src/app/prayerCardModels.test.ts`, `src/app/components/HomePrayerOverview.tsx`, `src/app/components/home-prayer-overview.css`, `src/app/screens/HomeScreen.tsx`, `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`, `e2e/home-mobile-prayer-bar.spec.ts`, and `docs/PRAYER_TIMES.md`.

## Components added or modified

`HomePrayerSummary` and `HomePrayerOverview` were modified. No new runtime component was added.

## User-visible changes

The next prayer is named directly above the countdown in Arabic and English. Qiblah status is visible when attention is needed. The morning strip shows Fajr, Shorouk and an approximate Duha start. Individual prayer tile outlines have been removed.

## Accessibility work

The timer label stays visible at narrow widths. The location button retains its full accessible name. Focus indicators and 44px header targets remain. Enlarged-text layout allows the morning strip to wrap without horizontal page overflow. Automated checks do not establish full assistive-technology acceptance.

## Tests added or updated

Added boundary tests for the morning strip and extended the Home browser spec for the timer alignment, Qiblah status, borderless rail, morning strip and 320px/200% text. Updated the Home overview browser test for the icon-only mobile location.

## Commands run

| Command                                                                                   | Result                                                                                             |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Focused Home Vitest files                                                                 | 61 tests passed                                                                                    |
| `pnpm typecheck`                                                                          | Passed                                                                                             |
| `pnpm exec playwright test e2e/home-mobile-prayer-bar.spec.ts --project=desktop-chromium` | 13 passed across Arabic/English, Glass/solid and phone widths                                      |
| `pnpm exec playwright test e2e/home-prayer-overview.spec.ts --project=desktop-chromium`   | 20 passed after updating the mobile location assertion                                             |
| Enlarged morning-strip browser rerun                                                      | 1 passed at phone, tablet, desktop and 320px/200% text                                             |
| `pnpm android:sync`                                                                       | Passed                                                                                             |
| Android `assembleDebug -PwidgetPreview`                                                   | Passed                                                                                             |
| `pnpm check`                                                                              | Failed in unit tests with two `mushafOfflineCache.test.ts` timeouts. Other reported stages passed. |
| Isolated `mushafOfflineCache.test.ts` rerun                                               | 9 passed in 7.83 seconds                                                                           |
| `git diff --check`                                                                        | Passed                                                                                             |

## Visual/manual evidence

Browser screenshots are under `output/home-verified-final` and `output/home-morning-final`. A separate Android preview APK was built and installed on the connected CPH2663. Final Home screenshot from that preview is pending device unlock and first-run completion.

## Documentation updated

`docs/PRAYER_TIMES.md` records the revised timing presentation and approximation.

## Decisions recorded

The separate preview package was chosen to preserve the existing Android app's saved state. The native widget font was kept at the existing Android sans-serif family because this Home refinement centers on hierarchy and alignment.

## Known limitations or remaining risks

The full quality gate is red because two unrelated Mushaf offline-cache tests timed out under the full suite. Their isolated rerun passed. Physical Home acceptance and TalkBack checks remain pending.

## Recommended next step

Inspect the preview Home screen after device unlock and resolve or establish the full-suite timeout before any release.
