# Phase Report — Mushaf direction and keyboard navigation

## Objective

Correct the owner-confirmed page direction in every Mushaf presentation: left arrow / ArrowLeft advances, right arrow / ArrowRight returns. Preserve physical glyph directions, source order, zoom and independent local work. No publication.

## Scope completed

Shared desktop/enlarged page turns, tablet arrows, edge-tap fallbacks and both host keyboard handlers now agree. Companion translation/bilingual page controls follow the same rule. Localized page-button tooltips contain the action and matching arrow-key hint. The owner’s follow-up also aligns main rail buttons to equal 20px icon tracks, 8px gaps and 6px/12px padding, with consistent typography and single-line Reading/Follow captions. Enlarged interface text uses named icon-only controls; collapse and Dock/Float share the same icon-only button geometry. Existing source-page bounds, normal spread steps and one-page zoom steps retain their owners.

## Files changed

- Reader behavior/presentation: `MushafReadingChrome.tsx`, `MushafPageViewer.tsx`, `MushafToolRail.tsx`, `MushafImmersiveReader.tsx`, `KhatmahReaderScreen.tsx`, `EnlargedQuran.tsx`, `QuranBilingualStreamView.tsx`, `MushafKeyboardShortcuts.tsx`, `mushaf-reading-chrome.css`.
- Shared keyboard utility: `mushafKeyboard.ts` and its test.
- Arabic/English interface copy: `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`.
- Updated focused tests: KhatmahReaderScreen, MushafPageViewer, MushafReadingChrome, MushafToolRail, InlineQuranReading and QuranBilingualStreamView.
- Browser tests: `mushaf-keyboard-navigation.spec.ts` and `mushaf-button-consistency.spec.ts` (new), `mushaf-page-navigation.spec.ts`, `mushaf-zoom-page-navigation.spec.ts`, `mushaf-immersive.spec.ts`, `mushaf-desktop-rail.spec.ts`, `mushaf-edge-chrome.spec.ts`, `quran-viewport-refinement.spec.ts`, `khatmah-reader.spec.ts`.
- Documentation: this report, the scoped phase, decision log, agent index, architecture, design system and quality checklist.

These files already contain independent local work; this list describes this phase's contributions, not ownership of their complete diffs.

## Components added or modified

Reused the existing native page controls, localized key hints and named enlarged region. Added shared keyboard ownership/zoom-scroll helpers; no component library or runtime dependency.

## User-visible changes

The left-pointing arrow advances content and the right-pointing arrow goes back in Arabic and English, including zoom. Tooltips identify each action and its matching keyboard key. Desktop/tablet shortcuts work from reader buttons. In enlarged pages, PageUp/PageDown, Up/Down and Home/End scroll the current source page even after using a chrome button; horizontal arrows turn source pages. Escape closes enlargement without leaving the Mushaf.

## Accessibility work

Retained native buttons, disabled boundaries, 44px targets, focus styles, localized accessible names and page announcements. Added aria-keyshortcuts on page buttons. Reader handlers yield to text entry, composite widgets, open protected overlays, browser modifiers, composition and already-consumed events. Space activates the focused native button without also toggling recitation. Zoom retains native vertical scrolling.

## Tests added or updated

Focused ownership, callback, tooltip, native activation, boundary, complete-word and zoom-scroll regressions; real source-page browser assertions across both hosts/languages, desktop single/spread and simulated tablet rotation. Existing direction assertions were updated to the explicit owner correction without reducing their checks.

## Commands run

The focused unit command selected `mushafKeyboard.test.ts`, `KhatmahReaderScreen.test.tsx`, `InlineQuranReading.test.tsx`, `MushafReadingChrome.test.tsx`, `MushafPageViewer.test.tsx`, `MushafToolRail.test.tsx` and `QuranBilingualStreamView.test.tsx` through `pnpm test:run`.

| Command                                                                                                       | Exact result                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run` with the seven focused files above                                                            | Exit 0; 7 files, 123 tests passed.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `pnpm test:run src/app/components/MushafNavigationModal.test.tsx src/app/components/ControlTooltip.test.tsx`  | Exit 0; 2 files, 44 tests passed.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `pnpm typecheck`                                                                                              | Final rerun exit 0, after independent index import/prop corrections.                                                                                                                                                                                                                                                                                                                                                                                     |
| `pnpm exec eslint` on the changed behavior, component, unit and feature-browser files with `--max-warnings 0` | Exit 0; no findings.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `pnpm exec prettier --check` on this phase's changed source, tests and scoped documents                       | Exit 0; all matched files use Prettier style.                                                                                                                                                                                                                                                                                                                                                                                                            |
| `pnpm check`                                                                                                  | No whole-checkout pass claimed. Initial attempt caught this phase's React composition typing, fixed to `nativeEvent.isComposing`. Later attempt caught a concurrent missing index import. The superseded runs were interrupted after source changes; their build, lint, browser test types, audio/timing, type-scale and motion stages passed, while complete unit coverage/whole-checkout formatting did not finish. No quality receipt or gate bypass. |
| `node scripts/check-bundle-budget.mjs output/browser-build-64628`                                             | Failed: total output 13,045,302 bytes versus 12,582,912; initial-route and Home startup baseline growth also exceed tolerance. No limits/baseline changed.                                                                                                                                                                                                                                                                                               |
| `node scripts/check-css-utilities.mjs output/browser-build-64628`                                             | Exit 0.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `node scripts/check-motion-rules.mjs`                                                                         | 0 errors, 1 existing `no-overscroll-none` warning in `src/styles/theme/layout.css:593`.                                                                                                                                                                                                                                                                                                                                                                  |

Final Chromium feature command:

`pnpm test:e2e e2e/mushaf-button-consistency.spec.ts e2e/mushaf-page-navigation.spec.ts e2e/mushaf-zoom-page-navigation.spec.ts e2e/mushaf-keyboard-navigation.spec.ts e2e/mushaf-sidebar-settings.spec.ts --project=desktop-chromium --workers=1`

Exit 0: **24 passed** on the final build (`output/browser-runs/51220-43983953/report.json`). This includes all four icon/text/padding checks at ordinary/200% interface text, both hosts/languages, desktop single/spread, tablet rotation, source-page zoom, complete word coverage, native scrolling, focus/Escape recovery and scoped axe scans.

Final cross-engine spot checks used the same isolated build via `E2E_BASE_URL=http://127.0.0.1:64628`, the button/keyboard/zoom specs, `--project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=1`, and the explicit grep `single-line labels ar/1112|tablet Mushaf keyboard and button parity en/surah|page scrolling wird/ar/834`.

Five passed: Firefox button geometry, tablet keyboard and zoom; WebKit button geometry and tablet keyboard. WebKit zoom completed navigation/scroll/word/axe and Page view return assertions, then timed out at the final reopened-view Escape step. An immediate isolated rerun lost the shared server when its owning Chromium run exited (`ECONNREFUSED`), so the definitive rerun uses its own server below. No assertion or timeout was weakened.

Definitive isolated WebKit command: `pnpm test:e2e e2e/mushaf-zoom-page-navigation.spec.ts --project=mobile-webkit-smoke --workers=1 --grep 'page scrolling wird/ar/834'`. Exit 0: **1 passed**, including the final reopened-view Escape recovery, in 22.7 seconds of test time (`output/browser-runs/48708-6e692ac4/report.json`). It used its own fresh isolated build/server. The final verified feature inventory is **24 Chromium + 3 Firefox + 3 WebKit scenarios**, alongside **167 focused unit tests**. Earlier failed/interrupted runs remain disclosed above; this is not a whole-checkout quality pass.

Earlier navigation-only Chromium verification passed 24 cases, and an earlier Firefox sweep passed 17 cases; those are earlier snapshots, not extra final coverage.

## Visual/manual evidence

Actual-app screenshots are preserved in [the evidence gallery](../evidence/mushaf-direction-2026-12-06/README.md), including ordinary Arabic/English alignment, tablet/desktop zoom and the corrected centered icon fallback at 200% interface text. Physical tablet keyboard, TalkBack/VoiceOver and independent human assistive-technology acceptance remain unperformed.

## Documentation updated

The new scoped phase and top-level contract corrections explicitly supersede the earlier same-day opposite-direction rule. Historical decisions remain preserved.

## Decisions recorded

The owner explicitly confirms left arrow = Next, right arrow = Previous, unchanged arrow directions and localized tooltips. No commit, push, deployment or release-note edit.

## Known limitations or remaining risks

Browser device profiles simulate tablet behavior; they do not establish physical keyboard/device or full accessibility compliance. The full combined checkout is not release-ready: the browser build is 13,045,302 bytes against the unchanged 12,582,912-byte total ceiling (462,390 bytes over). Initial-route gzip is 201,971 bytes versus the 197,465 baseline; Home startup gzip is 555,187 versus 538,204. No ceiling or baseline was changed. Independent pending checkout changes remain intact.

## Out-of-scope findings

Concurrent index work temporarily omitted the getSurahNumberForPage import, failing typecheck and throwing the surah reader into its recovery screen. The shared file was corrected independently before this phase attempted the import repair; its focused index/tooltip tests then passed. Preserve that work. Earlier WebKit navigation assertions passed but one screenshot timed out; evidence capture remains limited to Chromium while cross-browser assertions remain intact.

## Recommended next step

Review the local implementation and actual screenshots, then perform physical tablet/assistive-technology acceptance. Resolve the combined bundle-size blocker and complete an unchanged-snapshot quality gate before any future release. Await the owner's publication instruction.
