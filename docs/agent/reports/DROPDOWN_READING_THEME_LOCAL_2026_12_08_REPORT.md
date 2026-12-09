# Phase Report — Selected-theme dropdowns

## Objective

Make protected reading dropdowns match the selected reading theme, including the study reading-options mismatch supplied by the owner.

## Scope completed

Shared protected-surface CSS honors explicit Light, Dark, Midnight and OLED menu palettes through the portal. Glass uses the local opaque paper instead of overriding it with navy. Text, control borders, selected/focus states and accessibility overrides remain associated with that palette. Ordinary app Glass dropdown protection is retained.

## Files changed

- `src/styles/theme/materials.css`
- `src/styles/theme/tokens.css`
- `src/app/components/overlay-surfaces.css` (one protected paint declaration within independent pending edits)
- `e2e/dropdown-reading-theme.spec.ts`
- `scripts/run-feature-browser-tests.mjs` (register the new regression with its owning feature)
- Design system, quality checklist, decision log, agent index, bounded phase and this report.

## Components added or modified

Existing portalled dropdown primitives and study/resource menu components are reused without changing their behavior. No runtime dependency or new component.

## User-visible changes

Reading-options and resource dropdowns use the selected reader's paper and ink in Glass and solid modes. The shared rule also covers other protected dropdowns carrying an explicit reading theme. High contrast and color-vision support apply within themed portals; system forced colors uses Canvas/CanvasText.

## Accessibility work

Retains opaque occlusion, viewport collision bounds, wrapping labels, 44px menu items, pointer hit coverage, selected semantics and Escape focus recovery. The regression covers RTL/LTR, tablet/desktop/phone and actual 320px/200% text, plus reduced transparency, absent backdrop support, high contrast, three color-vision modes and forced colors. Automated scans do not certify complete accessibility or physical assistive-technology acceptance.

## Tests added or updated

New browser regressions compare actual computed paint, opacity, border, local accent, geometry, hit testing, selected states and focus across both study dropdowns and all four reading themes. The feature inventory registration was added after the full gate identified the missing mapping.

## Commands run

| Command                                                                                                                                                                | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/MushafStudyPanel.test.tsx src/app/components/MushafAyahSelectionBar.test.tsx src/app/components/MushafQuickMenu.test.tsx`            | 3 files / 21 tests passed; `output/dropdown-theme-units.log`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `pnpm test:run scripts/run-feature-browser-tests.test.mjs`                                                                                                             | 17 tests passed after registration; `output/dropdown-theme-inventory.log`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `pnpm test:e2e e2e/dropdown-reading-theme.spec.ts e2e/dropdown-protection.spec.ts --project=desktop-chromium --grep 'reading dropdown\|shared dropdown accessibility'` | 20 passed, 2 failed: the accent comparison incorrectly used the Glass header instead of the selected reader palette; corrected to compare with the reader. `output/dropdown-theme-browser.log`.                                                                                                                                                                                                                                                                                                                                                               |
| Chromium palette sweep                                                                                                                                                 | 13 passed, 2 OLED assertions used the reader's absent `data-theme` attribute. The corrected OLED checks passed 2/2. `output/dropdown-theme-chromium-verified.log`, `output/dropdown-theme-oled-verified.log`.                                                                                                                                                                                                                                                                                                                                                 |
| Firefox and WebKit palette sweep                                                                                                                                       | Firefox passed 13/15, with the same OLED assertion corrected and passed 2/2. WebKit passed 12/15, including all solid themes; Light Glass passed on focused retry. Forced-colors emulation and Midnight Glass were investigated separately. `output/dropdown-theme-cross-engine.log`, `output/dropdown-theme-webkit-light.log`.                                                                                                                                                                                                                               |
| Scoped ESLint                                                                                                                                                          | Passed; `output/dropdown-theme-lint-final.log`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `pnpm check`                                                                                                                                                           | Failed in 555.6s. Toolchain, build, application/browser typing, lint, manifest/timing validators, type scale, motion and CSS utility checks passed. 4,152 units passed, 4 failed: one offline-cache timeout, two Khatmah progress assertions and the new feature mapping (subsequently fixed and verified). Formatting reported 13 shared-checkout files. Bundle budget failed: 12,822,639 total bytes versus 12,582,912; initial gzip 203,803 versus baseline 197,465; Home startup gzip 560,835 versus baseline 538,204. `output/dropdown-theme-check.log`. |

The final focused retries passed all initially failing WebKit cases: forced colors, Light Glass and Midnight Glass (`output/dropdown-theme-webkit-forced.log`, `output/dropdown-theme-webkit-light.log`, `output/dropdown-theme-webkit-midnight.log`). The corrected OLED assertions passed in Chromium and Firefox (`output/dropdown-theme-oled-verified.log`). Across the initial sweeps and focused retries, all 45 new cross-engine cases passed; no single clean full-matrix invocation is claimed. Scoped Prettier and ESLint passed (`output/dropdown-theme-format-scoped.log`, `output/dropdown-theme-lint-final.log`).

## Visual/manual evidence

Actual Light, Dark, Midnight and OLED screenshots were visually inspected under `docs/agent/evidence/dropdown-reading-theme-2026-12-08/`. The options surface follows each selected reader canvas and fully obscures underlying lettering. Chromium evidence also includes high contrast, forced colors, reduced transparency, absent blur and color-vision settings. The OLED screenshots were captured on the corrected run.

## Documentation updated

Design system, quality checklist, decision log, index and the bounded phase document the selected-theme protected-surface contract and verification requirements.

## Decisions recorded

The owner's requested menu-theme correction is local. Existing publication hold and independent pending work are preserved. No content, persistence, prayer, synchronization or network owner changes.

## Known limitations or remaining risks

The aggregate checkout gate is not green. Unrelated unit failures, formatting and bundle growth remain release blockers; no tests or budgets were weakened. Concurrent independent work means complete-checkout results are not a claim about an isolated release commit. WebKit's forced-colors emulation reports a different computed system color for `Canvas` than Chromium and Firefox, so its regression checks an opaque RGB paint while the other engines check the system color directly. Human screen-reader and physical-device acceptance remains separate.

## Out-of-scope findings

An initial browser invocation included an extra `--` and unintentionally collected the full inventory; it was terminated before proceeding with explicit feature selection. No result from that aborted invocation is claimed. No commit, push, deployment or release-note update was made.

## Recommended next step

Review the actual menu screenshots and resolve aggregate release blockers in the coordinated release scope before publication.
