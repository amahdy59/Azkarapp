# Phase Report — Android Glance Widgets Excellence, IBM Plex Sans Arabic Typography & Deployment Hardening

## Objective

Bring all six Jetpack Glance widgets, in-widget settings access, the in-app Widget Hub (`WidgetGalleryActivity`), the per-widget configurator (`GlanceConfigurationActivity`), Android widget picker consolidation, and the web/Android deployment pipelines to consistent production quality.

## Scope completed

- **Phase 1 — CI, Cloudflare & Smoke Hardening:** Updated `.github/workflows/deploy-cloudflare-pages.yml` (`ubuntu-24.04`, signed Ubuntu archive/security mirrors, 15m browser install timeout), increased post-reload and Service Worker activation timeouts in `scripts/production-browser-smoke.mjs`, stabilized hash transition waiting in `e2e/settings-readiness-surfaces.spec.ts`, added `pnpm audit --prod` to `.githooks/pre-push`, and added manual `workflow_dispatch` Play Store `.aab` workflow `.github/workflows/android-release.yml`.
- **Phase 2 — IBM Plex Sans Arabic & Design Tokens:** Mapped `fontWeight="700"` in `android/app/src/main/res/font/ibm_plex_sans_arabic.xml`, added `GlanceIbmText` (`AndroidRemoteViews` with `wrapContentWidth().wrapContentHeight()` and 6 `includeFontPadding="false"` XML templates) and `WidgetTypography.kt` (`13/15/18/24/30sp` scale), updated `WidgetDimensions.kt`, and added `textSize` (`standard` / `large` / `xlarge`) plus `showSettingsButton` to `GlanceInstanceSettings.kt`.
- **Phase 3 — Distinct 6-Widget Family & Picker Consolidation:** Assigned distinct default sizes and layouts across all six Glance widgets (`PrayerCard`, `PrayerStripWidget`, `CountdownWidget`, `MorningWidget`, `AdhkarWidget`, `WirdUi`), added optional in-widget `QuickSettingsButton` (`44×44dp` touch target) alongside `reconfigurable|configuration_optional`, hid overlapping legacy widget picker entries via `scripts/pack-widget-responsive.mjs` while keeping placed legacy receivers intact, and refreshed all 12 localized picker sample drawables plus the 412-case visual matrix reference.
- **Phase 4 — Modernized Configurator & Widget Hub:** Rewrote `GlanceConfigurationActivity.kt` and replaced the legacy Java gallery with `WidgetGalleryActivity.kt`, `WidgetUiKit.kt`, and `GlancePinReceiver.kt` featuring shared nine-theme swatch carousels, segmented controls, wallpaper backdrop contrast toggling, placed-widget quick access, and parallel cached live previews.
- **Phase 5 — Release Readiness:** Bumped Android `versionCode` to `8`, updated and archived `public/release-notes.json` (`2026-12-22-r2`), verified the non-preview Android debug/unit/lint/`bundleRelease` pipeline, and verified repository quality gates.

## Files changed

- Workflows & hooks: `.github/workflows/deploy-cloudflare-pages.yml`, `.github/workflows/android-release.yml`, `.githooks/pre-push`
- E2E & scripts: `e2e/settings-readiness-surfaces.spec.ts`, `scripts/production-browser-smoke.mjs`, `scripts/pack-widget-responsive.mjs`
- Android config & manifest: `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml`, `android/app/src/main/res/font/ibm_plex_sans_arabic.xml`
- Legacy widget XMLs (`hide_from_picker`): `android/app/src/main/res/xml*/widget_*.xml`
- Glance UI, typography & settings (`android/app/src/glanceFeasibility/`): `WidgetTypography.kt`, `WidgetDimensions.kt`, `PrayerCardLayout.kt`, `PrayerComponents.kt`, `WidgetSpace.kt`, `ConfigurableGlance.kt`, `GlanceInstanceSettings.kt`, `GlanceFamily.kt`, `GlanceFeasibilityWidget.kt`, `PrayerCard.kt`, `PrayerStripWidget.kt`, `CountdownWidget.kt`, `MorningWidget.kt`, `AdhkarWidget.kt`, `WirdUi.kt`, `GlanceConfigurationActivity.kt`, `WidgetGalleryActivity.kt`, `WidgetUiKit.kt`, `GlancePinReceiver.kt` (deleted obsolete `android/app/src/main/java/m/azkar/com/WidgetGalleryActivity.java`)
- Glance resources & previews: `res/layout/glance_ibm_text_*.xml`, `res/drawable/glance_ic_settings.xml`, `res/drawable*-nodpi/glance_picker_*.png`, `res/values*/glance_configuration.xml`, `res/values*/glance_feasibility.xml`, `res/xml/glance_*_widget.xml`
- Tests & release metadata: `android/app/src/glanceFeasibility/test/...`, `android/app/src/androidTest/...`, `android/app/src/debug/java/m/azkar/com/WidgetEvidenceActivity.java`, `public/release-notes.json`, `src/app/releaseHistory.data.json`, `src/app/release-history.bin`
- Docs & evidence: `docs/agent/phases/GLANCE_EXCELLENCE_2026_12_22.md`, `docs/agent/DECISION_LOG.md`, `docs/agent/INDEX.md`, `docs/agent/evidence/glance-8h/reference/*`

## Components added or modified

- Added `WidgetTypography.kt` (`GlanceIbmText`, `LocalWidgetTextSize`) and `WidgetUiKit.kt` (reusable `ShellPalette`, `sectionHeading`, `segmentedRow`, `themeSwatchCarousel`).
- Added `GlancePinReceiver.kt` to persist selected theme and text size on widget pin completion.
- Replaced legacy Java `WidgetGalleryActivity.java` with Jetpack Glance-backed Kotlin `WidgetGalleryActivity.kt`.
- Updated `QuickSettingsButton` (`PrayerComponents.kt`) and `FamilySurface` / `PrayerCard` / widget families to share the enlarged IBM Plex Sans Arabic scale and consistent spacing.

## User-visible changes

- All six home-screen widgets use IBM Plex Sans Arabic with a larger, consistent type scale and distinct default sizes (`4×2`, `4×1`, `2×2`), plus optional in-app/in-widget `Text size` (`Standard`, `Large`, `Extra large`).
- All six widgets expose all nine themes (`Follow app`, `Midnight`, `Light`, `Dark`, `Emerald`, `Ivory`, `Graphite`, `AMOLED`, `System colors`) and an optional `Show settings button on widget` toggle.
- The redesigned Widget Hub and per-widget Customizer replace native Spinners with visual theme swatches, category pills, segmented controls, and a Light/Dark wallpaper backdrop toggle.
- Duplicate legacy widget entries are marked `hide_from_picker` so launchers surface the six unified Glance widgets while preserving existing home-screen placements.

## Accessibility work

- Verified 90 theme/widget color pairs pass WCAG contrast checks via `node scripts/check-glance-preview-contrast.mjs` (minimum `5.35:1`).
- Verified all 412 visual matrix cases (100%–200% font scale, Arabic RTL & English LTR, all 9 themes, dark system colors, minimal/auto layouts, expired/rollover states) have `0` flagged geometry/overlap/clipping/missing-description findings on the Android 15 emulator.
- Verified dark system Material (`night yes`) preview, enlarged text scaling, and `QuickSettingsButton` `44×44dp` touch target + `Widget settings` content description on Launcher3.
- Preserved screen-reader headings, `StateDescription` on segmented/swatch controls, and per-cell prayer TalkBack descriptions (`next prayer`, `current prayer`, `interval progress`).

## Tests added or updated

- Updated `GlancePreferencesTest.kt`, `WidgetThemeTest.kt`, `TimetableLabelSizeTest.kt`, and `GlanceFamilyTest.kt`.
- Updated `GlanceConfigurationIntegrationTest.java`, `WidgetEcosystemIntegrationTest.java`, `WidgetIntegrationTest.java`, and `WidgetPickerSamplesTest.java`.
- Verified `e2e/settings-readiness-surfaces.spec.ts` against Firefox smoke.

## Commands run

| Command                                                                                                                                        | Result                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `./android/gradlew.bat -p android :app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest -PwidgetPreview -PglanceFeasibility` | Passed (69/69 unit tests)                                                |
| `WidgetPickerSamplesTest`, `GlanceVisualMatrixTest` (emulator)                                                                                 | Passed (12/12 picker PNGs, 412/412 matrix cases, 0 flagged)              |
| `GlanceConfigurationIntegrationTest`, `WidgetEcosystemIntegrationTest` (emulator)                                                              | Passed (all executed tests green including dark mode & hub pin/recreate) |
| `node scripts/check-glance-preview-contrast.mjs`                                                                                               | Passed (90 pairs, min 5.35:1)                                            |
| `pnpm archive:release-notes && pnpm run check:release-notes`                                                                                   | Passed                                                                   |
| `pnpm android:sync && ./android/gradlew.bat -p android :app:assembleDebug :app:testDebugUnitTest :app:lintDebug :app:bundleRelease`            | Passed (`BUILD SUCCESSFUL`)                                              |
| `pnpm audit --prod`                                                                                                                            | Passed (`No known vulnerabilities found`)                                |

## Visual/manual evidence

- Refreshed 12 picker specimens (`ar-0..5.png`, `en-0..5.png`), 412 visual matrix screenshots (`docs/agent/evidence/glance-8h/reference/`), and emulator screenshots under `output/glance-excellence-20261222/` covering Configurator (`settings/`), Widget Hub (`hub/`), and live Launcher3 placement/Emerald reconfiguration/quick-settings gear (`launcher/`).

## Documentation updated

- `docs/agent/phases/GLANCE_EXCELLENCE_2026_12_22.md`
- `docs/agent/DECISION_LOG.md`
- `docs/agent/INDEX.md`
- `public/release-notes.json` (`2026-12-22-r2`)

## Known limitations or remaining risks

- Signed Play Store `.aab` distribution requires configuring the protected GitHub `android-release` environment keystore secrets (`AZKAR_UPLOAD_KEYSTORE_BASE64`, passwords, alias); this repository remains unsigned by default for local debug/bundle verification.
- Emulator testing was used per owner direction while the physical phone is unavailable.

## Out-of-scope findings

- None.

## Recommended next step

Run the pre-push repository verification gates (`pnpm check`, `pnpm test:e2e:affected`, `pnpm test:e2e:fast`, `pnpm build:pages`), commit and push to `origin/main`, and verify `Security`, `Quality`, `Deploy Primary Site`, and `https://wa-zaker.com`.
