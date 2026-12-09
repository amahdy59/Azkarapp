# Mushaf header-border progress — approved local 8 December 2026

## Owner decision and scope

The owner rejects the detached label/track below the Surah/Juz controls and requests embedding daily reading progress into the header's lower stroke. This supersedes the earlier separate progress row and bottom-of-reader daily progress placement. Use the existing lower divider as a slim logical-direction track and set a compact page-count label into it. Preserve ordinary header height, source text, page navigation, goal/history calculation, offline persistence, study controls and the local publication hold. Single-surah position progress remains separate.

## Inspected implementation and plan before refinement

1. Reuse MushafDailyProgress, ProgressBar, MushafDesktopHeader and the phone control band. Move daily progress out of the location controls' flow and anchor it to the header boundary, preserving source-page alignment and shared study-header geometry.
2. Show localized compact counts with a non-colour completion check and complete accessible daily context. Keep one semantic progressbar and one polite summary. Use the current reader paper/ink, semantic accent, forced-colour recovery and app/OS reduced-motion behavior.
3. Add focused component and actual browser regressions for zero/partial/complete/free reading, both directions, phone/tablet/desktop, 320px/200% text, normal/still motion and header-edge geometry. Capture actual screenshots and inspect them.
4. Run targeted tests, intact pnpm check and Pages build; record exact results and independent checkout failures without weakening checks. Preserve all concurrent changes. No commit, push, deployment or release-note change.

## Owner spacing and width correction

The owner requests moving the inlaid progress lower so it does not touch header controls, asks whether it should span the screen and questions the footer divider. Provide at least 8px clear space above the count at ordinary text, align desktop progress to the measured Mushaf source width and inset phone/tablet tracks by 16px. A bounded 16px increase in bottom header breathing room is approved by this correction; enlarged labels may recover intrinsically. Remove the redundant decorative footer rule in this daily-reader presentation while preserving the single-surah position indicator and footer actions.
