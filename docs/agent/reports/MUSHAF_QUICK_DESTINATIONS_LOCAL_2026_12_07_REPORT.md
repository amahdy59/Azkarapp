# Phase Report — Grouped Mushaf destinations, local 7 December 2026

## Objective

Implement the approved grouped-destination concept, a stable compact index frame and usable fixed chrome. Preserve reading/theme/content/state owners. Keep every change local: no commit, push or deployment.

## Scope completed

Go to replaces the former Page label and numeric-first composition. The default view has two continuation actions, nine explicitly page-based landmarks and six editable examples. Selecting a destination updates a visit-local preview; Go commits navigation through existing reader callbacks. Page entry and numeric browsing remain available, with source-data-based Surah/Ayah lookup, cancellation and truthful unavailable-page feedback.

The dialog retains its 62rem maximum width with one 36rem/80dvh desktop height for all tabs/editor. Short windows use available safe height. Header/tabs/footer wrap without independent scrollbars; the body scrolls. A ResizeObserver measures actual chrome pressure and enables one whole-frame recovery scroller only when chrome plus a usable target cannot fit. This preserves enlarged/short-window access without hiding controls. The inline panel's old minimum is removed so it cannot push the footer out of its frame.

Customization stages changes until Save; Cancel/Back/Escape recover the prior view/focus. Native checkbox/radio controls support search, a six-choice limit and optional keyboard reorder. Close/outside dismissal still closes the complete dialog. Ordered preferences pass through the existing App snapshot normalization, merge, reconciliation and both reader hosts, with invalid-ID rejection, legacy defaults, intentional empty lists, concurrent order/removal preservation and private-data reset.

## Files changed

- `src/app/mushafDestinations.ts`: bounded preference normalization, three numeral systems and arithmetic page landmarks.
- `src/app/content/mushafAyahDestination.ts`: cancellable canonical-page lookup within the selected Surah's existing page span.
- `src/app/components/MushafQuickDestinations.tsx`: grouped cards, staged editor and native Ayah form.
- `MushafNavigationModal.tsx`, `mushaf-navigation-modal.css`: preview/navigation composition, stable frame, chrome measurement, focus/recovery and responsive presentation.
- `MushafImmersiveReader.tsx`, `KhatmahReaderScreen.tsx`, `App.tsx`: compose existing reader and preference owners.
- `types.ts`, `state.ts`, `localSnapshotMerge.ts`: validated ordered shortcut preference, persistence/merge/reset boundaries.
- Arabic/English dictionaries: grouped destinations, Go to, editor, lookup and feedback copy.
- New destination/control/lookup unit suites; updated index/reader tests; isolated-suite registration for the mocked loader test.
- `e2e/mushaf-quick-destinations.spec.ts`: geometry, preview, customization, canonical lookup, persistence/offline, axe, keyboard and actual evidence.
- README, architecture/design/quality/decision/index guidance, phase, report and evidence gallery.

The checkout contains substantial independent pending work. This list describes this phase's edits rather than claiming ownership of complete shared-file diffs.

## Components added or modified

Added MushafQuickDestinations, MushafShortcutEditor and MushafAyahLookup. Modified the shared index and existing host compositions. No runtime dependency or new visual storage/network service.

## User-visible changes

- Named and grouped destinations reduce dependence on remembered page numbers.
- Page fractions are labelled as arithmetic page positions, distinct from hizb quarters.
- Six initial examples can be replaced, reordered or entirely removed and survive restart/offline use.
- Previewing, searching and editing do not move reading; direct page submission and explicit Go retain clear commit actions.
- All tabs and editor share a stable compact frame. Footer controls have no independent scrollbar.
- Canonical Ayah lookup opens the page containing the requested Ayah; source text/fonts remain unchanged.

## Accessibility work

Native tabs, buttons, summaries, radios, checkboxes, labels and status/error semantics; 44px product targets; independent selected check glyphs, ink focus and preserved theme/opaque-surface protections. Keyboard reorder avoids drag-only interaction. Back/Escape cancel an edit before closing the index; explicit Close still closes it. The body owns scrolling, with measured whole-frame recovery when enlarged chrome cannot fit. Tested geometry includes RTL/LTR, both reader hosts, desktop, portrait/landscape phone and 320px/200% text. Automated checks and browser keyboard journeys do not certify physical-device or assistive-technology acceptance.

## Tests added or updated

Preference defaults/invalid/empty/order/merge/concurrent/reset tests; nine page landmarks; canonical first-page lookup, invalid references, cancellation and Surah-only offline data; preview isolation; staged Save/Cancel and focus; shared-page Surah identity; localized Juz search and selection cap; localized Ayah validation/loading/failure. Existing reader, native page entry and localization checks remain intact. Browser checks retain geometry/hit testing, 17 defaults, all-30 desktop visibility, route outcomes, persistence/offline, axe and engine inventory.

## Commands run

| Command                                                                                 | Result                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial targeted units                                                                  | 141 passed, 7 failed due former labels/ambiguous newly composed controls; corrected explicit labels and expectations.                                                                                                                                                                                                                                                 |
| Corrected 9-suite units                                                                 | PASS, 155 tests.                                                                                                                                                                                                                                                                                                                                                      |
| State/default/concurrent/reset subset                                                   | PASS, 66 tests across 3 suites.                                                                                                                                                                                                                                                                                                                                       |
| Complete targeted 11-suite selection                                                    | PASS, 216 tests; `output/mushaf-quick-destinations-units-complete.log`.                                                                                                                                                                                                                                                                                               |
| Final shared-index unit rerun after chrome measurement and lookup cancellation recovery | PASS, 53 tests; `output/mushaf-quick-destinations-chrome-units.log`. Includes 52 tests overlapping the 216-test selection and one new cancellation regression.                                                                                                                                                                                                        |
| Initial Chromium destination browser selection                                          | 6 passed, 2 failed: distinct Surah opener and 320px/200% footer pressure. Both corrected.                                                                                                                                                                                                                                                                             |
| Corrected Chromium destination browser selection                                        | PASS, 9 cases including saved empty shortcuts after installed offline reload. `output/browser-runs/45780-9d8b44a4/report.json`.                                                                                                                                                                                                                                       |
| Broader regression matrix                                                               | 54 passed, 7 failed of 61: one short-landscape hit-test failure, corrected; six Windows/WebKit pointer-stability timeouts retained. `output/browser-runs/39060-6ed91359/report.json`.                                                                                                                                                                                 |
| Targeted reflow reproduction                                                            | PASS, 4 cases: original and new 844×390/320px-200% scenarios. Existing hit-testing/geometry assertions retained.                                                                                                                                                                                                                                                      |
| Final destination and reflow verification                                               | PASS, 30 cases: 12 Chromium, 9 Firefox, 9 WebKit; no skips, flakes or retries. `output/browser-runs/26392-27e26c52/report.json`.                                                                                                                                                                                                                                      |
| Final desktop all-30 Juz screenshot capture                                             | PASS, 1 Chromium case; `output/browser-runs/56752-2b868e04/report.json`.                                                                                                                                                                                                                                                                                              |
| App/browser TypeScript and scoped ESLint                                                | PASS, exit 0, after final chrome recovery; `output/mushaf-quick-destinations-types-complete.log`, `browser-types-complete.log`, `lint-complete.log` (same prefix).                                                                                                                                                                                                    |
| `pnpm check:serial`                                                                     | FAIL, exit 1 in 2230.5s: 10 unit files/tests failed; 555 files / 4061 tests passed; format flagged 40 files; bundle budget failed (12,775,544 total bytes, 203,723 initial-route gzip, 559,598 Home gzip). Build, app/browser types, lint, audio/timing validators, type scale, motion and CSS utility checks passed. `output/mushaf-quick-destinations-quality.log`. |
| `pnpm build:pages`                                                                      | FAIL, exit 1 after successful Vite/PWA compilation: total 12,772,441 bytes exceeds 12,582,912; initial route 203,754 gzip bytes is 3.2% above 197,465; Home startup 559,616 gzip bytes is 4.0% above 538,204. Budgets and baseline untouched. `output/mushaf-quick-destinations-pages.log`.                                                                           |
| Scoped source formatting                                                                | PASS, all 21 matched source/test files use Prettier style; `output/mushaf-quick-destinations-format.log`. Final source/docs/current evidence formatting and scoped whitespace also pass; see `output/mushaf-quick-destinations-doc-format.log`, `evidence-format.log` and `whitespace.log` (same prefix).                                                             |

The final WebKit journey uses real native Enter/Space activation to complement Chromium/Firefox pointer journeys. All original test assertion calls, geometry/hit tests, axe scans, outcomes, device scale and 90-second limits remain. This is additional keyboard evidence, not a claim that earlier pointer timeouts were a product performance fix. No forced clicks, retries, skips or complete-CI claims are introduced.

## Visual/manual evidence

[Actual application screenshots and measured geometry](../evidence/mushaf-quick-destinations-2026-12-07/README.md). Generated concepts are references only. Reviewed real 1440px Arabic desktop destinations and all-30 Juz, plus 390px Arabic phone destinations/editor. The desktop frame is 992×576 CSS px, with every Juz choice visible. Twenty-one engine/scenario geometry files show stable four-tab height, no independently overflowing chrome, 44px targets and successful visible-center hit tests. [Machine-readable verification](../evidence/mushaf-quick-destinations-2026-12-07/verification.json). Phone content remains vertically scrollable with a usable fixed footer; it is intentionally not shrunk to squeeze every secondary field onto one screen.

Exact final browser command:

```powershell
pnpm test:e2e e2e/mushaf-quick-destinations.spec.ts e2e/mushaf-index-layout.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=1 --grep 'grouped destinations|shortcut save|exact ayah|installed offline|desktop-chromium.*responsive index (844|320-ar-light)'
```

The 216-test command:

```powershell
pnpm test:run src/app/components/MushafQuickDestinations.test.tsx src/app/components/MushafNavigationModal.test.tsx src/app/content/mushafAyahDestination.test.ts src/app/mushafDestinations.test.ts src/app/state.test.ts src/app/state.concurrent.test.ts src/app/screens/KhatmahReaderScreen.test.tsx src/app/screens/ReaderScreen.mushafParity.test.tsx src/app/i18n/parity.test.ts src/app/i18n/keyIntegrity.test.ts src/test/isolatedSuites.test.ts --maxWorkers=1
```

After adding the pending-lookup cancellation recovery, `pnpm test:run src/app/components/MushafNavigationModal.test.tsx --maxWorkers=1` passed 53 tests. Opening Customize explicitly aborts lookup, clears its loading/error state and prevents a late result from becoming the navigation preview.

## Documentation updated

README, architecture, design system, quality checklist, decision log, agent index and [the approved phase](../phases/MUSHAF_QUICK_DESTINATIONS_LOCAL_2026_12_07.md). This phase supersedes per-tab content-sized height only; existing color, source and reader contracts remain.

## Decisions recorded

Seventeen default actions are an initial grouped design, not a universal UX count. Named examples imply no devotional ranking. Fractional landmarks are page arithmetic in this edition. Ordered shortcuts are user preferences; no Qur'anic text or religious division metadata is edited. Preserve all local publication holds.

## Known limitations or remaining risks

The whole-checkout gate remains red: 10 learning-source audit/immutable-evidence failures, formatting and bundle budgets. Its 40 formatting warnings included seven current shared-document/verification files and 28 earlier index palette captures; those were subsequently formatted, with only line-ending normalization needed in the six shared documents. Independent sharing/worship/Home evidence warnings remain untouched. The complete gate was not rerun after these scoped corrections; its long-running initial snapshot predates the final cancellation regression and documentation edits, so it is a checkpoint result, not an exact-final-snapshot pass. No receipt or complete-CI pass is claimed. Earlier Windows/WebKit pointer-stability timeouts are retained; physical Safari/Android and TalkBack/VoiceOver acceptance remain separate. Optional canonical page availability is required for Ayah lookup and failures do not move reading. Complete release CI has not been run and no release-readiness claim is made.

The ten failed unit suites are `scripts/audit-all-book-references.test.mjs`, `audit-book-translations.test.mjs`, `audit-current-book-readings.test.mjs`, `audit-learning-book-content.test.mjs`, `inventory-book-citations.test.mjs`, `learning-books.test.mjs`, `prepare-learning-source-notes.test.mjs`, `prepare-publication-review.test.mjs`, `source-english-editions.test.mjs` and `umrah-final-pdfs.test.mjs`. Failures compare immutable bytes/source evidence or stale review manifests. They are outside this index phase and were preserved without changing content or expectations.

Final app/browser types and scoped lint were rerun after cancellation recovery: `pnpm typecheck`, `pnpm typecheck:e2e`, and `pnpm exec eslint src/app/components/MushafNavigationModal.tsx src/app/components/MushafNavigationModal.test.tsx e2e/mushaf-quick-destinations.spec.ts --max-warnings 0` all returned exit 0. Scoped `git diff --check` returned exit 0. The earlier source-format pass covered 21 files; the explicit ignored UI stylesheet check also passed. No budgets, thresholds, inventory, hooks, dependencies or assertions were weakened.

## Out-of-scope findings

No reviewed content, source pages, prayer times, audio, router, database, theme values or deployment configuration changed for this phase. Independent pending work is preserved.

## Recommended next step

Owner review of fresh desktop/mobile screenshots and physical-device/assistive-technology checks, followed by a separately coordinated whole-checkout release-readiness decision. Keep changes local.
