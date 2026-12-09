# Phase Report — Header symmetry and Mushaf toolbar, local 6 December 2026

## Objective

Keep audio names and Mushaf surah/juz identity truly centered, unify main tool widths, make physical Previous/Next reliable in both languages and use floating/collapsed/docked canvas space appropriately. All changes remain local; no commit, push or deployment.

## Scope completed

Canonical Quran no longer overrides the shared symmetric audio header grid. Wide audio headers use equal side tracks; narrow/enlarged names recover a centered full-width row. Mushaf identity controls retain the whole-header midpoint and equal chevron slots beside their actual labels. Both reader hosts have explicit Previous/Next callbacks with physical left/earlier and right/later fallback/edge mapping. Scoped boundary checks retain source-page identity and pairing. Main rail cells, external playback and enlargement share a full-width measure; the presentation utilities form an equal pair. Floating paper spans the reader with live protected clearance, docking reserves a real column, and collapsed tools release their unused width.

## Files changed

Task-specific edits within an independently dirty checkout:

- `src/app/components/floating-audio-player.css`
- `src/app/components/MushafReadingChrome.tsx`, `mushaf-reading-chrome.css`
- `src/app/components/MushafPageViewer.tsx`, `MushafPageViewer.test.tsx`
- `src/app/components/MushafImmersiveReader.tsx`
- `src/app/screens/KhatmahReaderScreen.tsx`
- `e2e/helpers/audio-header-geometry.ts`
- `e2e/audio-compact-dock.spec.ts`, `audio-expanded-layout.spec.ts`
- `e2e/mushaf-approved-chrome.spec.ts`, `mushaf-page-navigation.spec.ts`
- Architecture/design/quality/audio contracts, agent index/decisions, two scoped phase briefs and this report/evidence.

## Components added or modified

FloatingAudioPlayer shared CSS; MushafDesktopHeader, MushafLocationLabel and MushafPageViewer presentation; explicit page-turn wiring in both hosts. No runtime dependency or new persistence owner.

## User-visible changes

Names stay on the real header midpoint regardless of edge controls. Surah/juz labels sit at their capsule centers. Main tool buttons have equal width. Physical left goes earlier and physical right later in Arabic and English. Collapsing floating tools recovers usable width; docking remains reversible.

## Accessibility work

Preserved native buttons, DOM/focus order, translated accessible names, 44px targets, protected existing panels and source text. Geometry regressions check centering, non-overlap and pointer hit testing. Existing 320px/200% text, keyboard/focus and axe journeys remain intact. Automated evidence does not establish complete WCAG or assistive-technology certification.

## Tests added or updated

Measured audio midpoint/collision helper with deliberate unequal-side-width changes; measured Mushaf whole-header and within-capsule labels; actual source-page-number navigation across two hosts/languages and single/spread layouts; bounds, canvas width, equal tool width and collapsed/docked recovery. Added bilingual viewer fallback and scoped-boundary unit regressions. Existing reading-center assertions now measure the usable padded canvas, preserving protected floating-tool clearance.

## Commands run

| Command                                                                                                                   | Result                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/FloatingAudioPlayer.test.tsx`                                                           | PASS: 64 tests                                                                                                                                                                                                                                                            |
| `pnpm test:run src/app/components/MushafReadingChrome.test.tsx src/app/components/MushafPageViewer.test.tsx`              | PASS: 37 tests before toolbar follow-up                                                                                                                                                                                                                                   |
| `pnpm test:run src/app/components/MushafPageViewer.test.tsx src/app/screens/KhatmahReaderScreen.test.tsx`                 | PASS: 72 tests after toolbar/navigation changes                                                                                                                                                                                                                           |
| `pnpm test:e2e e2e/audio-compact-dock.spec.ts --project=desktop-chromium`                                                 | PASS: 8 tests                                                                                                                                                                                                                                                             |
| `pnpm test:e2e e2e/audio-expanded-layout.spec.ts --project=desktop-chromium --grep 'reading and keyboard recovery'`       | PASS: 10 tests                                                                                                                                                                                                                                                            |
| Initial combined Firefox/WebKit audio journey run                                                                         | Firefox PASS: 11; WebKit FAIL: 11 timing/loading/screenshot/journey timeouts under concurrent runs                                                                                                                                                                        |
| Initial `pnpm test:e2e e2e/mushaf-approved-chrome.spec.ts`                                                                | Chromium/Firefox PASS: 10; WebKit FAIL: 5 timing/loading/journey timeouts under concurrent runs                                                                                                                                                                           |
| `pnpm test:e2e e2e/mushaf-page-navigation.spec.ts e2e/mushaf-approved-chrome.spec.ts --project=desktop-chromium`          | PASS: 13 after toolbar/navigation changes                                                                                                                                                                                                                                 |
| Focused Prettier check and ESLint                                                                                         | PASS                                                                                                                                                                                                                                                                      |
| `pnpm typecheck:e2e`                                                                                                      | PASS                                                                                                                                                                                                                                                                      |
| Initial `pnpm check`                                                                                                      | Stopped its own stale process tree after the owner added runtime scope; completed stages passed toolchain, types, build, lint and content/timing/motion checks. Unit/format/budgets did not complete; no complete pass claimed.                                           |
| Isolated WebKit `mushaf-page-navigation.spec.ts --grep en/surah --workers=1`                                              | PASS: 2 single/spread surah journeys, including page numbers, boundaries, equal widths and canvas states.                                                                                                                                                                 |
| `mushaf-page-navigation.spec.ts --project=desktop-firefox-smoke --project=mobile-webkit-smoke --grep /quran/ --workers=1` | PASS: 8 final Arabic/English, single/spread Quran journeys, including page numbers, bounds, equal widths and canvas states.                                                                                                                                               |
| `pnpm check:serial`                                                                                                       | FAIL: 546/548 unit files and 3908/3910 tests pass; two unrelated English/PDF source-evidence hash assertions fail. Build, browser types, all content/timing/motion checks and CSS utilities pass. Typecheck, lint, formatting and bundle budget also fail; details below. |

The intermediate Quran Firefox/WebKit run (8 failures, `output/browser-runs/11964-17148944`) detected a concurrent edit restoring fixed rail clearance. Actual page turns and equal widths passed before the width-recovery assertion failed. The live clearance is restored; all eight affected Firefox/WebKit Quran cases now pass in `output/browser-runs/31468-8cbaa54c` without weakened assertions.

Final serial gate (`output/header-toolbar-final-check.log`, 2688.3 seconds) records source-evidence failures in `scripts/source-english-editions.test.mjs` and `scripts/umrah-final-pdfs.test.mjs`. Its typecheck snapshot reports `inert` typing in QuranWordPopover and a concurrent `resolved` declaration-order error in KhatmahReaderScreen; the latter no longer exists in the current file. Lint reports unused `progressRatio` in WorshipLessonStepper. Formatting reports 15 independent book/sharing/word-popover files. Total output is 12,687,967 bytes versus the unchanged 12,582,912 ceiling; initial-route and Home startup gzip also exceed recorded baselines. No assertions, limits or evidence hashes were weakened or updated to obtain green. The gate spans concurrent changes, so this is a failure snapshot, not a release certification.

Latest affected-unit rerun passes **82 tests in 3 files** (`MushafPageViewer`, `MushafReadingChrome`, `KhatmahReaderScreen`). Current `pnpm typecheck`, `pnpm typecheck:e2e`, focused ESLint, focused Prettier and `git diff --check` all pass. Final Chromium navigation passes all 8 cases on the latest snapshot (`output/browser-runs/10988-9e1a83aa`), including both hosts/languages, single/spread pages, boundaries, equal widths and live canvas recovery.

No work remains running for this chat. Feature verification is complete; broader release blockers remain explicitly outside this bounded presentation/navigation change. No commit, push, deployment or release-note edit was performed.

## Visual/manual evidence

[Actual-app gallery](../evidence/header-symmetry-2026-12-06/README.md). Midpoint regressions allow at most one CSS pixel. Browser reports retain per-case geometry and screenshots. New navigation tests compare actual source page numbers, rather than merely checking click callbacks or icons.

## Documentation updated

Architecture, design system, quality checklist, audio architecture, agent decisions/index and the two bounded local phase briefs. Reviewed content, manifests and release notes are unchanged by this work.

## Decisions recorded

Owner's true-center requirements, surah/juz extension, equal main widths, invariant physical page-turn semantics, floating-canvas request and repeated no-push hold.

## Known limitations or remaining risks

Independent pending changes share this checkout. Initial full browser attempts have retained WebKit failures; isolated final surah single/spread journeys now pass. Full quality failed with the explicitly listed independent source-evidence, lint/format and bundle blockers; no complete pass or publication readiness is claimed. Physical devices and independent assistive-technology review remain separate. The floating canvas retains necessary side clearance so source text and turn controls cannot sit under the tools; it does not stretch or rewrite the canonical page.

## Out-of-scope findings

No content, audio recording/timing, normalized stored state, network or deployment changes are required. Existing unrelated local edits are preserved.

## Recommended next step

Review the local result and screenshots. Publication remains held until the owner gives a later instruction.
