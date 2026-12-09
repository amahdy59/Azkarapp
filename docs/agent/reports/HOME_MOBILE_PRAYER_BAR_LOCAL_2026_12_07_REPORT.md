# Phase Report — Compact mobile prayer bar

## Objective

Implement the owner-approved phone countdown/Qiblah/city composition and subsequent alignment/spacing corrections. Work remains local; no commit, push or deployment.

## Scope completed

Below 600px, the existing summary composes countdown first, icon-only Qiblah second and city selection third in application reading order. The existing timing disclosure shares the countdown control. Repeated next-prayer identity and the lower phone location/refresh row are removed. Existing tablet/desktop and prayer-tile anatomy remain unchanged.

## Files changed

- HomePrayerOverview.tsx, HomeLocationRow.tsx, HomeQiblaControl.tsx, home-prayer-overview.css and HomeScreen.tsx.
- prayerLocations.ts and Arabic/English dictionaries; focused component/location/screen tests.
- home-mobile-prayer-bar.spec.ts and existing compact-prayer-status, home-aligned-location, home-prayer-overview and home-prayer-status browser regressions.
- Scoped phase, decision log, current index, design/prayer/quality contracts and actual screenshot gallery.

These files already contain independent pending changes. This report claims only the bounded mobile work.

## Components added or modified

Reuse the existing HomePrayerSummary, HomeLocationRow, HomeQiblaControl and ProgressBar. No dependency or new service.

## User-visible changes

Three equal centered groups, no visible compass instructions/name, city pin without dropdown arrow, city-only known-location caption, larger compass, 6px pin spacing and inline remaining caption with a small trailing disclosure chevron. Arabic starts at the right. Unknown/approximate/custom labels remain honest. Long labels and enlarged text recover by wrapping/stacking. Existing settings retains explicit GPS acquisition.

## Accessibility work

Native 44px controls, visible focus, semantic reading/tab order, full accessible location and compass state, full countdown description and preserved manual disclosure. Compass permission remains gesture-owned and uncertain states never invent a heading. Top-edge remaining-time progress retains minute reconciliation. State announcements are preserved. Physical compass and human assistive-technology acceptance remain separate from browser automation.

## Tests added or updated

Unit regressions cover short captions/full accessible location, approximate/custom/unknown names, single mounting/focus recovery, mobile semantic order, disclosure and icon-only permission recovery. Browser regressions assert complete five-prayer availability, RTL/LTR, theme materials, 390/320px, 200% text, 44px hit targets, keyboard disclosure, center alignment, compass size, city settings/GPS entry, axe and accessibility fallbacks.

## Commands run

| Command                                              | Result                                                                                                                                                                                                                           |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Targeted baseline home-aligned-location Arabic 390px | 1 passed before source changes                                                                                                                                                                                                   |
| Targeted Vitest seven-file suite                     | 7 files, 83 tests passed                                                                                                                                                                                                         |
| pnpm typecheck                                       | Passed on final TypeScript inputs                                                                                                                                                                                                |
| pnpm typecheck:e2e                                   | Passed                                                                                                                                                                                                                           |
| Focused ESLint                                       | Passed                                                                                                                                                                                                                           |
| Focused Prettier check                               | Passed                                                                                                                                                                                                                           |
| pnpm check                                           | Incomplete: interrupted after shared-checkout MushafStudyPanel type/lint failures; build and browser types passed, as did toolchain, audio/timing/type-scale/motion stages. Coverage/full formatting completion is not claimed.  |
| pnpm build:pages                                     | Vite/PWA build completed; budget gate failed: total 12,801,104 > 12,582,912 bytes; initial route gzip 203,823 vs baseline 197,465 (+3.2%); Home startup gzip 560,144 vs baseline 538,204 (+4.1%). No budget or baseline changed. |

Earlier exploratory browser runs exposed CSS specificity, narrow countdown alignment and long custom-label word wrapping; these were repaired without weakening assertions. The final 36-case run passes. The broader earlier run was stopped after superseding those styles and is not claimed as a completed matrix.

## Visual/manual evidence

[Actual browser gallery](../evidence/mobile-prayer-bar-2026-12-07/README.md) includes the original phone crop and engine/language/material/viewport captures. Generated concepts are not test evidence. Browser keyboard/hit testing is automated; independent device/AT acceptance is not claimed.

## Documentation updated

Design system, prayer-times contract, quality checklist, decision log, current agent index and scoped phase document the owner corrections and phone-only override.

## Decisions recorded

The current owner request supersedes earlier phone summary/location presentation only. Preserve every calculation, sensor trust/permission, prayer tracking, state normalization, reminder, source content and offline boundary. Preserve independent work and publication hold.

## Known limitations or remaining risks

Shared checkout is actively changing; earlier full-check failures do not establish a clean release baseline. Build budgets remain blocked. Complete release certification and physical device/AT acceptance are not claimed.

## Out-of-scope findings

Temporary incomplete MushafStudyPanel source initially prevented a browser build; later builds succeeded. Its earlier event typing/accessibility errors belong to independent work. No unrelated source repair or release operation was performed.

## Recommended next step

Owner review of actual phone captures, then consolidated exact-input quality/release verification when independent changes settle and the publication hold is lifted.
