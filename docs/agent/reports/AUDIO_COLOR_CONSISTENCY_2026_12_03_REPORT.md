# Phase Report — Audio color consistency, 3 December 2026

## Objective

Repeat the audio visual check with particular attention to color consistency. Compare compact/expanded playback, options, focus and timeline under Light, Dark and Midnight with Solid and Glass. Preserve the approved symmetry, uncluttered hierarchy and selected Quran paper/ink.

## Scope completed

The before/after browser paint matrix reproduced three problems and verified their corrections:

- Solid devotional playback lost its collection accent when expanding through the portal: evening teal became app gold in all three themes. The expanded surface now receives the existing playback plan's collection context.
- Portalled options lost the same collection context. The options body now retains it, so selected tabs and checked switches match playback. Glass keeps its existing on-media gold/dark pairing.
- Glass's compact and expanded focus rings inherited different colors. Both use their local playback accent. Expanded non-waveform seeking also uses the same unplayed-track token as compact seeking.

## Files changed

`src/app/components/AudioPlayerSurface.tsx`, `FloatingAudioPlayer.tsx`, `floating-audio-player.css`, `FloatingAudioPlayer.test.tsx`, `e2e/audio-experience-improvements.spec.ts`, this report, the active audio phase, design-system/quality/audio guidance, index and evidence gallery. These are follow-up edits to the existing uncommitted audio phase; independently changing files are preserved.

## Components added or modified

AudioPlayerSurface accepts the existing collection identity; FloatingAudioPlayer carries it across presentation portals. The options context is a layout-transparent wrapper. No component, palette, dependency, storage key, recording, timing or controller was added.

## User-visible changes

An evening recording retains teal in Solid whether compact or expanded. Gold remains consistent in Glass. Selected options and keyboard focus match the corresponding player. One unplayed timeline color is used in both sizes. Quran retains its independently selected paper/ink rather than receiving a devotional collection accent.

## Accessibility work

Measured evening-player icon/fill contrast is 5.47:1 minimum across the six combinations; focus-accent/surface contrast is 5.20:1 minimum, and title/surface contrast is 15.02:1 minimum. Measurements use actual computed opaque paints, not token-name assumptions. All six options scans passed sampled axe checks. Existing English narrated-word contrast checks passed across Light/Dark/Midnight travel palettes. Quran high-visibility, Forced Colors, text geometry, keyboard recovery and 320px/200% regressions remain in the feature matrix. These checks do not certify complete WCAG or physical AT acceptance.

## Tests added or updated

A unit regression verifies collection context reaches the expanded portal and both options bodies. The native timeline expectation now names the shared unplayed token. The devotional browser regression expands to all six theme/material combinations, checking exact Play fill/ink, ring, timeline, options accent, switch fill/thumb and selected-state persistence. It also scans the options surface and captures three actual screens per combination.

## Commands run

| Command                                                                                           | Result                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Playwright CLI computed-paint comparison                                                          | Six before/after combinations; all six now match playback/focus paints across sizes. [Before](../../../output/audio-color-before.log), [after](../../../output/audio-color-after.log), [measured contrast](../../../output/audio-color-contrast.json). |
| `pnpm exec vitest run` for player, audio-options surface and Quran listening reader               | Final: **73 passed, 0 failed**. [JSON](../../../output/audio-color-units-final.json). The initial run's obsolete timeline-token expectation was updated and rerun.                                                                                     |
| `pnpm test:e2e e2e/audio-experience-improvements.spec.ts --project=desktop-chromium`              | **14 passed**, no failures, skips or flakes. Includes all six color comparisons plus responsive Quran, options, Forced Colors and recovery. [Log](../../../output/audio-color-browser-final.log).                                                      |
| Firefox/WebKit targeted feature run                                                               | **16 passed**, no failures, skips or flakes. [Log](../../../output/audio-color-cross-browser.log). This run precedes the additional switch/axe assertions, which are verified in final Chromium above; application source is the same.                 |
| `pnpm test:e2e` targeted narrated-word contrast and enlarged-canvas regressions                   | **2 passed**, no failures, skips or flakes. [Log](../../../output/audio-color-contrast-regression.log).                                                                                                                                                |
| `pnpm typecheck`                                                                                  | Passed after making the options closure's plan access null-safe. [Log](../../../output/audio-color-typecheck-final.log).                                                                                                                               |
| Scoped ESLint, Prettier and `git diff --check`                                                    | Passed. [Lint](../../../output/audio-color-lint-final.log), [format](../../../output/audio-color-format.log).                                                                                                                                          |
| Production Pages build to `output/audio-color-pages`, followed by unchanged budget and CSS checks | Passed: **12,581,488 bytes** against 12,582,912. [Log](../../../output/audio-color-pages.log).                                                                                                                                                         |

## Visual/manual evidence

Actual new screenshots: `output/playwright/audio-colors-2026-12-03/desktop-chromium/`, with `{light,dark,midnight}-{solid,glass}-{compact,expanded,options}.png`. The light Solid options and Midnight Solid expanded screens were inspected directly. Equivalent Firefox/WebKit captures use their project subdirectories. [Gallery](../evidence/audio-experience-2026-12-03/README.md).

## Documentation updated

Active phase plan, this report, index, actual-screen gallery and scoped design/quality/audio guidance record the portal color contract and regression coverage.

## Decisions recorded

This is the owner's requested color-consistency follow-up to the approved audio phase. Reuse existing semantic/category/material tokens. Preserve Quran paper choice, original reviewed content and all unrelated work. No publication was performed.

## Known limitations or remaining risks

The complete-workspace gate remains subject to the failures in the [preceding report](AUDIO_EXPERIENCE_2026_12_03_REPORT.md); this focused follow-up does not claim a new passing integrated gate. No unchanged full suite was rerun. Production total-output headroom is only 1,424 bytes. Physical device/AT acceptance remains separate.

## Out-of-scope findings

The independently changing book/source/PDF evidence, Tafsir probe lint and artwork isolation inventory are not repaired by this color change. Generic nested pickers retain the shared app/material selected-state palette and opaque-surface contract.

## Recommended next step

Review the actual color screenshots. Complete coordinated integration and fresh full gates before publication; retain the normal physical-device listening/AT checks.
