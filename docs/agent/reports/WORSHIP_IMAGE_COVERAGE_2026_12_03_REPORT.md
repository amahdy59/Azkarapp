# Phase Report — Expand curriculum photograph coverage

## Objective

Incorporate as much useful supplied imagery as possible inside the curriculum, preserving accurate teaching and concise controls.

## Scope completed

Audited all 139 instructions against previously selected verified photographs. Added **51 source-bound placements across 29 lessons**, raising coverage from **28 to 79 of 139 instructions** (purification 20/37, prayer 59/102). All earlier placements remain intact. Sixty instructions retain no photograph because there is no direct selected-photo match without inventing unseen conditions, eligibility, diagnosis or timing. The coverage ledger explicitly accounts for every remaining instruction.

## Files changed

- `src/app/learning/readerArtwork.ts`: additive placements behind the existing review availability flag.
- New `readerArtworkCoverage.json`, `readerArtworkCoverage.test.ts`; update `readerArtworkPart2.test.ts` for the deliberate later reuse of hair-root detail and production withholding.
- New `e2e/reader-artwork-coverage.spec.ts`.
- New coverage ledger/review in `docs/learning/worship-artwork/`, phase, report, working index and screenshot gallery.

No new image bytes, remote requests to new services, uploads, generation, dependency, persisted-state schema or reviewed runtime/source-text change. Existing asset originals, copies, hashes, captions and public verification records are reused.

## Components added or modified

No presentation component change. `WorshipLessonScene` receives the expanded source-bound placements through the existing selector. Its single-image presentation, short localized choices, explicit retry and optional verified cache remain.

## User-visible changes

Photos appear in later lessons that explicitly repeat familiar actions: joining late, classifications, recovery, standing recitation, seated inability, night/Eid/eclipse prayer, recitation prostration, foot washing and private ghusl context. Newly illustrated instructions have one to three useful views; one full image is visible at a time. Every instruction/qualification/source remains available. Photos illustrate individual actions, not complete special-prayer counts or timing. Standing funeral context is reused; seated salam is not introduced into funeral prayer.

## Accessibility work

Reused native localized alt/captions, 44px controls, visible focus/pressed state, one-image presentation, complete text equivalence and anatomical direction. Browser checks exercise all new placements in RTL/LTR, 320px/200% Arabic and 390px English, keyboard view selection and focus, decoded images, target geometry, reflow and axe. No new button mode or image-counter clutter. Automated checks do not certify full accessibility, actual devices or human screen-reader acceptance.

## Tests added or updated

Coverage integrity tests assert every new instruction's exact text hash/source IDs and useful-purpose note; only empty prior placements may be filled; one to three known images have distinct localized labels. All 139 instructions and exact 79/60 coverage are accounted for. Earlier media tests continue validating originals/copies, immutable public proofs and prior placements. Production-disabled assertions cover new coverage examples while public covers remain. Browser cases inspect every new selected image, plus the existing new-batch offline ghusl reopening cases.

## Commands run

| Command                                                                                                                                                                                                                                           | Result                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coverage audit/preparation                                                                                                                                                                                                                        | 51 additions; 79 illustrated / 60 unillustrated instructions; 29 lessons extended.                                                                                                                      |
| `pnpm test:run src/app/learning/readerArtworkCoverage.test.ts src/app/learning/readerArtworkPart2.test.ts src/app/learning/readerArtwork.test.ts src/app/components/WorshipLessonScene.test.tsx src/app/screens/WorshipCurriculumScreen.test.tsx` | Exit 0; **97 passed / five files**, 16.03s (`coverage-unit.log`).                                                                                                                                       |
| `pnpm typecheck`                                                                                                                                                                                                                                  | Exit 0 (`coverage-type.log`).                                                                                                                                                                           |
| Scoped ESLint                                                                                                                                                                                                                                     | Exit 0 (`coverage-lint.log`).                                                                                                                                                                           |
| `pnpm build:pages`                                                                                                                                                                                                                                | Compile succeeds; unchanged output ceiling fails: **12,590,731 bytes > 12,582,912**, over by **7,819 bytes** (`coverage-build.log`). No limit/baseline change. Shared checkout remains release-blocked. |

Initial browser run was stopped after the new spec omitted the legacy `worshipArtwork.json` image metadata when building expected alt text. The test fixture was corrected to include the same four asset sources as runtime; application semantics/expectations were not weakened. Final browser results follow below. Detailed logs are under ignored `output/worship-part2-2026-12-03/`.

After adding explicit production-withholding assertions for W-D/3, P-E/0 and P-G/0, the two affected integrity suites pass again: **7 passed / two files**, 6.71s (`coverage-final-unit.log`), exit 0. The full 97-test passing result above remains the combined feature baseline.

The combined browser run exposes a pre-existing hash-navigation readiness race in the second-batch spec: after `page.goto`, Next may act on the prior ghusl lesson before React renders W-00. Both loop-based specs now await the requested `data-lesson` before interaction, keeping all exact text/asset expectations. The failing run is retained as evidence; targeted rerun follows without an application navigation change or ignored error.

### Final browser results

`E2E_PORT=4411 pnpm exec playwright test e2e/reader-artwork-coverage.spec.ts e2e/reader-artwork-part2.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **44 passed / one failed**, 9.2m (`coverage-browser-final.log`). All **36 new expansion cases** pass, covering every added image in both languages across the three engines. All three ghusl stopped-origin/offline cases pass. The single failure is the existing second-batch English Firefox startup/navigation race described above.

Waiting for each destination alone was insufficient: the initial `enter` also returned before the initial W-D lesson had mounted, allowing its startup navigation to supersede the first loop destination. The spec now awaits the initial W-D identity before beginning the destination loop as well. No application change, timeout increase or assertion weakening is used. The intermediate run (`coverage-route-ready.log`) reports four passes / two failures and is not presented as success.

`E2E_PORT=4413 pnpm exec playwright test e2e/reader-artwork-part2.spec.ts --grep 'part 2' --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **six passed (4.7m)**, exit 0 (`coverage-startup-ready.log`). Thus every affected case has passing evidence across the combined and focused runs; this is not a single clean 45-case execution. Final scoped ESLint, Prettier and whitespace checks pass. Selected English/Arabic screenshots were visually inspected. Full shared-checkout quality and deployment remain open as stated below.

## Visual/manual evidence

Actual decoded-image phone captures: `docs/agent/evidence/worship-image-coverage-2026-12-03/`. Selected screenshot examples cover latecomer actions, eclipse action details, seated inability and the ghusl dry-root warning in both languages.

## Documentation updated

[Coverage review](../../learning/worship-artwork/IMAGE_COVERAGE_EXPANSION_2026_12_03.md), exact placement/remaining-instruction ledger, scoped plan/report, working index and screenshot gallery. Historical review/selection records remain unchanged.

## Decisions recorded

The owner prioritizes maximum useful imagery. Reuse an already selected photograph in every directly relevant instruction; do not require a new photo for the same action. Individual poses do not determine special-prayer sequences/counts, qibla, travel eligibility or sensitive health conditions. Hair-root detail supports the explicit dry-root warning while retaining the caption that it does not demonstrate braids. Coverage is counted by illustrated instructions, not duplicated files.

## Known limitations or remaining risks

Sixty conceptual or unmatched instructions still need purposeful native graphics or exact new reference images. Independent religious/pose, learner, real-device and screen-reader acceptance remain separate. Review-only course gating remains intact. Full shared-checkout quality already has documented book/source/reader/progress failures; the failed production output ceiling also remains. No complete release, commit, push or activation is claimed, and no unrelated religious evidence or application code is altered to hide those failures.

## Out-of-scope findings

Shared checkout has independent audio, overlay, book/PDF and state edits. No broad refactor, source regeneration or workaround for their tests is part of this image-coverage phase.

## Recommended next step

Review the illustrated later lessons, then build native count/time/case graphics for the remaining conceptual instructions. Generate only the precise missing procedural views in the existing photo brief. Resolve full stable-checkout release gates before publication.
