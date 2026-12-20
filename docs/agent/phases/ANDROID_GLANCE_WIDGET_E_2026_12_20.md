# Phase 7 — Widget E daily adhkar

## Objective

Add an actionable daily continuation grid using the existing validated progress projection.

## Design and behavior

- Represent morning, evening, before-sleep and Quran reading as four actionable items.
- Preserve the validated next-item routes, completion state, routine expiry and progress visibility preference.
- Do not serialize or display source religious text. Category routes remain available when progress is stale.
- Fit a 2 × 2 grid in the large host and an overview link in the compact host. Keep each item at least 48 dp high.

## Review

See the combined remaining-widgets brief, implementation roadmap, evidence gallery and Phase 7 report.
