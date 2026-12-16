# Masbaha centered local preview

## Objective completed

Center the bead ring in the usable reading area and finish the quiet control layout on `codex/consolidated-local-20261216`. Owner approval supersedes the earlier fixed graphic-position requirement for this slice. Local preview only.

## Files and components changed

CustomCounterScreen groups the four existing utility actions and Undo/Reset in one bottom region. masbaha.css uses balanced grid regions around the counter and equal two-column reset controls. masbaha-appearance.css sizes the ring against the reduced chrome reserve.

## User-visible behavior and accessibility

No rounds or bead-scale text below the graphic. Rounds remains in the header and scale guidance in settings. The selector remains above the ring. Native vertical scrolling recovers constrained height; action names and 52px reset targets are retained. Counting and optional haptics stay in the existing handler; reduced motion remains respected.

## Verification and evidence

Playwright CLI with Edge mobile: at 360×732, ring horizontal and vertical offset from the reading stage center both measured 0px; ring diameter 256px and Undo/Reset widths both 152px. At 320×700, offsets both 0px, both lower buttons 132×52px and vertical scroll recovery available. Earlier screenshot `output/playwright/masbaha-centered-phone.png` was visually inspected; the following size refinement increased the ring from 160px to 256px.

Prettier check and scoped git diff whitespace check passed before the final one-line sizing refinement. No new automated tests added. No complete release gate or physical Android haptic/TalkBack acceptance is claimed.

## Risks and next phase

## Compact selector and utility follow-up

Owner requests smaller selector typography and a stronger bead hierarchy. Closed selector now measures 76px tall with 18px text at normal scale; picker text uses 1rem. Four circular utility actions form a centered content-sized row with 8px gaps rather than stretching across the available width. Ring sizing reserves 22rem for surrounding chrome and symmetric grid regions preserve its center.

Edge mobile at 390×844: ring 320px, both center offsets 0px; utility row 232px, each button 52×54px. Actual screenshot visually inspected at `output/playwright/masbaha-compact-final.png`. Prettier and scoped whitespace checks passed. Physical haptic acceptance remains open.

Enlarged text and physical Android acceptance remain open. Preview at http://localhost:5199/#/counter. Review the local screen before any publication.
