# Phase Report — English translation layout

## Compact follow-up

The owner-approved refinement removes the separator beneath the surah reference, uses 40px English body type, a muted 24px heading and 22px attribution, centers short translations and tightens the ayah label/body/credit spacing. Long fragments retain left alignment. Updated focused checks pass all 109 tests across five files. The actual portrait export was regenerated and visually inspected at output/translation-evidence/card-1.png. The earlier whole-checkout release blockers below remain applicable.

## Objective

Apply the owner-approved English hierarchy below Arabic on shareable cards.

## Scope completed

Both measured renderers use a centered 720px English column, left-aligned prose, 28px regular section labels and a short separator. Ayah cards show Saheeh International in 26px secondary ink after each translated fragment. Copied text retains the attribution.

## Files changed

shareCardLayout.ts, shareLayout.ts, collectionShareCard.ts, ayahShareCard.ts, AyahShareStudio.tsx and their affected tests. These files already contain independent pending changes.

## Components added or modified

Existing canvas renderers and AyahShareStudio. No new visual component.

## Accessibility work

Retained LTR English, existing readable body minimums, complete selectable text and source attribution. Existing palette contrast tests pass. Physical device and assistive technology acceptance remain separate.

## Tests added or updated

Updated expected English reading edges and separated attribution metadata. Added four-format continuation tests verifying complete English text and attribution placement.

## Commands run

- Toolchain verification passed with Node 24 and pnpm 11.19.0.
- Initial four-file sharing baseline passed all 90 tests.
- Focused checks finished with 109 tests passing across five files. The last run passed 107 and exposed two outdated separator-width expectations, then the corrected collection file passed all 28 tests.
- Final typecheck passed.
- pnpm build:pages compiled successfully, then failed the bundle gate with 12,823,823 total bytes against the 12,582,912 ceiling, initial-route gzip 3.2% above baseline and Home startup gzip 4.2% above baseline.
- Focused Prettier checks passed.
- pnpm check failed with seven unrelated formatting files, an offline-cache timeout, and checkout bundle ceilings. It passed lint, typecheck, browser test types, build, audio/timing, motion and CSS utility checks. Unit result was 4163 passed and one timeout.
- Existing ayah-image-sharing Chromium suite failed all 12 cases before sharing opened because the reader action locator was absent. It supplies no export acceptance evidence.

## Visual/manual evidence

Inspected an actual browser-generated portrait export at output/translation-evidence/card-1.png. English heading, prose and attribution share one left edge within a centered column, beneath the Arabic source plaque. The existing full UI browser path remains unverified due to the locator failure above.

## Documentation updated

Bounded phase and this report record the approved hierarchy and validation limits.

## Known limitations or remaining risks

Whole-checkout quality is not green. No release readiness is claimed. Work remains local under the existing publication hold. Long English can require additional continuation cards because of its narrower measure.

## Recommended next step

Owner visual review of the local translation export and coordinated resolution of checkout-wide release blockers.
