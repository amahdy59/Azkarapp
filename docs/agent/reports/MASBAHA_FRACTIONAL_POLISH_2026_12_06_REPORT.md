# Phase Report — Masbaha final polish, local 6 December 2026

## Objective

Apply all four owner-approved refinements locally, without committing or pushing: fractional bead fill, localized collapsed Help, finite stationary tap feedback, and softer materials with a connecting thread.

## Scope completed

Each of the fixed 33 beads now receives a clamped fraction of the selected goal. A clipped spherical gold layer fills from the bottom while the numeric count stays exact. At 1/1000 the first bead is 3.3% filled; at 2/1000 it is 6.6%. Completed inset marks and the current outline remain. Reset/undo recompute directly from the authoritative count.

The existing counter tap sequence keys one stationary 180ms opacity highlight on the last advanced segment. App/OS reduced motion suppress it; counting and fill remain immediate. There is no recurring animation, geometry movement, timer or new persistence. A quiet thread follows the bead centres; softer token-based highlights preserve global colour ownership.

Settings contains a native, initially collapsed “How bead progress works” explanation in Arabic/English. It is available on phone and desktop and does not add main-page instructions.

## Files changed

- `src/app/components/MasbahaArtwork.tsx`, `ZikrComponents.tsx`, `MasbahaSettingsSheet.tsx`, `masbaha-appearance.css`.
- `src/app/i18n/ar.ts`, `en.ts` (interface Help only).
- `src/app/components/ZikrComponents.test.tsx`, `e2e/masbaha-scroll-polish.spec.ts`.
- Existing local phase, this report and evidence gallery. Independent pending files remain preserved.
- `scripts/pack-masbaha-artwork.ts` and its test exclude the unused divider/old bead images from production while retaining every source SVG. The source-identity regression passes for all three active graphics. Removing dead decoration CSS keeps the existing bundle ceilings intact.

## Components added or modified

MasbahaBeads, ZikrCounterSurface and MasbahaSettingsSheet. No runtime dependency, reviewed religious text, target, normalization, audio, prayer or synchronization changes.

## User-visible changes

Fractional progression for large goals, quieter highlights, connecting thread and optional explanation. Existing circle, count, actions and responsive scroll recovery retain their geometry.

## Accessibility work

Numeric accessible progress and live announcements retain existing owners. Decorative layers are aria-hidden. Native summary supports keyboard disclosure with a 44px minimum and visible focus. App/OS still alternatives suppress the finite highlight. Existing plain progress fallback remains under high contrast/reduced transparency/forced colours. Browser checks do not certify physical-device or screen-reader acceptance.

## Tests added or updated

Units verify fractions at 1/1000 and 2/1000, reversing undo, reset and calm feedback suppression. Browser cases verify actual fractional values after a tap, no glint under reduced motion, bilingual Help initially closed/openable, larger goals and completion. Actual screenshots cover these states and the existing theme-switch flow.

## Commands run

| Command                                                                   | Result                                                                                                                                                                                                             |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Focused Vitest: ZikrComponents, MasbahaSettingsSheet, CustomCounterScreen | 42 tests passed across three files.                                                                                                                                                                                |
| Scoped ESLint and Prettier                                                | Passed. A transient OneDrive file-write error during formatting was corrected by retrying that file; final formatting passed.                                                                                      |
| Three-engine fractional/large-goal browser selection                      | 15/15 passed across Chromium, Firefox and WebKit (8.4 minutes), exit 0.                                                                                                                                            |
| Existing global Appearance/Beads theme browser case                       | Passed, including Light/Dark/Midnight screenshot and axe checks.                                                                                                                                                   |
| `pnpm check`                                                              | Failed: 3,833 tests passed, one pre-existing Mushaf cache test timed out; format and intermediate-snapshot bundle stages also failed. Final scoped formatting and final Pages/budget pass are recorded separately. |
| `pnpm build:pages`                                                        | Final rerun passed with unchanged ceilings; startup assets 542,712 gzip bytes. The initial build exceeded total output by 919 bytes; excluding retired SVG decorations and dead CSS resolved it.                   |

## Visual/manual evidence

Updated application captures are saved in the [fractional polish gallery](../evidence/masbaha-fractional-2026-12-06/README.md); all images are browser output, not mockups. The preceding 5 December gallery remains historical evidence of the original circular design.

## Documentation updated

The [existing local phase](../phases/MASBAHA_SCROLL_POLISH_LOCAL_2026_12_05.md) records the approved follow-up. Architecture and Design System record fractional paint, motion, Help and production-pack boundaries. This report records implementation and validation. The previous fractional-fill recommendation is now implemented by explicit owner approval.

## Decisions recorded

The owner accepts all four final recommendations and requests local implementation. No commit, push, release-note rewrite or deployment.

## Known limitations or remaining risks

Whole-checkout verification includes independent pending work and is reported separately from feature results. Physical-device and assistive-technology acceptance remains separate. No gate, timeout, threshold or assertion is weakened.

The full gate passed toolchain, app/browser types, lint, build, motion, type scale and audio/timing checks. Its one failed test is the existing `mushafOfflineCache.test.ts` timeout, outside this change. Formatting sampled the in-progress report and pack script (both subsequently formatted), plus independent Home/tooling/sharing files and a disappearing temporary screenshot spec. Its build snapshot exceeded the total-output ceiling by 3,752 bytes before the retired-artwork cleanup; the final separate Pages build passed that same ceiling. The full gate is therefore reported as failed, not retroactively green. Final scoped formatting passed. A release still needs stable-checkout integration verification.

## Out-of-scope findings

The preceding global scroll audit and Home padding recommendation retain their own scope; this follow-up does not modify other page layouts.

## Recommended next step

Owner visual review of the fractional material and optional Help. Preserve the publication hold.
