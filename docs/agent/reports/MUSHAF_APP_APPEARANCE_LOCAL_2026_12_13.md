# Mushaf appearance and index local review

## Objective and scope

Align Follow app paper, texture, controls and highlights with the app. The existing Phase 1 checkout contains the coordinated local candidate. Owner review precedes integration and publication.

## Implementation and files

- Theme tokens, paper-grain and materials styles share the canvas color and grain through standard reading, study and enlarged reading. The widget color packer resolves the shared canvas aliases.
- Mushaf reading chrome, approved toolbar, study, Tajweed and enlarged-view styles use local color roles for button labels, icons and reading cues. Source glyph colors and the layout fitter retain their existing ownership.
- ControlTooltip, its stylesheet and the two utility buttons in MushafPageViewer provide directional arrows. The rail buttons anchor vertically and use the native button target as their reference.
- MushafNavigationModal and its stylesheet apply reading-theme accents to the index and reset the Jump scrollport on entry. The Surah and Juz tabs keep their individual positions. The disabled Jump button uses the muted theme pair.
- Theme token, page frame, tooltip, paper grain, Android reliability, Glass clarity and app appearance specifications cover the changed contracts.

## Accessibility and evidence

Browser checks exercise arrow placement, focus and Escape, viewport bounds, composited contrast, highlighted text geometry, palette overrides, texture fallbacks, study surfaces, enlarged text and the Jump tab reset. The local Arabic desktop index captures used a 175 CSS pixel scroll range with an initial offset of zero in both palettes. Light used a #6d4800 thumb on #f2f0eb paper. Midnight used #d4a020 on #0a1228.

[Open the local screenshot comparison](http://127.0.0.1:5193/output/playwright/mushaf-appearance/review.html). The utility and modal before images are the owner's captures. Reader comparisons use repeatable browser profiles. The implementation plan's evidence directory contains the owner screenshots and the new index and utility captures.

## Documentation and review

The local appearance phase brief, design system and consolidated UX implementation plan record this scope. The tooltip and Jump follow-up belongs to the same appearance review. Physical-device and assistive-technology review remain open. The next step is owner visual acceptance of the local candidate.

## Commands and exact results

| Command or focused run                                | Result                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| pnpm check                                            | Passed in 466.8 seconds. Includes full unit coverage, lint, content, types, format, build and budgets. |
| pnpm build:pages                                      | Passed. Home startup payload 569,587 gzip bytes.                                                       |
| Tooltip and index Vitest suites                       | 63 tests passed in two files.                                                                          |
| Tooltip proximity and Jump scroll/color browser cases | 18 passed across Chromium, Firefox and WebKit, including 320px at 200% text.                           |
| Earlier full appearance Chromium run                  | 13 passed before the final keyboard-focus correction.                                                  |
| Broader WebKit appearance and paper suite             | Incomplete. Stopped after failures described below.                                                    |

## Remaining browser findings

The broader WebKit suite encountered a 90-second timeout in a long combined study/settings case. A focused follow-up encountered page 42 reporting unicode-fallback in the 1920px spread profile where the assertion expected qcf-v2. This reproduced against both the production-style preview and the development preview. Font admission and source identity belong to the coordinated Phase 1 work. The appearance assertion remains intact. This report does not close that source-rendering acceptance.

The two utility tooltips use top placement as a local design choice, with a four-pixel gap measured from the native target. The Jump tab starts at zero on every entry. The original request was interpreted as an initial vertical scroll position. Native scrollbar placement still follows the interface direction.

## Release state

The local preview remains available at http://127.0.0.1:5193/#/quran/1 for owner review before publication. Changes are local and uncommitted. The implementation checkout includes earlier coordinated Phase 1 work and its pending merge.

## Broader WebKit continuation

The fresh repository-managed preview completed 60 selected WebKit cases with 56 passed and four failed. Every paper-grain case passed. The palette, selection, texture-off and saved-theme profiles passed, including the large Midnight spread after the real font was warmed and the page revisited. This follows the documented rule that each visit keeps its initial typeface.

The Light desktop tooltip passed its focused rerun. The Midnight study interaction passed when closed through its visible Close control. Its accessibility scan passed separately. These are separate pieces of evidence, not a clean combined acceptance run.

Two Arabic collapsed-sidebar cases reproduced a 90-second timeout while trying to toggle the rail after the accessibility scan. The English sidebar case passed. A later study worker also failed its page-41 font fetch with getaddrinfo ENOTFOUND for verses.quran.foundation. Broader WebKit acceptance remains open.

The appearance test now warms the genuine page font before revisiting. Study accessibility has a separate test with the existing timeout. The shared resource helper waits until the study panel has a valid mode before choosing its resource. No runtime source or layout policy was changed during this continuation.

Logs are under output/playwright/mushaf-appearance. The complete run is webkit-complete.log, with focused evidence in webkit-tooltip-retry.log, webkit-sidebar-retry.log, webkit-study-close.log and webkit-study-confirm.log.
