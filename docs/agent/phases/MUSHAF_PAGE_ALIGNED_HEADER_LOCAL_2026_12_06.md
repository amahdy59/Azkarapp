# Page-aligned Mushaf header — approved local 6 December 2026

## Owner decision

The owner approves the depicted proposal: in a two-page spread, keep the surah selector in the top header centered over the physical right page and the juz selector centered over the physical left page. With one page, combine the choices into one centered header group over that page. This supersedes the earlier whole-header midpoint rule for ordinary Mushaf location controls only. Audio header centering, physical page-turn direction and all other approved behavior remain unchanged. No commit, push or deployment.

## Inspection and pre-edit plan

Both reader hosts compose MushafDesktopHeader inside MushafPageViewer. The viewer already observes the fitted page geometry for footer alignment; reuse that boundary to project actual page centers/widths into header-only CSS properties. Do not approximate centers from viewport halves or tool widths.

1. Keep the same two native selector buttons and index callbacks. Use one visually joined single-page group and separate right-surah/left-juz positions for spreads, invariant across interface direction.
2. Measure actual canonical page canvases relative to the header and update on page/font/layout/rail changes through ResizeObserver. Recover an extra header row only if names collide with edge actions; allow enlarged labels to wrap. Preserve focus, 44px targets and the original fifteen-line source fitter.
3. Verify measured selector-to-page alignment in both hosts/languages, single/spread, floating/collapsed/docked and enlarged labels. Retain current protected index surfaces and focus recovery. Update earlier whole-header tests to assert the newly approved page anchors, add unit coverage and capture actual screenshots.
4. Run affected units, types, lint/format and browser checks, then the intact quality gate. Record shared-checkout failures honestly; do not weaken source evidence or bundle checks. Preserve all independent pending changes and the publication hold.
