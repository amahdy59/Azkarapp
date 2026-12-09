# Phase Report — Fixed Mushaf header and consolidated menu

## Objective

Repair the cramped study header while preserving fixed-height reading chrome. Remove the visible Study options menu title and consolidate selected-ayah commands with reading preferences.

## Scope completed

Desktop header/footer and the study header use 56 CSS pixels. Study header controls stay on one row with 44px targets. The resource selector and selected reference share the available middle track. Narrow headers omit the secondary reference, which remains in the options menu; full source attribution remains in the resource menu. Header collisions recover horizontally rather than introducing another row.

One options menu contains available Share, Copy, Bookmark and Details commands followed by text size and linked-ayah preferences. The separate ayah-action trigger and direct header Share are removed. The options trigger uses the existing sliders glyph. Visible Study options and repeated resource/selection headings are removed; accessible names remain.

## Files changed

- `src/app/components/MushafStudyPanel.tsx`, `MushafStudyPanel.test.tsx`, `MushafAyahSelectionBar.tsx`: consolidated menu composition and accessible feedback.
- `src/app/components/MushafImmersiveReader.tsx`, `src/app/screens/KhatmahReaderScreen.tsx`: existing host callbacks supplied as menu items.
- `src/app/components/mushaf-study.css`, `mushaf-reading-chrome.css`, `mushafHeaderGeometry.ts`, `mushafHeaderGeometry.test.ts`: fixed bar dimensions, one-row layout and horizontal collision recovery.
- `e2e/mushaf-study-header-reflow.spec.ts`: responsive geometry, hit testing, fixed bars, protected menus and Escape/focus evidence.
- `e2e/mushaf-compact-header.spec.ts`: explicit non-null channels in its existing three-channel luminance calculation, resolving three TypeScript errors.
- The scoped phase, this report, agent index and decision log.

These files include independent pre-existing local work; this report describes only this follow-up's changes.

## Components added or modified

MushafStudyPanel, MushafAyahSelectionBar and both Mushaf reader hosts. No new product component or dependency.

## Accessibility work

Native buttons, existing protected portalled dropdowns, 44px targets, accessible menu names, Escape focus return, copy status feedback and full source attribution are retained. Narrow titles can ellipsize to honor the owner's fixed-height requirement. This is not independent assistive-technology certification.

## Tests added or updated

The unit regression requires preferences and selected-ayah commands in one menu, no second ayah-options trigger and no visible Study options heading. Geometry units require horizontal collision recovery. The new browser spec covers Arabic/English, three palettes, desktop/tablet/phone and 320px with 200% interface text in both resource modes.

## Commands run

| Command                                                       | Result                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: StudyPanel, AyahSelectionBar, header geometry | 3 files, 15 tests passed on final implementation. Vitest also logged a slow worker termination warning under local contention.                                                                                                                                      |
| `pnpm typecheck`                                              | Passed.                                                                                                                                                                                                                                                             |
| Initial `pnpm typecheck:e2e`                                  | Failed on three existing possibly-undefined numeric channel accesses in compact-header test; corrected locally. Final run passed.                                                                                                                                   |
| Focused Prettier check                                        | Passed for all 11 implementation/test files.                                                                                                                                                                                                                        |
| Focused ESLint                                                | Final expanded selection passed with zero warnings.                                                                                                                                                                                                                 |
| Initial browser runner                                        | First invocation exited 3221226505 before tests; direct Node wrapper started correctly.                                                                                                                                                                             |
| Initial diagnostic Chromium run                               | Tafsir geometry/click targets passed; translation failed an overly broad test requirement that text itself be at least 44px wide. Corrected to require the natural label width up to 44px, while retaining 44px button targets. Run stopped for final verification. |
| `pnpm check`                                                  | Interrupted during checkout fingerprinting before any stage result; no complete quality pass or receipt is claimed.                                                                                                                                                 |

## Visual/manual evidence

Initial diagnostic screenshot inspected at `output/browser-runs/12512-5881f230/tests/mushaf-study-header-reflow-a9192-trols-ar-1440-cross-browser-desktop-chromium/header-tafsir.png`. It verifies the restored one-row header, and predates the final visible menu-title removal. Final captures/results follow below.

## Documentation updated

`MUSHAF_FIXED_HEADER_LOCAL_2026_12_09.md`, `docs/agent/INDEX.md`, `docs/agent/DECISION_LOG.md` and this report.

## Decisions recorded

The owner's fixed-height correction supersedes earlier multirow recovery and separate ayah/preferences menus for this surface. The later screenshot removes the visible Study options title.

## Known limitations or remaining risks

Whole-checkout release gates remain incomplete. No commit, push or deployment has been made by this phase. Browser/automated checks do not establish physical-device or assistive-technology acceptance.

## Recommended next step

Review the final actual header/menu captures, then complete combined-checkout release validation when independent pending work is ready.

## Final browser verification follow-up

Final matrix `output/browser-runs/23132-3fcb55d3/report.json`: 13 passed, 8 failed. All seven Firefox cases passed. Six Chromium cases passed; Arabic 1440 timed out before the reader appeared, then passed unchanged against the same built server in `output/browser-runs/12968-53f95bae/report.json` (1 passed). Chromium/Firefox therefore verify both modes across desktop, tablet, phone and 320px/200% interface text. Seven WebKit cases failed: six reader-startup timeouts and one Escape/focus failure with the menu still open. WebKit remains unverified pending the focused reproduction; these failures are not reported as passes.

Final Arabic desktop header/menu captures were inspected in `output/browser-runs/12968-53f95bae/tests/mushaf-study-header-reflow-a9192-trols-ar-1440-cross-browser-desktop-chromium/`: `header-tafsir.png`, `header-translation.png`, `menu-tafsir.png`, `menu-translation.png`. The actual menu has no visible Study options heading and the reading surfaces remain below a single 56px header. Final focused ESLint and browser-test typing both passed.

## Focused WebKit reproduction result

`node scripts/run-browser-tests.mjs test e2e/mushaf-study-header-reflow.spec.ts --project=mobile-webkit-smoke --grep ar-390 --workers=1`: 1 failed at the unchanged 90-second test deadline (`output/browser-runs/2032-24605656/report.json`). With the menu explicitly focused before Escape, the test passed fixed 56px height, label room, 44px targets, non-overlap, hit testing, absence of the visible heading, and options-menu dismissal/focus recovery in both Tafsir and Translation. It subsequently timed out waiting for the Translation resource button to become stable for a click. This narrows the earlier focus failure but does not establish a complete WebKit pass. No runtime change, force-click, assertion removal, timeout increase or retry setting was used to obtain a pass.

Implementation and Chromium/Firefox verification are complete. WebKit interaction verification and the full combined-checkout quality/release gate remain incomplete; retain the original failure artifacts. No further implementation changes are justified by these timing-only failures without additional browser evidence.
