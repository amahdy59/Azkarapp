# Phase Report — Mushaf toolbar highlighting and spacing

## Objective

Correct the inconsistent Tafsir/translation active surface and menu spacing shown in the owner's screenshot. This is a local correction within the existing toolbar/options phase.

## Scope completed

Expanded-button styling now targets only the shared furniture face. It no longer paints separate rectangular surfaces behind the resource icon and caption. The resource button retains one complete active surface and existing expanded semantics.

The desktop rail uses an 8px action gap across its internal reading tools and external Options/Enlarge controls. Nested vertical padding no longer changes the gaps; the playback-to-reading divider keeps intentional separation. English resource copy has spaces around the slash, and labels can wrap within the existing width. No source prose, scripture, storage, downloads or action callbacks change.

The owner's 8 December follow-up adds 4px outside each side of floating windows while retaining the existing control widths. Expanded windows grow from 152px to 160px (compact from 136px to 144px); collapsed windows grow from 60px to 68px. Visible reading controls retain 12px side insets, the bottom face has 12px clearance, and utility-to-Play separation is 12px. Collapsed windows use 8px top and 12px bottom padding. Ordinary action gaps remain 8px. Live page clearance includes the extra outer width; docked full-height geometry is preserved.

## Files changed

- `src/app/components/overlay-surfaces.css`: narrow the expanded-face selector.
- `src/app/components/mushaf-toolbar-approved.css`: shared action rhythm and unclipped labels.
- `src/app/i18n/mushafReaderOptions.ts`: English interface caption spacing.
- `src/app/components/mushafRailMetrics.ts` and `MushafPageViewer.tsx`: extra floating inset and matching live canvas clearance.
- `e2e/mushaf-toolbar-themes.spec.ts`: transparent child paint, active contrast, measured gaps, matching faces, full caption and dock/float/collapse regressions.
- Existing bounded phase and this report: scope, implementation and verification evidence.

Independent changes already present in these files/checkouts are preserved; this list describes only this follow-up.

## Components added or modified

No new component. Existing MushafToolRail, MushafChromeButton and MushafPageViewer presentation are corrected through their shared styles. All existing event/state owners remain authoritative.

## User-visible changes

- One continuous Tafsir/translation highlight without dark blocks behind its children.
- Even gaps and aligned faces for Bookmark, Meanings, Tafsir/translation, Options and Enlarge.
- English resource caption wraps completely at the existing toolbar width.

## Accessibility work

Preserved native actions, separate meanings switch, expanded state, existing help/focus recovery and minimum 44px targets. Browser assertions cover keyboard resource activation, selection surviving collapse, full captions and selected text contrast. Existing theme/axe and responsive Options checks are retained. Automated results do not establish physical-device or human assistive-technology acceptance.

## Tests added or updated

The transparency regression fails against the original implementation: the first child of the expanded resource button has `color(srgb 0.145098 0.170196 0.206275)` background instead of transparency. This reproduces the supplied screenshot defect. New geometry checks compare actual visible faces and 8px gaps in both languages, floating/docked modes and collapsed action recovery.

## Commands run

| Command                                                                                                                                                 | Result                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:e2e e2e/mushaf-toolbar-themes.spec.ts --project=desktop-chromium --grep 'midnight-solid-false'`                                              | Expected pre-fix failure: 1 failed, opaque icon child.                                                                |
| `pnpm test:run src/app/components/MushafToolRail.test.tsx src/app/components/MushafReadingChrome.test.tsx src/app/components/MushafPageViewer.test.tsx` | 55 passed across 3 files.                                                                                             |
| `pnpm test:e2e e2e/mushaf-toolbar-themes.spec.ts --project=desktop-chromium --grep 'action rhythm\|midnight-solid-false'`                               | 3 passed. Subsequent screenshot inspection identified the English-caption follow-up.                                  |
| Three-engine theme and responsive Options checks, run `16832-9246ed8a`                                                                                  | 57 passed, 3 WebKit Options interaction timeouts. All 30 theme/rhythm cases pass.                                     |
| `pnpm check` before padding follow-up                                                                                                                   | Failed: typecheck, lint, format, unit tests, bundle budget. Units: 4,125 passed, 2 failed; see limitations.           |
| Focused component suites after padding follow-up                                                                                                        | 55 passed in 3 files.                                                                                                 |
| Scoped ESLint after padding follow-up (viewer, interface copy, browser regression)                                                                      | Exit 0.                                                                                                               |
| `pnpm typecheck` after padding follow-up                                                                                                                | Exit 0; the concurrent study-panel typing has since been repaired independently.                                      |
| Three-engine padding/theme and selected Options verification                                                                                            | Run 61464-6d113f06: 36 passed, 3 failed (19.3m). All 30 theme/padding cases pass; 3 WebKit Options journeys time out. |

## Visual/manual evidence

Original failure capture: `output/browser-runs/44272-aff8968f/`. Initial corrected screenshot/geometry journeys: `output/browser-runs/39208-1b351879/`. Actual Arabic and English rail screenshots were inspected; the English clipping identified there was corrected before final verification. [Actual evidence gallery](../evidence/mushaf-toolbar-spacing-2026-12-07/README.md) preserves final highlighting captures from `16832-9246ed8a`. Padding follow-up captures from 61464-6d113f06 are in the same gallery; Arabic/English expanded and collapsed windows were visually inspected.

## Documentation updated

Appended the owner correction, implementation plan and acceptance checks to `docs/agent/phases/MUSHAF_TOOLBAR_OPTIONS_LOCAL_2026_12_07.md`. This report records exact scope and evidence without rewriting unrelated documentation.

## Decisions recorded

The owner's screenshot authorizes the bounded visual repair. Existing no-commit/no-push/no-deployment instructions remain in effect; no release notes or publication were changed.

## Known limitations or remaining risks

The checkout contains substantial independent pending work. Complete-quality and focused-browser outcomes must remain separate. No quality threshold, assertion, dependency or bundle budget is changed. The complete gate's recorded snapshot failed study-panel DOM keyboard types and two accessibility lint rules, formatting in 9 independent files, two units (study-panel naming and Mushaf offline cache timeout) and bundle budgets. Sizes were 12,803,148 total bytes against 12,582,912; initial gzip 203,789 against 197,465 baseline; Home startup gzip 560,011 against 538,204. Three WebKit Options cases timed out during tab/control activation under the concurrent full-check load; no assertions/timeouts were changed. Later focused follow-up uses the current checkout and does not certify a full-quality pass.

## Out-of-scope findings

The full quality run reports native DOM keyboard listener type errors in MushafStudyPanel. This follow-up does not edit that component. Publication readiness and unrelated source/selection work remain separate.

## Recommended next step

Review the corrected actual menu. Two optional refinements remain proposals: keep the Collapse utility neutral so gold consistently identifies a selected reading tool, and make the resource tooltip describe its next action (open/close). Neither is required for this repair or silently implemented here.
