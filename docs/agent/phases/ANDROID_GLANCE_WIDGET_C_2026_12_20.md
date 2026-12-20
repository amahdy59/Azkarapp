# Phase 5 — Widget C compact countdown and ring

## Objective

Add the compact countdown card and Figma circular progress variant to the isolated Glance preview.

## Design and behavior

- Render current prayer, next prayer, localized time and remaining minutes, and elapsed interval progress.
- Keep the 106 dp decorative ring bounded and oversampled. Text remains accessible Glance content.
- Use the ring at supported square sizes and fall back to the compact strip when the system font is enlarged.
- Clamp invalid progress and retain the validated next-prayer destination.

## Review

See the combined remaining-widgets brief, implementation roadmap, evidence gallery and Phase 5 report.
