# Phase Report — Supporting timings and native widget ecosystem

## Objective

Extend the existing offline timing pipeline for Dhuha and important night timings, and carry the approved widget refinement beyond the earlier prayer-only checkpoint. Keep all work on `codex/android-widget-refinement-20261214`; no main merge, push or deployment.

## Scope completed

The source-documented supporting engine returns estimated Dhuha opening/closing, a mid-morning suggestion, sunrise/sunset, next Fajr, night midpoint and last-third start as selected-location dated instants. Dhuha opens approximately 20 minutes after sunrise and closes 10 minutes before Dhuhr under the documented convention. The five obligatory prayer times and tracking identities are unchanged.

The existing overview, rail, Quran, four-wird, Tasbih and Hadith providers retain their identities. The responsive prayer provider now renders calculated approximate Dhuha. New Dhikr, Ayah, Daily Companion and After-prayer providers reuse the native reading anatomy and existing themes.

## Files changed

- Supporting worship timing API/re-export and timing tests.
- WidgetPlan and native publication validation, routine/Quran progress and precise item/mode routes.
- Native source packer, complete Dhikr/Ayah assets and source-fidelity tests.
- Shared native companion renderer, four appended providers, metadata/previews and manual reading rotation receiver.
- Native counter journal/action receiver, scope/receipt application recovery, tests and optional counter presentations.
- Native widget gallery/plugin method and Settings → About entry with older-host recovery copy.
- Architecture, design, Android, prayer source contracts, phase/decision log, evidence and requirement ledger.

## Components added or modified

Reuses Java RemoteViews, semantic palette/icon generation, existing scalable text/focus surfaces, offline source reader, normalized progress selectors, calculated IANA instants and NativeCounterStore. No runtime dependency, new notification permission, foreground service or network polling.

## User-visible changes

- Supporting Dhuha time is labelled approximate rather than left unavailable.
- Four-wird cards show actual partial completion and open the first incomplete item in the selected core/complete mode. Expired progress is not reused.
- Quran retains saved-page continuation and adds the recorded daily page goal/progress when space and privacy allow.
- Dhikr and Ayah provide complete source text or full offline reading recovery; manual rotation is per instance. Pickthall attribution accompanies English Quran readings.
- Daily Companion keeps prayer context and routine/action positions stable. It supports time-of-day selection or a fixed morning/evening/sleep routine.
- After-prayer entry opens the existing reviewed routine with the latest prayer context. It never infers attendance/completion or rewrites the prescribed sequence.
- Native Tasbih supports direct additions, Undo and open counting through a durable journal. All instances share that session; app recovery saves its receipt before acknowledgement. Simple/Beads/Natural presentations reuse semantic colors.
- Native gallery provides real renderer previews, theme/size choices and platform pinning when available. The launcher owns final placement/resize/reconfiguration.

## Accessibility work

Native Arabic shaping, language direction, full attribution, keyboard focus and decorative-image exclusion remain. New cards progressively remove secondary detail before crowding enlarged text. Controls retain native targets; compact counters omit secondary Undo when there is insufficient space and retain app recovery. Existing three-theme contrast tests are kept. Emulator geometry tests do not establish physical TalkBack, Switch Access or OEM acceptance.

## Tests added or updated

- Dhuha/nights across Cairo/Tokyo and both New York DST changes; unchanged obligatory times.
- Current-day partial progress, exact continuation, expired-day reset and supporting prayer identity separation.
- Exact source text/reference equality for Dhikr/Ayah.
- Cross-account journal retention and scoped open counting without weakening unscoped notification-session validation.
- Native family/theme/direction/enlargement/gallery tests and concurrent counter add/Undo/freeze/ack/stale-projection tests.
- Existing prayer and original-provider regression suites remain.

## Commands run

The results below cover the current timing/progress/counter/source behavior, existing browser smoke, native rendering/geometry, source SVG fidelity and visual variants. Earlier failures are preserved alongside corrected passing runs.

| Command                                                | Observed result                                                                                                                                                            |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused current projection/counter/About/source suites | 5 files / 30 tests passed                                                                                                                                                  |
| `pnpm check`                                           | Latest complete check passed in 668.2s with coverage, budgets, types, lint and format; prior 456.2s pass retained                                                          |
| `pnpm test:e2e:fast --workers=1`                       | 28 passed in 4.2m                                                                                                                                                          |
| `pnpm android:sync`                                    | Passed with Android-mode build and Capacitor sync                                                                                                                          |
| Native compile/instrumentation compile/unit/lint       | 27 native unit tests passed; final native build/lint passes with 0 errors / 144 warnings, including the unsupported-old-platform and style advisories recorded in lint XML |
| Entire native widget instrumentation inventory         | 34 passed in 469.736s before the final compact-control/progress correction; focused final-package validation recorded below                                                |
| `pnpm build:pages`                                     | Passed; startup 567806 gzip bytes, budgets unchanged                                                                                                                       |
| Generated design/content freshness, diff whitespace    | Passed                                                                                                                                                                     |

The unchanged audio cleanup unit test again encountered an unexpected upper-case `.PROPERTIES.tmp` file in its temporary directory, failing once. The failure is preserved; the complete native unit gate passed when test temporary files used a dedicated non-synced cache directory. The failure is intermittent; its cause has not been established. No audio implementation, test assertion or coverage policy was changed.

The final correction retains a 48dp primary action in compact Quran/Tasbih cards, respects quiet progress, and centers minimal reading content. Native graphics and progress remain separate from native functional text.

## Visual/manual evidence

The original six boards and full artwork ZIP remain in the W1 reference directory with original-name/hash provenance. Runtime text/times/controls remain native; the supplied SVGs are imported as gradient VectorDrawables, separate from the content. New actual native family captures and gallery are retained with final verification.

[Open the native family gallery](../evidence/widget-program-2026-12-14/ecosystem-gallery.html). The existing prayer gallery and reference boards remain linked there. The installable local preview is `output/wa-zaker-widgets-preview.apk` (`m.azkar.com.widgets.preview`), not a production/store build.

## Documentation updated

PRAYER_TIMES, ANDROID, ARCHITECTURE, DESIGN_SYSTEM, decision log, approved phase and the requirement ledger/report.

## Decisions recorded

The owner's explicit request to extend the current timing engine supersedes W1's unavailable-Dhuha choice. Approximate source-backed scheduling is distinguished from an exact universal solar observation. The remaining widget implementation continues under the already-approved program.

## Known limitations or remaining risks

- Dhuha buffer estimates are a documented convention, not a claim of universal exactness. Supporting night boundaries carry dates; they do not introduce rulings about validity/completion.
- Prayer-boundary refresh remains subject to Android/OEM delay. Host countdown formatting/seconds remain platform-controlled.
- After-prayer repetition sequences, changing dhikr/targets, starting a new counter round and listening/source-study tools use the existing application reader. This change does not duplicate those workflows inside RemoteViews.
- Widget sessions are device-local until the app successfully reconciles them. Changed account/goal/round, expired data and persistence errors retain recovery rather than overwriting state. An existing outstanding native notification counter session must be recovered before a widget starts another.
- Full physical launcher/TalkBack, battery/PSS and device memory profiling remain pending. The counter graphic cache is bounded to four 384×384 bitmaps (about 2.25 MiB of pixels); that bound is not a measured total process/launcher memory claim.
- Main reconciliation, complete hosted browser matrix and production/Play publication are outside this side-branch implementation.

## Out-of-scope findings

No unrelated content, release manifest, deployment workflow or persistence/sync schema is changed. Any complete-gate failures are retained and described in final evidence rather than hidden.

## Recommended next step

Review actual native captures and install the isolated preview on representative launchers for physical accessibility/power acceptance, then reconcile with current main before any integration.

## Owner-requested visual correction

The owner rejected the first screenshots for detached artwork, wasted space and inconsistent buttons/options. The replacement groups native text with one adjacent illustration, removes unrelated Quran-page detail from companion adhkar, uses full-width themed actions, clears Android default button tints, and provides Minimal/With artwork variants in configuration and the gallery. Theme/size/design selectors and fixed settings actions keep native semantics and accessible target sizes.

Fifteen supplied SVGs (Quran rehal, compact mosque, sunrise, sunset and night horizons in three themes) are retained unchanged and imported by Android SDK Svg2Vector 31.13.0. Native assets retain gradients and paths; no illustration PNGs ship. A source/vector hash manifest and regression protect fidelity. Pin callbacks verify provider/value ownership and preserve newer per-instance choices. The native compilation/27-unit suite passed in 43s. The final rendering correction is separately compiled/linted and instrumented. Native vectors use a 120×80dp intrinsic display size with the original 480×320 viewport/path precision; this removes the 15 oversized-vector lint warnings without reducing vector quality.

## Final verification of the visual correction

- Complete repository gate: pnpm check passed in 668.2s (coverage, type safety, lint, format, build and budgets). The subsequent native layout/resource corrections were verified with native builds and focused instrumentation; no second unchanged web browser matrix was repeated.
- Entire native widget inventory before the final progress/compact-control correction: 34 tests passed in 469.736s.
- Final corrected native package: 14 targeted tests passed in 180.006s, covering all eight ecosystem cases and six original family/geometry cases. Both 48dp target regressions found after adding progress were corrected without relaxing assertions.
- Final alignment build/lint passed in 105s; zero lint errors, 144 warnings. VectorRaster warnings were removed by correct intrinsic vector sizing; other existing style/platform advisories remain visible in the lint report.
- Final source/asset fidelity: four widget source tests passed. Build-time SVG source remains unchanged; native XML assets total 53,268 bytes.

The final alignment-only capture rerun and SHA-256 of the installable preview are retained with the evidence. All supplied reference boards are preserved. The owner's rejected companion screenshot is retained for an explicit before/after comparison.

Final alignment-only instrumentation passed all three selected tests in 41.451s, refreshing the 36 paired artwork/minimal captures and compact Quran checks. A separate gallery test passed in 3.564s while recording an early emulator-process observation: 52,116 KiB PSS / 159,056 KiB RSS, 79 Views, one Activity and zero WebViews. This is not a steady-state, peak, per-widget or physical-launcher memory acceptance result.

The gallery links 90 retained native captures, with the rejected screenshot beside the revised Minimal/With artwork companion. Raw additional captures remain in ignored output/widget-v2. The isolated preview APK is 13,836,698 bytes, SHA-256 6A6E9E4A4D73375C13B7210CBFABB568EA2182AC0FB57890F0E35B12D58DE03D. The evidence manifest records its hash and every linked native capture.

Implementation commits: 99d1b434 (composition, native options and SVG variants) and 397d96ba (portable source/vector hashes). Original SVG bytes are preserved; imported vector XML uses canonical LF so the fidelity test also passes in fresh checkouts. All 15 committed vector blob hashes were checked against the manifest.

Subsequent prayer-card work is documented in [the prayer visual follow-up](ANDROID_PRAYER_WIDGET_VISUAL_FOLLOWUP_2026_12_14.md). The preceding APK hash describes the archived output/wa-zaker-widgets-preview-99d1b434.apk; output/wa-zaker-widgets-preview.apk is the current rolling preview.
