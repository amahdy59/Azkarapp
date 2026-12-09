# Focused Home prayer header — approved local 7 December 2026

The owner rejects the broad dashboard mockup, supplies the actual prayer-area screenshot and authorizes implementation of the corrected bounded design. Existing desktop/tablet/phone prayer cards are the baseline. Only existing desktop/tablet status badges move to the center of the top edge; phone badge placement, all card anatomy, typography, timing, state and interactions remain unchanged. The primary change is the upcoming-prayer countdown header and its existing adjacent controls. Preserve independent pending work and the existing no-commit/no-push/no-deployment hold.

## Plan and boundaries

1. Capture the current prayer-area implementation before changing application sources. Reuse HomePrayerSummary, HomeLocationRow, HomeQiblaControl, ProgressBar and the existing icon/theme layers.
2. Refine only the summary's internal balance, inset spacing, next-prayer icon frame and countdown hierarchy. Keep the integrated top-edge remaining-time track, minute clock, full accessible countdown, deliberate 44px disclosure and all calculation/rollover/compass safeguards. Preserve phone icon omission, compact shared phone rail and below-rail phone location. Retain the existing 600px aligned-location and below-900px compass boundaries; allow enlarged text to stack.
3. Center existing badge containers only for the separate tablet/desktop timing cards; retain their glyphs, meanings and passive semantics. Do not change timing-card dimensions, icon/name/time positions, materials, selection or recording rules.
4. Add focused unit/browser coverage, compare actual responsive before/after geometry and screenshots, and verify Arabic/English, Glass/solid, narrow/enlarged text, keyboard/disclosure, high contrast and both reduced-motion paths. Use repository scripts for targeted checks, pnpm check and Pages build. Record exact results without weakening assertions or budgets.
5. Update the design/prayer/quality contracts, decision log, current index pointer and structured report. No new monthly-calendar feature, new dependency, content edit, persisted field, network request or deployment belongs to this visual refinement.
