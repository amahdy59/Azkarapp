# Phase Report — Focused Home prayer header, local 7 December 2026

## Objective

Implement the owner's corrected narrow prayer-area scope using the actual application as baseline. Preserve timing-card anatomy on every device; center only standalone tablet/desktop badges and refine the countdown header.

## Scope completed

Added a decorative circular frame around the existing tablet/desktop next-prayer icon. Applied shared-token name/countdown hierarchy and balanced padding with a 72px ordinary header minimum. Preserved the integrated three-pixel remaining-time bar, existing minute timeline, disclosure, aligned location and compact compass. Phone icon omission, grouped timing rail, badge positions and lower location are preserved. Existing standalone badges move to their top-edge center without changing glyphs or meaning.

## Files changed

- Application: `src/app/components/HomePrayerOverview.tsx`, `src/app/components/home-prayer-overview.css`.
- Tests: `src/app/components/HomePrayerOverview.test.tsx`, `e2e/home-aligned-location.spec.ts`.
- Documentation: README, design/prayer/quality contracts, decision log, agent index, [phase](../phases/HOME_PRAYER_HEADER_FOCUS_LOCAL_2026_12_07.md), this report and [evidence gallery](../evidence/prayer-header-focus-2026-12-07/README.md).

These files already contained independent pending work. The phase delta is limited to the above scope; repository-wide git diffs also contain earlier changes.

## Components added or modified

HomePrayerSummary receives an aria-hidden presentation frame; its data and callback interface is unchanged. HomePrayerOverview's standalone badge positioning changes in CSS only. Existing location, compass, progress and icon components are reused. No dependency or state field is added.

## User-visible changes

Tablet/desktop countdown has a framed prayer graphic, stronger time/name hierarchy and balanced insets. Existing wide-card status badges are centered. No monthly-calendar destination or unrelated dashboard design is introduced.

## Accessibility work

Decorative frame is hidden from assistive technology. Existing full countdown description, progress semantics, 44px actions, keyboard disclosure and focus recovery are preserved. Responsive checks cover enlarged/narrow text, RTL/LTR, theme/material recovery, high contrast, reduced transparency and app/OS reduced motion. Badges remain pointer-passive. Automated checks do not establish complete WCAG or physical assistive-technology acceptance.

## Tests added or updated

Unit assertion checks decorative frame ownership. Browser assertions check standalone badge centering, unchanged phone-corner placement, passive semantics, top-edge overlap and centered header icon. The browser suite emits relative timing-card geometry; a before/after comparison records zero differences across 30 cards at 390/834/1440px in both languages, covering dimensions, text/font/color and button/icon/name/time bounds. Comparison artifacts are in `output/prayer-header-focus/` and the retained gallery.

## Commands run

| Command                                                                                                                                                                                          | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline `pnpm test:e2e e2e/home-aligned-location.spec.ts --project=desktop-chromium` with selected Arabic widths, then both-language geometry cases                                             | 3 passed, then 6 passed before application edits.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `pnpm test:run` for HomePrayerOverview, HomeLocationRow, HomeQiblaControl, HomeScreen.render and prayerTimeline                                                                                  | Package-manager automatic dependency reconciliation stalled with registry errors; interrupted.                                                                                                                                                                                                                                                                                                                                                                 |
| Same five files through installed `node node_modules/vitest/vitest.mjs run`                                                                                                                      | 68 tests passed.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Installed TypeScript source and browser typechecks; focused ESLint                                                                                                                               | Passed. The later full check also passed both typechecks and complete lint.                                                                                                                                                                                                                                                                                                                                                                                    |
| `node scripts/run-browser-tests.mjs test e2e/home-aligned-location.spec.ts e2e/compact-prayer-status.spec.ts --project=desktop-chromium --workers=1` against the fresh local production snapshot | 27 passed.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Same two feature suites with Firefox and WebKit projects                                                                                                                                         | 54 passed; no retries or assertions relaxed.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Final selected Arabic crop captures                                                                                                                                                              | 3 passed.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `node output/prayer-header-focus/compare-cards.mjs`                                                                                                                                              | 30 cards, zero content/geometry/font/color differences in six responsive/locale cases.                                                                                                                                                                                                                                                                                                                                                                         |
| `pnpm check`                                                                                                                                                                                     | Initial attempts stalled in local receipt fingerprinting. CI mode at pnpm startup exposed differing global-store configuration. A fresh check was run through `pnpm exec node --input-type=module` setting `process.env.CI = '1'` only after pnpm startup, then importing the unchanged check runner; this disables local receipt reuse without removing stages. Failed in 963.8s: 4,113 unit tests passed, five failed; formatting and bundle budgets failed. |
| `pnpm build:pages`                                                                                                                                                                               | Vite/Pages artifact built; unchanged budgets failed: total 12,794,163 vs 12,582,912 bytes; initial route 203,792 gzip vs baseline 197,465; Home startup 559,514 gzip vs 538,204.                                                                                                                                                                                                                                                                               |

The full check passes toolchain, build, source/browser types, lint, audio/source/listening/provider timing checks, type scale, motion rules and CSS utilities. Its five failures are outside the changed feature: one Mushaf offline-cache timeout, one quality-receipt hook timeout and three MushafPageViewer assertions expecting the previous Ayah-button behavior. Formatting reports 13 shared-checkout files. Bundle measurements describe the combined changing checkout, not isolated feature cost. No budgets, coverage, timeouts or assertions were weakened. Full logs: `output/prayer-header-focus/check-fresh-installed-config.log`, `pages.log`, `after-browser-chromium.log`, `after-browser-engines.log`.

## Visual/manual evidence

Inspected actual rendered tablet/desktop headers and desktop prayer-area composition. Retained focused phone/tablet/desktop crops plus original desktop baseline in the gallery. Live compass readings are not physical-device evidence. The existing Home background and all unrelated sections were preserved.

## Documentation updated

Design/prayer/quality contracts document the narrow presentation delta and preservation criteria; phase/index/decision log record owner scope and local publication hold.

## Decisions recorded

Owner correction takes precedence over the earlier broad mockup. Preserve phone and all timing-card anatomy; center existing standalone badges only. Keep existing 600px location/icon and below-900px compass boundaries. No new monthly-calendar feature is included.

## Known limitations or remaining risks

The shared checkout is not release-ready because complete unit, formatting and bundle gates fail. Independent files changed during validation; successful feature evidence is not an exact-commit release pass. Human assistive-technology and physical compass acceptance remain separate. No commit, push, deployment or release-note rewrite occurred.

## Out-of-scope findings

Preserved pending Quran, worship, sharing, tooling, content and deployment changes. Stopped at reporting integration failures rather than modifying other phases to force green gates.

## Recommended next step

Owner review of the actual prayer-area screenshots, then a separate integration decision for full-checkout failures before publication.
