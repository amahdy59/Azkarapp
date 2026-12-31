# Phase Report — Responsive foundations and desktop prayer row

## Objective

Complete Phase 2 shared card and scroll foundations. Apply the owner's corrected desktop strip with a single prayer name, adjacent scheduled time and inline countdown. Use a 20px decorative prayer glyph inside a 32px circle at default text size.

## Scope completed

Classic is the phone default and Refined remains a saved device-local option. Desktop uses the existing dated prayer timeline and minute clock. Benefits uses three equal tabs and a header sharing action. Shared source pills preserve verified references. Native book, reference, Benefits and sharing scrollports gain small conditional edge gradients. Daily Hadith uses one heading and one primary action.

## Files changed

- docs/DESIGN_SYSTEM.md
- docs/PRAYER_TIMES.md
- docs/agent/DECISION_LOG.md
- docs/agent/INDEX.md
- docs/agent/phases/MASTER_UX_TAJWEED_RELEASE_PLAN_2026_12_31.md
- docs/agent/phases/RESPONSIVE_FOUNDATIONS_2026_12_31.md
- e2e/home-prayer-overview.spec.ts
- e2e/prayer-seconds.spec.ts
- e2e/prayer-strip-variants.spec.ts
- e2e/sharing-benefits-home.spec.ts
- public/release-notes.json
- scripts/run-affected-browser-tests.mjs
- src/app/App.tsx
- src/app/components/Card.tsx
- src/app/components/CollectionShareModal.tsx
- src/app/components/DailyLearningSection.test.tsx
- src/app/components/DailyLearningSection.tsx
- src/app/components/HomeCard.tsx
- src/app/components/HomePrayerOverview.test.tsx
- src/app/components/HomePrayerOverview.tsx
- src/app/components/LearningContent.tsx
- src/app/components/LearningSourceNotes.test.tsx
- src/app/components/LearningSourceNotes.tsx
- src/app/components/ReaderReferenceSheet.tsx
- src/app/components/ReferenceCard.test.tsx
- src/app/components/ReferenceCard.tsx
- src/app/components/ScrollEdgeViewport.test.tsx
- src/app/components/ScrollEdgeViewport.tsx
- src/app/components/SourcePill.tsx
- src/app/components/daily-learning-c.css
- src/app/components/home-prayer-overview.css
- src/app/components/scroll-edge.css
- src/app/components/sharing-steps.css
- src/app/i18n/ar.ts
- src/app/i18n/en.ts
- src/app/release-history.bin
- src/app/releaseHistory.data.json
- src/app/screens/BenefitsScreen.tsx
- src/app/screens/HomeScreen.render.test.tsx
- src/app/screens/HomeScreen.tsx
- src/app/screens/LearningReaderScreen.tsx
- src/app/screens/benefits.css
- src/app/screens/learn.css
- src/app/screens/settings/AppearancePanel.test.tsx
- src/app/screens/settings/AppearancePanel.tsx
- src/app/screens/settings/SettingsScreen.tsx
- src/app/screens/settings/SettingsScreen.types.ts
- src/app/state.test.ts
- src/app/state.ts
- src/app/types.ts
- src/lib/remoteSyncSnapshot.test.ts
- src/lib/remoteSyncSnapshot.ts

## Components added or modified

HomePrayerSummary, Card, HomeCard, ScrollEdgeViewport, SourcePill, ReferenceCard, ReaderReferenceSheet, BenefitsScreen, LearningContent, LearningSourceNotes, LearningReaderScreen, CollectionShareModal and DailyLearningSection.

## User-visible changes

The desktop row shows the prayer icon, name, scheduled time, remaining duration and disclosure on one line at ordinary text size. The smaller icon supports the prayer text hierarchy. Arabic and English durations use localized units. Enlarged text can wrap. Phone layout selection persists on the device. Sources use compact wrapping pills and verified links open in a separate tab. Scrolling retains native momentum and keyboard control.

## Accessibility work

The timer has a complete localized accessible name. Disclosure and other ordinary actions retain 44px targets and keyboard behavior. Tabs reuse the existing roving focus and RTL order. Linked source pills expose a new-tab description. Edge decoration is pointer-transparent. App and OS Reduce Motion disable edge transitions. Reduced transparency, high contrast and forced colors use a solid boundary. The sharing sheet retains its short-height whole-sheet recovery.

## Tests added or updated

Existing prayer variants, prayer overview, minute countdown and sharing/Benefits browser suites cover the new behavior. Unit coverage includes scroll endpoints, references, duration formatting, Daily Hadith hierarchy, settings persistence and the remote synchronization boundary. Exact results are recorded below as the candidate completes verification.

## Commands run

Verification is in progress. The current complete results include 207 passing focused tests across 11 files, passing application and browser test type checks, and seven passing desktop prayer browser cases before the final icon-size change. The production-configured Pages build passed with 586,448 gzip bytes for Home startup before final verification. The broader feature run was interrupted after individual passing cases and is excluded from complete-suite totals.

## Visual/manual evidence

Actual browser captures are stored in the isolated worktree's output/foundations-icon and output/foundations-final-cross directories. The final selected captures and exact release logs will be linked below.

## Documentation updated

The master plan, active phase brief, decision log, prayer-time contract, design system, agent index and bilingual release notes describe the accepted behavior.

## Decisions recorded

The owner selected Classic on phones, requested a single desktop row and requested a smaller decorative prayer icon. The implementation uses 20px for the glyph and 32px for its frame at the default text size.

## Known limitations or remaining risks

Physical-device and independent screen-reader verification remains pending. Browser keyboard and automated accessibility evidence does not establish full WCAG compliance. The initial temporary worktree and logs disappeared during the interrupted turn. This persistent worktree restores the candidate and uses fresh verification results.

## Out-of-scope findings

The master plan retains separate phases for Masbaha, immersive Quran playback, book chrome, Tajweed analysis, learning content and test-efficiency improvements.

## Recommended next step

Complete the required release gates for this phase, then continue the next owner-approved phase from the master plan.

## Current completion and remaining work

| Step                                          | Status      | Evidence                                                      |
| --------------------------------------------- | ----------- | ------------------------------------------------------------- |
| Reversible scaffold and Classic phone default | Complete    | Settings, normalization and sync-boundary tests               |
| Single desktop row and smaller prayer icon    | Complete    | Seven earlier desktop checks and two final icon checks passed |
| Shared cards, source pills and scroll edges   | Implemented | 207 focused tests passed before final visual corrections      |
| Benefits enlarged-text recovery               | Complete    | 12 development-browser checks passed across three engines     |
| Production-build feature verification         | Pending     | Earlier interrupted runs excluded from suite totals           |
| Full quality and pre-push gates               | Pending     | Earlier full check interrupted, no full-pass claim            |
| Commit, CI, deployment and production smoke   | Pending     | Current production remains 19b2ea47                           |

The 12 Benefits checks verify equal tab rows, 44px targets, unbroken words, tab keyboard behavior, source descriptions, native scroll endpoints and pointer-transparent edge decoration at 320/200%, 390, 768 and 1440px. A prior WebKit failure exposed a test keyboard shortcut assumption and was corrected to use the native End key. The production fixture will rerun these assertions.

Progress reports must identify the current step, completed work, remaining work and whether results apply to the current revision or an earlier revision.

### Production feature verification completed

All 46 cases in the selected production-build feature suite passed. The run covers book layout in both languages, book scroll stability, Daily Hadith offline and midnight behavior, reader references, sharing and Benefits reflow. The complete quality run found an unused lint suppression in ReaderReferenceSheet, which has been removed. The complete quality result and release steps remain pending.

### Full-gate findings

The complete suite ran 4,654 tests, with 4,653 passing and one presentation assertion expecting the former bracketed small element. The assertion now checks the exact citation in the source pill and verifies that the original pack remains intact. A separate complete lint rerun passed with zero warnings after removing the obsolete suppression. Formatting, build, type checks, content validators, motion checks, CSS checks and bundle budgets passed. A fresh complete gate is required before release.

### Release audit repair

The first push attempt stopped before quality checks on two high-severity advisories in ws 8.23.0, reached through Supabase Realtime. A narrow override selects ws 8.23.4, released on 18 December 2026 and outside the seven-day quarantine. Frozen installation succeeded and pnpm audit:prod reported no known vulnerabilities. The interface commit remains local until the tracked gates and exact-commit CI succeed.

### Owner hold and current verification status

The owner holds publication until all phases are implemented and tested. The push process was terminated and remote main was confirmed at 19b2ea47. The complete quality gate passed in 654.5 seconds and all 28 smoke cases passed. The broader affected suite had already completed roughly 200 cases. Exact completed and remaining inventories preserve that evidence while the remaining cases continue locally. Release steps remain held through Phase 9.

### Local continuation inventory and source-link correction

The interrupted suite preserved 221 completed cases. Playwright verified the remaining list contains exactly 1,350 cases, completing the original 1,571-case inventory. The continuation runs locally with no push parent. Source-note browser cases exposed an outdated accessible-name expectation. Updated assertions retain exact source-name and URL checks and additionally verify target, relationship attributes and the accessible new-tab description. These corrected cases require a targeted rerun before closing Phase 2.

### Source-reference verification completed

All 13 corrected book-source-notes browser cases passed in 6.6 minutes. They verify exact source-page corrections, source identities, destinations, external-link attributes, accessible new-tab descriptions, responsive layouts and offline behavior. The eight failures in the interrupted-snapshot continuation retain their original traces and are resolved by this complete targeted rerun. The broader local affected suite continues; publication remains held.

### Desktop date-rail verification completed

The continuation exposed an old desktop HH:MM:SS accessible-name assertion. The approved desktop row uses localized minute units and a prayer-context label. The desktop assertion now checks the exact fixed-time duration and Jumu‘ah identity while the phone and tablet assertions retain their existing formats. All four date-rail cases passed in 2.5 minutes, including 320px enlarged text, phone, tablet and desktop. The broad local continuation remains active, and publication remains held.

### Benefits endpoint verification completed

The broad continuation exposed an intermittent 1440px endpoint expectation after keyboard PageDown/End. The failed capture retained the final card and count but had remaining scroll clearance. The test still proves native keyboard scrolling, then resolves the endpoint against the current extent while content settles. It verifies the actual bottom position, absence of the after-edge and pointer-transparent hit testing. All 24 repeated checks passed across Chromium, Firefox and WebKit in four minutes. The broad continuation retains the original failure trace. No application behavior or assertions were weakened.
