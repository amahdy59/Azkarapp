# Phase Report — Compact desktop worship lessons, 7 December 2026

## Objective

Correct the owner's desktop step-selection scroll defect and reduce unnecessary visual space while preserving readable Arabic/English content, complete teaching imagery, accessible controls and the prior always-visible recitation requirement.

## Scope completed

The existing bounded worship phase now distinguishes direct progress selection from sequential instruction navigation. Direct selection keeps focus on the selected step and does not reposition an already visible progress strip. Next/Previous/Return recover the progress strip together with the instruction, rather than aligning only the heading and hiding the controls above it. Phone behavior retains heading focus and native scrolling.

Desktop layout uses tighter grid/paragraph spacing, a slightly wider reading column and bounded full-frame images. Short Arabic recitations and listening controls share a row where their intrinsic widths fit; longer content wraps normally. No reading or sacred-text font size is reduced.

## Files changed

`worshipScroll.ts` and its unit coverage; `WorshipCurriculumScreen.tsx`; desktop rules in `worship-curriculum.css`, `worship-scene.css` and `worship-supplication.css`; new `e2e/worship-desktop-compact.spec.ts`; the existing phase brief and relevant design/architecture/quality/decision/index documentation. Independent pending changes are preserved.

## Components added or modified

Existing `CurriculumLesson` navigation orchestration and pane-local focus utility; existing image/recitation/grid presentation. No new runtime component, dependency, persistence record, religious content, source record or image asset is introduced.

## User-visible changes

- Pointer and keyboard progress selection retain the selected item, focus and visible progress context.
- Deliberate sequential navigation restores the desktop stepper alongside the new instruction; it affects only the owning pane.
- The desktop image preview is capped at 34% viewport height / 18rem with complete `object-fit: contain` framing and the existing enlargement action.
- Tighter reading gaps and a narrower image column reduce vertical space. The image column has a definite width, preventing intrinsic-size containment from collapsing its preview/caption.
- Short Arabic recitation/audio content can share one compact row; all recitations remain visibly rendered, with normal long/enlarged-content recovery.

## Accessibility work

Native step buttons and current-step semantics, pointer/keyboard focus retention, at least 44px targets, pane/document isolation, complete source text and image descriptions, visible recitations, protected overlays, RTL/LTR and reduced-motion/contrast behavior are retained. Enlarged and short-window layouts continue to scroll rather than clip text. Automated checks do not establish physical-device assistive-technology certification.

## Tests added or updated

Unit coverage distinguishes visible/offscreen/hidden progress and checks selected-button focus, no unnecessary pane movement, recovery clearance and unchanged ancestor/document scrolling. New browser cases cover both guides in Arabic/English, ordinary desktop, a 1855×871 / 150% comparison, a shorter desktop and 200% text. Assertions include repeated pointer/keyboard selection, stepper visibility, Next/Previous recovery, definite image width, complete image framing, viewport bounds, ordinary first-step action access, preserved reading sizes, visible recitations, no horizontal overflow and axe scans.

## Commands run

| Check                                                   | Result                                                                                                                                                                                                                                                |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused screen/model/navigation/image/scroll unit group | **113 passed / 5 files**, 106.97s. An initial arithmetic expectation in the new recovery test was corrected from 168 to the measured 128; its pane/focus assertions remain intact.                                                                    |
| Application TypeScript                                  | Passed.                                                                                                                                                                                                                                               |
| Browser TypeScript                                      | Passed at initial regression checkpoint.                                                                                                                                                                                                              |
| Changed-file ESLint and formatting                      | Passed at initial checkpoint. Final browser verification is in progress.                                                                                                                                                                              |
| Initial desktop browser regression                      | Five cases exposed the image-column shrink-to-fit regression and consequent overflow/caption height. Corrected with definite column width and added direct width/bounds assertions; no assertion or size budget was removed.                          |
| Production-style isolated preview build                 | Initial build passed; corrected-layout rebuild and browser evidence are in progress.                                                                                                                                                                  |
| Complete repository gate                                | The preceding full run remains blocked by the shared-checkout lint/format/unit/source-evidence/bundle findings recorded in the original refinement report. It is not represented as passing or reused as a quality receipt for this changed snapshot. |

## Visual/manual evidence

The owner's attached 1855×871 desktop screenshot establishes the reported layout and navigation issue. Fresh actual-app screenshots are collected from the new browser regression in `output/playwright/worship-refinement/`; final evidence will be linked in the worship gallery. No generated image replaces actual application evidence or teaching assets.

## Documentation updated

The original bounded phase and this report record the authorized follow-up and verification limits. Final outcomes will update the linked decision/design/architecture/quality contracts and evidence gallery.

## Decisions recorded

The owner explicitly requests desktop compactness, progress-item visibility during selection and correction of similar glitches. Preserve all prior content/state/offline/source boundaries, always-visible Words to say and compact phone progress metadata. Work remains local; no commit, push or deployment.

## Known limitations or remaining risks

Final corrected-layout browser validation is in progress. Long/multiple recitations and enlarged text require natural vertical scrolling. Real-device screen-reader acceptance and the independent whole-checkout release/source-witness blockers remain open.

## Out-of-scope findings

The prior complete-gate failures and stale publication witness belong to their existing owners. No timeout, assertion, coverage or budget is weakened to conceal those issues.

## Recommended next step

Complete corrected desktop and phone regression evidence, then review the actual compact desktop screens. Keep publication separate until the independent full-checkout gates are resolved.
