# Phase Report — Compact listening language switch

> The in-canvas implementation below was superseded by the owner's toolbar revision. The current implementation uses a shared portalled Reading view menu immediately before Options, with checked Arabic Qur’an and English translation choices. The two focused menu/reflow cases have passed in Chromium, Firefox and WebKit in `output/recovery-final-engine-contracts.log`; that broader diagnostic also contains unrelated surah pagination failures and is not an all-pass run. Current screenshots are in that run's Playwright output. The earlier six-check result and images below describe the earlier control only. Exact-snapshot release gates and deployment remain pending.

## Objective

Replace the broad language bar with a small choice inside the expanded listening window, as requested by the owner.

## Scope completed

The existing two-option radio control now takes its content width at the reading edge. Full language labels and the measured scripture clearance remain.

## Files changed

- `src/app/components/floating-audio-player.css`
- `e2e/quran-viewport-refinement.spec.ts`
- Phase brief, decision log, agent index and this report.

## Components added or modified

Local styles for QuranListeningReader's existing SegmentedControl. No new component or dependency.

## User-visible changes

Arabic/English occupies a compact control instead of a full-width strip. The reading and playback behavior is retained.

## Accessibility work

Preserved full names, native radio semantics, arrow-key selection, focus and at least 44px targets. Tested pointer hit targets, content clearance, overflow and enlarged interface text. Automated results do not establish complete accessibility compliance.

## Tests added or updated

Added a 390px compact-width, placement, keyboard, target and hit-testing regression. Retained the 320px/200% reflow and axe regression.

## Commands run

| Command                                                                                                                                                                         | Result                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `pnpm test:e2e quran-viewport-refinement --project desktop-chromium --project desktop-firefox-smoke --project mobile-webkit-smoke --grep 'language choice\|translation choice'` | 6 passed, 1.4 minutes         |
| `git diff --check`                                                                                                                                                              | Passed after the scoped edits |

## Visual/manual evidence

Actual screenshots in `docs/agent/evidence/listening-language-switch-2026-12-10/`: Chromium, Firefox and WebKit at 390px. Chromium screenshot inspected. Test log: `output/listening-compact-language.log`.

## Documentation updated

Bounded phase and this report; linked owner decision and index entry.

## Decisions recorded

Owner's 10 December request for the small in-window language control.

## Known limitations or remaining risks

The complete release recovery is still in progress. This passing subset does not mean Quality or Pages has passed. No release push or production smoke is claimed here.

## Out-of-scope findings

Other browser failures belong to the active test-suite recovery phase.

## Recommended next step

Complete release recovery and all required gates, push the verified candidate and verify exact-commit Quality, Pages and production smoke.
