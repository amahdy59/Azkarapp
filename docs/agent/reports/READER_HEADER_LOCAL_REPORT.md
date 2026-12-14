# Phase report — Compact photographic reader headers

## Objective

Give every category reader a compact and readable header across responsive layouts. Move repeated occasions into the existing action toolbar and refine its dialog.

## Files and components

ReaderScreen passes the category image and current theme to CategoryDiscoveryImage inside the desktop ReadingHeaderSurface and phone Header wrapper. App passes the saved Images preference. ReaderScreen.css positions artwork absolutely, applies a protected contrast surface and uses semantic on-media ink tokens. OccasionTracker is an inline toolbar action with a repeat icon, accessible name, expanded state, current-session indicator and described completion total. Its shared sheet keeps selection, counting, reset, completion and undo ownership.

## User-visible behavior

The previous separate occasions row is removed. The toolbar action occupies a fixed 44px target alongside appearance and contextual actions. Photo selection follows the same category identity as discovery cards and Home, including light/dark treatment. Images add no header height. Natural text wrapping remains available. Image failure restores normal header styling. Images opt-out prevents header requests. High-contrast and forced-colors modes suppress the decoration.

The dialog has an icon-led summary, completion total, clearer selection surfaces, keyboard focus treatment, distinct history heading and an empty state. Existing reviewed devotional text, saved counts and event history retain their owners.

## Accessibility and responsiveness

Arabic and English layouts were inspected at 390/834/1440px. The header measured 68px on phone and 110–118px on tablet/desktop including progress. At 320px and 200% text the new action uses fixed CSS-pixel dimensions, allowing the title to reflow. Automated checks compare header height with its image hidden, inspect title bounds and target size, verify keyboard opening and focus restoration, and scan the sheet with axe. The absolute image sits beneath a 76% black contrast backing. This caps a white source pixel at 24% sRGB brightness behind the text. Interface ink uses the existing on-media tokens.

## Tests added and updated

ux-completion-reader-header.spec.ts covers Arabic/English in Light/Dark/Midnight at 320px/200%, phone, tablet and desktop, category source identity across the 19 ordinary category readers, image opt-out and failure, dialog keyboard behavior and scoped accessibility scans. The Friday full-page Mushaf keeps its existing reading chrome. Additional narrow tests cover longer category names.

The existing occasions workflow waits for durable storage after undo. Its Arabic/English tests verify three completed occasions, an unfinished fourth, reload and undo. Sixteen focused unit tests passed. App TypeScript passed. Final browser/test-type, lint and build results are logged under output/category-photos/reader-header-*.

## Visual evidence

Screenshots under docs/agent/evidence/reader-header include phone, tablet, desktop and the refined occasions sheet. The browser outputs hold theme and enlarged-text screenshots.

## Documentation and decisions

This owner-directed header fill supersedes the earlier plain reading-header presentation for enabled category photography. Stable reading content remains on the reading surface. The approved combined local phase includes this refinement.

## Known limitations

Full final-snapshot repository acceptance for the broader combined phase remains open. Physical Safari/PWA/Android, assistive technology and listening checks remain owner acceptance. Application changes remain local. The Android Range CORS hold remains active.

## Recommended next step

Owner visual review of the reader header and occasions sheet.

## Final verification results

- Header and dialog browser suite — 14 passed across Chromium, Firefox and WebKit. Six responsive cases cover both languages, three themes and four size/text configurations. Dialog smoke checks include scoped axe and keyboard focus restoration.
- Longer Arabic/English titles at 320px / 200% — 2 passed.
- Three occasions, an unfinished fourth, reload and undo — 2 passed.
- Focused chrome and occasion unit tests — 16 passed.
- Application TypeScript, browser-test TypeScript and scoped lint — passed.
- Production Pages build, bundle budget and CSS utility checks — passed.
- Photo preference, cold image failure, all 19 ordinary reader image identities and no image-caused height growth are included in browser evidence.

The completed walnut chest placement has separate evidence in WALNUT_BENEFITS_LOCAL_REPORT.md. Its final suite passed 24 browser cases across the three engines. The final card is inline with the ordinary group cards.
