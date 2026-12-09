# Phase Report — Compact mobile/tablet Mushaf progress

## Objective

Reduce daily-progress chrome to give the Arabic Mushaf more vertical space.

## Scope completed

Moved mobile/portrait-tablet daily progress into the existing location group. The localized count sits beside the selector; its 3px track sits below the group with 6px reserved clearance. Removed the separate 44px progress row and its 4px margin. The progress header uses 8px edge padding on both phones and portrait tablets. Enlarged labels can wrap. Desktop rail/footer presentation is unchanged.

## Files changed

- src/app/components/MushafPageViewer.tsx
- src/app/components/mushaf-reading-chrome.css
- e2e/mushaf-header-progress.spec.ts
- Scoped phase and this report.

## Components added or modified

MushafPageViewer header composition and MushafDailyProgress responsive CSS; no new components.

## User-visible changes

A smaller phone/tablet progress area prioritizes Arabic reading space, retaining current counts, completion check and direct plan access.

## Accessibility work

Preserved full accessible daily context, 44px plan target, polite status and progressbar semantics, keyboard/focus recovery, root-relative count text and wrapping recovery. The visually repeated daily caption is hidden within the compact group; its accessible name is unchanged.

## Tests added or updated

Existing responsive progress suite now checks placement within the location group, track clearance and ordinary header height at most 80px, alongside target size, bilingual plan access, focus recovery, motion and axe checks.

## Commands run

| Command                                                                                                     | Result                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| pnpm test:run [MushafDailyProgress, MushafPageViewer, MushafReadingChrome]                                  | 3 files, 52 tests passed                                                                                                                                                                                                                   |
| pnpm exec prettier --check [changed implementation/spec/phase]                                              | Passed                                                                                                                                                                                                                                     |
| pnpm check                                                                                                  | Interrupted after prolonged concurrent machine load; toolchain, application/browser typing, build, lint, motion, type scale and audio/timing stages passed. Full unit coverage/format stages did not finish; no complete gate pass claimed |
| pnpm test:e2e e2e/mushaf-header-progress.spec.ts --project=desktop-chromium --grep "compact daily progress" | 6 passed; tablet height 82px exceeded 80px assertion. Reduced tablet progress-header edge padding to 8px; focused tablet rerun passed (1/1), unchanged height assertion                                                                    |
| pnpm build:pages                                                                                            | Build generated; bundle check failed: 12,969,962 bytes > 12,582,912 bytes. Ceiling unchanged                                                                                                                                               |

## Visual/manual evidence

Inspected the actual Arabic 390×844 capture, preserved at docs/agent/evidence/mushaf-mobile-progress-space-2026-12-09/ar-phone.png. Top chrome is approximately 66px versus the prior approximately 108px, recovering about 42px. All fifteen Arabic lines remain visible. Tablet 834×1112 capture inspected after the padding correction; the compact single-row group fits with the full Arabic page.

## Documentation updated

Scoped plan: docs/agent/phases/MUSHAF_MOBILE_PROGRESS_SPACE_2026_12_09.md.

## Decisions recorded

Owner request authorizes reducing mobile/tablet progress space; source fonts and canonical line spacing remain owned by the existing page fitter.

## Known limitations or remaining risks

Physical mobile browser bars, OEM safe areas and manual screen-reader acceptance remain separate. Very narrow/enlarged text can still need native scrolling. Extensive independent checkout changes were preserved.

## Out-of-scope findings

No source/state/audio changes. No deployment claimed.

## Recommended next step

Finish whole-checkout release gates, including the existing total bundle ceiling, before publication.
