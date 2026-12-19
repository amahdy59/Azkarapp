# Android widget Figma morning card

## Objective

Bring the taller prayer overview to the owner supplied Figma board, with a compact current/next header, countdown, inset progress, five prayer cells, and a distinct Shorouk/Duha row plus location/date footer.

## Scope and approach

- Reuse the existing dated prayer projection and hybrid native text/action plus bitmap detail renderer.
- Use the supplied board image at `docs/agent/evidence/figma-widgets-v2-2026-12-16/owner-figma-board-2026-12-19.png` as the visual reference.
- Add a taller layout at supported launcher dimensions and keep the existing fallback for other dimensions and appearance modes.
- Verify in an Android emulator and run targeted instrumentation. Do not access the physical phone.

## Acceptance

- Both 344 x 252dp and 410 x 294dp use the taller Figma layout without empty middle space.
- Shorouk and Duha values come from the active dated plan, and all five cells retain actions.
- Arabic and English render with supported custom fonts; overflow and large text retain a safe fallback.
- The status pill sizes to its localized text with deliberate padding; visible text stays within its pill and card insets.
