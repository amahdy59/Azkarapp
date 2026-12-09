# Phase Report — Desktop live prayer countdown

## Objective

Show an accurate, readable countdown to the next prayer on the wider Home summary.

## Scope completed

The summary receives the existing dated next-prayer instant and displays hours, minutes and seconds. Its timer pauses while the document is hidden and resynchronizes on return. Existing minute-clock prayer handover remains the owner of the next prayer and progress bar.

## Files changed

`src/app/components/HomePrayerOverview.tsx`, `src/app/components/home-prayer-overview.css`, `src/app/components/HomePrayerOverview.test.tsx`, `src/app/screens/HomeScreen.tsx`, `docs/PRAYER_TIMES.md`, and this report.

## Components added or modified

`HomePrayerSummary` and its small `LivePrayerCountdown` display.

## User-visible changes

The wider Home countdown now displays localized HH:MM:SS and updates each second. The phone layout retains its compact minute display.

## Accessibility work

The changing display has a descriptive accessible name and no live region, avoiding speech every second. Tabular numerals keep digit widths stable. The existing timing disclosure and focus behavior remain.

## Tests added or updated

One focused unit test covers second updates, accessible naming, quiet updates, and return from a hidden document.

## Commands run

| Command                                                               | Result                  |
| --------------------------------------------------------------------- | ----------------------- |
| `pnpm exec vitest run src/app/components/HomePrayerOverview.test.tsx` | 24 passed               |
| `pnpm typecheck`                                                      | Passed                  |
| `pnpm exec prettier --check` on the four affected source/test files   | Passed after formatting |
| `pnpm exec eslint` on the three affected TSX files                    | Passed                  |

## Visual/manual evidence

No browser screenshots or physical-device evidence produced in this focused change.

## Documentation updated

`docs/PRAYER_TIMES.md` records the new wider-layout presentation.

## Decisions recorded

The existing dated prayer timeline remains authoritative; seconds are presentation only.

## Known limitations or remaining risks

The shared checkout has extensive independent pending edits. Whole-repository gates and release readiness cannot be attributed to this focused change alone. Visual reflow and human assistive-technology checks remain open.

## Out-of-scope findings

None.

## Recommended next step

Review the desktop countdown in the actual app across themes, languages and enlarged text before integrating the shared checkout.
