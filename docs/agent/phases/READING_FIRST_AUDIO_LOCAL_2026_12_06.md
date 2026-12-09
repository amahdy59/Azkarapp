# Reading-first expanded audio — local 6 December 2026

## Owner approval and scope

The owner approves concept A, specifically requires efficient use of vertical Mushaf space and no bottom page numbering. Keep the entire change local, without commit, push or deployment. This supersedes the earlier separate expanded metadata/page-arrow presentation for Mushaf listening only; preserve independent current changes.

## Inspected implementation and pre-edit plan

1. Fit passive surah/reciter metadata into the existing expanded Quran header beside Close and Options/Minimize. Narrow/enlarged layouts may reflow to preserve controls and full-name recovery.
2. Use rewind ten seconds, Play/Pause and forward ten seconds for expanded Mushaf. Retain existing compact and other devotional transport plus the shared Tracks list and controller semantics.
3. Remove the separate reading-page arrow row and its reserved 44px; do not add bottom page numbering. Keep the existing labelled page picker in Options → Reading settings and accessible page context.
4. Let the existing source-preserving 15-line page fitter use the reclaimed reading height. Do not stretch glyphs, change canonical slots, remove reviewed text or alter source fonts. Preserve natural scrolling and enlarged-text recovery.
5. Add focused unit/browser regressions, capture current actual-app screenshots and run scoped checks. Keep whole-checkout blockers separate from local feature acceptance; previous unrelated full-check failures remain documented.

The owner's subsequent requirement is exact visual symmetry of transport and progress. Use equal rewind/forward sizes and gaps around Play/Pause, align Play/Pause with the seek track midpoint, and reserve equal timestamp columns. Keep optional follow-recovery outside this alignment row so its appearance cannot shift the progress center. Verify measured geometry in RTL/LTR.
