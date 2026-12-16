# Phase Report — Home morning strip, local

## Objective

Make the supplemental morning strip concise and easier to scan.

## Scope completed

The strip now shows Shorouk and Duha in one 44px row with two equal sections and a divider. Fajr remains in the five-prayer schedule above. The visible Duha label is concise; an accessible description and title disclose that its start is estimated from sunrise.

## Files changed

`HomePrayerOverview.tsx`, `home-prayer-overview.css`, Arabic and English i18n files, and `e2e/home-mobile-prayer-bar.spec.ts`.

## Components added or modified

Modified the existing Home prayer overview only.

## User-visible changes

One Shorouk time and one Duha time appear side by side, with a stable two-column layout and highlighted times.

## Accessibility work

The estimated timing disclosure remains available to assistive technology and as a pointer title. At narrow or enlarged sizes, content can wrap to prevent clipping.

## Tests added or updated

The morning browser case asserts two cells, excludes duplicate Fajr, verifies the concise label and hidden estimate disclosure, equal cell width, and 390px height.

## Commands run

| Command                                     | Result                                                             |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `pnpm typecheck`                            | Passed                                                             |
| Focused Vitest                              | 27 tests passed                                                    |
| Morning Home browser case, desktop Chromium | Passed, including phone, tablet, desktop and 320px enlarged checks |
| Prettier on affected source and test        | Passed                                                             |
| `git diff --check`                          | Passed                                                             |

## Visual/manual evidence

`docs/agent/evidence/home-morning-strip-2026-12-16/phone-ar.png` is a local Chromium capture at 390px with a simulated morning time in Cairo. Physical device acceptance remains separate.

## Documentation updated

This report.

## Decisions recorded

The underlying estimated Duha calculation remains unchanged.

## Known limitations or remaining risks

The strip appears only in its existing morning window. The full repository gate was not run for this local visual phase.

## Out-of-scope findings

Android prayer widget refinements remain separate.

## Recommended next step

Review the Home strip on the connected phone, then continue the Android widget redesign.
