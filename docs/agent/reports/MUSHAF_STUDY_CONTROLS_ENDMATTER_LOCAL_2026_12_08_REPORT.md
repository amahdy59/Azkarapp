# Phase Report — Study controls and end matter

## Objective

Apply the approved matching resource capsule, grouped reading options and concise supporting details after ayah navigation, locally.

## Scope completed

Both reader hosts reuse one resource menu and reading options menu. The ayah reference is read-only. Commentary and footnotes precede navigation, followed by Source and Offline access. Existing source, reading, audio and download owners are retained; active downloads expose cancellation when collapsed.

## Files changed

MushafStudyPanel, AyahTafsir, ControlTooltip, their CSS, localized interface labels, reader and feature tests, and the scoped design/architecture/quality/decision documentation. The shared checkout also contains extensive independent work.

## Components added or modified

Existing shared buttons, protected menus, resource hooks and responsive sheets were reused. No dependency was added.

## User-visible changes

The resource capsule matches the Mushaf selector; Options groups text size, linking and selected-ayah actions. Source attribution and offline controls appear after navigation. Verified availability is shown without scanning the saved inventory.

## Accessibility work

Native semantics, 44px targets, opaque protected menus, focus recovery, RTL/LTR and enlarged-text recovery are retained. Tooltip position is remeasured on header resize. The expanded download retains progress and cancellation. Automated scans do not replace manual screen-reader or device checks.

## Tests added or updated

Resource selection, source descriptions, linking, keyboard focus, navigation order, verified saved status, on-demand inventory, collapsed-download cancellation, and cross-engine responsive geometry and hit-testing.

## Commands run

- Focused six-suite run: 76 tests passed (`output/study-capsule-units-final.log`); semantic follow-up: 21 tests passed (`output/study-capsule-semantics-final.log`).
- Chromium browser feature run: 28 passed, 1 failed on a tooltip after text enlargement; fixed with resize observation. Final Chromium header run: 8 passed (`output/study-capsule-final-chromium.log`).
- Three-engine run: Chromium 8 and Firefox 8 passed; four WebKit desktop-width cases timed out under concurrent quality/build load. Four other WebKit cases passed (`output/study-capsule-cross-engine.log`). A standalone WebKit retry was started (`output/study-capsule-webkit-retry.log`).
- `pnpm check`: failed; application typecheck, build, lint, validators and CSS utilities passed. Browser types failed in unrelated `e2e/mushaf-menu-interactions.spec.ts:76`; formatting failed in nine shared-checkout files; six unrelated tests timed out, and one reader test used the removed inline linking checkbox. The reader test was updated for Options; its focused follow-up passed all 58 tests across three files (`output/study-capsule-followup.log`). Bundle limits failed (`output/study-capsule-full-check.log`).
- `pnpm build:pages`: compilation passed; bundle budget failed: total 12,815,531 bytes versus 12,582,912; initial gzip 203,817 versus baseline 197,465; Home startup 560,740 versus baseline 538,204 (`output/study-capsule-pages.log`). No ceilings changed.
- Scoped lint passed (`output/study-capsule-lint-verified.log`); application typing passed (`output/study-capsule-types-final.log`).

## Visual/manual evidence

Actual screenshots are under `docs/agent/evidence/mushaf-study-controls-2026-12-08/`, captured from Chromium run `9720-71526777`. The options image predates the final menu palette correction. No generated scripture was used as application content.

## Documentation updated

The bounded phase, design system, architecture, quality checklist, decision log and agent index describe the approved behavior and contracts.

## Decisions recorded

The owner-approved local phase supersedes the older study-switch and disclosure-order guidance. The existing publication hold and independent pending work remain.

## Known limitations or remaining risks

The full gate is not green. Whole-checkout bundle budgets and unrelated test/type/format failures must be resolved before release. WebKit and reader follow-up results are recorded in their logs. Human assistive-technology and physical-device acceptance remain outstanding.

## Out-of-scope findings

No source content, storage schema, release notes, commits or deployment were changed.

## Recommended next step

Review actual screenshots, finish the outstanding focused checks, and resolve shared-checkout release blockers before publication.
