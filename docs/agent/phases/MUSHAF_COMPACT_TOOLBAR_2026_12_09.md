# Compact Mushaf toolbar — 9 December 2026

## Request and inspected plan

The owner requests smaller, slimmer menus, especially the top tablet/small-screen buttons, and permits defaulting to the existing smaller toolbar to avoid scrolling inside it.

Reuse MushafPageViewer's existing collapsed rail and shared MushafChromeButton/MushafToolRail controls. Start compact-width rails and windows at most 740px tall with icons; retain explicit expansion as a visit-local choice without resetting it on page changes or viewport changes. Keep docking independent. Reduce decorative spacing and icons to 20px, preserve 44px native targets, and omit repeated group headings on constrained viewports. Keep existing phone/portrait bars and stable source-page geometry.

Verify default and expanded states in Arabic/English at desktop, landscape tablets and short landscape windows, including 200% interface text. Assert no internal tool scrolling, target dimensions, accessible names, hit testing and keyboard focus; capture actual screenshots. Run focused components, responsive browser tests and repository quality gates, recording independent checkout blockers explicitly.

## Boundaries

This supersedes the earlier retained button spacing and expanded tablet default only. Preserve reviewed content, source fonts, audio, persistence, progress, study panels and existing pending changes. No dependency or storage change.
