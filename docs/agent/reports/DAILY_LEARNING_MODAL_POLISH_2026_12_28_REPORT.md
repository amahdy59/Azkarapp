# Phase Report — Daily learning modal presentation

## Objective

Apply the owner-approved visual refinement to Today’s Hadith and Weekly Story, then prepare local release validation without publication.

## Scope completed

Both modals use existing icon exports and shared protected sheets. Hadith adds a book emblem, collection and hadith number, a source-attributed authenticity badge, narration/translation panels and an explanation panel. Its reviewed wording is unchanged. Following the owner's explicit narrative continuation, Story now presents four original bilingual retellings under لطائف ورقائق, with three paragraphs per story, a rotation cue, distinct reflection panel and compact primary-source link. These replace the earlier brief Nawawi selections; the reviewed hadith corpus remains unchanged.

## Files changed

- `src/app/components/DailyHadithReading.tsx`
- `src/app/components/WeeklyStoryCard.tsx`
- `src/app/components/DailyLearningSection.tsx`
- `src/app/components/daily-learning-c.css`
- `src/app/i18n/dailyLearningC.ts`
- `src/app/components/DailyLearningSection.test.tsx`
- `e2e/daily-learning-c.spec.ts`
- `src/app/learning/weeklyStory.ts`, `weeklyStory.test.ts` and `weeklyStories.review.json`
- `docs/learning/stories/SOURCE_REVIEW_2026_12_28.md` and `docs/CONTENT_AUTHORING.md`
- This report and the bounded phase brief.

## Components added or modified

Modified the existing Hadith reading, Story card and shared modal presentation. No dependency or generated artwork added.

## User-visible changes

Readers encounter collection metadata and status before the reading, followed by a clearly separated explanation or application and compact source links. Long readings retain native scroll and an independently reachable close control.

## Accessibility work

Decorative icons are hidden from assistive technology. Source chips retain 44px targets, focus treatment and text labels. The existing protected sheet owns keyboard containment, Escape and opener focus restoration. Logical borders preserve RTL/LTR. Forced-colors borders retain visible boundaries. No complete accessibility certification is claimed.

## Tests added or updated

Added complete-story and opener-focus component assertions. Extended the existing browser suite with decorative-icon semantics, source badge, story geometry, focus recovery, screenshots and scoped axe scans.

## Commands run

Results are being finalized in `output/modal-release-validation/`.

| Command                                             | Result                            |
| --------------------------------------------------- | --------------------------------- |
| Frozen install with pnpm 11.19.0                    | Passed                            |
| Focused DailyLearningSection and weeklyStory Vitest | 2 files, 7 tests passed           |
| Focused formatting                                  | Passed                            |
| Production audit                                    | No known vulnerabilities          |
| Full quality, Pages and browser gates               | See final validation update below |

## Visual/manual evidence

Local Home preview at http://127.0.0.1:4173/#/home. Browser regression evidence is saved under its run report. Prior interactive browser permission denial prevents claiming a new manual visual inspection.

## Documentation updated

Bounded phase brief, this report, content-authoring register and story source review. The source comparison records Bukhari 2311, 3798, 3701 and 4418. Retellings are distinguished from verbatim hadith; source comparison does not claim independent scholarly certification.

## Decisions recorded

Owner explicitly holds release. Preserve shared pending Android, quiz, reminder and achievement work. Do not commit, push or deploy in this presentation pass.

## Known limitations or remaining risks

The shared checkout has 26 unpublished commits and one remote-only commit, plus independent pending changes. Release-note freshness requires reconciliation with the final assembled commit. Manual TalkBack/VoiceOver and native distribution acceptance remain separate. Earlier quiz behavior and storage changes are outside this visual slice.

## Out-of-scope findings

The affected-browser selector lists 2,288 Chromium cases across 247 files for the broader unpublished candidate. This phase runs feature-owned modal regressions and core smoke locally. Exact-commit CI is intentionally not triggered.

## Recommended next step

Review the local modal presentation, reconcile the assembled candidate and remaining gate failures, and obtain the owner’s subsequent release instruction before publication.

## Owner reader follow-up

Removed the duplicate inline difficult-word list from short surahs, retaining existing annotated-word controls and popovers. Moved the existing non-Qur’anic supporting benefit below the main Arabic zikr with muted small type and a modest gap. The reviewed source data contains Qur’an word mappings, but no ordinary-adhkar glossary mapping, so no new definitions or inferred matching were authored.

Changed `ReaderScreen.tsx` and added behavior assertions in `ReaderScreen.readingLanguage.test.tsx`. The focused reader-language and surah suites passed 23 tests across two files. These later changes invalidate treating the earlier running whole-checkout build as a final candidate receipt.

## Narrative continuation validation

- `pnpm exec vitest run src/app/components/DailyLearningSection.test.tsx src/app/learning/weeklyStory.test.ts`: 2 files, 7 tests passed against the narrative replacement.
- Focused ESLint and Prettier checks passed; `git diff --check` passed.
- The whole-checkout quality run has reported successful toolchain, build, TypeScript, browser-test TypeScript and lint stages. It is not a final snapshot receipt: reader, story and documentation changes occurred while that run was executing.
- Final `pnpm build:pages` compiled successfully, then failed the unchanged bundle ceilings: output 13,929,581 bytes against 13,893,632; CSS gzip 28,688 against 28,672. No ceiling or baseline was raised. This remains a release blocker for the assembled checkout.
- The earlier feature browser run failed all 6 cases; the core smoke run also has navigation and offline failures. A fresh single-worker feature run is recorded in `output/modal-release-validation/browser-final.log`. Kernel logs confirm repeated `chrome-headless-shell` segmentation faults at the time of these runs, including the fresh run. Browser failures are not waived or reported as passes, and no visual verification is claimed.
- Frozen installation passed; production dependency audit reported no known vulnerabilities.
- Home dev preview returned HTTP 200 at `http://127.0.0.1:4173/#/home`. No commit, push or deployment was performed.

Recommended next step: owner local validation of the narrative content and presentation, then a bounded investigation of the renderer crashes and assembled-candidate bundle growth before a clean final release gate.

Core smoke completion: `pnpm test:e2e:fast` exited 1 after 17.3 minutes: 21 failed, 7 passed. Retained failures include renderer crashes, navigation/settings timeouts and offline checks. This is a failed gate, not a waiver. The final feature run and whole-checkout quality run were still pending when this local review report was handed back.
