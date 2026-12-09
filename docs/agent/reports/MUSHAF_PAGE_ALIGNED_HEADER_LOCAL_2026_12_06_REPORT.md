# Phase Report — Page-aligned Mushaf header

## Objective

Implement the owner-approved concept locally: surah over the physical right page, juz over the physical left page, and one combined group over a single page. No commit, push or deployment.

## Scope completed

Both reader hosts reuse the shared header. Actual rendered page bounds supply header track width, offset and gap through the existing ResizeObserver boundary. Fonts, pages, toolbar state and header/action size changes update the anchors. Colliding enlarged edge actions recover a second row without remounting native selector buttons. Single-page selectors share one joined surface while retaining direct Surah/Juz index actions.

## Files changed

- `src/app/components/MushafReadingChrome.tsx`
- `src/app/components/MushafPageViewer.tsx`
- `src/app/components/mushaf-reading-chrome.css`
- `src/app/components/mushafHeaderGeometry.ts` and its test
- `e2e/mushaf-approved-chrome.spec.ts`, `e2e/mushaf-page-navigation.spec.ts`
- Architecture, design, quality, decision log/index, scoped phase and this report/evidence.

## Components added or modified

MushafDesktopHeader location group; shared viewer measurement boundary; pure presentation geometry helper. No dependencies, persisted fields or remote services.

## User-visible changes

Spread identity follows each source-page center independently of toolbar width. Single-page identity forms a centered joined group. Existing phone/tablet combined controls remain available.

## Accessibility work

Native selector actions, names, DOM identity, keyboard/focus recovery and 44px targets remain. Enlarged labels wrap; edge-action collisions can recover another header row. Canonical scripture and fifteen-line fitting remain untouched. Automated evidence is separate from independent assistive-technology acceptance.

## Tests added or updated

Unit geometry test covers physical page order, single/spread and edge-action recovery. Browser tests measure each selector against its actual page center (one CSS px tolerance), including floating/collapsed/docked tools, both hosts and languages. Earlier whole-header assertions now reflect the approved page anchor instead.

## Commands run

| Command                             | Result                                                                                                                                                                                                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused reader/chrome unit tests    | PASS: 41 tests                                                                                                                                                                                                                                            |
| Geometry unit test                  | PASS: 1 test                                                                                                                                                                                                                                              |
| `pnpm typecheck`                    | PASS                                                                                                                                                                                                                                                      |
| Focused ESLint                      | PASS                                                                                                                                                                                                                                                      |
| Chromium navigation/alignment suite | PASS: 8 cases; `output/browser-runs/53368-dd2e7341`                                                                                                                                                                                                       |
| Three-engine approved chrome suite  | Completed alignment portions pass. Broader suite retains unrelated exact toolbar-height failures (44px expected versus 45.19px) and contended WebKit timeouts. Original traces are retained in output/browser-runs/8948-e3894a5b.                         |
| `pnpm check`                        | Not green: app types/build and content/timing/motion checks pass; browser typing fails on independent optional rows errors in sharing-glossary-footer.spec.ts. Stopped this task’s remaining stale gate after recording that blocker; no full-pass claim. |

## Visual/manual evidence

[Spread screenshot](../evidence/page-aligned-header-2026-12-06/spread-ar.png) and [single-page screenshot](../evidence/page-aligned-header-2026-12-06/single-page.png) are actual app captures, not concept images. The spread was inspected locally against the approved concept.

## Documentation updated

Architecture, design system, quality checklist, owner decisions/index and `MUSHAF_PAGE_ALIGNED_HEADER_LOCAL_2026_12_06.md` record the approved supersession of whole-header centering for ordinary Mushaf location controls.

## Decisions recorded

Owner-approved depicted right-surah/left-juz spread and combined single-page identity; repeated no-push hold. Audio header and unrelated enlargement contracts are outside this change.

## Known limitations or remaining risks

Shared checkout contains independent ongoing edits. The full gate is not green; retain independent failures without weakening tests or budgets. Physical-device and assistive-technology review remain separate.

## Out-of-scope findings

No scripture, content, offline state, stored progress, audio or deployment changes.

## Recommended next step

Review actual screenshots. Keep publication held until a later owner instruction.
