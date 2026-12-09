# Phase Report — Desktop Home location, 8 December 2026

## Objective

Apply the approved desktop location concept and subsequent actual-screenshot sizing/icon corrections locally.

## Scope completed

Desktop (900px and above) location typography, separate surfaces, aligned full-height action and larger icons. Keep the existing bounded header allocation and responsive stacking.

## Files changed

- src/app/components/HomeLocationRow.tsx
- src/app/components/home-prayer-overview.css
- src/app/components/HomeLocationRow.test.tsx
- e2e/home-aligned-location.spec.ts
- docs/DESIGN_SYSTEM.md
- docs/agent/DECISION_LOG.md
- docs/agent/INDEX.md
- This phase, report and evidence directory.

These files already contained independent pending changes; this list identifies this phase's touched files, not ownership of their entire diffs.

## Components added or modified

HomeLocationRow reuses Button, existing icons, localized qibla.locationTitle and protected ControlTooltip. No new reusable component or dependency.

## User-visible changes

Secondary Location label, wrapping place name, trailing chevron, independent current-location button, semantic hover/focus paint and keyboard/pointer help. The owner correction stretches detection to the full header height with a 72px minimum width/height and matching 20px corners. Desktop pin is 28px; crosshair is 32px. Phone/tablet visual sizes remain unchanged.

## Accessibility work

Preserved full accessible place/source, independent selection/detection, loading announcement, native disabled state and existing focus recovery. Protected help dismisses with Escape. Natural reflow and 44px minimum targets remain; full-height desktop action is larger. Focused axe, keyboard, breakpoint and 200% text cases passed. No human assistive-technology certification is claimed.

## Tests added or updated

Unit coverage checks localized hierarchy and omission from compact phone markup. Browser coverage checks independent control spacing, 72px minimums, matching top/height, icon sizes, protected help and 200% desktop overflow in both languages.

## Commands run

| Command                                                                                                                                  | Result                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| pnpm test:run src/app/components/HomeLocationRow.test.tsx src/app/components/HomePrayerOverview.test.tsx                                 | PASS: 32 tests, 2 files.                                                          |
| pnpm test:e2e e2e/home-aligned-location.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke | Initial 30/30 pass; sizing/enlarged-text follow-up 30/30 pass.                    |
| Same browser selection with --grep=1440px after icon change                                                                              | PASS: 6/6, both languages across Chromium, Firefox and WebKit.                    |
| pnpm exec prettier --check (four changed code/test files)                                                                                | PASS.                                                                             |
| pnpm check                                                                                                                               | FAIL in 675.2s: format, unit tests and bundle budget; see below and archived log. |

One attempted filtered command used a shell pipe in the grep argument and failed before running tests. The successful complete follow-up supersedes it.

## Visual/manual evidence

[Actual Arabic desktop](../evidence/home-desktop-location-2026-12-08/desktop-ar.png), [English desktop](../evidence/home-desktop-location-2026-12-08/desktop-en.png), [Arabic 200% text](../evidence/home-desktop-location-2026-12-08/desktop-ar-200pct.png). Latest desktop screenshots include the visible keyboard focus ring; the enlarged-text screenshot predates the purely visual icon enlargement. Full browser/check logs are archived beside them. Actual Arabic screenshot inspected after the final icon correction.

## Documentation updated

Bounded phase, design-system desktop exception, decision-log sizing correction, index and this report.

## Decisions recorded

Keep aligned header placement/intrinsic heights and existing column allocation. Actual owner screenshots supersede the initial 48px icon action with full-height 72px-minimum geometry; later correction enlarges the two primary icons only.

## Known limitations or remaining risks

The shared checkout is not release-ready. The complete check passed toolchain, build, typecheck, browser types, lint, all source/timing validators, type scale, motion rules and CSS utilities. Unit suite: 4170 passed, 1 failed; scripts/run-feature-browser-tests.test.mjs reports unmapped independent card-hover-feedback.spec.ts. Formatting reports 12 files (including shared INDEX/DECISION_LOG). Bundle result: total 12,832,292 bytes exceeds 12,582,912 ceiling; initial route 203,837 gzip bytes vs 197,465 baseline; Home startup 575,247 vs 538,204 baseline. No budgets/assertions were weakened. The full check preceded the final CSS/icon refinements; focused final browser and formatting checks cover those refinements. Full-check failure does not establish a green release gate for the final tree.

## Out-of-scope findings

Independent pending files and publication holds remain. No commit, push, deployment or release-note rewrite.

## Recommended next step

Review the actual desktop appearance; reconcile the independent whole-checkout blockers in the coordinated release scope before publication.
