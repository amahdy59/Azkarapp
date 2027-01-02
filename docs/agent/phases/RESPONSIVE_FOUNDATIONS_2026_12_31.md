# Phase 2 — Responsive cards and scroll edges

The owner prefers Classic on phones after reviewing Phase 0. Refined remains a reversible device-local choice in Appearance & language. On desktop, the latest instruction places the prayer icon, name, scheduled time, remaining duration and disclosure in one row. Show the prayer name once with the scheduled time beside it. Provide reflow for enlarged text and a complete accessible timer name.

## Implementation

- Reuse the normalized settings snapshot and shared radio controls for the layout choice. Exclude the device preference from remote synchronization.
- Use the existing dated prayer interval and minute clock for the desktop duration. Format units in the application language.
- Use shared Card surfaces and width constraints for Benefits and references. Place sharing in the Benefits header and keep three equal tab targets on mobile.
- Decorate existing native book, reference, Benefits and sharing scrollports with small conditional edge gradients. Preserve keyboard focus, scroll refs and the sharing sheet's short-height recovery. Reduced transparency and forced colors use a solid edge. App and OS Reduce Motion disable edge transitions.
- Present isolated source labels in small wrapping pills, with verified external links opening in a separate tab. Preserve reviewed source data and reading text.
- Give Daily Hadith one title and one primary action.

## Verification

Check Arabic and English at phone, tablet and desktop widths, including 320px with 200% text. Check desktop row geometry, scheduled time, countdown context, native disclosure focus and Classic–Refined round trips. Verify tab keyboard order, 44px targets, source destinations, scroll endpoints and overlay hit testing. Run the relevant unit and browser suites and the normal repository release gates. Record current results and screenshots in the phase report.

## Scope

Masbaha composition, immersive audio, broader book chrome, Tajweed and religious-content work continue in their own approved phases. The owner selected this phase after the reversible prayer scaffold. The master plan keeps the separate test-efficiency recommendations available for a later tooling change.

[Master plan](MASTER_UX_TAJWEED_RELEASE_PLAN_2026_12_31.md)

## Current progress

Phase 2 implementation is complete and verification is in progress. The desktop icon refinement is complete. The Benefits enlarged-text correction is complete and passed 12 development-browser checks across Chromium, Firefox and WebKit. The corrected browser test uses native End scrolling for WebKit and checks that Arabic words stay intact.

The 46-case production-build feature suite passed. The complete quality gate and 28 smoke cases passed. Remaining Phase 2 acceptance work covers the affected browser suite and any resulting corrections. Integrated release gates, CI, deployment and production smoke belong to Phase 9 under the owner’s publication hold. Interrupted runs are recorded separately and never count as successful full suites.

[Current phase report](../reports/RESPONSIVE_FOUNDATIONS_2026_12_31_REPORT.md)

## Owner publication hold

All pushes and deployments are held until the roadmap phases and phase-level tests are complete. Current work is local verification. The complete quality gate and 28 browser smoke cases passed. The attached push was cancelled to enforce the hold. Remaining affected cases run locally with preserved completed-case evidence. Phase 2 completion leads to the next local roadmap phase, with integrated release deferred to Phase 9.

## Local verification complete

All 1,571 affected cases have been exercised. The continuation's ten failed cases are matched to passing corrected reruns by file, title and browser project. The corrected source-note suite passed 13 cases, date-rail suite passed four, and repeated Benefits checks passed 24 cases across three engines. Final browser-test formatting and type checks passed. Phase 2 has zero unresolved automated cases in this inventory. Manual physical-device and independent screen-reader acceptance remain open. Final exact-candidate integration is held for Phase 9.
