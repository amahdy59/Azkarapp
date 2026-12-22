# Android Widgets Excellence, IBM Plex Sans Arabic Typography & Deployment Hardening

## Objective

Bring all six Glance widgets, their in-widget settings access, the in-app Widget Hub (`WidgetGalleryActivity`), the per-widget configurator (`GlanceConfigurationActivity`), and the Cloudflare + Android release pipelines up to cohesive production standards.

## Scope and Order

### Phase 1 — CI, Cloudflare Deploy & Smoke Hardening

1. Switch `.github/workflows/deploy-cloudflare-pages.yml` to `ubuntu-24.04` with signed Ubuntu archive/security mirrors (avoiding slow Azure mirror timeouts) and a 15-minute `playwright install --with-deps chromium` timeout without violating `quality-pipeline.test.mjs`.
2. Add `{ timeout: 30000 }` to post-reload checks in `scripts/production-browser-smoke.mjs` (lines 102, 112, 125) and wait for lazy loading indicators (`[role="status"]`) to detach so live site smoke checks never fail on cold hydration.
3. Wait for `/#/settings/location` content visibility in `e2e/settings-readiness-surfaces.spec.ts` before navigating to `/#/settings/account-data` to eliminate Firefox hash-transition races.
4. Add an opt-in `.github/workflows/android-release.yml` (`workflow_dispatch`) for signed Play Store `.aab` builds when protected `android-release` environment secrets are provided, and verify `pnpm audit --prod` in `.githooks/pre-push`.

### Phase 2 — Real IBM Plex Sans Arabic & Unified Glance Design Tokens

1. Add `fontWeight="700"` mapping to `android/app/src/main/res/font/ibm_plex_sans_arabic.xml` (using `ibm_plex_sans_arabic_semibold.ttf` or a verified Bold face if available so Bold never triggers faux-bold or system fallback).
2. Create `GlanceIbmText` (`AndroidRemoteViews` backed by `@font/ibm_plex_sans_arabic` XML text templates for Regular/Medium/SemiBold/Bold, supporting `sp` sizing, color, maxLines, RTL-aware gravity, and accessibility) plus XML row templates for the 5-prayer strip and 2×2 Adhkar grid to stay within Glance's `AndroidRemoteViews` slot limits.
3. Create `WidgetTypography.kt` (unified 5-token scale: `caption=13sp`, `body=15sp`, `title=18sp`, `metric=24sp`, `hero=30sp` baseline; `Standard` / `Large +15%` / `Extra Large +30%`) and `WidgetSpacing.kt`, removing duplicate `.sp` constants from `WidgetDimensions.kt`.
4. Extend `GlancePreferences` in `GlanceInstanceSettings.kt` with `textSize` (`"standard"`, `"large"`, `"xlarge"`) and `showSettingsButton` (`true` by default).
5. Verify on Android 15 Launcher3 emulator before expanding across all widgets.

### Phase 3 — Visual, Accessibility & UX Redesign of All 6 Glance Widgets + Picker Cleanup

1. Eliminate lookalike widgets by assigning distinct default `targetCellWidth`/`targetCellHeight` and default layouts across all 6 Glance widgets:
   - `GlanceFeasibilityReceiver` (Prayer Overview Card): `4×2` (`300×168dp`) default — Next Prayer + Countdown + Interval Progress + Prayer Strip; expands to `4×3`/`4×4` with Sunrise/Duha + Footer.
   - `GlanceStripReceiver` (5-Prayer Strip): `4×1` (`300×92dp`) default — horizontal 5-prayer bar with icons, names, full localized times, gold next-prayer highlight, subtle current-prayer marker (falls back to 3 prayers only at ≥1.5× scale or narrow widths).
   - `GlanceCountdownReceiver` (Next Prayer Focus): `2×2` (`168×168dp`) default — circular progress ring + next prayer icon + countdown + time; shrinks cleanly to `2×1` pill.
   - `GlanceMorningReceiver` (Sunrise & Duha): `4×2` (`300×132dp`) default — morning status badge + side-by-side Shorouk & Duha cards + morning progress bar.
   - `GlanceAdhkarReceiver` (Daily Wird / Adhkar): `4×2` (`300×168dp`) default — clean header + 2×2 interactive tiles (fixing broken `✓ مكتمل ،` RTL punctuation/clipping) + balanced `2×2` ring summary & Minimal layout.
   - `GlanceQuranReceiver` (Continue Quran): `4×2` (`300×168dp`) default — Surah & Page + progress bar + remaining pages + rounded Continue Reading CTA pill.
2. Add `configuration_optional` to `android:widgetFeatures="reconfigurable|configuration_optional"` on all 6 Glance provider XMLs, plus an unobtrusive `18dp` quick-settings button (`44×44dp` tap zone) in the top-trailing corner of medium/large widgets (`height >= 120dp && width >= 260dp`, disabled cleanly via `showSettingsButton`).
3. Hide all redundant/outdated legacy picker entries (`azkar`, `dhikr`, `dailycompanion`, `afterprayer`, `tasbih`, `hadith`) via `hide_from_picker` in `scripts/pack-widget-responsive.mjs` and `widget_hadith.xml` so the Android launcher picker shows **exclusively the 6 unified Glance widgets**, while keeping existing placed legacy receivers intact so active home-screen widgets never break.
4. Remove dead duplication (e.g. redundant `GlanceQuranWidget.onDelete` in `GlanceFamily.kt`).
5. Regenerate all 12 localized picker preview drawables, verify all 9 themes via `check-glance-preview-contrast.mjs`, and pass the 412-case visual regression matrix with 0 geometry findings.

### Phase 4 — Complete Redesign of Per-Widget Configurator & In-App Widget Hub

1. Redesign `GlanceConfigurationActivity.kt` with a theme-aware shell (`Midnight` / `Dark` / `Light` following the app), `IBM Plex Sans Arabic` throughout, Close + Title + Reset header, Dark/Light wallpaper backdrop toggle behind the live Glance preview, inline segmented `Preview Size`, visual 9-theme swatch carousel, segmented controls for `Text Size`, `Layout`, `Widget Language`, `Quick Settings Button` switch, and spaced `Cancel` / `Save Widget` action bar (zero Spinners).
2. Replace the outdated legacy `WidgetGalleryActivity` with a sleek Kotlin Glance Widget Hub (`WidgetGalleryActivity.kt` in `glanceFeasibility`, removing the obsolete Java implementation) featuring a proper Top App Bar + Back button, **Your Active Widgets** quick-customize strip, category filter pills, top 9-theme live swatch bar, and 6 elevated Glance widget showcase cards with wallpaper-framed live previews + `Customize & Preview` + Glance `Add to Home Screen` pinning (propagating selected theme & text size via pin callback!).
3. Update `WidgetEcosystemIntegrationTest.java`, `GlanceConfigurationIntegrationTest.java`, and `WidgetPickerSamplesTest.java` to cover the redesigned hub, configurator, 9 themes, text-size scaling, quick-settings tap, and live Glance pinning on Android 15 emulator.

### Phase 5 — Final Quality Gates, Documentation & Verified Production Release

1. Update `public/release-notes.json` (and `pnpm archive:release-notes`), `docs/agent/INDEX.md`, `docs/agent/DECISION_LOG.md`, and produce a structured phase report with fresh screenshots.
2. Run `pnpm check`, `pnpm test:e2e:affected`, `pnpm build:pages`, and Android `:app:assembleDebug :app:testDebugUnitTest :app:lintDebug :app:bundleRelease`.
3. Push to `origin/main`, monitor `Security`, `Quality`, and `Deploy Primary Site` until 100% green, and verify `wa-zaker.com` with `pnpm smoke:production`.

## Contracts

Keep reviewed religious content, prayer-time math, existing receiver class names, and already-placed legacy widget receivers intact.
