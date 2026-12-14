# Phase Report — Android widget foundation and prayer-family checkpoint

## Objective

Implement the approved shared native visual foundation and responsive prayer family on an isolated branch, retaining owner mockups/artwork as references. This is W0/W1 of the approved program, with the exact Dhuha source gate open. W2–W4 are not implemented or represented as complete.

## Scope completed

Worktree: `C:/Users/AhmedMahdy/.codex/worktrees/android-widget-refinement-20261214/Azkarapp`.

Branch: `codex/android-widget-refinement-20261214`, based on fetched `origin/main` `79213fb1`. Other integrations and main are not changed or published by this work.

The appended PrayerCountdownWidget exposes compact, focused, strip, overview and expanded native templates selected by available dp/font scale. The expanded table uses two equal physical-pixel columns, consistent 48dp rows, chronological language order, seven entries and its eighth countdown position. It does not duplicate the next prayer in a summary. Dhuha remains unavailable rather than inventing an exact instant.

## Files changed

- New native provider, WidgetPrayerLayout and WidgetPrayerRenderer; minimal integration in WidgetProvider/WidgetRenderer/manifest.
- Native configuration and Arabic/English strings; generated normal/fill layouts and provider metadata.
- pack-widget-responsive.mjs composed by the existing semantic palette/icon generator.
- Optional calculated sunrise in widgetPlan.ts and native validation; projection tests and regenerated native fixtures.
- Native policy/integration tests and improved existing geometry-failure diagnostics.
- Architecture/design/Android contracts, decision log/index, scoped phase, retained references, requirement ledger and native evidence/gallery.

## Components added or modified

Reuses existing semantic palettes, native paper/action/focus surfaces, official product icons, measured period typography, configuration disclosures/Apply/Cancel, validated v2 snapshots, IANA conversion, offline day window and boundary receiver. Existing provider identities/order are retained; the new provider is appended. No dependency, calculation engine, app persistence/sync schema or devotional source text is replaced.

## User-visible changes

- Native live countdown, exact prayer time and explicit tomorrow's Fajr.
- Appropriate density for actual launcher dimensions, including minimum-size/enlarged-text recovery.
- Shared metadata header for the new medium/expanded provider; original providers retain physical metadata corners.
- Per-instance calendar/theme/material/height, location visibility, 12/24-hour time, Arabic/Latin timetable numerals and optional artwork.
- Numeral-only overrides preserve the application's clock format even when the device uses a different format.
- One supplied tintable mosque vector may accompany spacious summaries. Compact/expanded tables and large text omit decoration.
- Missing/expired plans recover to an app-refresh action. No prayer attendance/completion or count increment is inferred.

## Accessibility work

Native text/shaping and 200% system text; full labels/times without ellipsizing; equal rows/columns, language order, explicit next/unavailable descriptions, decorative-image exclusion and keyboard-focusable primary surface and settings labels localized to widget language even under a different launcher language. Uses existing 48dp actions and shared focus/press surfaces. Default and enlarged geometry is asserted on actual native views. Existing palette/content tests retain contrast checks. Physical TalkBack/Switch Access/OEM acceptance is not inferred from automation.

## Tests added or updated

- Projection regression: sunrise remains separate from five obligatory identities; no Dhuha instant invented.
- Three pure native layout/artwork-policy tests.
- Six native integration tests: 48 size/language/theme cases; eight 200% cases; timer ticking; expiry/next-day transitions; table geometry; privacy/artwork/formatting/focus; legacy snapshot compatibility; rejected foreign supporting routes; app versus device clock format.
- Existing native geometry assertions retain their strength and add diagnostic IDs/dimensions. Shared helpers are reused rather than duplicated.

## Commands run

| Command                                                                                                                   | Result                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| git fetch origin; isolated git worktree add                                                                               | Passed; baseline 79213fb1                                                                                                                                                                     |
| pnpm install --frozen-lockfile                                                                                            | Passed; Node 24.15.0, pnpm 11.19.0; lockfile unchanged                                                                                                                                        |
| pnpm android:sync                                                                                                         | Passed; Android-mode build and Capacitor sync                                                                                                                                                 |
| Focused Vitest: widgetPlan, widgetSnapshot, useNativeServices.widgets, widget-content                                     | 4 files / 14 tests passed                                                                                                                                                                     |
| node scripts/pack-widget-design.mjs --check                                                                               | Passed; original and new resources remain generated/current                                                                                                                                   |
| pnpm check                                                                                                                | Passed complete non-browser gate, including enforced coverage/budgets; initial recorded run 461.6 seconds; final complete run passed in 369.5 seconds (verification/final-complete-check.txt) |
| pnpm test:e2e:fast --workers=1                                                                                            | 28 passed in 1.8 minutes                                                                                                                                                                      |
| pnpm build:pages                                                                                                          | Passed, bundle and CSS budgets retained                                                                                                                                                       |
| Gradle :app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest :app:lintDebug -PwidgetPreview --no-daemon | Final complete run passed; 27 unit tests, 0 failures; lint 0 errors / 125 warnings                                                                                                            |
| WidgetPrayerIntegrationTest instrumentation                                                                               | Final 6 passed in 86.134 seconds                                                                                                                                                              |
| Existing WidgetIntegrationTest instrumentation                                                                            | 21 existing tests passed. Earlier combined 26-test run had one new minimum-size failure; repaired and verified in the final new-provider sweep                                                |
| PersistentAudioFilesTest focused reproduction                                                                             | 6 passed after one intermittent complete-run failure; unchanged source/test, cause unconfirmed                                                                                                |
| git diff --check and focused Prettier                                                                                     | Passed                                                                                                                                                                                        |

Initial implementation iterations exposed unsupported generic RemoteViews dividers, native line-box clipping, a mixed-size-row margin overflow, one-pixel weighted-column rounding and a test requesting keyboard focus while still in touch mode. Supported primitives, shared native text recovery, corrected geometry and actual keyboard-mode input resolved them. Tests/thresholds were not weakened. Original failure logs are retained.

## Visual/manual evidence

[Native gallery and evidence](../evidence/widget-program-2026-12-14/README.md): 48 normal surfaces, 13 state/enlargement captures and three original-provider baselines. Six source boards and the complete original artwork ZIP remain reference-only, outside runtime assets. The selected native vector is 522 bytes; no new runtime bitmap rendering is used.

Installable isolated preview: `output/wa-zaker-widgets-preview.apk`, package `m.azkar.com.widgets.preview`. It cannot replace the production package. This native provider requires an APK/AAB update; web OTA cannot add it.

## Documentation updated

ANDROID.md, ARCHITECTURE.md, DESIGN_SYSTEM.md, agent INDEX/DECISION_LOG, the approved phase and evidence/requirements/provenance ledger. No reviewed devotional text, source attribution or repetition count was edited.

## Decisions recorded

Owner approval of the full staged plan and retained references; new-provider metadata header only; unchanged original providers; three semantic themes; native dynamic content; separate durable-counting work; no fabricated Dhuha instant.

## Known limitations or remaining risks

- Exact Dhuha time is pending a reviewed definition/owner decision. It is visibly unavailable with an accessible explanation.
- Native Chronometer seconds/numerals follow the host; timetable formatting has independent overrides. A configurable minutes-only live timer is not claimed.
- Existing inexact boundary refresh may be delayed by Android/OEM policy; the host timer may pass zero before reconciliation. No exact-alarm permission or foreground service is added.
- Physical launchers, TalkBack/Switch Access, OEM power restrictions, real battery and memory measurements remain open. No full accessibility/Play-readiness claim.
- One unchanged audio-storage unit test failed intermittently and passed on focused and complete reruns. Evidence is retained; no cause or repair is claimed.
- W2 real routine progress/contextual Dhikr/Quran/Hadith/Ayah, W3 interactive Tasbih/after-prayer sessions and W4 Companion/gallery/pinning/integration remain approved but unimplemented.
- No main merge, push, hosted full browser matrix, production deployment or Play publication occurred. Fresh-main reconciliation and exact-commit release gates are required before integration/publication.

## Out-of-scope findings

The existing native notification counter already has a durable handoff/journal and idempotent application receipt. It is a reuse candidate for W3; no new widget writes are activated without account/concurrency/recovery verification.

## Recommended next step

Resolve whether Dhuha stays unavailable pending reviewed timing or receives an explicitly reviewed convention. Continue the already-approved W2–W4 stages as separate coherent changes, retaining the source/data boundaries and device-acceptance limits above.
