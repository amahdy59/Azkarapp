# Phase report — App experience, first branch checkpoint

## Objective

Start the owner’s 12 December review on an isolated checkout of `689698e3`. Protect prospective reading history and improve narrow, enlarged Arabic and English layouts. Keep the complete register in scope for later checkpoints.

## Scope completed

- Record only displayed, uncredited pages on a valid forward turn. Handle either missing leaf, the one-page bilingual stream and the end of the book. Reading progress offers an explicit action for unread pages of the final view. No migration or retrospective correction.
- Reflow search results and category badges. Show only available previews. Give account and prayer headings more space. Show the larger phone Qiblah dial and label. Use the existing compact toolbar slot for Masbaha and retain both destinations on wider layouts.
- Provide localized explanatory copy for all six situational collections. Preserve native links and three initial entries. Grid columns depend on available width. Keep the expanded state on the trigger.
- Normalize Western, Arabic-Indic and Eastern Arabic-Indic codes, restart cooldown on accepted resend, reconcile countdowns on visibility change and stop expired timers. Put failed unlink feedback beside the decision, restore focus after Cancel and keep sign-in availability consistent across guest entry points.
- Ask before resetting Friday Salawat counts and rounds. Show the track name inside the compact options dialog. Keep its accessible name.
- Compare signed Tajweed page tuples with the default page before downloading its color font. A different word position, line, marker, semantic string or glyph code rejects the optional page for that view. Both reader hosts share the guard. The standard page remains available and the Appearance status supports retry.

## Files changed

The branch diff from `689698e3` contains the full list. Primary owners are in `src/app/screens`, `src/app/components`, `src/app/hooks`, `src/app/content/tajweedPages.ts`, `src/app/i18n`, `src/app/accountAvailability.ts`, `src/styles/theme/layout.css` and the corresponding unit and Playwright suites. No reviewed devotional text, remote state schema, deployment configuration or dependencies changed.

## Components added or modified

The new deadline hook and sign-in eligibility function share behavior across existing screens. Presentation stays in the existing reader, settings, prayer, Home and audio components.

## User-visible changes

The compact counter keeps its full-screen counting behavior. Returning to a wider layout restores the selected Masbaha destination. A failed optional page download cannot give reading credit for an unseen page. Final recording remains voluntary. Free reading stays unrecorded.

## Accessibility work

Keyboard focus, accessible descriptions, localized statuses, large-text layouts, reduced-motion settings and forced colors remain part of the affected flows. The mobile prayer bar tests include geometry, hit testing and axe. Device sensors, Arabic screen readers and actual narration still require human review.

## Tests added or updated

New cases exercise both missing-leaf directions, a complete spread, bilingual pagination, the final spread, search title width, card layouts, navigation, guest messaging, mixed digits, resend failure, unlink focus and failure, reset cancellation, compact audio identity, and a signed mismatched marker with automatic recovery.

## Commands run

| Command or selection                                               | Result                                                                                                                                       |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                   | Passed                                                                                                                                       |
| Focused Vitest runs                                                | 211 passed in 12 suites, then 10 passed in the two settings suites after further changes. 19 Tajweed integrity tests passed. Counts overlap. |
| `pnpm typecheck` and `pnpm exec tsc --noEmit -p tsconfig.e2e.json` | Passed                                                                                                                                       |
| Playwright search and mobile prayer bar                            | 26 passed in Chromium and Firefox                                                                                                            |
| Playwright navigation, mobile prayer bar and review reliability    | 54 passed in Chromium                                                                                                                        |
| Playwright adaptive navigation and enlarged controls               | 48 passed and four guest heading bounds failures. All four were rerun after fixing the heading.                                              |
| Playwright enlarged controls and Tajweed                           | 32 passed in Chromium and Firefox including the four previous failures                                                                       |
| `pnpm check`                                                       | Passed in 496.5 seconds including coverage, format, lint, build and budgets before this report was added                                     |

## Visual/manual evidence

Local screenshots cover Home categories at 390 and 1440 pixels, Arabic and English prayer bars and the guest and Dhuhr screens at 320 pixels with 200% text. The first regression tests failed on the original missing-leaf and search cases. The updated cases passed after the fixes.

## Documentation updated

This checkpoint records the implementation and verification separately from the original audit.

## Decisions recorded

The owner chose to keep the default Mushaf and explain missing colors when editions disagree. The phone label supersedes the earlier icon-only presentation. The original sensor trust and permission logic is unchanged.

## Known limitations or remaining risks

Signed synthetic resources validate the guard, recovery and caching. Equal codes across different fonts do not establish identical outlines, metrics or color contrast. Real-page optical checks, palette and playback checks, release-to-release upgrades with previous offline data, physical handset validation and VoiceOver/TalkBack remain open. No release or publication was attempted.

## Out-of-scope findings

Media-domain changes need a separate hosting plan. The WordPix collection needs attribution, source and recording review before public activation. No external services or content were changed.

## Recommended next step

Confirm the real-page Tajweed mapping and measure fixed-zoom glyph geometry and contrast. Continue the full player and cue work, dashboard, remaining Masbaha utilities, learning and book reflow, backup and download recovery, visual themes, onboarding and performance checks from the owner’s register. Recheck the integration base before combining work from parallel chats.
