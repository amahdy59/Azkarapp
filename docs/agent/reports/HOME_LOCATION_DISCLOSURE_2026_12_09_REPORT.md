# Phase Report — Home location and prayer disclosure

## Objective

Remove the misleading location chevron, center prayer-header elements, retain a small phone city caption and give timetable disclosure an independent unobtrusive corner position.

## Scope completed

Location selection retains its existing action without a decorative arrow. Timetable disclosure is an absolute overlay with no reserved layout space. It appears at logical start on phones (Arabic bottom-right, English bottom-left) and logical end on tablet/desktop (Arabic bottom-left, English bottom-right). Equal columns and symmetric insets preserve content alignment. Block padding increases by 2px on both edges, adding the requested top clearance while retaining vertical centering.

The final owner correction removes the disclosure hover fill and generic icon-motion cue. The chevron remains transparent, including on hover; its native focus indicator remains visible. No calculation, location/sensor behavior, content, state, network boundary or dependency changed.

## Files changed

- src/app/components/HomeLocationRow.tsx
- src/app/components/HomePrayerOverview.tsx
- src/app/components/home-prayer-overview.css
- src/app/components/HomeLocationRow.test.tsx
- src/app/components/HomePrayerOverview.test.tsx
- e2e/home-prayer-overview.spec.ts
- docs/DESIGN_SYSTEM.md
- docs/PRAYER_TIMES.md
- docs/agent/DECISION_LOG.md
- docs/agent/INDEX.md
- docs/agent/phases/HOME_LOCATION_DISCLOSURE_2026_12_09.md
- This report.

Existing independent changes in these shared files were preserved. The temporary compact-status border assertion was restored to its existing zero-border expectation after the owner rejected the circular outline.

## Components added or modified

HomeLocationRow and HomePrayerSummary presentation; HomeQiblaControl alignment through its existing stylesheet. No new component or state owner.

## User-visible changes

Phone location shows a centered pin above a visible wrapping caption, adapting between the existing micro and xs type sizes. Qiblah stays centered within its cell, including stacked enlarged-text layouts. Countdown text is separate from Show/Hide timings. The bare corner chevron neither shifts text nor paints a square/circular hover patch.

## Accessibility work

Preserved localized names, full countdown/location descriptions, expanded/controls state, disabled location-recovery handling, 44px targets, Enter activation, focus retention and inset keyboard focus. Existing app/OS reduced motion and compass uncertainty/permission safeguards remain. Browser and axe checks do not certify physical-device or assistive-technology acceptance.

## Tests added or updated

Unit assertions retain only the location pin and verify that countdown and disclosure are independent. Existing browser assertions cover visible city captions, bottom-corner placement, symmetric card padding, Qiblah cell centering, identical content bounds with/without the chevron, transparent hover, hit testing and unchanged prayer/location flows.

## Commands run

| Command                                                                                                                                                                                          | Result                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm test:run src/app/components/HomeLocationRow.test.tsx src/app/components/HomePrayerOverview.test.tsx src/app/components/HomeQiblaControl.test.tsx src/app/screens/HomeScreen.render.test.tsx | Latest source: 4 files, 68 tests passed.                                                                                                                                                                                                                                                                                        |
| Focused ESLint and Prettier checks                                                                                                                                                               | Final focused ESLint passed; scoped Prettier and diff checks passed.                                                                                                                                                                                                                                                            |
| Selected Home overview, long-location and compact-status browser cases across Chromium, Firefox and WebKit                                                                                       | 40 passed, 5 WebKit timeouts (overview ar 834/1440/320 and en 834/1440). Chromium/Firefox selected cases passed. Separate all-width header check: Chromium and Firefox passed, WebKit timed out waiting for hover.                                                                                                              |
| pnpm check                                                                                                                                                                                       | Earlier revision: typecheck, browser types, build, audio/timing/type-scale/motion checks passed; lint failed on unrelated unused Page import in e2e/dropdown-protection.spec.ts:2. Stopped after subsequent owner revisions superseded that snapshot; complete units/formatting were unfinished. No complete gate pass claimed. |
| pnpm build:pages                                                                                                                                                                                 | Last completed build: Vite/PWA succeeded, bundle gate failed: 12,988,613 bytes exceeds 12,582,912 bytes. No ceiling raised.                                                                                                                                                                                                     |
| git diff --check on scoped implementation/tests                                                                                                                                                  | Passed.                                                                                                                                                                                                                                                                                                                         |

Final browser command:

```powershell
node scripts/run-browser-tests.mjs test e2e/home-prayer-overview.spec.ts e2e/compact-prayer-status.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --grep 'Home overview|Home long location|compact prayer status ar glass (390|834|320)px'
```

Intermediate browser snapshots were stopped when owner feedback changed placement, padding, caption or hover requirements. A 4.5px stacked Qiblah offset found in an intermediate regression was corrected with symmetric block padding. An initial browser process launch exited before running tests; launching the repository wrapper directly with Node succeeded.

## Visual/manual evidence

Actual screenshots under output/playwright/home-overview and output/playwright/compact-prayer-status. The phone/tablet strip images were inspected during refinement; final phone, tablet and 320px/200% strip captures were visually inspected. Screenshots are actual application output, not mockups.

## Documentation updated

Design system, prayer presentation contract, decision log, agent index, bounded phase and this report. Latest owner feedback supersedes the earlier inline-chevron, narrow pin-only, circular-outline and reserved-gutter choices.

## Decisions recorded

Separate decorative location identity from timetable disclosure. Use a bare bottom-corner overlay, mirrored with language; it must reserve no space or displace the city. Preserve centered, visible mobile location text and remove pointer-hover paint from this overlay.

## Known limitations or remaining risks

The extensive shared checkout predates this phase. The earlier unused-import lint failure was subsequently corrected elsewhere in the checkout; the last completed Pages build still exceeds the existing bundle ceiling. No final complete release gate has passed. Full pnpm check did not finish on the final revision; no commit, push, deployment or production verification was performed. Independent physical-device and assistive-technology acceptance remain separate.

## Out-of-scope findings

Unrelated checkout modifications and release blockers were preserved; no tests, assertions, coverage thresholds or budgets were weakened.

## Recommended next step

Review the final visual result locally, then resolve the combined-checkout release blockers and run the full exact-input release gates before publication.

## Final verification details

The broad final browser report is output/browser-runs/41872-011369fb/report.json (40 passed, 5 failed). WebKit failures were timeouts during prayer-evidence clicks, prayer-card focus or initial timetable visibility; they do not establish a passing full WebKit flow. The isolated header regression report is output/browser-runs/37364-b91a3c6a/report.json (2 passed, 1 WebKit hover timeout). No timeouts, assertions or checks were weakened. WebKit remains unresolved and no full browser-green claim is made.

Final focused ESLint passed. Latest unit run passed 68/68. Last Pages build produced a Vite/PWA artifact but failed the existing total bundle ceiling. Full exact-input release verification remains required before any publication.
