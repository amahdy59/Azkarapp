# Phase Report — Final local UX and widget review (2027-01-01)

## Objective

Review the existing uncommitted candidate for presentation, responsive consistency, native widget accessibility and quality readiness. Keep all work local; no commit, push, merge, deployment or live-service change is authorized for this pass.

## Scope completed

- Starting snapshot: local `main` at `b17882de`, 39 commits behind the **locally recorded** `origin/main`. There were already 60 modified tracked files and eight untracked entries covering native date/timetable presentation, the reversible Home prayer strip, Mushaf chrome/Share, daily Wird units and shared card/scroll work. No remote refresh or merge was attempted.
- Inspected the current implementations, phase briefs, existing tests and archived real-device/browser captures. Retained the classic Home strip as the default. No artwork, prayer calculation, devotional source, persisted reading history, provider identity, or synchronization protocol was replaced.
- Reviewed six archived native widget families in the existing Oppo consistency evidence and both Home prayer variants. These are historical specimens, not screenshots of this candidate.

## Files changed in this review

| Area                       | Files                                                                                                                                                                                                                                                                 |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                       | `src/app/components/HomePrayerOverview.tsx`, `home-prayer-overview.css`, `e2e/prayer-strip-variants.spec.ts`                                                                                                                                                          |
| Native presentation        | `GlanceConfigurationActivity.kt`, `GlanceFeasibilityWidget.kt`, `MorningWidget.kt`, `PrayerCard.kt`, `widget/data/GlancePrayerData.kt`, `widget/domain/PrayerTimeline.kt`, `widget/ui/PrayerDisplay.kt` (under `android/app/src/glanceFeasibility/java/m/azkar/com/`) |
| Native picker and evidence | `WidgetPickerSamples.kt`, `android/app/src/androidTest/java/m/azkar/com/WidgetPickerSamplesTest.java`, `GlanceVisualMatrixTest.java`                                                                                                                                  |
| Native localization        | Arabic and English `glance_configuration.xml` and `glance_feasibility.xml`                                                                                                                                                                                            |
| Native unit regressions    | `GlancePreferencesTest.kt`, `PrayerTimelineTest.kt`                                                                                                                                                                                                                   |
| Documentation              | This report, Android/iOS device acceptance and Android domain handoff                                                                                                                                                                                                 |

Existing unrelated local modifications are preserved.

## Components added or modified

- Refined Home prayer strip: DOM disclosure order matches its placement below the countdown, Qiblah and location. Logical grid direction mirrors naturally; the wide countdown can wrap rather than being clipped by its card.
- Glance configuration: date formats are relevant only to adaptive Prayer and Morning families; changing the format selects the expanded preview so the date can be reviewed. Shorter bilingual option labels improve the segmented-row fit.
- Expanded prayer card: the eight-cell timetable is reserved for at least 340 × 360 dp at standard effective text scale. Its denser header leaves more space for prayer timings. Smaller or enlarged layouts retain the existing strip/morning or essentials recovery. Prayer cells use ordered, mirrored pairs, explicit next/current accessible descriptions and non-identical emphasis. Supporting rows remain non-prayer actions.
- Supporting last-third time: validate the projected instant between Maghrib and following Fajr, including after midnight. It is explicitly marked as the following day relative to the timetable date. Deterministic preview data includes the same supporting-time fields. No new worship calculation is introduced for real data.
- Morning widget: reserve the extra date line for sufficient height, keep the compact title and times readable, and include the date in its accessibility summary.
- The picker and visual evidence readers now recognize provider-rendered glyph ImageViews with accessibility text as well as native TextViews. This avoids falsely treating image-backed text as absent. Matrix cases include the expanded grid and date formats.

## User-visible changes

The refined Home disclosure follows the visible controls. Prayer widgets expose meaningful date controls and a calendar-aware expanded timetable; a night time after midnight is no longer silently discarded. The supported compact layout retains priority for the countdown and actual timing labels.

## Accessibility work

- Preserved native web button/disclosure semantics and the classic appearance default.
- Added 320px and desktop 200% text overflow assertions, paired Arabic/English captures and refined disclosure DOM/visual ordering regression.
- Preserved accessible localized image text, named next/current prayer cells and explicit next-day supporting-time labels; no color-only distinction is intended.
- The Android matrix now records glyph view clipping, scaling and accessibility text. It cannot detect ellipsis painted inside the provider bitmap or prove TalkBack speech. Manual large-text, focus, hit-test and assistive-technology acceptance remains mandatory.

## Tests added or updated

- Home prayer strip browser regression.
- Date-format normalization and backward-compatible fallback in `GlancePreferencesTest`.
- Projected last-third timing across civil midnight in `PrayerTimelineTest`.
- Android picker glyph detection and expanded Prayer/Morning date matrix cases.

## Commands run

Logs are retained locally in `output/final-ux-review-2027-01-01/` (ignored build/test diagnostics). The complete gate was attempted again after the fixes. Its failure to launch the child process is an environment blocker, not a passing quality result. No test threshold or assertion was reduced; no quality receipt was fabricated.

| Command                                                                                                                                                           | Result                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm verify:toolchain`                                                                                                                                           | PASS — Node 24.15.0, pnpm 11.19.0.                                                                                                                                                                                                                       |
| `pnpm check` (initial, after fixes and final documentation draft)                                                                                                 | BLOCKED — exit 1, `spawnSync git EPERM` in the quality fingerprint before the stages execute.                                                                                                                                                            |
| `CI=1 pnpm check`; direct `CI=1 node scripts/run-checks.mjs`                                                                                                      | BLOCKED — CI-mode pnpm attempted installation and could not write its store database; direct runner failed at toolchain subprocess. CI mode was diagnostic only; no receipt issued.                                                                      |
| `pnpm test:run` — ten affected suites covering Home, Mushaf, plan editor, state, appearance and shared scroll                                                     | PASS — 260 tests in 10 files / 23.29s, after the Home fixes. Earlier four-suite diagnostic: 48 passed.                                                                                                                                                   |
| `pnpm test:run src/app/native/widgetPlan.test.ts`                                                                                                                 | PASS — 9 test cases / 40.27s.                                                                                                                                                                                                                            |
| App / E2E TypeScript                                                                                                                                              | PASS — both final `pnpm typecheck` and `pnpm typecheck:e2e` exited 0; earlier direct TypeScript checks also passed.                                                                                                                                      |
| Direct repository ESLint and Prettier                                                                                                                             | PASS — zero ESLint warnings; Prettier reported all matched files use its code style. Scoped final files rechecked after changes.                                                                                                                         |
| `pnpm build:pages`                                                                                                                                                | PASS — final web build, 444 precache entries / 8553.14 KiB, startup 586,718 gzip bytes, bundle budget and CSS utility checks passed. Existing Vite static/dynamic-import warnings remain.                                                                |
| Audio manifest / media catalogue / Quran and listening timings / owner and provider timing validation                                                             | PASS — each direct existing script exited 0.                                                                                                                                                                                                             |
| `node scripts/pack-widget-content.mjs --check`; `node scripts/pack-widget-design.mjs --check`                                                                     | PASS — 29 complete widget readings, 9 counter labels, Light/Dark/Midnight palettes and 20 product icons verified directly.                                                                                                                               |
| `node scripts/check-motion-rules.mjs`                                                                                                                             | PASS — 0 errors, 1 existing warning (`overscroll-behavior: none` in shared layout).                                                                                                                                                                      |
| `node scripts/check-type-scale.mjs`                                                                                                                               | BLOCKED — subprocess EPERM. Independent static reproduction found seven arbitrary sizes against the unchanged budget of eight; this is not an official gate receipt.                                                                                     |
| `pnpm test:e2e` and focused prayer/Mushaf/Wird browser command                                                                                                    | BLOCKED — exit 1, local port allocation `listen EPERM 127.0.0.1`. No browser tests executed in this environment.                                                                                                                                         |
| `pnpm test:e2e:affected --list`                                                                                                                                   | BLOCKED — `spawnSync git EPERM`. Direct selection helper over the working-tree file list selects Home, Quran and Settings (54 filters, including prayer-strip regression).                                                                               |
| `pnpm audit:prod`                                                                                                                                                 | BLOCKED — exit 1, npm registry DNS lookup failed (`EAI_AGAIN`), then fetch failed after retries.                                                                                                                                                         |
| Android Gradle `:app:assembleDebug :app:testDebugUnitTest :app:lintDebug :app:assembleDebugAndroidTest -PwidgetPreview -PglanceFeasibility --offline --no-daemon` | BLOCKED — wrapper lock under read-only home cache; retry using existing Gradle distribution and writable temporary home failed to create file-lock contention service (no usable wildcard IP). No APK or instrumented test result.                       |
| Cached Kotlin 2.3.0 compiler + JUnit 4.13.2, real `PrayerTimelineTest` and `MorningWindowsTest`                                                                   | PASS — 13 tests. This validates the pure prayer-domain code, not Compose/Glance compilation or launcher behavior.                                                                                                                                        |
| Modified Android resource XML parse; `git diff --check`                                                                                                           | PASS — four XML files parse; no diff whitespace error.                                                                                                                                                                                                   |
| Standalone full Vitest coverage suite with existing thresholds                                                                                                    | FAIL — exit 1; 618/628 files and 4,614/4,633 tests passed, 10 tooling files / 19 tests failed, 1 unhandled error; 730.76s. All reported failures were in tooling suites involving blocked subprocesses/listeners; coverage thresholds were not verified. |
| Direct Playwright collection of prayer-strip, Mushaf phone header and Quran Wird plan form on desktop Chromium                                                    | PASS (collection only) — 32 tests in 3 files; browser execution remains blocked.                                                                                                                                                                         |

The standalone full-suite failure list comprises `audio-coverage-report`, `validate-audio-manifest`, `widget-content`, `live-update-signing`, `check-motion-rules`, `quality-receipt`, `report-staged-assets`, `find-unused-css`, `run-browser-tests`, and `learning-assets-plugin`. The log records explicit `spawnSync ... EPERM` and `listen EPERM` errors; the two motion fixture assertions received empty subprocess output, and the learning-assets server test timed out with an unhandled listener EPERM. No application-test failure was reported, but production coverage is not certified. See `full-coverage.log` for the complete failure inventory.

Historical browser log `output/full-local-checks/browser-report.json` (31 December) recorded 75 expected passes, 2 unexpected failures and 8,467 skipped out of 8,544. `accessibility.spec.ts` (dialog WCAG scan) timed out after 90s; `android-reliability.spec.ts` (leaving a collection cancels cold Play all) failed waiting for the player's absence. These are unresolved historical results, not reproduced or repaired in this environment.

## Visual/manual evidence

Historical comparison only:

- [Classic 320px Arabic prayer rail](../evidence/prayer-strip-phase0-2026-12-31/classic-ar-phone.png) and [refined 320px Arabic rail](../evidence/prayer-strip-phase0-2026-12-31/refined-ar-phone.png). The refined scaffold is more discoverable but appreciably taller; classic remains default.
- [Prayer card](../evidence/glance-physical-oppo-consistency-20261228/prayer-ar-344x252-100-midnight-auto-normal.png), [Prayer Strip](../evidence/glance-physical-oppo-consistency-20261228/strip-ar-344x132-100-midnight-auto-normal.png), [Countdown](../evidence/glance-physical-oppo-consistency-20261228/countdown-en-300x300-100-midnight-auto-normal.png), [Morning](../evidence/glance-physical-oppo-consistency-20261228/morning-en-344x252-100-midnight-auto-normal.png), [Daily Adhkar](../evidence/glance-physical-oppo-consistency-20261228/adhkar-ar-344x276-100-midnight-auto-normal.png), [Qur'an Wird](../evidence/glance-physical-oppo-consistency-20261228/quran-ar-344x276-100-midnight-auto-normal.png).
- Older 200% [Prayer](../evidence/glance-physical-oppo-consistency-20261228/prayer-ar-344x252-200-midnight-auto-normal.png) and [Morning](../evidence/glance-physical-oppo-consistency-20261228/morning-ar-344x252-200-midnight-auto-normal.png) show the intended content-first fallback.

The historic widget system exhibits consistent insets, warm accent and shared typography. The rectangular Adhkar panels and Qur'an action are less rounded than the selected prayer chip; inspect their actual launcher clipping before making a design-only change. Large empty areas on expanded Qur'an Wird and the compact enlarged Prayer layout are noted as a composition review item, not a failure of readable text. No current screenshot, screen-reader recording or device geometry result is claimed.

Fresh Android capture is blocked. SDK and `Medium_Phone_API_37.0` AVD exist, but ADB startup fails to create its smartsocket listener (EPERM), and `emulator -accel-check` reports no `/dev/kvm`. This Linux checkout exposes no Xcode/iOS simulator or native iOS target. Browser local-server creation also fails EPERM, so no current iOS Safari/WebKit visual capture is available.

## Documentation updated

See [Android/iOS device acceptance](../DEVICE_ACCEPTANCE.md) for the remaining precise verification matrix, [Android domain handoff](../../ANDROID.md) for the local native presentation contract, and [working index](../INDEX.md) for this report. Prior visual/Mushaf reports remain historical, not current run results.

## Decisions recorded

No push, no remote synchronization and no release-note stamp bump. The expanded native grid is conservatively size/scale-gated until real preview geometry proves more compact support. No release approval is inferred from historical screenshots.

## Known limitations or remaining risks

- Blocking: complete quality gate, current native build, fresh widget previews, browser E2E, and current production dependency audit must be verified in an unrestricted development environment.
- Android: test long date and location together, grid label width and click bounds, next-day marker, all chosen fonts, both launcher directions, 100–200% system text, actual widget resizing and selected-state visibility. Check semantics order, TalkBack descriptions/repetition, quick settings Save/Cancel, picker publishing, offline refresh and signed upgrade.
- iOS: no native WidgetKit implementation was found in this checkout; validate the web app in Safari and installed PWA rather than claiming native widget parity. Check 320px and phone/tablet 200% text, Arabic/English, Glass/solid/reduced transparency, safe areas/rotation, VoiceOver rotor/focus recovery, sharing and offline continuation. Existing manual evidence is not a substitute.
- Previous local report documented four high-severity `ws@8.23.0` advisories via Supabase Realtime. The fresh audit cannot query the registry here. Treat that prior finding as unresolved; no dependency change was made in this visual phase.

## Out-of-scope findings

The working checkout's divergence from the recorded remote and the prior security advisory require separate integration/security decisions. The native Continue Qur'an widget retains its existing saved-page destination, whereas the current section-Wird web actions can resume the next unread page. A product decision is required before altering that native routing contract. No branch cleanup, production service operation, content review or unrelated design-system replacement was performed.

## Recommended next step

Run the exact local gates with Node 24/pnpm 11.19.0 in the owner's unrestricted environment, capture the expanded native matrix and launcher picker on a dedicated emulator, review TalkBack/VoiceOver and device fallback rows, then reconcile with remote main in an isolated integration candidate only when separately authorized.
