# Phase report — Walnut chest Benefits of Dhikr imagery

## Objective

Apply the owner-approved walnut chest and lantern photograph to the local Benefits of Dhikr entry card and its screen.

## Scope and files

CategoryDiscoveryImage uses a dedicated focal position and responsive 240/480/960/1600 AVIF and WebP sources. BenefitsScreen reserves a taller image surface with a decorative icon fallback. The existing library card keeps its whole-card action, focus and reduced-motion behavior. The entry occupies the next available cell in the final visible library group, using ordinary card geometry. category-photo-motion.css owns the banner geometry. The shared authoring script accepts per-source widths and restrained dark exposure. Source, derivative and R2 evidence is recorded under assets/category-photography-2026-12-13.

## Behavior and accessibility

The existing Images / Icons preference controls both placements. Light uses the editorial original treatment. Dark and Midnight share the same composition with brightness 0.90 and saturation 0.98 before the existing restrained RGB adaptation. A crop removes excess sky, and the source remains intact. White caption text remains backed by the shared dark gradient. One focusable action opens Benefits. Failed photography leaves the card icon and readable title. The screen retains a stable placeholder with a decorative icon. No devotional text or source attribution changed.

## Tests and evidence

The existing photography browser spec now includes the walnut scene across Arabic/English, three widths and Light/Dark/Midnight, plus image failure, navigation and opt-out. The 1600px source is asserted. The rendered contrast audit samples the composited backdrop with caption ink hidden. Six samples across Arabic Light and English Dark at 390/834/1440 yielded a minimum 11.83:1 white-caption contrast after final placement. Midnight uses the Dark image. Screenshots are in evidence/walnut-benefits and the browser output under output/category-photos/walnut-browser.

All 16 derivatives and the intact original were uploaded, fetched back, and verified against SHA-256 and MIME. No existing objects were overwritten.

## Commands

- Focused Vitest screen/image tests — 27 passed.
- Application TypeScript, browser test TypeScript and scoped ESLint — passed.
- Cross-browser walnut suite, production build and final scoped format results are recorded in output/category-photos/walnut-*.log.

## Documentation and decisions

Source selection and per-source encoder settings are recorded in accepted-sources.json. Publication evidence includes derivative identities, original hash, immutable cache metadata and verification. The owner-approved crop uses the supplied full-resolution source rather than regenerating the scene.

## Remaining acceptance

This change is for local owner review. Full final-snapshot repository acceptance for the broader combined UX phase remains open. The prior broad quality run had a Mushaf-cache timeout, whose nine tests passed on focused retry, and formatting issues subsequently corrected. Physical Safari/PWA/Android and assistive-technology acceptance remain manual. The Android Range CORS hold remains in force.

## Recommended next step

Owner visual acceptance of the local card and Benefits screen.

## Final compact grid placement

The owner requested a compact card beside the group cards. The benefits entry now occupies one ordinary cell at the end of the final visible group's grid, with the same responsive column count and image-card height. In the default desktop view it fills the remaining space beside Natural Events and Miscellaneous. Filtering retains one benefits entry in the visible group. The Benefits screen image is independently constrained to 32rem width and a 3:2 surface, keeping its evidence closer to the heading.

The final caption audit measured 11.83:1 minimum across six rendered samples. The 320px / 200% Arabic geometry, keyboard entry and scoped axe audit passed. The browser suite uses a fresh context for cold media failure and separate cases for each theme, preserving every matrix combination while keeping each case within the existing timeout.
