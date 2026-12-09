# Phase Report — Mushaf reading-plan simplicity

## Objective

Make the reading-plan modal easier to use, remove the full recorded-page list, and expose free reading without a daily plan.

## Scope completed

- Replaced the plan, completion schedule and fixed-section dropdowns with directly visible choices. Kept searchable Juz and Surah pickers for their larger lists.
- Summarized today's reading by count and goal, with manual page entry inside an optional disclosure.
- Kept free reading's existing place-saving behavior while making it a prominent choice and explicit action. Added a Reading plan entry in reader options so the plan can be reopened after free reading hides the daily progress control.
- Preserved draft-only changes until Save/Read freely, Cancel and Escape recovery, all six saved plan kinds, and recorded history when switching to free reading.

## Files changed

- Plan UI: `src/app/components/ReadingPlanChoices.tsx`, `src/app/screens/QuranWirdScreen.tsx`, `src/app/screens/quran-wird-screen.css`.
- Reader modal and access: `src/app/screens/KhatmahReaderScreen.tsx`, `src/app/components/MushafReaderOptions.tsx`.
- Tests: `src/app/screens/QuranWirdScreen.test.tsx`, `src/app/screens/KhatmahReaderScreen.test.tsx`, `src/app/components/MushafReaderOptions.test.tsx`, `e2e/helpers/wird.ts`, `e2e/quran-wird-plan-form.spec.ts`, `e2e/mushaf-header-progress.spec.ts`, `e2e/dropdown-protection.spec.ts`.
- Contracts and report: `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/INDEX.md`, `docs/agent/DECISION_LOG.md`, `docs/agent/phases/MUSHAF_READING_PLAN_SIMPLICITY_2026_12_09.md`, this report.

This checkout already contained extensive independent modifications, including several files above. Only this phase's relevant hunks are described here.

## Components added or modified

- Added `ReadingPlanChoices`, a labelled radio group using the shared radio item.
- Updated `QuranWirdScreen`, `KhatmahReaderScreen` and `MushafReaderOptions`.

## User-visible changes

The plan types and small follow-up choices are visible without opening menus. Today's reading shows a concise count, the page-number entry stays collapsed until requested, and free reading has a clear save action. From free reading, the plan can be changed in reader options.

## Accessibility work

Choices use radio semantics, visible focus, RTL/LTR layout, wrapping labels and at least 44px targets. The modal remains scrollable at 320px and 200% text. Browser checks cover focus restoration on Escape, click targets, hit testing, viewport bounds and axe in tested themes. Physical-device and assistive-technology checks remain for release review.

## Tests added or updated

Focused unit tests cover long reading history, collapsed entry, free-mode access and visible plan choices. Browser tests cover all six plan kinds, save/reload, history preservation, narrow and enlarged layouts, themes, and protected pickers and menus.

## Commands run

| Command                                                        | Result                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run` on the four affected unit files                | 93 tests: initial run had one test assertion error about a hidden field; corrected reader suite passed 50/50. Full repository unit stage later passed.                                                                                                                                                    |
| `pnpm typecheck:e2e`                                           | Passed.                                                                                                                                                                                                                                                                                                   |
| Focused ESLint, Prettier and `git diff --check`                | Passed after scoped edits.                                                                                                                                                                                                                                                                                |
| `pnpm test:e2e` on plan-form and modal specs, desktop Chromium | 8/8 passed on a fresh local Vite preview. The first runner preview stopped responding before tests started; the same build served normally through a new preview.                                                                                                                                         |
| `pnpm check`                                                   | Failed: format in seven independent report files plus documentation touched here; the touched documentation was formatted afterward. Total bundle 12,981,184 bytes exceeded the 12,582,912-byte ceiling. Typecheck, build, browser test types, lint, unit coverage, content/timing and CSS stages passed. |
| `pnpm build:pages`                                             | Not repeated after `pnpm check` had already built successfully and reported the same bundle ceiling failure.                                                                                                                                                                                              |
| `pnpm test:e2e` on dropdown protection, desktop Chromium       | 19/19 passed across Arabic/English, six theme/material combinations, and seven accessibility fallbacks.                                                                                                                                                                                                   |

## Visual/manual evidence

- `output/playwright/reading-plan-ar-390.png`: Arabic phone, midnight theme.
- `output/playwright/reading-plan-en-834.png`: English tablet, light theme.
- `output/playwright/reading-plan-ar-1440.png`: Arabic desktop, OLED theme.
- `output/playwright/reading-plan-en-320.png`: English phone at 200% text, scrolled to the action area.

The captures were visually inspected. The 320px capture shows the lower, scrolled part of the modal; automated checks cover the choice targets above it.

## Documentation updated

Architecture, design, quality checklist, decision log, agent index and phase brief record the plan editor's direct choices, existing free-mode semantics and modal access path.

## Decisions recorded

The owner's request supersedes the earlier small-dropdown presentation choice for this editor. No storage schema or religious text changed.

## Known limitations or remaining risks

The repository-wide format and bundle gates remain red due to independent checkout work; this phase is local and has not been committed, pushed or deployed. The full browser matrix and physical assistive-technology review were not run. The long time-zone `SelectField` popup was observed overflowing at 320px while investigating shared dropdown coverage; that independent screen needs a separate fix.

## Out-of-scope findings

The check reports seven pre-existing report files with formatting issues. Existing bundle growth exceeds the immutable ceiling. The time-zone popup needs its own viewport/opacity review.

## Recommended next step

Review the local modal captures, then resolve the independent checkout gates and run the complete release matrix before any publication.
