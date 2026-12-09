# Responsive Home header polish — 9 December 2026

The owner approves all recommendations from the header review: balanced phone/tablet padding, space-sensitive Remaining/location captions, a centered compass and a clear disclosure chevron. This supersedes the earlier phone requirement for an always-visible caption and tiny trailing arrow. Prayer calculations, state, location honesty and action owners remain unchanged.

## Plan

1. Reuse the existing equal phone columns and location/disclosure controls.
2. Use 12px internal phone insets and 16px tablet insets, a centered 16px chevron with 8px separation, stable numeric widths and short centered dividers.
3. Hide Remaining below 32rem of status width; below 8rem of location-cell width show the accessible pin action. Retain complete captions when space permits and the full accessible name in every mode.
4. Preserve 44px targets, existing safe-area/page gutters, top progress and enlarged-text stacking. Permit tablet location wrapping.
5. Extend existing geometry tests, run units, responsive cross-browser tests and repository gates, inspect screenshots and report exact limitations.
