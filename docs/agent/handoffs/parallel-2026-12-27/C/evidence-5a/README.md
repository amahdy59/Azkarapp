# Phase 5A actual application evidence

These are screenshots of the production browser build in C's isolated worktree, captured by `e2e/daily-learning-c.spec.ts` on port 4193. They are running-app evidence, not concepts. Clock: 27 December 2026. The source data is the accepted local 30-item Hadith pack. No personal history is shown.

| Scenario                              | Learn                            | Reading                               | Sources                              |
| ------------------------------------- | -------------------------------- | ------------------------------------- | ------------------------------------ |
| Arabic, 320px, 200% text, Light/Solid | [Index](ar-320-learn-index.png)  | [Reading](ar-320-hadith-reading.png)  | [Sources](ar-320-hadith-source.png)  |
| Arabic, 390px, Midnight/Glass         | [Index](ar-390-learn-index.png)  | [Reading](ar-390-hadith-reading.png)  | [Sources](ar-390-hadith-source.png)  |
| English, 768px, Dark/Solid            | [Index](en-768-learn-index.png)  | [Reading](en-768-hadith-reading.png)  | [Sources](en-768-hadith-source.png)  |
| English, 1280px, Light/Glass          | [Index](en-1280-learn-index.png) | [Reading](en-1280-hadith-reading.png) | [Sources](en-1280-hadith-source.png) |

The four scenarios passed exact Arabic/English reading assertions, source/version disclosure, 44px close-target geometry, unobscured close, no horizontal dialog overflow, scoped axe, native keyboard disclosure, Escape/focus recovery and warm offline reopening without provider requests. The separate midnight identity case also passed. The first-install offline case passed its final targeted run (15.1 seconds) after the controller and reload/navigation harness fixes. The prior failure traces and exact corrections are retained in the phase report, not hidden by these passing screenshots.

Visual inspection confirms opaque stable reading surfaces over Glass, independent RTL Arabic in English UI and reflow at 200% text. Long titles and narrations remain in the bounded native reading scrollport; they are not shrunk/clamped. Manual screen-reader/physical-device acceptance and comprehensive color/engine certification remain separate.
