# Phase Report — Mushaf sidebar settings and docked spacing

## Objective

Apply the owner's sidebar correction locally: generous docked top/bottom padding, visible Dock/Float icons and Reading settings inside the sidebar rather than the header. No commit, push or deployment.

## Scope completed

Both Mushaf reader hosts use the existing settings sheet through one sidebar entry. Settings and Play remain reachable when collapsed. Existing scripture, audio, normalized persistence, page navigation and independent continuous enlargement/live canvas clearance retain their owners.

## Files changed

- Presentation: `src/app/components/MushafReadingChrome.tsx`, `MushafPageViewer.tsx`, `mushaf-reading-chrome.css`.
- Reader wiring: `src/app/components/MushafImmersiveReader.tsx`, `src/app/screens/KhatmahReaderScreen.tsx`.
- Checks: component tests for reading chrome/viewer and browser specs `mushaf-sidebar-settings`, `mushaf-edge-chrome`, `mushaf-desktop-rail`, `mushaf-approved-chrome`.
- Documentation: controlled phase, decision log, design system, agent index and this report.

## Components added or modified

Added presentation-only `MushafReadingSettingsButton`; updated shared header/viewer and both existing reader hosts. Reused native shared buttons, icon export layer and protected settings sheets. No dependencies added.

## User-visible changes

The owner's subsequent consistency correction aligns the entire collapse/Dock utility row with the main button column through the same width and horizontal inset. Both collapsed utilities retain 44px targets. Browser assertions cover their containment and prevent wider utility controls in each presentation state.

Docked ends have at least 20px safe-area-aware internal padding plus 4px group inset. Dock uses a sidebar glyph; Float uses an outward-arrow glyph, including collapsed mode. Reading settings sits above Enlarge and becomes a named icon when collapsed. Enlarge now shares the same main-action width while docked. Header settings duplication is removed.

## Accessibility work

Preserved 44px minimum targets, 40px icon faces, established corners, visible focus, pressed/expanded states and localized accessible names. Settings declares its dialog relationship; Escape restores focus to its sidebar trigger. Enlarged labels reflow and the existing tools region scrolls. Automated axe and geometry checks supplement, and do not replace, manual assistive-technology acceptance.

## Tests added or updated

Unit tests cover settings callbacks in expanded/collapsed mode, absence from the header and distinct Dock/Float glyphs. A dedicated browser spec checks both reader hosts, Arabic/English, either sidebar edge, light/dark Glass, a short screen and 200% text, docked insets, target hit testing, settings focus recovery, preserved scripture and all three menu states. Existing assertions follow the separately approved live canvas clearance instead of the superseded fixed-width contract.

## Commands run

| Command                                                                                                                                                                         | Result                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: MushafReadingChrome, MushafPageViewer, MushafToolRail, maxWorkers=2                                                                                             | 3 files, 50 tests passed before cosmetic refinements.                                                                                                                                                                                                                                                                                                                                                                               |
| Final `vitest run src/app/components/MushafReadingChrome.test.tsx --maxWorkers=1`                                                                                               | 11 tests passed, including header absence, collapsed settings callback and language direction.                                                                                                                                                                                                                                                                                                                                      |
| `pnpm typecheck`                                                                                                                                                                | Passed; full gate also passed application and browser types.                                                                                                                                                                                                                                                                                                                                                                        |
| Final `playwright test e2e/mushaf-sidebar-settings.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=1`, E2E_PORT=4301 | **9 passed (5.8m)** against a fixed local build. All width containment, ordinary heights, docked insets, keyboard/focus, source preservation, hit-testing and axe assertions passed.                                                                                                                                                                                                                                                |
| Focused Prettier check of changed application/tests                                                                                                                             | Passed. Final CSS/spec/report formatting verified separately.                                                                                                                                                                                                                                                                                                                                                                       |
| `pnpm check`                                                                                                                                                                    | Incomplete: toolchain, build, application/browser types, lint, audio/timing validators, type scale and motion rules passed. Format reported the independently modified `docs/external-sources/book-presentation.mjs`. Stopped only this chat's verified gate descendants to relieve concurrent duplicate work; unit coverage and remaining stages have no final pass. Log: `output/mushaf-viewport-2026-12-06/sidebar-quality.log`. |

Development findings were corrected without weakening assertions: wait for surah source words and all 30 source slots; reduce settings internal padding by 1px to preserve its ordinary 44px face with a two-line English caption; use rail caption type for Dock/Float so its glyph and label fit on one row. Earlier contended WebKit timeouts and development-server reload failures are superseded by the final fixed-build 9/9 result. The wider existing-spec run was interrupted by the owner's consistency correction and is not claimed passed. Full merge acceptance remains outstanding; no commit or publication occurred.

## Visual/manual evidence

Final captures from the passing fixed build are in `output/mushaf-viewport-2026-12-06/sidebar-consistency-final/`. The [review gallery](../evidence/mushaf-edge-chrome-2026-12-06/sidebar-correction/README.md) contains inspected Arabic docked/floating/collapsed views, English short desktop and 200% Arabic captures. The settings outline is preserved keyboard focus following Escape. Earlier failed-run images are diagnostic checkpoints only.

## Documentation updated

The phase, decision log and design system record the owner's explicit settings relocation, superseding the earlier pending proposal. Agent index links this report.

## Decisions recorded

Keep the settings action in the sidebar, generous docked padding and explicit docking icons. Preserve the independently approved scrolling enlargement and live canvas fitting. The owner's publication hold remains in force.

## Known limitations or remaining risks

The shared checkout contains extensive independent concurrent work. Report complete-gate failures independently; do not revert unrelated files or claim exact-snapshot release readiness. Physical-device and screen-reader acceptance remain separate.

## Out-of-scope findings

No religious content, deployment configuration, release manifest, remote service or persistence changes were made for this correction.

## Recommended next step

Review the final screenshots and complete independent assistive-technology acceptance. Keep publication on hold.
