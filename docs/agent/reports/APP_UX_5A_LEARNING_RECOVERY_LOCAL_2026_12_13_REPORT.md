# Phase Report — Phase 5A learning-download recovery

## Objective

Finish the remaining local learning-download recovery work after checking the other chats for overlap. Retain the earlier backup/account/settings work in the same isolated 5A checkout.

## Scope completed

The latest reading/learning chat reports its integrated local checkpoint at 66862515. Its worktree is clean. The Hadith chat is idle after its reader tab-scroll finishing work. Neither that checkout nor the Mushaf acceptance checkout has dirty changes to learningDownloads, learningAssets, LearningOfflineActions or learning i18n. This continuation changes those existing download owners here and leaves the other checkouts untouched.

Explicit saving now inspects verified cache entries first and checks free space only for missing files. Existing saved files are skipped rather than fetched again. A cache-check state precedes the progress bar, and progress starts from the actual retained count. Fully saved resources can be verified without network or additional free space. Final readiness still requires complete byte/checksum verification.

Partial downloads offer Resume saving. Insufficient space and failed storage writes have distinct Arabic/English recovery messages. Cancelled and failed transfers retain verified files; no persistent job flag is trusted after reload. The shared controls explain keeping the app open while permitting navigation between screens. Ordinary online reading retains its existing tolerance of blocked/full cache storage.

## Files changed

- src/app/learning/learningAssets.ts: reuse the verified cache scan for a download plan and offline readiness.
- src/app/learning/learningDownloads.ts: missing-byte estimate, retained-file progress, initial checking and storage/space failure classification.
- src/app/components/LearningOfflineActions.tsx: checking/progress semantics, Resume action, contextual recovery and open-app guidance.
- src/app/i18n/learningDownloads.ts: bilingual interface copy through the existing dictionary system. The print-bound learning.ts input is unchanged.
- learningAssets.test.ts and LearningOfflineActions.test.tsx: recovery and progress regressions.
- e2e/book-download-recovery.spec.ts: document navigation, cancellation, quota failure, reload/resume, retained-file request count, narrow/enlarged text and installed offline reopening.
- docs/agent/INDEX.md, the 5A phase brief and this report.

## Components added or modified

LearningOfflineActions is modified. Cache inspection remains in learningAssets and orchestration remains in learningDownloads. No new dependency, storage namespace, persisted schema, content identity or remote endpoint. LearnScreen, App.tsx, learningState and reader tools remain unchanged.

## User-visible changes

Resume no longer requires room for another full copy of a mostly saved book or restarts its visible bar at zero. Errors distinguish freeing space from checking browser storage access. Previously verified text remains readable after an image fails. A browser restart reconstructs readiness from verified files; optional images are still separate from core reading/progress data.

## Accessibility work

Existing native buttons, progress and status/error semantics are retained. Initial cache checking is announced without showing a misleading zero bar. New error messages and recovery actions are bilingual. Browser evidence includes 320px with 200% text. Physical TalkBack/VoiceOver and native-device acceptance remain separate.

## Tests added or updated

Unit tests cover remaining-byte budgeting, saved-file progress, complete cached books with no free space/network, low-space retry, rejected cache writes, cancellation during the first check and network failure followed by missing-file-only retry. Presentation tests cover hidden progress during checking and recoverable failure/resume states.

Browser cases use actual immutable book assets and injected failures. The first new-spec run had an incorrect display-title locator against raw catalogue metadata. The second exposed a test assumption about native Books disclosure state across a responsive shell remount. The test now uses the localized title and explicitly reopens Books after resizing; it retains the storage, progress, data-preservation and offline assertions. Firefox reached offline reopening but its Playwright offline flag blocked service-worker navigation; final verification uses the repository outage-origin helper and checks that the response comes from the service worker after the test origin has stopped.

## Commands run

| Command                                                                                         | Result                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused pnpm test:run over learning cache/actions, backup, settings/account and feature mapping | 67 tests passed across six files                                                                                                                                                                                                                     |
| pnpm typecheck                                                                                  | Passed                                                                                                                                                                                                                                               |
| pnpm typecheck:e2e                                                                              | Passed                                                                                                                                                                                                                                               |
| Final book recovery browser spec                                                                | All six Arabic/English cases passed across Chromium, Firefox and mobile WebKit at 320px/200% text in 1.3 minutes. Log: output/phase5a-book-recovery-final.log.                                                                                       |
| Full pnpm check                                                                                 | All 16 stages passed in 442.8 seconds, including enforced coverage, build, types, lint, format, validators and budgets. Log: output/phase5a-learning-quality-resumed.log. Subsequent changes were confined to the browser fixture and documentation. |

## Visual/manual evidence

Per-engine browser output records Arabic/English storage-failure screenshots at narrow enlarged text under test-results/book-download-recovery-_/book-storage-failure-_.png. The final WebKit Arabic and Firefox English captures were inspected: messages wrap vertically without horizontal overflow; the existing shell leaves a small scrollable reading area at this extreme setting, and the retry action remains reachable by scrolling. The local preview remains http://127.0.0.1:4394/#/settings/downloads, using this isolated candidate. It does not contain the other chats' pending Hadith or Mushaf changes.

## Documentation updated

The scoped 5A brief records the owner's continuation authority and the no-overlap inspection. The index points to the continuation. This report complements the earlier backup/account/settings report, whose deferred-download statement describes the previous checkpoint.

## Decisions recorded

Keep all changes local and uncommitted. Do not integrate other branches, alter source books/media, change account/sync state or edit the other chats' shared presentation files. The new browser spec uses the existing book-* feature mapping, leaving shared test-selection tooling untouched.

## Known limitations or remaining risks

Real browser caching and service-worker behavior are tested with injected quota/network conditions; physical-device storage exhaustion and assistive technology are not certified by those checks. The supported guarantee remains saving within an open document, with verified-file recovery after interruption, rather than background completion after browser/app termination. Breakpoint changes can remount the existing Downloads screen and collapse Books; the final recovery test starts at the narrow size to avoid a resize race and does not change responsive-shell ownership.

Live OTP/provider, authenticated multi-device, native host and human/device acceptance remain as recorded in the earlier 5A report. Public content activation, remote media migration and release acceptance are outside this local phase.

## Out-of-scope findings

The other chats' pending Hadith presentation and Mushaf acceptance remain in their own worktrees. No content, PDF bytes, reader progress/bookmarks or optional-sync schema is changed here.

## Recommended next step

Review the combined local 5A candidate, reconcile it through the coordinating UX owner, and proceed to planned Phase 5B media/reciter validation when approved. Keep physical and live-account acceptance visible in final integration.

## Final local acceptance checkpoint

The recovery engineering scope of Phase 5A is locally implemented and verified, including the earlier backup/account/settings work. Owner visual acceptance and the listed physical/live-service checks remain open. No commit, push, deployment or cross-chat integration was performed.

The final browser fixture retains the original recovery and data-preservation assertions while accounting for host differences: WebKit may omit StorageManager, and a controlling service worker can satisfy the final image request without a Page.route callback. It verifies actual ready state, exactly one text-pack network request, saved bookmarks and a service-worker response after shutting down its test origin. Retained-file progress is asserted during the interrupted transfer and by the unit tests.

Existing learning regressions passed in the completed Chromium run: saved-book offline reopening/removal/eviction, failed reader/PDF retry and prior-edition bookmark recovery. Prior-edition recovery additionally passed in Firefox and WebKit. Those earlier broader runs recorded nine passes and two WebKit fixture failures, which were corrected and followed by the six-case final passing run. Two interrupted pre-resumption runs have no final summary and are not counted as passes.

Additional results: the PDF-integrity test plus learning cache/action tests passed (28 tests across three files); final browser TypeScript, ESLint, Prettier and git diff checks passed. Preview HTTP status is 200. Report-only edits after the gate were separately formatted and checked.
