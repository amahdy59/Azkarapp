# Phase Report — Mushaf index theme consistency, local 7 December 2026

## Objective

Preserve the responsive index while restoring consistent use of existing design-system colors and making desktop navigation more compact. The owner explicitly requires all 30 Juz choices to be visible together on desktop. Keep work local, uncommitted and unpublished.

## Scope completed

Both Mushaf reader hosts pass their already-resolved reading theme into the inline or portalled index. The root reuses existing Light, Dark, Midnight and OLED token definitions. Its protected opaque paper ground no longer acquires the app Glass palette, sheen or frost. Optional paper texture stays controlled by existing appearance preferences.

Tabs and the selected Juz preview use a quiet primary/card tint, theme foreground and a structural accent boundary. The existing main navigation action retains the paired primary colors. Current reading and selected preview retain separate bookmark/check semantics. Ink-based keyboard focus sits outside controls and does not depend on the gold fill. Existing control-boundary tokens replace weak borders; OLED derives its stronger boundary from existing ink/paper instead of adding a palette literal.

The owner rejected the still-large 72rem revision. The latest desktop dialog is content-sized and capped at 62rem (992px), 40rem/80dvh. A measured 1440px preview is 992×564px. Compact Surah rows and a natural-height six-column/five-row Juz selector retain 44px targets. Wider details show four quarters on each Hizb row with quarter/page metadata above the full source phrase, preserving its original size. Surah search has stable bounded height so filtering does not move the field. Narrow/enlarged layouts retain stacking and scrolling. First tab visits reset inherited scroll before current-location reveal; return visits retain their own offsets.

## Files changed

- `MushafNavigationModal.tsx`: optional resolved reading-theme input, root ownership marker, named palette scope, tonal tab choice, quiet current-Surah badge and first-visit scroll recovery.
- `MushafImmersiveReader.tsx`, `KhatmahReaderScreen.tsx`: forward existing resolved theme only; source layout, state and navigation owners stay intact.
- `mushaf-navigation-modal.css`: opaque paper ownership, semantic surfaces, restrained selected state, stronger control boundaries, independent focus and compact desktop shell/grid spacing.
- `ui/pill-controls.css`: reusable opt-in tonal presentation; existing consumers retain their paint/geometry/keyboard behavior.
- `theme/materials.css`, `overlay-surfaces.css`: narrowly exclude the explicitly owned index from Glass variable/ground replacement. Other overlays preserve their existing protection.
- `theme/tokens.css`: existing high-contrast/color-vision definitions also target the local index scope, retaining accessibility precedence without duplicating palette values.
- `MushafNavigationModal.test.tsx`, `e2e/mushaf-index-theme.spec.ts`, `e2e/mushaf-index-layout.spec.ts`: palette ownership, actual theme/contrast regressions and desktop visibility/geometry.
- README, architecture/design/quality documents, agent index/decision log, phase and evidence/report.

The checkout contains independent pending work. This list describes this phase's changes, not ownership of the entire diff.

## Components added or modified

Modified the existing index and its two reader compositions. Extended the shared choice primitive with `choice-pill--tonal`. No new runtime dependencies, services, persistence, religious content, fonts or palette literals.

## User-visible changes

- The index follows the selected Mushaf palette at phone, tablet and desktop sizes, including when the app's theme/material differs.
- Secondary state becomes quieter; the primary navigation action remains clear.
- Normal text, metadata, focused controls and hover/selection pairs use the appropriate existing palette roles.
- Glass no longer adds an unrelated blue-grey sheen to light/dark/OLED reading tools.
- High contrast and color-vision preferences retain precedence over the local theme class; forced-colors behavior remains available.
- All 30 Juz choices fit together at normal desktop text sizes, including 1024×768 and 1280×720, with a narrower dialog and compact Surah rows. Enlarged/short windows keep recovery scrolling.

## Accessibility work

Preserved semantic tabs/buttons, current/preview announcements, full authentic phrases, native keyboard/Back/Escape recovery and 44px targets. The new browser checks compare actual computed palette values and composited text/control contrast with the existing theme definitions; they also check opacity, absent gradient/blur, preview-only behavior, axe and focused action visibility. Contrast targets remain 4.5:1 for normal text and 3:1 for applicable control boundaries.

Automated paint/axe checks and visual review do not certify physical-device or assistive-technology acceptance.

## Tests added or updated

Units verify all four resolved palettes in the protected portal, inline theme ownership and retained shared choice semantics. Existing host/source/theme tests remain intact. Browser scenarios deliberately separate app and reading themes, include both reader hosts, RTL/LTR, Light/Dark/Midnight/OLED, Glass/solid, 320px/200%, high contrast/reduced transparency and color-vision support. The existing phone-reader flow is retained alongside the new palette checks.

## Commands run

| Command                                                                          | Result                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline theme capture, desktop Chromium                                         | PASS, 5 actual before scenarios.                                                                                                                                                                                                                                                 |
| Focused index/reader/theme-token units, --maxWorkers=1                           | PASS, 141/141 across 4 suites on the final content-sized implementation. output/mushaf-index-content-sized-units.log.                                                                                                                                                            |
| App TypeScript and browser TypeScript                                            | PASS at the initial corrected theme checkpoint.                                                                                                                                                                                                                                  |
| Focused ESLint, `--max-warnings 0`                                               | PASS.                                                                                                                                                                                                                                                                            |
| First strict palette run                                                         | Found a Glass-selected text override; corrected without changing assertions.                                                                                                                                                                                                     |
| Corrected strict palette run, Chromium                                           | PASS, 10 scenarios with palette, composited contrast, preview, focus and axe checks.                                                                                                                                                                                             |
| Earlier cross-engine color/phone matrix                                          | 29 passed, 10 WebKit failures (timeouts and one canvas InvalidStateError), no skips. Superseded by the stable final matrix after density refinement; original report `output/browser-runs/11336-5fd1ba71/report.json` retained.                                                  |
| Initial compact Chromium matrix                                                  | 13 passed, one 1024px visibility failure exposed inherited scroll; fixed. Subsequent geometry review tightened desktop Juz padding to keep its legend clear and Surah columns to fit the smaller shell.                                                                          |
| Earlier 84-case density matrix                                                   | Stopped after the owner requested the smaller content-sized modal. Chromium and Firefox each completed 28/28; WebKit completed responsive layouts but reached existing 90s limits in large screenshot/scan cases. This is historical evidence, not a final green matrix.         |
| Compact visual preview                                                           | PASS, 4 scenarios; 992px dialog and all 30 Juz at 1024×768 and 1280×720. Report output/browser-runs/28012-f2dcb02e/report.json.                                                                                                                                                  |
| Final content-sized browser selection                                            | PASS, 36/36 (28 Chromium, 4 Firefox, 4 WebKit), no skips/flakes/retries, 4.6m. Report output/browser-runs/45108-56aad2aa/report.json; log output/mushaf-index-content-sized-final.log.                                                                                           |
| `pnpm check:serial` at the pre-density theme checkpoint                          | FAIL: 15 unit files / 19 tests failed, 545 files / 4020 tests passed; format flagged 71 files; bundle budget failed. Build, app/browser types, lint, audio/content timing validators, type scale, motion and CSS utility stages passed. `output/mushaf-index-theme-quality.log`. |
| `pnpm build:pages` at the pre-density theme checkpoint                           | FAIL after successful Vite/PWA compilation: dist 12,737,724 > 12,582,912 bytes; initial route 202,125 gzip bytes (+2.4% above baseline), Home startup 556,418 (+3.4%). `output/mushaf-index-theme-pages.log`.                                                                    |
| Previous-density `pnpm build:pages`                                              | FAIL after successful Vite/PWA compilation: dist 12,738,233 > 12,582,912 bytes; initial route 202,131 gzip bytes (+2.4% above baseline), Home startup 556,459 (+3.4%). output/mushaf-index-theme-density-pages.log.                                                              |
| Final `pnpm exec tsc --noEmit` and `pnpm exec tsc --noEmit -p tsconfig.e2e.json` | PASS, both exit 0.                                                                                                                                                                                                                                                               |
| Final focused ESLint and source formatting                                       | PASS, exit 0; opt-in shared UI stylesheet checked explicitly with `--ignore-path .gitignore` because the normal UI ignore predates this phase.                                                                                                                                   |
| Final scoped formatting                                                          | PASS for final source, phase/report and evidence; whole-checkout format remains a historical failed gate (71 files) and was not rerun after unrelated concurrent changes.                                                                                                        |
| Final content-sized pnpm build:pages                                             | FAIL after successful Vite/PWA compilation: dist 12,746,111 > 12,582,912 bytes; initial route 202,219 gzip bytes (+2.4%), Home startup 557,809 (+3.6%). output/mushaf-index-content-sized-pages.log. Budgets and baseline unchanged.                                             |

The final selected matrix keeps all 28 Chromium index/layout/phone cases and four relevant cases each in Firefox/WebKit. Earlier larger matrices remain historical results; a selected local sweep is not reported as a complete matrix. No test assertions, coverage thresholds, inventory checks, timeouts, device scale or bundle ceilings have been reduced. The original responsive index report retains its historical gate failures separately.

## Visual/manual evidence

[Actual before/after gallery](../evidence/mushaf-index-theme-2026-12-07/README.md) and [measured verification](../evidence/mushaf-index-theme-2026-12-07/verification.json). Across 40 final palette captures, minimum sampled text contrast is 4.93:1 and control boundaries 3.13:1, every theme matches and every ground is opaque. All 20 geometry captures have 44px minimum targets, successful visible-center hit tests and no horizontal overflow. Palette/contrast JSON is saved beside each engine's screenshots. Review confirms complete phrases, one consistent paper/ink palette, restrained selection and a clear main action. The original generated concepts are composition references only.

## Documentation updated

README, architecture, design system, quality checklist, decision log, agent index and [the approved theme phase](../phases/MUSHAF_INDEX_THEME_LOCAL_2026_12_07.md).

## Decisions recorded

Selected reading theme owns the index. Reuse existing colors and accessibility precedence. Use the owner's latest smaller content-sized desktop geometry while preserving mobile recovery, page/verse bookmarks, preview/navigation semantics, source metadata, offline reader and optional paper texture. No commit, push or deployment.

## Known limitations or remaining risks

The final selected content-sized checks pass: 36 browser cases and 141 unit tests. This is not a complete checkout or CI pass. The earlier high-resolution WebKit capture timeouts remain documented; the final selected sweep uses CSS-resolution PNGs without changing the device environment, assertions or timeout. The whole-checkout gate is not green: its failed units include native widget/Category timeouts, translation-panel rendering, isolated-suite registry, worship scrolling/unavailable screen and learning-source evidence hashes; these independent changes remain untouched. The shared checkout also exceeds bundle ceilings and has formatting outside this scope. No thresholds, baselines, hooks or assertions were weakened. Complete compliance is not inferred from automated scans. Physical Android/virtual keyboard/TalkBack/VoiceOver and owner visual acceptance remain independent. All-30 visibility is an ordinary desktop text-size criterion; 200% text and exceptionally short windows preserve accessible reflow/scrolling.

## Out-of-scope findings

No global material redesign, religious-source changes, bookmark mutations, tracking/history or account operations. Existing unrelated pending work remains preserved.

## Recommended next step

Owner validation of the fresh theme screenshots and device checks, then a separate coordinated release-readiness decision. Preserve the no-push hold.
