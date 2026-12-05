# Phase Report — Reduce repeated curriculum imagery

## Objective

Reduce repetition and improve image quality, relevance and UX after the owner identifies repeated standing photos in one lesson.

## Scope completed

The owner's quality correction supersedes maximizing photographic coverage. Removed image placements from **34 instructions**, simplified **eight** other placements and retained **17 focused additive placements in 15 lessons**. Current photographic coverage is **45/139**, down from the historical 79. This reduction removes weak or repetitive illustration; it does not delete instructions. The source-bound curation ledger records all 42 changes.

## Files changed

- `src/app/learning/readerArtworkCoverage.json`: curated action-only placements.
- `readerArtworkCoverage.test.ts`, `readerArtworkPart2.test.ts`: exact curation/source/acceptance checks and no within-lesson repeats by asset path.
- New `e2e/reader-artwork-curation.spec.ts`: exact four-step latecomer regression.
- New curation ledger/review under `docs/learning/worship-artwork/`, phase/report, working index and screenshots.
- Earlier expansion review now explicitly identifies its 79 count as superseded history. Original expansion ledger remains unchanged.

## Components added or modified

No UI component, layout, state, dependency, image byte, upload or reviewed religious-content change. The existing scene receives fewer, more relevant placements through its existing selector. Legacy/basic guide and original foundational repeated-action demonstrations remain intact.

## User-visible changes

Joining late shows opening once and bowing once, with no image-choice rows. Completion/count instructions no longer repeat generic standing/sitting photographs. Ghusl roots appear once in the washing instruction; funeral context once in the introduction; eclipse poses once beside the first sequence. Generic standing, shower-room and hand-washing filler is removed from conceptual cases. Instructions without a useful photo show complete text in normal flow without empty image frames, new warnings or replacement controls. Existing source access and lesson maps remain.

## Accessibility work

No lost instructional text, conditions, source access or controls. Reused single-image presentation, alt/captions, focus, pressed state, keyboard Next / Previous, normal vertical flow, anatomical direction and optional verified image caching. Browser checks cover 320px/200% Arabic, English phone, focus after instruction changes, absence of image selectors/filler in P-E, distinct images, reflow and axe. Human assistive-technology, physical-device and independent pose/teaching acceptance remain separate.

## Tests added or updated

Curated integrity tests verify exact text/source identities and before/after placement lists. A new invariant compares **asset paths**, including aliases, against all other images in each affected lesson. All retained additive photographs must be unique within their lesson. Existing source/master/WebP/public verification tests are retained. P-E browser checks explicitly require one distinct image on each of the first two instructions and no scene/selector on the last two, including backwards navigation. The retained-coverage matrix and existing part-two/offline matrix run alongside this.

## Commands run

| Command            | Result                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Curation inventory | 42 changed placements; 34 now text/map only; 17 additive placements retained in 15 lessons; 45 illustrated instructions.                                                               |
| `pnpm typecheck`   | Exit 0 (`curation-types.log`).                                                                                                                                                         |
| Scoped ESLint      | Exit 0 (`curation-lint.log`).                                                                                                                                                          |
| `pnpm build:pages` | Production compiles; unchanged budget fails: **12,590,725 bytes > 12,582,912**, over by **7,813 bytes** (`curation-build.log`). No threshold/baseline change; release remains blocked. |

The first targeted unit run reports a mistaken expected lesson count of 16 rather than the curated 15; the expected inventory was corrected to the actual reviewed selection. This is not a relaxed repetition or content assertion. Final targeted unit and browser results are recorded below after completion. Logs use `output/worship-part2-2026-12-03/curation-*.log`.

Final targeted command: `pnpm test:run src/app/learning/readerArtworkCoverage.test.ts src/app/learning/readerArtworkPart2.test.ts src/app/learning/readerArtwork.test.ts src/app/components/WorshipLessonScene.test.tsx src/app/screens/WorshipCurriculumScreen.test.tsx`: **98 passed / five files**, 40.84s, exit 0 (`curation-unit-final.log`). Scoped Prettier and `git diff --check` exit 0. Typecheck and ESLint above also pass. No complete full-repository quality pass is claimed; prior independent failures and the observed bundle failure remain.

Final browser command: `E2E_PORT=4418 pnpm exec playwright test e2e/reader-artwork-curation.spec.ts e2e/reader-artwork-coverage.spec.ts e2e/reader-artwork-part2.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **33 passed (4.6m)**, exit 0 (`curation-browser.log`). This is a clean combined run across all three engines. It covers all retained additive views, exact P-E image absence/distinction, backwards navigation/focus, RTL/LTR/enlarged reflow, axe and ghusl reopening through the service worker after stopping the origin. All six latecomer captures were visually inspected; the enlarged captures show one viewport of the full native scroll.

## Visual/manual evidence

Actual decoded-image phone captures: `docs/agent/evidence/worship-image-curation-2026-12-03/`. The latecomer sequence shows the bowing photo once followed by compact text-only completion steps. Enlarged Arabic remains in normal scrolling flow. Screenshots are browser evidence, not device/AT or religious acceptance.

## Documentation updated

Current curation review, exact before/after/hash-bound ledger, earlier review supersession notice, working index, phase/report and screenshot gallery. Religious instruction/source files and historical asset/expansion ledgers remain unchanged.

## Decisions recorded

The owner wants fewer repetitions with higher relevance. Meaningful teaching takes priority over image counts. Keep one useful placement for each added image within a lesson; do not rotate to a different photograph just to hide repetition. Original foundational teaching may show truly repeated procedural actions. Reuse across separate lessons is appropriate when the action itself is the subject.

## Known limitations or remaining risks

This curation improves relevance and reduces clutter; it does not complete the native diagram system, missing procedural-photo requests or independent acceptance. Most rule/count/case concepts benefit from exact native maps rather than generic poses. Shared checkout retains the previously reported source/reader/progress/format failures and the output budget remains above its limit. No full stable-checkout gate, commit, push, production activation or deployment is claimed. No unrelated evidence, source hash, test threshold or budget is changed to manufacture success.

## Out-of-scope findings

Independent audio, overlay, book/PDF, state and release work remains outside this scoped image correction.

## Recommended next step

Review the shorter latecomer lesson and apply the same relevance standard to future artwork. Build source-bound count/case diagrams where a repeated photograph previously filled space, and resolve the intact release gates before publication.
