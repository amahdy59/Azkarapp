# Integrated local gate

Date: 31 December 2026

## Objective

Verify the locally assembled responsive, prayer, books, references, Tajweed and learning work after the phase audits, without publishing it.

## Completed local verification

- `pnpm check` passed in **655.9 seconds**. The pass included the build, bundle budget, CSS utility validation, typecheck, browser test types, lint, formatting, audio and media catalogues, Quran and listening timings, timing previews, type scale, motion rules and the full unit suite.
- `pnpm test:e2e:fast` passed **28/28** in 2.0 minutes on desktop Chromium.
- `pnpm build:pages` passed. The Pages build generated the PWA service worker and the bundle budget passed.
- `pnpm audit:prod` passed with **No known vulnerabilities found**.

## Phase evidence

- Phase 2 responsive foundations: 1,340 continuation cases passed after the preserved 221-case baseline, with the recorded initial 10 selection failures corrected in reruns.
- Phase 3 prayer and Qiblah audit: 95/95 focused cases passed across Chromium, Firefox and WebKit.
- Phase 4 Masbaha audit: 76/76 focused cases passed across Chromium, Firefox and WebKit.
- Phase 5 audio and Mushaf audit: 139/139 focused cases passed across Chromium, Firefox and WebKit.
- Phase 6 books and references audit: 160/160 baseline cases passed, followed by 48/48 compact-chrome cases across the three browser engines.
- Phase 7 Tajweed audit: 108/108 browser cases and 35/35 unit tests passed.
- Phase 8 learning questions and benefits audit: 91/91 browser cases and 55/55 unit tests passed.

## Remaining release work

The code and documentation remain local on `codex/local-test-efficiency`. No push, deployment, production smoke run or release-note rewrite occurred. Manual physical-device and assistive-technology acceptance remains required for final release evidence. The seven-question quiz expansion and Tajweed visual refinement are implemented locally, with the remaining publication blocker recorded below.

## Post-implementation gate note

After the seven-question and Tajweed changes, a fresh `pnpm check` passed every stage except the fixed default-build total-output budget. The current feature tree measured 13,894,801 bytes against the 13,893,632-byte ceiling. The pre-feature local commit `f9debe3c` measured 13,894,720 bytes against the same ceiling, so the overage predates this feature and grew by 81 bytes. No ceiling or baseline was raised. The Pages-mode build still passed its bundle budget, and production audit reported no known vulnerabilities.
