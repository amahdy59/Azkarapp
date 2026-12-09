# Phase Report — Responsive Mushaf index, local 6–7 December 2026

## Objective

Implement the owner-approved index recommendations with careful mobile recovery while preserving the offline reader and source metadata. Keep all work local, uncommitted and unpublished.

## Scope completed

The existing index now adapts to available container width. Desktop Surahs use compact canonical cards; Juz uses selector/details panels on wide screens and stacked content below that width. Preview and reading location remain independent, with a destination-specific action. Phone integration remains inside the reader's existing tools.

## Files changed

- `src/app/components/MushafNavigationModal.tsx`: existing focus/Back/reader owners, local preview and scroll state, strict localized page input, search feedback, bookmark context and compact/desktop footer.
- `src/app/components/MushafJuzIndex.tsx`: presentation-only selector and verified Hizb/quarter details; preparation/navigation are parent callbacks.
- `src/app/components/mushaf-navigation-modal.css`: bounded responsive shell, container-driven grids, complete-label reflow, semantic colors/focus and narrow/short recovery.
- `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`: paired interface copy only.
- Colocated unit tests, `src/app/screens/ReaderScreen.mushafParity.test.tsx` and `e2e/mushaf-index-layout.spec.ts`; updated the superseded two-column desktop assertions in `e2e/mushaf-balanced-reader.spec.ts` while retaining content, focus, accessibility and navigation checks.
- README, architecture/design/quality contracts, decision log, working index, approved phase, this report and actual screenshot evidence.

These files already contain independent pending work. This list describes this phase's hunks; it does not claim ownership of the entire checkout diff.

## Components added or modified

Modified MushafNavigationModal and added MushafJuzIndex. Reused TabList, existing icons, Radix dialog, toolbar-panel ownership, semantic palettes and the existing page prefetch/navigation services. No dependency, persistence or synchronization schema changes.

## User-visible changes

- Wide Surah cards add columns while readable names/page tags remain intact. Search accepts Western, Arabic-Indic and Persian digits, announces results and gives useful empty/clear recovery.
- Selecting a Juz previews its authentic metadata and eight quarter phrases without moving reading. Current reading uses an outline/bookmark; selected preview uses a check/pressed state. Explicit Juz, Hizb and quarter actions navigate through the existing reader.
- Full phrases wrap. Stacked layouts provide an explicit details-focus shortcut; the phone keeps surviving reader bars and avoids repeating their location in its footer. At very large text, a shorter index heading/action leaves usable reading space.
- Page entry validates the complete localized integer, with an associated error and no silent clamping. Existing quick destinations and constrained page ranges remain supported.
- Saved page rows gain existing verified Surah context; page and verse bookmark owners remain unchanged.

## Accessibility work

Retained native buttons, shared tab semantics/RTL keyboard behavior, dialog focus trapping, Escape/Back and opener recovery. Modal titles use Radix-owned generated associations; the inline index keeps its own labelled heading. Keyboard focus outlines sit 2px outside filled controls and are verified using real Tab/Space input, including Firefox. Reading and preview cues do not rely on color. Full Arabic text is not ellipsized; quarter phrases identify Arabic language. Focus rings, 44px targets, opaque surfaces, enlarged/short-screen scroll recovery, forced colors and reduced-motion ownership are preserved. Forced-color choices explicitly pair system colors and inherited child text to avoid native backplates obscuring selected numerals. No new recurring motion.

Automated geometry, keyboard and axe evidence is separate from physical-device or assistive-technology certification.

## Tests added or updated

Focused units cover all 30 Juz / 60 Hizbs / 240 exact quarter phrases and destination metadata, independent preview/dismissal, explicit quarter/Hizb/Juz navigation, shared-page Surah identity, numeral variants, invalid page input, search recovery, bookmark navigation and per-tab scroll recovery. `surahInfo.ts` and all source content remain unchanged by this phase.

Browser scenarios cover 320px/short phones, 320px/200% text, normal phones, landscape, tablet and desktop in Arabic/English, solid/Glass/light/dark/Midnight. They check actual navigation/reload, canonical placement, full phrases, target geometry/hit testing, protected paint, empty/error states, keyboard recovery and axe. Existing phone reader/index and balanced-reader journeys are retained.

## Commands run

| Command                                                                                                                                                                                                                             | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline: `pnpm test:e2e e2e/mushaf-balanced-reader.spec.ts --project=desktop-chromium --grep 'wird-ar-1440'`                                                                                                                       | PASS, 1 test; baseline screenshot retained.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `pnpm test:run src/app/screens/ReaderScreen.mushafParity.test.tsx src/app/components/MushafNavigationModal.test.tsx src/app/content/surahInfo.test.ts src/app/i18n/parity.test.ts src/app/i18n/keyIntegrity.test.ts --maxWorkers=1` | PASS, 89 tests across 5 files, including locale-formatted page prefill, rejected out-of-Surah destinations and successful in-range navigation.                                                                                                                                                                                                                                                                                                                 |
| `pnpm typecheck`                                                                                                                                                                                                                    | Earlier corrected index/serial checks PASS. Latest whole-app check FAILS at concurrent `src/app/screens/HomeScreen.tsx:569:83`, TS18048 (`entry` possibly undefined). Home was not changed by this phase; see `output/mushaf-index-types-final.log`.                                                                                                                                                                                                           |
| `pnpm typecheck:e2e`                                                                                                                                                                                                                | PASS.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Focused ESLint, `--max-warnings 0`                                                                                                                                                                                                  | PASS.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Focused Prettier and `git diff --check`                                                                                                                                                                                             | PASS at the recorded checkpoint.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `pnpm build:pages`                                                                                                                                                                                                                  | Vite/PWA generation PASS; command FAIL at intact bundle budgets: total 12,719,850 > 12,582,912 bytes; initial route gzip 201,985 vs baseline 197,465; Home startup gzip 554,854 vs baseline 538,204. No budget/baseline changes.                                                                                                                                                                                                                               |
| `pnpm check` (intermediate changing checkout)                                                                                                                                                                                       | FAIL: a missing helper import introduced during this phase affected reader suites; corrected, with app typing and focused tests passing afterward. The run also reported worker/timeout failures and 14 formatting files outside this phase. Its totals were 11 failed / 546 passed files and 135 failed / 3,866 passed tests, with one unhandled error. This run is not a final release pass.                                                                 |
| `pnpm check:serial`                                                                                                                                                                                                                 | FAIL: unit inventory interrupted by a worker exit (198 passed files; 1,524 passed tests). One obsolete number-input attribute assertion was also reported; it is now replaced by actual range/navigation assertions and passes in the 89-test focused rerun. Build, app/browser typing, lint, all content/timing/motion/type-scale validators and CSS utility checks passed. Formatting and bundle budgets also failed; no release pass or receipt is claimed. |
| Final browser verification                                                                                                                                                                                                          | 29 distinct passing cases across Chromium, Firefox and WebKit from completed runs; see the retained verification inventory. The selected three-engine run had 22 passes and 2 WebKit timeouts; the unchanged assertions pass in an isolated 8/8 WebKit run. Final native keyboard focus, dialog naming and both phone-reader hosts pass 12/12 across the three engines. All 89 focused tests were rerun and pass after the final dialog naming correction.     |
| `pnpm format:check` (final)                                                                                                                                                                                                         | FAIL on 15 files outside this phase; all phase-owned files pass focused formatting. See `output/mushaf-index-format-final.log`.                                                                                                                                                                                                                                                                                                                                |
| `node scripts/check-css-utilities.mjs`                                                                                                                                                                                              | PASS after the Pages budget stage prevented its chained invocation.                                                                                                                                                                                                                                                                                                                                                                                            |

The strengthened reader-host range test rejects Arabic ٢٩٢ and ٣٠٥ without navigating, retains the labelled ٢٩٣–٣٠٤ bounds, and explicitly navigates to ٣٠٤. This replaces obsolete min/max DOM attributes after switching to text entry for three numeral systems.

Completed browser runs are `output/browser-runs/3436-69da8e95/report.json` (22 pass / 2 timeout), `46836-dde3ae23/report.json` (8/8 isolated WebKit) and `27772-18f85107/report.json` (2/2 final Chromium/Firefox forced-colors). Earlier broad capture was stopped to remove overlapping WebKit contention; it is not claimed as a complete passing run. No time limit was raised and no assertion was removed.

The final focus check initially found that programmatic focus after a pointer action does not request Firefox keyboard-focus paint. The test now uses actual Tab/Space input and retains its solid-ring/2px-separation assertions. Completed final run `output/browser-runs/14644-ec20c6a4/report.json` passes all 12 tests; the earlier focus-only run `49628-cf9858e2` (2 pass / 1 fail) remains in the verification history.

Initial failed checks and screenshots drove corrections to Hizb property identity, explicit dialog/compact heading names, smaller enlarged-text chrome and mobile reading space. No assertions, coverage, inventory or budget ceilings were weakened. The complete full-browser release matrix and production checks are not claimed under the publication hold.

## Visual/manual evidence

[Actual screenshot gallery](../evidence/mushaf-index-2026-12-06/README.md) and [durable verification inventory](../evidence/mushaf-index-2026-12-06/verification.json). Baseline is an actual desktop capture. Final evidence includes current/preview divergence, Surahs, quarter reading, page errors, empty bookmarks, tablet/landscape and enlarged text; inspect both layout and complete Arabic phrases.

## Documentation updated

README, architecture, design system, quality checklist, decision log, agent index and [the approved local phase](../phases/MUSHAF_INDEX_RESPONSIVE_LOCAL_2026_12_06.md).

## Decisions recorded

No commit, push or deployment. Preserve optional paper texture and every existing theme. Keep original religious/source data, reader page geometry, latest page-turn direction, page-aligned headers and independent pending work. Do not introduce universal search, silent tracking/history, bookmark mutation owners or a new density setting in this phase.

## Known limitations or remaining risks

The latest whole-app typecheck fails on concurrent `HomeScreen.tsx:569:83` (TS18048: entry possibly undefined); this unrelated file was not modified. The combined checkout also remains outside the existing bundle limits. The final serial gate recorded total output 12,723,000 > 12,582,912 bytes, initial-route gzip 201,951 vs 197,465 and Home startup gzip 554,839 vs 538,204. Its unit worker exited before completing the inventory, so the complete unit/coverage gate is NOT VERIFIED. The old page-range attribute assertion is repaired and passes targeted validation. The two report/gallery formatting findings have been corrected. The final full `pnpm format:check` still fails on 15 files outside this phase (including concurrent Home/prayer, learning/book and sharing evidence work); no phase-owned file is listed. Those unrelated files were not reformatted. Physical device, virtual-keyboard behavior and TalkBack/VoiceOver acceptance remain unverified by a human. A large-text/short screen intentionally scrolls rather than compressing authentic phrases or controls. Existing page-level location cannot identify a verse-level position inside a shared source page; no new precision is invented.

## Out-of-scope findings

Concurrent reader/audio/sharing/tooling work remains untouched outside this phase's hunks. No publication, remote account operations or religious-source reinterpretation was performed. Release notes are not rewritten for an unpublished local checkpoint.

## Recommended next step

Owner screenshot/device validation, then a separate coordinated release-readiness decision after the combined checkout's intact gates pass. Preserve the explicit no-push hold.
