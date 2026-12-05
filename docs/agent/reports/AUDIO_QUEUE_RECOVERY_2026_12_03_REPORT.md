# Phase Report — Audio queue recovery, 3 December 2026

## Objective

Continue the audio UX consistency check after the single-line-title correction. Improve finding the current recording without adding controls or changing playback.

## Scope completed

The Queue previously attempted selection reveal only when the selected index changed, including while its tab was hidden. Opening it or clearing search could therefore leave a distant current track offscreen. Queue now receives explicit tab visibility and reveals the selection when opened or search is cleared. It adjusts only its own scroll offset, does not move focus, and leaves active filtering alone. Full wrapping track names, the one-line header, theme palettes, current marker and search behavior remain.

## Files changed

`src/app/components/ListeningQueueContent.tsx`, `FloatingAudioPlayer.tsx`, `FloatingAudioPlayer.test.tsx`, `e2e/audio-experience-improvements.spec.ts`, active audio phase, this report, index and audio QA guidance. Preserve independently changing source/design files.

## Components added or modified

Existing ListeningQueueContent takes an optional active flag and owns bounded scroll recovery. No new component, dependency, persistence, controller, timing or religious-source change.

## User-visible changes

Opening Queue shows the current recording even far down a long list. Clearing search restores that continuation point. The reader/player and keyboard focus remain where the user left them. Selecting a recording retains the existing accepted/paused selection behavior.

## Accessibility work

Preserve native search, list and button semantics, explicit current text/aria-current, complete track names and opener focus. Recovery uses immediate minimal list scrolling with no animation or new live region. Unit checks retain search focus and ancestor scroll position; browser checks require the selected row inside the actual scrolling-list bounds, not just the screen.

## Tests added or updated

Unit regression uses a distant current item to verify no hidden-tab scroll, opening recovery, clearing recovery, unchanged search focus/ancestor position and no selection call. Browser regression uses current surah 67 of 114 in Arabic/English, checks both compact and expanded options, clears an unmatched search and checks current-track visibility, focus and unchanged recording identity. Repeat the ordinary Arabic single-line-title regression across Chromium/Firefox/WebKit.

## Commands run

| Command                                                                     | Result                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/components/FloatingAudioPlayer.test.tsx`      | **56 passed, 0 failed**; [JSON](../../../output/audio-queue-units-final.json). Initial new test used a Playwright-only focus matcher; corrected to jest-dom's `toHaveFocus` before the successful rerun.                                                                                                                                                                                    |
| `pnpm typecheck`                                                            | Passed; [log](../../../output/audio-queue-typecheck.log).                                                                                                                                                                                                                                                                                                                                   |
| Scoped ESLint/Prettier and `git diff --check`                               | Passed; [lint](../../../output/audio-queue-lint.log), [format](../../../output/audio-queue-format.log).                                                                                                                                                                                                                                                                                     |
| Targeted three-engine browser regressions against an immutable review build | **9 targeted checks passed across Chromium, Firefox and WebKit**: seven before interruption, final two after restoring the preview (2 passed, no failures/skips/flakes); [final WebKit log](../../../output/audio-queue-webkit-resumed.log). Initial [log](../../../output/audio-queue-browser.log).                                                                                        |
| Isolated production Pages build, budget and CSS checks                      | Vite compilation succeeded, but the unchanged total-output budget **failed**: 12,588,458 bytes vs 12,582,912 (5,546 over). [Log](../../../output/audio-queue-pages.log). The previous title snapshot passed; this shared checkout also changed independently during this phase. This report does not attribute the whole difference to the queue or claim the latest Pages artifact passes. |

## Visual/manual evidence

Actual compact/expanded Queue screenshots in `output/playwright/audio-queue-2026-12-03/{project}/{ar,en}-{compact,expanded}.png` show current-surah recovery. No generated scripture or title was used. Existing title/color evidence remains linked in the preceding reports.

## Documentation updated

Active phase plan, this report, index and audio testing guidance record visibility-owned list recovery and exact gate limitations.

## Decisions recorded

The owner asks to continue the approved audio UX work. Scope remains audio presentation/recovery, preserving concurrent changes and intact release gates. No publication, release-note rewrite, commit or push was performed.

## Verification recovery

The initial three-engine run was interrupted before the last two WebKit checks. The first resumption found the preview server had also stopped, producing two connection errors before application navigation. Restarted the same immutable preview and reran only those two checks; original logs remain in output/audio-queue-browser.log and output/audio-queue-webkit-final.log. Final resumption evidence is output/audio-queue-webkit-resumed.log. No assertions were disabled.

## Known limitations or remaining risks

Latest production total-output budget is red; coordinated integration must resolve it without raising ceilings. Prior complete-workspace failures remain documented in the [audio experience report](AUDIO_EXPERIENCE_2026_12_03_REPORT.md). No new green integrated-gate claim is made. Physical device/AT acceptance remains separate.

## Out-of-scope findings

Independent book/source/PDF, curriculum, Tafsir and integration work is not changed by this recovery. No arbitrary trimming or source modification was used to force the budget green.

## Recommended next step

Review the actual current-track recovery captures. Reconcile the combined build budget and complete-workspace gates before publication.
