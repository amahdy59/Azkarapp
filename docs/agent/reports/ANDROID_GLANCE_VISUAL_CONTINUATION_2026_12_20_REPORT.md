# Phase Report — Glance visual continuation

## Objective

Finish the current preview design pass against the agreed prayer and daily-practice boards, including the morning time hierarchy and an enlarged-text prayer-card fallback.

## Scope completed

The morning overview now puts the next Dhuhr time, remaining time, Shorouk and approximate Duha start on one card. The large dial was removed so the labeled times remain visible. The prayer card was checked at 120% Arabic text; its five-prayer overview clipped in the launcher, so the compact layout is used above normal font scale. The already implemented prayer strip, expanded Wird and focused Qur’an layouts were checked as placed preview-fixture renders.

## Files changed

`MorningWidget.kt`, `PrayerCardLayout.kt`, `WidgetDimensions.kt`, `WidgetThemeTest.kt`, this report and the launcher screenshots in `docs/agent/evidence/android-glance-continuation-20261220/`. Earlier uncommitted work in this isolated tree covers the other preview families; this report does not claim those files were changed in this visual checkpoint.

## Components added or modified

The Glance morning overview and prayer-card size selector. No production native provider was replaced.

## User-visible changes

In the preview package, the normal morning card presents four labeled time values with a small progress track. At enlarged font scale it presents Shorouk and Duha as two labeled pairs. The prayer card switches to its compact next-prayer presentation when Android text scale exceeds 100%.

## Accessibility work

The prayer card's 120% Arabic capture no longer clips its five-prayer row. Morning captures at 200% in Arabic and English show both labeled morning times without overlap. Existing semantic summaries are retained. TalkBack and independent provider focus behavior still require manual acceptance.

## Tests added or updated

`WidgetThemeTest` asserts the compact prayer-card layout at 120% text. Existing Android unit tests passed. Launcher captures were reviewed for the morning, prayer card, strip, expanded Wird and Qur’an.

## Commands run

| Command                                                                                                                            | Result                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `android/gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --console=plain` | Passed; 253 tasks, 17 executed, 236 up to date; 55 unit tests, 0 failures; lint 0 errors, 1,114 warnings.                                        |
| `node scripts/check-glance-preview-contrast.mjs`                                                                                   | Passed: 30 pairs, minimum 5.35:1.                                                                                                                |
| `git diff --check`                                                                                                                 | Passed.                                                                                                                                          |
| Emulator API 35, 280 dpi: install preview APK, set fixture state and font scale, capture full launcher                             | Reviewed the linked captures. The first 120% prayer-card render clipped and was corrected; the saved capture shows the corrected compact layout. |
| `adb -s 26908f69 install -r android/app/build/outputs/apk/debug/app-debug.apk`                                                     | Passed on the connected OnePlus phone; installed isolated package `m.azkar.com.widgets.glance.preview`, version `0.0.1-widgets-preview`, code 6. |

## Visual/manual evidence

- Morning: [Arabic 100%](../evidence/android-glance-continuation-20261220/morning-ar-1.0.png), [English 100%](../evidence/android-glance-continuation-20261220/morning-en-1.0.png), [Arabic 200%](../evidence/android-glance-continuation-20261220/morning-ar-2.0.png), [English 200%](../evidence/android-glance-continuation-20261220/morning-en-2.0.png).
- [Prayer card Arabic 120%](../evidence/android-glance-continuation-20261220/prayer-card-ar-1.2.png), [prayer strip Arabic](../evidence/android-glance-continuation-20261220/strip-ar.png), [expanded Wird Arabic](../evidence/android-glance-continuation-20261220/wird-expanded-ar.png), [Qur’an Arabic](../evidence/android-glance-continuation-20261220/quran-ar.png).

These are full launcher screenshots of a placed **fixture provider** in an isolated preview package, not evidence of an upgraded native provider or an installed release on a phone. The morning screenshots predate removal of an unused dial helper; visible rendering code is identical.

## Documentation updated

This report. The existing visual/device plan remains the acceptance checklist.

## Decisions recorded

The approved concept gives labeled times priority over the morning dial. A launcher capture showed the 120% prayer overview clipping, so that size uses the compact presentation.

## Known limitations or remaining risks

The preview is not integrated into the existing production widget identities. The full provider placement and resize matrix, physical OnePlus/Xiaomi checks, TalkBack, overnight refresh and release verification remain open. The shared fixture proves the layout in a launcher host but not each provider's independent placement and behavior. The preview APK was installed on the connected OnePlus. After unlock, the home screen still showed the three old native widgets; a new Glance provider has not yet been placed or visually verified there. No push or production APK installation occurred in this checkpoint.

## Out-of-scope findings

None.

## Recommended next step

Place and resize each actual preview provider, run the remaining platform and accessibility matrix, then decide the provider migration. After migration, build and install the production APK on the available phone and verify existing placements and saved data before the release cycle.
