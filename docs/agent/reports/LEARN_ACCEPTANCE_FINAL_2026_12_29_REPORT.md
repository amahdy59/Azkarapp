# Phase Report — Learn reader visual consistency and worship media polish

The [semantic-list acceptance continuation](LEARN_SEMANTIC_LIST_ACCEPTANCE_2026_12_29_REPORT.md) records the later source-row list correction, lesson-frame evidence and current verification status. Results below describe the earlier compact-card checkpoint.

## Objective

Finish the isolated Learn acceptance work with compact, consistent cards and reader chrome across the books, Daily Hadith, Wudu and Salat. Preserve source text, source identities, existing artwork and the current release boundary.

## Scope completed

- Tightened book reader page padding, page marker rhythm, passage card spacing and shared reader footer navigation.
- Kept page headings plain and removed decorative heading ornaments and extra separator treatment.
- Made the Learn header sticky with its subtitle in the page flow.
- Kept Daily Hadith as a dedicated page and the primary Learn action. Added a compact reading card with source and grade badges and shared Copy and Share pills.
- Reused the existing CollectionShareModal for book passages and Daily Hadith. Passage sharing keeps complete reviewed text, explicit source references and canonical reader links.
- Removed the redundant full Umrah reader guide banner while preserving the source content and reader navigation.
- Added shared learning typography roles for Arabic, English, recitation, headings and supporting text.
- Tightened Wudu and Salat lesson spacing and aligned media controls into one compact card row with stable image geometry, keyboard navigation and existing expand behavior.
- Applied the shared treatment to all books and worship lessons through shared styles rather than book-specific content changes.
- Added `IslamicContentCard` as the shared semantic card primitive and used its compact, reading, and media variants in book passages, Daily Hadith, Wudu, and Salat.
- Added regression coverage for Daily Hadith primary navigation, stable item selection across midnight, offline loading, source identity, share studio recovery, sticky Learn header, 200% text sizing, page controls, Wudu and Salat media controls, and forced-colors fallbacks.

## Files changed

Primary areas are `src/app/screens/LearnScreen.tsx`, `src/app/screens/DailyHadithScreen.tsx`, `src/app/screens/LearningReaderScreen.tsx`, `src/app/components/DailyHadithReading.tsx`, `src/app/components/WorshipLessonScene.tsx` styles, `src/app/screens/learn.css`, the shared learning card/type styles, and the affected browser and unit suites.

## Accessibility work

- Preserved semantic headings and named reading regions.
- Preserved 44px interaction targets and visible focus rings.
- Checked RTL and LTR flows, 200% text sizing, reduced motion, forced-colors and narrow overflow.
- Verified keyboard recovery after share studio dismissal and image lightbox dismissal.
- Ran axe checks through the affected browser suites.

Automated checks do not certify physical assistive-technology use. A manual screen-reader pass remains a release acceptance task.

## Tests and gates

| Command                                                                                                                                                                                                        | Result                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm exec vitest run src/app/learning/passageShare.test.ts src/app/share/collectionShareCard.test.ts src/app/components/DailyLearningSection.test.tsx src/app/learning/readingPages.test.ts --coverage=false` | PASS, 4 files and 48 tests                                                                                                           |
| `pnpm test:e2e e2e/worship-ux-refinement.spec.ts --project=desktop-chromium --workers=1`                                                                                                                       | PASS, 5 tests                                                                                                                        |
| Focused cross-browser matrix for book reader, Daily Hadith and worship reader                                                                                                                                  | PASS, 45 tests across Chromium, Firefox and mobile WebKit                                                                            |
| `pnpm check` after the final compact spacing pass                                                                                                                                                              | Unit suite, coverage, build, lint, format and validation stages passed; concurrent bundle stage observed a transient total-size race |
| `pnpm build:pages` after the final source changes                                                                                                                                                              | PASS, home startup bundle 584,789 gzip bytes and bundle budget passed                                                                |
| Live share preview check on `http://127.0.0.1:5187`                                                                                                                                                            | PASS, existing share studio opened and rendered a preview image                                                                      |
| `git diff --check`                                                                                                                                                                                             | PASS                                                                                                                                 |

## Visual evidence

Latest evidence is under [compact card evidence](/tmp/wa-zaker-phase2/docs/agent/evidence/learn-compact-card-2026-12-29/). It includes book, Daily Hadith, Wudu and Salat captures plus geometry notes.

## Source and release integrity

Reviewed religious content, source packs, references, repetition counts, artwork identities, state contracts and release notes were not changed. The learning i18n source hash remains `699030f01ce4101a2a7cda4dab687aa1f42685101e92d0c0907e1793032efa81`, matching the original reviewed file. At this earlier checkpoint, main was at `e41a25c4a12d8939b2e42778393f7e1efe6b9825`; subsequent independent release work is outside this phase. No push, deployment or merge was performed by the Learn acceptance work.

## Known limitations

- Physical screen-reader and real-device touch acceptance still need manual review.
- The local preview depends on the isolated worktree's existing dependency symlink.
- Browser processes from earlier long-running checks were cleared before final live evidence to avoid resource-related tab crashes.

## Recommended next phase

Run the manual RTL/LTR screen-reader and touch pass on the local link. Review the compact desktop card density with product owners, then assemble a clean release worktree and run the exact-commit release matrix when this isolated branch is approved.
