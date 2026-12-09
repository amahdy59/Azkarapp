# Phase Report — Compact Mushaf toolbar

## Objective

Make tablet and short-window Mushaf tools slimmer and reduce scrolling inside the toolbar.

## Scope completed

Reuse the existing compact icon presentation by default for compact rails and windows at most 740px high. Explicit expansion remains visit-local across page changes. Reduce glyphs to 20px, action gaps to 4px and docked padding to 8px. Match playback/settings/enlarge anatomy to reading actions and omit decorative headings on constrained screens. Preserve 44px targets and the existing phone/portrait bars.

## Files changed

- `src/app/components/MushafPageViewer.tsx`
- `src/app/components/mushaf-toolbar-approved.css`
- `src/app/components/MushafPageViewer.test.tsx`
- `e2e/mushaf-compact-toolbar.spec.ts`
- `e2e/mushaf-button-consistency.spec.ts`
- `docs/DESIGN_SYSTEM.md`, `docs/agent/INDEX.md`, bounded phase and this report.

These files include independent pending work; this report describes only this toolbar change.

## Components added or modified

MushafPageViewer initial presentation and shared toolbar CSS; no new product component or state owner.

## User-visible changes

Tablets/short windows open with a slim named icon rail. Expanding retains labels with less padding and smaller icons. Docking remains independent. Reading text, playback, source geometry and saved progress are preserved.

## Accessibility work

Preserve accessible names, native semantics, 44px targets and focus on explicit expansion. Browser assertions verify center hit testing, viewport containment and no internal tool scrolling at ordinary and 200% interface text. Human assistive-technology/device acceptance remains separate.

## Tests added or updated

Added a component regression for compact initial state and explicit expansion across page changes. Added eight Arabic/English responsive cases at 1440×900, 1194×834, 1024×768 and 960×540, checking default/expanded states and 200% text. Updated alignment-test setup to explicitly expand tablet tools and select floating/docked states.

## Commands run

| Command                                                                                                 | Result                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/MushafPageViewer.test.tsx src/app/components/MushafToolRail.test.tsx` | 2 files, 44 tests passed; exit 0. Vitest reported a worker termination timeout after results.                                                                                                                                                             |
| Scoped `pnpm exec prettier --check` for changed source/tests                                            | Passed.                                                                                                                                                                                                                                                   |
| `pnpm test:e2e e2e/mushaf-compact-toolbar.spec.ts --project=desktop-chromium`                           | 8 passed, exit 0, 11.3 minutes including build on the busy shared workstation.                                                                                                                                                                            |
| `pnpm check`                                                                                            | Toolchain, build, app/browser types, lint, audio/timing checks, type scale and motion passed. Interrupted after prolonged contention while unit coverage/formatting remained unresolved; no full green result, budget or coverage claim.                  |
| Follow-up alignment and Firefox/WebKit checks using preview 4199                                        | Invalid: the original build directory was removed by cleanup after its owned test run ended. Missing-reader failures are not product conclusions.                                                                                                         |
| Fresh one-worker cross-browser run against owned server 4200                                            | First case timed out in initial `page.goto` before toolbar assertions (90 seconds). Only Skip to main content rendered. Stopped additional diagnostics under severe shared-workstation load (76 Node processes observed); no cross-browser passing claim. |

## Visual/manual evidence

Actual screenshots are under `output/browser-runs/27616-f5dace4a/tests/`, with `default-toolbar.png` for every scenario and `expanded-toolbar.png` for constrained rails. Inspected Arabic tablet default/expanded screenshots: all actions are visible and scripture retains the same centered geometry. The new assertions passed for every scenario, including enlarged interface text.

## Documentation updated

Added the bounded phase, design-system compact presentation contract and agent index entry.

## Decisions recorded

The owner's current request permits the smaller existing toolbar as default, superseding the earlier expanded tablet default and retained whitespace only.

## Known limitations or remaining risks

Full quality and cross-browser alignment acceptance remain incomplete. Shared workspace activity includes several independent quality/browser runs and extensive unrelated changes. This session stopped only its own diagnostic jobs. No commit, push or deployment was performed. Existing local publication holds remain documented in the active phases and decision log.

## Out-of-scope findings

Preview build output belongs to its owning browser run; retaining a second preview after that run exits is unreliable because cleanup removes the snapshot.

## Recommended next step

Resolve the final quality/cross-browser results before release; retain the verified compact sizing and source/state boundaries.
