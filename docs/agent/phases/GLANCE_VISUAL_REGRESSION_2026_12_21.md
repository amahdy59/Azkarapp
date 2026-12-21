# Phase 8H — Automated Glance visual regression

## Objective

Make the six widget compositions reproducible, with a documented screenshot inventory and measurable layout findings in Arabic and English.

## Implementation plan

1. Reuse the existing deterministic configuration specimen renderer and exercise real Android RemoteViews at three representative supported sizes and six font scales.
2. Exercise all available concrete palettes, both languages, minimal layout, completion, expiry, long title and the morning transition states in a focused supplementary matrix.
3. Export PNGs and machine-readable geometry results. Check text bounds, ellipsis, nonempty content and overlapping text lines. Record findings with the exact case ID.
4. Build a local gallery and comparison command with a reference environment and explicit baseline creation. Preserve existing findings in the initial baseline and flag new or changed screenshots and geometry on future runs.
5. Run the matrix on the isolated Android 15 emulator and report the coverage and any visual defects. Physical launchers and TalkBack belong to Phase 8I.

The matrix uses widget content bounds in dp. It tests rendering at representative sizes and configurations and does not certify every launcher grid, display density or fold state.
