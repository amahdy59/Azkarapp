# Phase Report — Mushaf visual finish

## Objective

Apply the supplied navy reader reference across the ordinary and study views, with responsive recovery and theme-aware controls. This is a local checkpoint.

## Scope completed

The desktop Translation/Tafsir split now uses aligned rounded frames, a restrained shared surface and a 24px gutter. The ordinary Mushaf retains its original source-page layout. The rail shows Reading tools (including Tafsir/translation) and Display tools; its playback action remains primary. Desktop daily progress sits in the footer as a compact ring and count. The narrow reader keeps its existing compact progress treatment.

## Files changed

MushafDailyProgress and its test, MushafReadingChrome, MushafToolRail, MushafPageViewer, KhatmahReaderScreen, their local CSS, Arabic/English labels, and `e2e/mushaf-header-progress.spec.ts`. The shared checkout has many independent uncommitted files; this list names only this phase's files.

## Components added or modified

MushafDailyProgress gained an optional compact presentation. The existing study, rail, header and footer components were refined.

## User-visible changes

Desktop study panels share top and bottom edges. The rail groups reading actions together, including Tafsir/translation. The footer presents the daily goal without a full-width desktop track. Phone and tablet retain usable controls and scrolling study content.

## Accessibility work

The underlying progressbar remains the single semantic progress value. The ring is decorative. Rail labels follow theme ink, and forced colors use system colors. Enlarged phone study headers place resource and contextual actions on separate rows when needed. Original page text, source markers and focus behavior remain under their existing owners.

## Tests added or updated

Added compact-progress unit assertions and browser geometry for matched frames and toolbar grouping. Updated browser progress expectations for the footer position.

## Commands run

| Command                                                  | Result                                                                                                                                                                                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest suites                                    | 56 passed across four files                                                                                                                                                                                                                       |
| `pnpm typecheck`                                         | Passed                                                                                                                                                                                                                                            |
| Focused Prettier check                                   | Passed before final responsive correction                                                                                                                                                                                                         |
| `e2e/mushaf-header-progress.spec.ts` in desktop Chromium | 9 passed, then 2 targeted regressions passed after visual corrections                                                                                                                                                                             |
| Connected-study responsive Chromium selection            | 1024px and 320px/200% passed after fixes; 390px passed on initial selection                                                                                                                                                                       |
| Toolbar theme Chromium selection                         | 5 passed: light/midnight solid and Glass plus high contrast                                                                                                                                                                                       |
| `pnpm check`                                             | Failed: format (16 shared-checkout files), two unit tests (offline-cache timeout and orphaned `card-hover-feedback.spec.ts`), bundle budget. Toolchain, typecheck, build, browser types, lint and content-related checks passed at that snapshot. |

## Visual/manual evidence

Actual page-3 captures: `docs/agent/evidence/mushaf-header-progress-2026-12-08/midnight-reading-page-3.png` and `midnight-study-page-3.png`. The supplied image remains the visual reference; its text and page numbering are illustrative. Browser geometry measured the split frames within 2px at the desktop checkpoint. Human device and assistive-technology acceptance remains open.

## Documentation updated

This report records the local visual behavior and verification limits.

## Decisions recorded

Tafsir/translation belongs under Reading tools. No Study tools heading remains. The same toolbar and palette apply with and without the study panel.

## Known limitations or remaining risks

The shared checkout is not release-ready while `pnpm check` fails. Its browser inventory also needs coordinated ownership for the independent `card-hover-feedback.spec.ts`. No commit, push or deployment occurred. Visual comparison is based on actual browser captures, but physical devices and assistive technology have not been accepted.

## Out-of-scope findings

The offline-cache timeout, independent formatting warnings and bundle budget exceedance require coordinated checkout remediation.

## Recommended next step

Review actual captures on a physical phone and desktop, then resolve shared-checkout quality failures before publication.
