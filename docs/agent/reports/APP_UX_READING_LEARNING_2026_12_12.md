# Phase 4 — Reading and learning

## Objective

Improve reading space, visible worship instructions and offline continuation on the local UX branch.

## Scope completed

Book controls remain visible throughout scrolling following owner review. Narrow layouts use accessible 45px page buttons and compact source locations. Single-segment phone pages use the dock location. First-time direct links show the page without a false resume notice.

Basic Wuduu and Salat open on the active instruction. Enlarged progress and navigation reflow. Offline library and download details identify verified text, complete books and earlier saved editions.

## Files changed

Reader screen/header/styles, worship guide/styles, learning catalogue screen, shared offline actions, offline label selector, bilingual learning labels, and their unit/browser regressions.

## Components added or modified

LearningReaderHeader, LearningReaderScreen, WorshipGuideScreen, LearnScreen and LearningOfflineActions.

## Accessibility work

Stable controls, native scroll recovery, named page buttons, keyboard panel focus recovery, enlarged Arabic/English text and forced-colors coverage. Automated axe assertions accompany layout tests.

## Tests added or updated

Book scrolling checks both bar rectangles during 70 increments. Book layout, resume, offline continuation and worship instruction tests cover visible geometry and state.

## Commands run

Final verification is in progress. Existing focused results include 15 Chromium reader cases, six fixed-bar cases across two previews, six worship geometry cases across three engines, 23 offline units, seven worship units and three production-style offline cases. TypeScript, focused lint and formatting passed. Production dependency audit found no known vulnerabilities.

## Visual/manual evidence

Screenshots in the session visualization directory show Arabic and English book, worship and offline states. Browser resize measurements at 390×844, 844×390 and 320×740 retained visible controls and usable text scrolling.

## Documentation updated

This phase report records the final owner direction and verification limits.

## Decisions recorded

Owner requires both header and footer to remain visible while scrolling. This supersedes automatic scroll collapse.

## Known limitations or remaining risks

Physical-device screen-reader and touch/rotation acceptance require real hardware. Browser simulations and accessibility scans cover only their tested conditions. PDF input evidence verification and complete quality gates are being finalized.

## Recommended next step

Review the integrated local preview after completed verification.
