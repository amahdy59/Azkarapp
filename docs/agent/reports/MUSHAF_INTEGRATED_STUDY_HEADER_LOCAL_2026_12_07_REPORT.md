# Phase Report — Integrated Mushaf study header

## Objective

Implement the owner-approved continuous reading canvas and integrated desktop study header. Approval was given on 7 December; verification continued on 8 December 2026.

## Scope completed

One live Translation/Tafsir header moves into the existing desktop chrome above its fitted reading pane. The study body shares the Mushaf paper without an enclosing card, and a quiet stretched central rule separates the panes. Source text, authentic page fitting, state, audio, downloads and independent reading scrolling retain their existing owners. Mobile keeps the protected sheet and its inline header. Work remains local.

## Files changed

- Presentation: `src/app/components/MushafStudyPanel.tsx`, `MushafPageViewer.tsx`, `mushaf-study.css`, `mushafStudyHeaderContext.ts`, `mushafHeaderGeometry.ts` and `ControlTooltip.tsx`.
- Keyboard and copy: `src/app/components/mushafKeyboard.ts` and `src/app/i18n/mushafStudy.ts`.
- Units: `MushafStudyPanel.test.tsx`, `mushafHeaderGeometry.test.ts`, `mushafKeyboard.test.ts` and `ControlTooltip.test.tsx`.
- Browsers: `e2e/mushaf-integrated-study-header.spec.ts`, `mushaf-connected-study.spec.ts`, `mushaf-selection-sharing.spec.ts`, `mushaf-selection-gestures.spec.ts`, `mushaf-reader-options.spec.ts`, `quran-translation-layout.spec.ts` and `helpers/mushaf-options.ts`.
- Documentation: architecture, design system, quality checklist, decision log, agent index, scoped phase, this report and actual evidence.

The checkout contains extensive independent changes. This list identifies this phase's edits rather than claiming ownership of the complete Git diff in these files.

## Components added or modified

Reused the existing MushafChromeButton, ControlTooltip, protected dropdowns, translation/Tafsir bodies and responsive sheet. Added a small presentation-only context for the desktop header target. Both reader hosts share the viewer integration.

## User-visible changes

Desktop title, source/ayah context, Close, Options, linking and available Share use the main header. Translation uses a concise localized caption. Long secondary source labels can ellipsize visually while retaining complete DOM text and a native full title. Original ordinary chrome height is measured before study replaces a facing page; exceptional action collisions retain reflow recovery. Context disclosure is unboxed. No reviewed content changed.

## Accessibility work

Preserved native controls, 44px targets, visible focus, mixed-language direction, region naming, one live header, protected opaque menus/sheets, Escape and focus recovery. Header keyboard ownership prevents page turns while working with study controls. Tooltips clear the whole study header, including enlarged secondary rows. Keyboard reading screenshots are captured separately from ordinary unfocused reading. Automated results do not establish screen-reader or physical-device certification.

## Tests added or updated

Portal/inline header ownership and naming; menu Escape/focus and study Escape; measured pane/source alignment; retained normal header height; keyboard ownership; full-header tooltip clearance; transparent-free paper surface; visible divider geometry; control dimensions, hit-testing, mode access and focus return; RTL/LTR, both hosts, phone/tablet/desktop and 320px/200% text. Existing control queries were moved to the one shared header rather than duplicating hidden actions.

## Commands run

| Command                                                                    | Exact result                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run` — six focused suites                                       | 82 tests passed, 6 files passed, 16.38s. `output/study-header-units-complete.log`.                                                                                                                                                                                                                                                                                                                                     |
| Scoped ESLint                                                              | Passed. `output/study-header-lint-verified.log`; earlier complete owned-file lint also passed.                                                                                                                                                                                                                                                                                                                         |
| `pnpm typecheck`                                                           | Passed on final application sources. `output/study-header-types-final.log`.                                                                                                                                                                                                                                                                                                                                            |
| `pnpm typecheck:e2e`                                                       | Passed on final browser sources. `output/study-header-browser-types-final.log`.                                                                                                                                                                                                                                                                                                                                        |
| Scoped Prettier                                                            | Source/test files and new phase/report use project formatting. Related domain-doc line endings were normalized without content edits; a surplus blank line in the related decision log was formatted. `output/study-header-format-verified.log`.                                                                                                                                                                       |
| `pnpm test:e2e` — connected study, integrated header and sharing, Chromium | Refreshed run: 27 passed, 2 failed solely on the spread-to-study one-pixel height shift. The measured base-height correction follows this run. All 15 connected-study and 6 sharing cases passed. `output/study-header-browser-3.log`.                                                                                                                                                                                 |
| `pnpm test:e2e` — integrated header, three engines                         | Chromium 8/8 and WebKit 8/8 passed. Firefox initially passed 6/8; two checks read 44 CSS pixels as 43.9999847 viewport pixels. Target checks now use HTML layout dimensions, while retaining the actual viewport hit-test and 44px floor. Fresh Firefox rerun: 8/8 passed in 1.4m. `output/study-header-cross-engine.log` and `output/study-header-firefox-final.log`. All 24 distinct engine/scenario cases verified. |
| `pnpm check`                                                               | Failed after 851.1s: formatting, one unit timeout and bundle budgets. 571 unit files passed, 1 failed; 4,127 tests passed and 1 timed out. Toolchain, build, application/browser typing, lint, all content/timing/type/motion validators and CSS utilities passed. `output/study-header-full-check.log`.                                                                                                               |
| `pnpm test:run src/app/content/mushafOfflineCache.test.ts`                 | All 8 tests passed in the isolated follow-up, 11.10s. No code, timeout or assertion changes. `output/study-header-cache-followup.log`.                                                                                                                                                                                                                                                                                 |
| `pnpm build:pages`                                                         | Vite/PWA compilation completed; budget gate failed. Total 12,803,004 bytes exceeds 12,582,912; initial gzip 203,836 vs baseline 197,465; Home startup gzip 560,214 vs baseline 538,204. `output/study-header-pages.log`.                                                                                                                                                                                               |
| `git diff --check` — affected tracked sources/docs                         | Passed.                                                                                                                                                                                                                                                                                                                                                                                                                |

The complete gate's own build measured 12,805,697 total bytes, 203,805 initial gzip and 560,188 Home startup gzip. These are separate shared-checkout snapshots. Thresholds and baselines remain unchanged. The whole gate was not rerun after the final measured-height refinement and focused follow-ups; this is not an exact-commit release certification.

## Visual/manual evidence

[Actual screenshot gallery](../evidence/mushaf-integrated-study-header-2026-12-08/README.md) includes a dark Arabic Al-Fatiha Tafsir view with expanded English context, four desktop Translation palettes, a tablet sheet, a phone sheet and Arabic/English 320px/200% recovery. Inspected the Al-Fatiha composition, desktop reading, central rule and enlarged phone recovery. Captures use immutable fixture-production build 62522; Translation screenshots come from run `6052-750d1b15`. Earlier generated art remains a layout concept, not scripture or implementation evidence.

## Documentation updated

Architecture records the portal/state boundary and fitted geometry. Design and quality guidance record the shared header, continuous paper, protected mobile recovery and validation matrix. Decision log/index point to the bounded phase.

## Decisions recorded

The approved new desktop layout supersedes the prior rounded study card and body-owned title only. Keep all independent pending work and the existing local no-commit/no-push/no-deployment hold. Release notes are unchanged because nothing is published.

## Known limitations or remaining risks

The full checkout has independent release blockers, including exceeded bundle ceilings. The complete gate recorded nine formatting failures and one pre-existing offline-cache timeout under concurrent load. The cache suite passed its isolated follow-up. Owned sources/docs were formatted afterward; unrelated evidence/report formatting was preserved. Pages compilation completed, but its budget gate failed; budgets and baselines were not changed. Long secondary desktop source labels may shorten visually at small fitted widths; complete text remains accessible. Manual assistive-technology/device acceptance is separate.

## Out-of-scope findings

An early browser build read an unrelated Home component during a concurrent partial write. That file subsequently became complete without this phase editing it. An initial browser invocation accidentally selected the full inventory; it was stopped and replaced with explicit feature selections. Superseded browser runs were cancelled after preserving their failure logs. No target floors, budgets, coverage thresholds or timeouts were reduced. Firefox target measurement was corrected to CSS layout dimensions rather than imprecise viewport serialization; real-box pointer hit-testing remains required.

## Narrow study sheet follow-up

The 8 December narrow-sheet follow-up fixed a clipped English “Translation” label at 320px with 200% interface text. The mobile rule in `mushaf-study.css` gives the resource selector its own row beneath Close and Options. The enlarged cases in `e2e/mushaf-integrated-study-header.spec.ts` now check that the primary label fits. Run `47376-64587ab4` passed all six Arabic Wird and English Surah cases across Chromium, Firefox and WebKit in 1.2 minutes. The [screenshot gallery](../evidence/mushaf-integrated-study-header-2026-12-08/README.md#narrow-study-sheet-follow-up) includes the before and after views.

## Recommended next step

Review the actual responsive screenshots, complete independent checkout release remediation, and retain the publication hold until separately lifted.
