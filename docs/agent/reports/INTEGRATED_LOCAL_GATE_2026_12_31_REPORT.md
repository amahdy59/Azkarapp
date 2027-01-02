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

The fixed total-output budget was resolved without raising the ceiling. The notification-navigation worker and legacy WebView compatibility worker were minified while preserving their behavior, with explicit lint annotations for their runtime environment. The focused notification suite passed 18/18. The resulting default build measured 13,893,551 bytes against the 13,893,632-byte ceiling.

The final `pnpm check` passed in **610.2 seconds** with every stage green. `pnpm test:e2e:fast` passed **28/28** in 2.5 minutes. `pnpm build:pages` passed with its bundle budget, and `pnpm audit:prod` reported no known vulnerabilities.

No push, deployment or production smoke run occurred. The branch remains local.
