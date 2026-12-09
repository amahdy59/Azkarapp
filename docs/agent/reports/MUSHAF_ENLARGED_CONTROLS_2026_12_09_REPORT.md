# Phase Report — Enlarged Mushaf control recovery

## Objective

Restore reachable enlarged-reading controls, consistent reading expansion icons and responsive toolbar symmetry in both Mushaf hosts.

## Scope completed

Persistent Page view, fullscreen on wider screens, playback and grouped text sizing; protected Tools popup with existing bookmark, meanings, study, index and settings actions. Phones below 600px omit browser fullscreen and side page arrows and use 12px reading gutters. Reading expand/collapse uses the same diagonal icons as zikr; browser fullscreen retains corner icons. The popup uses flexible labels and stable icon slots, wraps the index at 200% text and avoids automatic tooltip obstruction.

## Files changed

- Components: InlineQuranReading, QuranReadingZoom, MushafPageViewer, MushafZoomTools (added), MushafToolRail and MushafImmersiveReader.
- Host: KhatmahReaderScreen.
- Styles: quran-reading-zoom.css.
- Tests: InlineQuranReading.test.tsx, MushafPageViewer.test.tsx and e2e/quran-enlarged-reading.spec.ts.
- Documentation: phase brief, this report, agent INDEX, ARCHITECTURE and DESIGN_SYSTEM.

## Components added or modified

MushafZoomTools reuses Radix Popover and existing dismissal, safe-area and Back hooks. Both hosts retain ownership of fullscreen, playback, source navigation and settings.

## User-visible changes

Return/size/playback stay outside native text scrolling. Tools no longer disappear during enlargement. Bookmarking and reading settings keep enlarged reading and its scroll position. Escape closes Tools independently and restores its trigger.

## Accessibility work

Native buttons, localized accessible names, 44px targets, keyboard focus recovery, bounded portalled opaque menu and 320px/200% text reflow. Automated axe checks do not establish complete WCAG compliance. Physical device and human assistive-technology acceptance remain outstanding.

## Tests added or updated

Control callbacks, bookmark retention, Escape/focus recovery, source restoration, header geometry, menu opacity/bounds, flexible study captions, phone reading width, hidden desktop-only controls, fullscreen round trip and both reader hosts in Arabic/English.

## Commands run

| Command                                                                    | Result                                                                                                                                                                                                            |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest for InlineQuranReading, MushafPageViewer and MushafToolRail | 53 passed                                                                                                                                                                                                         |
| pnpm typecheck                                                             | Passed                                                                                                                                                                                                            |
| Focused ESLint                                                             | Passed                                                                                                                                                                                                            |
| Focused Prettier check                                                     | Passed                                                                                                                                                                                                            |
| pnpm check                                                                 | Failed: 2 offline-cache test timeouts (4213 passed), formatting in 12 files and total bundle 12,995,610 bytes above 12,582,912 ceiling. Typecheck, browser test types, lint, build and CSS utility stages passed. |

## Visual/manual evidence

Actual captures are retained in output/playwright/mushaf-enlarged-controls. Inspected Arabic Midnight desktop and 320px/200% menu captures; corrected clipped index text and automatic tooltip obstruction after the first capture. Browser report/log: output/mushaf-enlarged-verified-browser.log and output/browser-runs/17788-640509b5/report.json.

## Documentation updated

Phase plan, architecture/control ownership, responsive icon/menu design contract and index pointer.

## Decisions recorded

The owner's follow-up is recorded in the phase brief. No persistent data or reviewed religious content changes.

## Known limitations or remaining risks

Whole-checkout gate is red. No commit, push or deployment was performed. Preserve independent pending work; do not weaken gates or enlarge budget ceilings. Unsupported browser fullscreen retains the existing host fallback.

## Out-of-scope findings

Offline-cache timeout and whole-checkout formatting/bundle failures require a separately scoped release repair.

## Recommended next step

Review actual mobile/desktop captures, then resolve the recorded release blockers before publishing.

## Final owner-directed consistency refinement

The enlarged header has one row from 600px upward and a separate action row on phones. Tablet retains complete accessible names while omitting redundant visible captions to fit the row. Wide docked Tools exposes all six reading-size presets (125–250%) using shared MushafChromeButton selected states. Reading expansion uses the same diagonal icon pair as zikr; browser fullscreen keeps its distinct corner icon pair. The normal and enlarged readers share button anatomy, bookmark owner and settings controls.

The final focused unit run passed 53/53. The final Chromium and Firefox browser run passed 16/16, covering 320px/200% Arabic, 390px Arabic, 834px English, 1440px Arabic/English, both reader hosts, keyboard dismissal, page restoration and direct size choices. Typecheck, focused lint and focused Prettier checks passed. Current Chromium screenshots are in `output/playwright/mushaf-single-row`; browser results are in `output/browser-runs/20216-0badec3b/report.json`.

The WebKit tablet check exposed a docked rail stretched to the height of the long page. Bounding it to the viewport and keeping it sticky fixed the interaction without changing the mobile popup. The focused 834px English WebKit rerun passed (1/1); log: `output/mushaf-single-row-webkit-final.log`. A final complete WebKit matrix and physical-device review remain open.
