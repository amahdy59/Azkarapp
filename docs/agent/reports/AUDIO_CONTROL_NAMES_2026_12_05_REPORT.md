# Phase Report — Audio control names

## Objective

Identify the owner's screenshot control and expose the existing localized action names as hover hints.

## Scope completed

Compact Stop now explains that it stops audio and closes the player. Play/Pause, focus, options Close, volume and mute/unmute gain matching native title hints. Existing named controls and geometry are preserved.

## Files changed

- `src/app/components/FloatingAudioPlayer.tsx`
- `src/app/components/AudioVolumeControl.tsx`
- `src/app/components/FloatingAudioPlayer.test.tsx`
- `e2e/audio-compact-dock.spec.ts`
- This report and the scoped phase brief.

## Components added or modified

FloatingAudioPlayer and AudioVolumeControl; no new component or dependency.

## User-visible changes

Hovering compact Stop exposes “Stop audio and close player” or its existing Arabic translation. Playback and mute hints follow their current actions.

## Accessibility work

Retained localized accessible names, native button semantics, keyboard focus and 44px targets. Hover hints supplement those names. Native title does not give touch users a persistent visible label or provide a custom focus tooltip. No full WCAG or device acceptance claim.

## Tests added or updated

Two localized unit cases verify hints, paused and muted state changes, and separate Pause/Stop/Close callbacks. The existing compact browser matrix now checks Stop plus Play/Pause hints and playback transitions.

## Commands run

| Command                                                                                                                                 | Result                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/components/FloatingAudioPlayer.test.tsx`                                                                  | Passed: 1 file, 58 tests.                                                                                                                                |
| `pnpm exec prettier --write` with the four scoped source/test paths                                                                     | Passed; only the new test formatting changed.                                                                                                            |
| `pnpm test:e2e e2e/audio-compact-dock.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke` | Blocked before tests: the concurrent `EnlargedQuran.tsx` edit was incomplete at build time (line 285, expected `>` at end of file). No browser case ran. |
| Initial browser command with an alternation in `--grep`                                                                                 | Shell argument failure before tests; replaced with the complete three-engine spec command above.                                                         |
| Scoped `pnpm exec prettier --check`                                                                                                     | Initially found this report's table alignment; corrected with scoped `prettier --write`, exit 0.                                                         |
| `pnpm exec eslint` with the four scoped source/test paths and `--max-warnings 0`                                                        | Passed, exit 0.                                                                                                                                          |

`pnpm check` was stopped (exit 1) after the unrelated lint failures and the owner's local handoff decision. Before interruption, toolchain, Vite build, application/browser TypeScript, audio manifest, Quran/listening/owner/provider timing validations, type scale and motion rules passed. The broad unit/coverage and format stages were interrupted; bundle/CSS checks did not run. This is an incomplete, unsuccessful gate, not release evidence. Partial unit output reported two failures in `QuranListeningReader.test.tsx` and one each in `mushafOfflineCache.test.ts`, `widgetPlan.test.ts` and `ReaderScreen.mushafParity.test.tsx`; those failures were not diagnosed in this scoped change. No coverage result is claimed.

The stopped process tree was identified by its exact command, parent and PID before termination. A separate concurrent check was left running. `git diff --check` passed for the four scoped source/test files.

Final `pnpm exec prettier --check` passed for all six scoped source/test/documentation files, exit 0.

## Visual/manual evidence

No new screenshot: the browser server could not build its snapshot. Native browser tooltip chrome is not represented by DOM screenshots. Unit evidence confirms localized title attributes and distinct controller callbacks; visual/physical hover and touch acceptance is not claimed.

## Documentation updated

Added the [scoped phase](../phases/AUDIO_CONTROL_NAMES_2026_12_05.md) and this report.

## Decisions recorded

Use existing localized wording and native hover-hint convention without altering approved symmetric audio layout.

After the build blocker was reported, the owner explicitly selected “Leave it local for the coordinated release”. No commit, push or deployment was performed.

## Known limitations or remaining risks

Concurrent viewport and deployment-tooling modifications exist in the shared checkout and are outside this bounded change. Exact-commit release verification remains distinct from feature results on a changing shared checkout.

The complete check's lint stage reports three unrelated errors: non-interactive handlers and tabIndex in `EnlargedQuran.tsx` at lines 255/261, and an unused `container` in `QuranListeningReader.test.tsx` at line 170. The concurrent file can change after these observations; this chat does not edit or claim acceptance of that work.

## Out-of-scope findings

An app-wide audit and persistent touch labels remain separate potential follow-ups.

## Recommended next step

Rerun the targeted browsers after the shared viewport work settles, then integrate this local bounded change through the coordinated release owner without overwriting concurrent work.
