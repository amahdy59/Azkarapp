# Phase Report — Mobile and tablet Mushaf header symmetry

## Objective

Balance mobile daily progress with the adjacent selector and keep tablet Tafsir identity together in the existing header row.

## Scope completed

Daily progress receives a 40px tonal rounded face matching the location control within a 44px action. The thin track is placed at the header's lower edge without changing the header or Mushaf page position. The protected study sheet uses a content-sized centered resource/reference group with an 8px gap. Equal Close/Options slots, fixed 56px study chrome and narrow reference hiding remain intact.

## Files changed

- `src/app/components/mushaf-reading-chrome.css`: only the compact progress surface rules in this phase; independent prior edits remain.
- `src/app/components/mushaf-study.css`: only the sheet capsule width, gap and resource width in this phase.
- `e2e/mushaf-phone-header.spec.ts`: matching progress/selector surface assertions.
- `e2e/mushaf-study-header-reflow.spec.ts`: Arabic tablet and 600px boundary scenarios, adjacency and centering assertions.
- `docs/DESIGN_SYSTEM.md`, `docs/agent/INDEX.md`, scoped phase brief and this report.

## Components added or modified

Presentation of existing MushafDailyProgress and MushafStudyPanel; no new runtime component, dependency or state owner.

## User-visible changes

The count/check has a quiet highlighted face matching nearby controls at the same visible height. The progress line sits at the header edge. Tablet surah/ayah context stays directly beside the resource selector, with the combined identity centered between the outer actions.

## Accessibility work

Retained native actions, localized progress semantics, 44px targets, fixed header geometry, protected menus and keyboard focus return. Added native forced-color outline and ButtonFace recovery for the progress face. No religious text or source metadata changed. Human assistive-technology and physical-device acceptance remain separate from automated checks.

## Tests added or updated

Existing bilingual phone tests check matching background/radius, equal visible heights and progress-track alignment to the header edge. Existing study reflow tests additionally check the centered reference/selector group with a 4–12px measured gap and equal vertical centers at tablet widths. Existing fixed-height, no-overlap, hit-testing, target, protected-menu and focus-recovery assertions remain intact across both resource modes.

## Commands run

| Command                                                                                                      | Result                   |
| ------------------------------------------------------------------------------------------------------------ | ------------------------ |
| `pnpm test:run src/app/components/MushafDailyProgress.test.tsx src/app/components/MushafStudyPanel.test.tsx` | PASS: 2 files, 13 tests. |
| `pnpm exec eslint e2e/mushaf-phone-header.spec.ts e2e/mushaf-study-header-reflow.spec.ts --max-warnings 0`   | PASS.                    |
| `pnpm typecheck:e2e`                                                                                         | PASS.                    |
| Focused three-engine phone/study browser sweep                                                               | PASS: 51 cases.          |
| `pnpm check`                                                                                                 | FAIL: see below.         |

## Visual/manual evidence

Actual browser captures are written under `output/playwright/header-symmetry/`. Inspected the final Arabic 390px phone, Arabic 834px Tafsir and English 600px translation captures: matching count surface, centered adjacent resource/reference and compact fixed header are visible. Full run reports retain engine-specific screenshots and traces.

## Documentation updated

Design-system header grouping contract, agent index, bounded phase brief and this report.

## Decisions recorded

The owner requests a mobile progress highlight and adjacent tablet reference. Plain read-only context remains semantically distinct from the resource dropdown. The header gains no extra row.

## Known limitations or remaining risks

The checkout contains substantial independent tracked/untracked work. This phase does not claim those changes are release-ready. The complete local gate is red; no commit, push or deployment was made.

## Out-of-scope findings

None changed. Scripture, page fitting, audio, offline acquisition, progress recording, storage and synchronization owners remain intact.

## Recommended next step

Review the actual phone/tablet captures. Complete the broader release checkpoint only after the whole-checkout gates succeed; preserve independent pending work.

## Final verification results

- Focused browser command: `pnpm test:e2e e2e/mushaf-phone-header.spec.ts e2e/mushaf-study-header-reflow.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2` — **51 passed**. All phone, tablet, desktop and 320px/200% cases passed across Chromium, Firefox and WebKit. The two wider WebKit cases that timed out in the earlier sweep passed in this final run, although resource contention made the study file slow.
- Browser report: `output/browser-runs/26504-e7837aed/report.json`. Actual final captures: `output/playwright/header-symmetry/phone-ar-390.png`, `study-ar-834-tafsir.png`, `study-en-600-translation.png` and the remaining locale/breakpoint images in that directory.
- `pnpm check` — **FAIL** on whole-checkout formatting and total bundle budget. Its unit tests and all other completed stages passed.
- Whole-checkout formatting failed in seven independently modified phase reports: MUSHAF_ARROW_SURFACE_CORRECTION, MUSHAF_COMPACT_TOOLBAR, MUSHAF_FIXED_HEADER_LOCAL, MUSHAF_FRAME_CONSISTENCY_LOCAL, MUSHAF_MOBILE_PROGRESS_SPACE, MUSHAF_UNIFIED_SHARE and TAFSIR_COLOR_SCROLL_EDGE (all dated 2026_12_09). These were preserved.
- Bundle budget failed: total **12,976,008 bytes**, limit **12,582,912 bytes**, excess **393,096 bytes**. Ceilings were preserved.
- Whole-checkout toolchain, production build, application typing, browser test typing, lint, audio manifest, Quran/listening/owner/provider timing validation, type scale, motion rules and CSS utilities passed.
- The first focused sweep exposed a real progress-surface tint mismatch. It was stopped, the CSS was corrected to the shared reading-ink 7% mix, and the final sweep above verified every phone case. No assertion was weakened.
- Documentation formatting was corrected only in this phase's design/index/report files. The focused final formatting command is recorded separately below.

The bounded mobile/tablet visual objective is implemented and verified. Release readiness remains incomplete because of the independent whole-checkout formatting and bundle failures. Recommended next work is resolving those release blockers.

## Equal-height control follow-up — 9 December 2026

The owner requested equal visible control heights and a progress line at the header edge without moving the Mushaf. The compact selector and count now each use a 40px face within their native 44px actions, including at the 600px boundary. The line's absolute bottom offset places its lower edge within 1px of the header's lower edge. The header retains its existing flow size; the actual 390px capture shows the same page start. The bilingual phone geometry test now measures face heights and track alignment while retaining target and hit-testing checks.

Focused validation: Arabic 390px Chromium passed after the initial change. The 600px correction passed Arabic and English in Chromium (2/2), Firefox (2/2) and WebKit (2/2). The initial wider phone sweep passed all 320/390/599px cases in Chromium and Firefox and the 320px WebKit case before it was stopped to correct the 600px boundary. All changed files passed focused Prettier. No complete release gate was rerun because the independent blockers above remain unresolved. No commit, push or deployment occurred.

## Full-width compact progress track follow-up — 9 December 2026

The owner asked to refine the phone/tablet progress bar. The 3px track now spans the compact header between equal 16px side insets at its lower edge. The plan count stays beside the location selector in a matched tonal face. Anchoring the track to the existing header frame and clearing the old count offset preserves the single row, 44px actions and Mushaf page start. The progress value, direction, completion check and plan dialog remain owned by the existing component.

The bilingual phone geometry spec now measures both track insets and the lower edge; the tablet progress spec measures the same at 834px and 900px. The first run found the inherited full-width utility causing right overflow; explicit automatic width fixed that. The next run exposed a stale background assertion and an older negative offset on the action; the assertion now measures its actual visible pseudo-element face and the offset is cleared for mobile.

Final focused results: `pnpm test:e2e e2e/mushaf-phone-header.spec.ts --project=desktop-chromium` passed 8/8 (Arabic and English at 320, 390, 599 and 600px). `pnpm test:e2e e2e/mushaf-header-progress.spec.ts --project=desktop-chromium --grep 'compact daily progress (en-834|en-900)'` passed 2/2 after the inset assertions were added. The corresponding Arabic/English 320px tests at 200% text passed 2/2. Focused ESLint, `pnpm typecheck:e2e` and focused Prettier for the CSS, browser specs, phase brief and report passed. The shared `docs/DESIGN_SYSTEM.md` still fails its formatting check in the concurrently modified checkout. Actual captures: `output/playwright/header-symmetry/phone-ar-390.png` and `docs/agent/evidence/mushaf-toolbar-finish-2026-12-09/en-834-1.png`. Both were visually inspected. Full release gates were not rerun; the previously reported whole-checkout blockers remain. No commit, push or deployment occurred.
