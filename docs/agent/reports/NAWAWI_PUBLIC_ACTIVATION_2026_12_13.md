# Phase Report — Public Forty Hadith activation

## Objective

Activate the owner-reviewed Forty Hadith reader in ordinary production and verify publication.

## Scope completed

Prepared a focused checkout from origin/main at 50e36257. Applied the reader implementation and required shared controls from the private UX review worktree. Enabled the ordinary Learn entry and direct /learn/nawawi route. Added a production route regression with development and review flags disabled. Recorded the owner's explicit public activation approval and replaced the bilingual release notes.

## Files changed

The change includes Nawawi screen, styles, components, i18n, reviewed data and timing packs, source/audio evidence, Learn entry, route and learning-state normalization, shared picker and sharing props, audio controls and timeline, and the feature browser runner.

## Components added or modified

NawawiScreen, NawawiIndex, NawawiPlayer, NawawiVocabulary, NawawiPassageText, NawawiLanguageSwitch, ReaderControlPopover, AudioTimeline, AudioTransportControls, SelectField, CollectionShareModal and LearnScreen.

## User-visible changes

Learn opens all 42 numbered readings with Arabic/English text, vocabulary, explanations, benefits and sources. Readers can bookmark, resume, choose recordings and playback speed, and use the accepted estimated timing highlights.

## Accessibility work

Reuses semantic language switches, protected portalled controls, labeled playback and native disclosures. The reader browser suite covers Arabic/English, responsive enlarged text, keyboard and axe scans. Owner-reported acceptance is recorded in the decision log.

## Tests added or updated

Production route round-trip with both review and development flags disabled. Imported the existing source/state/timing unit tests and 24-case reader browser suite.

## Commands run

- Frozen dependency installation succeeded.
- Application TypeScript checking passed.
- Focused Hadith and routing tests passed, 29 tests across two files.
- Production build and existing bundle budgets passed.
- The full combined gate records its complete stage results in `output/nawawi-release-check.log`.
- All 24 reader browser cases passed in 2.1 minutes.
- All 28 fast browser smoke cases passed in 2.9 minutes.
- The Pages production build passed.

## Visual/manual evidence

Reader browser suite captures responsive screenshots. Logs are retained under output/nawawi-* in this checkout.

## Documentation updated

Owner activation approval in DECISION_LOG.md, source mapping/audio evidence, this report, and current bilingual release notes.

## Decisions recorded

The owner reviewed the retained acceptance requirements and explicitly authorized public activation. Acceptance is recorded as owner-reported review. The release checkout contains the reader and its required dependencies, preserving the separate concurrent UX integration worktree.

## Known limitations or remaining risks

Timing highlights retain their estimated description. The activation approval supplies owner acceptance. Separate named reviewer and licensing evidence is limited to the source records already supplied with the reviewed feature.

## Out-of-scope findings

The private UX worktree contains broader unfinished concurrent changes. This release uses the current-main checkout with the reader changes and required reusable components.

## Recommended next step

Continue the separately tracked UX phases after production verification.

## Release validation follow-up

The protected push gate passed pnpm check in 438.1 seconds and all 28 fast browser cases. Its broad affected-feature run passed 767 of 777 cases. Ten failures came from book selectors also matching the newly public Hadith card. Book counts, details and last-book scrolling now select the Books section explicitly. All ten corrected cases passed in a focused browser rerun. The next protected push verifies the updated complete snapshot before publication.
