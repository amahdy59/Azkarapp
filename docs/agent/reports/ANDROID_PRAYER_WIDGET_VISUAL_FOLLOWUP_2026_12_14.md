# Phase Report — Prayer-card reference follow-up

## Objective

Complete the prayer-card portion of the approved widget reference treatment on `codex/android-widget-refinement-20261214`. The earlier five responsive layouts were implemented, but the reading-card SVG correction had left the prayer cards using the original simple silhouette.

## Scope completed

- Preserve all five native responsive presentations: compact, focused next prayer, five-prayer strip, daily overview and chronological expanded timetable.
- Import the supplied mosque-arch SVGs for Night, Light and Dark as gradient Android VectorDrawables. Keep original paths/gradients and canonical source hashes.
- Use separate native text and artwork columns in spacious Focus/Overview cards. Minimal mode recovers the whole text width. Clear the earlier monochrome tint and overlay padding during reapplication.
- Add a horizontal compact headline and live host countdown at normal text when at least 180×100dp is available. Smaller/enlarged layouts retain readable name/time recovery.
- Preserve minimal strips and expanded timetables, native controls/text/countdowns, theme tokens, RTL/LTR and existing timing/state owners.

## Files changed

`WidgetPrayerRenderer`, responsive layout generator/generated layouts, prayer instrumentation, three supplied mosque-arch SVGs and their generated vectors, SVG importer/provenance test/manifest, gallery tooling and phase/domain/evidence documentation.

## Components added or modified

The existing renderer selects a compact horizontal native layout when space allows. Focus/Overview use a weighted native text column and a bounded, aspect-preserving `ImageView` at logical trailing. The SVG retains its original 480×320 viewport with a 120×80dp intrinsic size. No runtime dependency, network request, image regeneration or new timing engine.

## User-visible changes

Prayer cards now offer the supplied mosque illustration through the existing Minimal/With artwork choice in the gallery and instance settings. Artwork requires at least 260×200dp, a suitable Focus/Overview layout and font scale no larger than 1.3. A common 160×180dp focused card stays minimal. The strip and expanded timetable remain undecorated. The new 180×100dp compact presentation keeps prayer name, scheduled time and countdown together.

## Accessibility work

Artwork stays excluded from announcements. Text and countdown remain native. RTL/LTR tests prove image/text columns do not overlap. Native vertical/horizontal text bounds, enlarged-text recovery, configuration targets, optional location privacy and tomorrow/expiry states are retained. These are emulator checks; physical TalkBack and launcher acceptance remain separate.

## Tests added or updated

- Paired Minimal/With artwork captures for Focus 260×220dp and Overview 340×240dp, across two languages and three themes: 24 native surfaces. Assert native text geometry, separate column bounds, preserved image aspect treatment and decorative accessibility exclusion.
- Compact countdown at 180×100dp in Arabic/English, including next-day Fajr recovery.
- Existing prayer sweep expanded to nine sizes, two languages and three themes; existing enlarged text, source route, expiry, clock/numeral and privacy checks retained.
- SVG fidelity manifest expands from 15 to 18 source/vector pairs, including exact original source hashes.

## Commands run

| Command                                                                      | Result                                                       |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Native assemble, instrumentation compile, `WidgetPrayerLayoutTest`, lint     | Passed in 73s; three layout unit tests passed                |
| Final native assemble/instrumentation compile/lint                           | Passed in 91s; zero lint errors / 147 warnings, unsuppressed |
| `WidgetPrayerIntegrationTest` on isolated emulator                           | All eight tests passed in 180.519s                           |
| Widget source, plan and supporting-timing Vitest suites                      | Three files / 16 tests passed in 67.97s                      |
| Changed tooling ESLint/Prettier, generated design freshness, diff whitespace | Passed                                                       |

The full repository check and browser smoke passed in the preceding ecosystem checkpoint. This follow-up changes native rendering/resources and evidence tooling; targeted native/source checks verify the changed behavior. It does not claim a new complete web release gate or deployment. Fresh-main reconciliation and the required merge/release gates remain necessary before integration.

## Visual/manual evidence

[Prayer-card gallery](../evidence/widget-program-2026-12-14/prayer-gallery.html) shows all five layouts, 24 paired illustration/minimal captures and four compact boundary captures. These are actual AppWidgetHostView/RemoteViews screenshots using the labelled 30 November 2026 Cairo calculation fixture, not current personal prayer times or flattened runtime screenshots.

The updated isolated preview is `output/wa-zaker-widgets-preview.apk`, package `m.azkar.com.widgets.preview`, 13,847,944 bytes, SHA-256 `25EC1487D806821E6484068479927AD83C32E2187C8033A64F804F777824ECA5`. The prior preview is preserved as `output/wa-zaker-widgets-preview-99d1b434.apk`. The prayer evidence manifest records the current artifact and all 33 linked native surfaces.

## Documentation updated

Android/design contracts, phase/decision/index, SVG import manifest, both family galleries and the prayer follow-up report. The earlier ecosystem report remains historical and links here.

## Decisions recorded

The owner's prayer-card follow-up is part of the already-approved complete widget refinement. It closes the artwork gap without changing religious content, prayer instants, prayer identities or app persistence.

## Known limitations or remaining risks

- Launcher cell labels do not guarantee dp dimensions. Artwork and compact countdown depend on actual space/text scale; constrained cards prioritize readability.
- Android's native Chronometer controls seconds/numeral formatting and inexact boundary refresh can be delayed by the host/OEM.
- Physical launcher, TalkBack, battery and peak/steady-state memory validation remain pending. All 18 static vector XML files total 137,469 bytes; intrinsic display sizes are bounded. That resource size is not a claim about total launcher memory.
- Native lint retains 147 platform/style advisories; none are suppressed or converted into a claimed clean lint inventory.

## Out-of-scope findings

No new content, timing formula, persistence/sync migration, runtime dependency, release notes or deployment change. The parallel integration checkout remains untouched.

## Recommended next step

Review the prayer gallery and isolated preview on representative launchers, then reconcile with current main and run the required complete gates before any merge/release.
