# Phase Report — Mushaf toolbar spacing and inline zikr controls

## Objective

Preserve comfortable, clear toolbar actions while reducing wasted space, regularizing padding and correcting mismatched button edges. Remove the separate text-enlargement action from Qur'an passages inside zikr groups.

## Scope completed

The shared rail uses an 8px action gap, including nested groups and presentation controls, with 16px top/bottom padding in floating, collapsed and docked states. Redundant visible headings are omitted while the named semantic tools group remains. Compact playback and Options faces fill their targets like Enlarge, removing the 40px-versus-44px mismatch. Existing theme, focus, motion and resource controls remain owned by their original components.

QuranWordText renders the existing source paragraph and word-meaning attributes directly, without its separate QuranReadingZoom wrapper. Dedicated Mushaf enlargement remains available.

## Files changed

- src/app/components/mushaf-toolbar-approved.css
- src/app/components/QuranWordText.tsx
- src/app/components/QuranVerseText.test.tsx
- src/app/components/ControlTooltip.tsx
- e2e/mushaf-toolbar-spacing.spec.ts
- docs/agent/phases/MUSHAF_TOOLBAR_SPACING_2026_12_09.md
- docs/agent/INDEX.md
- This report

## Components added or modified

QuranWordText, ControlTooltip and the shared Mushaf rail styles. No new component or runtime dependency.

## User-visible changes

Consistent gaps and edge padding, aligned compact button faces, quieter visual hierarchy, and no separate enlargement button beneath inline zikr Qur'an text.

## Accessibility work

Native names and keyboard semantics, visible focus and 44px minimum targets are retained. Original source nodes and word-meaning keyboard actions are preserved. Enlarged interface text retains named icon recovery. No complete assistive-technology certification is claimed.

## Tests added or updated

QuranVerseText regressions assert the absence of the removed control while preserving word nodes and meaning activation in QCF and Unicode modes. A separate focused browser suite measures gaps, matching face widths and top/bottom clearance in Arabic/English, short/desktop windows and collapsed modes, including 200% interface text. Existing consistency and compact-toolbar suites remain intact.

## Commands run

| Command                                                                                                                                                                                         | Result                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| pnpm test:run src/app/components/QuranVerseText.test.tsx src/app/components/MushafToolRail.test.tsx src/app/components/MushafPageViewer.test.tsx                                                | PASS: 3 files, 54 tests (latest rerun)                                                           |
| pnpm typecheck                                                                                                                                                                                  | PASS                                                                                             |
| pnpm exec prettier --check src/app/components/mushaf-toolbar-approved.css src/app/components/QuranWordText.tsx src/app/components/QuranVerseText.test.tsx e2e/mushaf-button-consistency.spec.ts | PASS                                                                                             |
| pnpm test:run src/app/components/ControlTooltip.test.tsx                                                                                                                                        | PASS: 7 tests                                                                                    |
| E2E_BASE_URL=http://127.0.0.1:4177 pnpm test:e2e e2e/mushaf-toolbar-spacing.spec.ts --project=desktop-chromium --workers=1                                                                      | PASS: 4 cases                                                                                    |
| pnpm check                                                                                                                                                                                      | FAIL: 13 unit failures, 10 documentation formatting warnings and total bundle ceiling; see below |

The complete check passed toolchain, build, application/browser type checks, lint, audio/timing validators, type-scale, motion and CSS utilities. Unit totals: 571 files passed / 6 failed; 4,183 tests passed / 13 failed. Failures concern App composition/routing (6), Mushaf offline cache (2), Arabic PDF (1), worship publication (2), unused-CSS tooling (1) and source-English edition tooling (1). Many are timeouts under contention; no unrelated implementation was changed to hide them. Total output was 12,972,923 bytes against the unchanged 12,582,912-byte ceiling. Formatting warnings concern independent documentation, including DECISION_LOG and DESIGN_SYSTEM. No full-green or release claim is made.

## Visual/manual evidence

Final production-snapshot command: `pnpm test:e2e e2e/mushaf-toolbar-spacing.spec.ts e2e/mushaf-button-consistency.spec.ts e2e/mushaf-compact-toolbar.spec.ts --workers=2` — **48 passed in 8.4 minutes**, 16 each in Chromium, Firefox and WebKit. Run report: `output/browser-runs/26292-2047b516/report.json`. This supersedes earlier browser failures during diagnosis; no test was skipped or weakened. The final source and evidence documentation pass the scoped Prettier check; ControlTooltip passes focused ESLint and the final application typecheck.

Passing development-preview Chromium evidence is under output/browser-runs/18212-98a39a88/tests. The final production-snapshot evidence is under output/browser-runs/26292-2047b516/tests, including docked/collapsed Arabic and English at 960×540 and 1440×900, and floating desktop screenshots. Four stable copies and an inventory are saved in [the evidence gallery](../evidence/mushaf-toolbar-spacing-2026-12-09/README.md). The floating English, short Arabic and collapsed Arabic screenshots were visually inspected. The initial CLI screenshot only showed a loading recovery and is explicitly excluded from toolbar acceptance.

## Documentation updated

Bounded phase, agent index and this report.

## Decisions recorded

Owner requests preserve the older comfortable shapes while reducing space and improving clarity; equal visual edges include Enlarge. No religious-source decision or content edit.

## Known limitations or remaining risks

The shared checkout contains extensive independent tracked and untracked changes. They are preserved. Whole-checkout checks and browser outcomes must be distinguished from the focused component pass. No commit, push or deployment has occurred.

## Out-of-scope findings

The CLI's default Chrome executable is absent; evidence uses the already installed Chromium runtime through an output-local configuration. The first superseded browser run was cancelled after the compact-face correction; it is not reported as a pass.

## Recommended next step

Feature verification is complete. Reconcile the whole-checkout unit, formatting and bundle release blockers in their owning scopes before publication.

## Browser findings repaired

The first fresh geometry run exposed short-window flex compression and a 4px collapsed Enlarge icon offset. The rail's nested tool list now retains its intrinsic height; short windows use a smaller utility-group separator while preserving the 8px action rhythm and 16px edge padding. Collapsed faces remove their unused label column. Wrappers use flex layout so enlarged text cannot add baseline whitespace around inline buttons. Rail tooltips clear the entire rail edge, preventing dock help from intercepting the neighbouring collapse button. Existing hoverability and keyboard descriptions remain intact.
