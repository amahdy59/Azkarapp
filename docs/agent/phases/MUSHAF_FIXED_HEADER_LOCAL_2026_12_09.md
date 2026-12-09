# Fixed Mushaf header and consolidated ayah menu — 9 December 2026

## Owner scope and correction

Improve the cramped study header in the supplied screenshots. The owner's subsequent correction explicitly prohibits expanding headers or footers or pushing reading content down. Consolidate selected-ayah actions and reading preferences into one menu, and remove the visible “Study options” title and repeated menu copy. This supersedes the earlier separate selected-ayah/preferences menu and wrapping-header recovery contracts for this surface.

## Inspected owners and plan

Reuse MushafStudyPanel, MushafAyahSelectionBar, both reader hosts, shared protected dropdowns and the existing header geometry boundary. Keep desktop and study-sheet chrome at 56 CSS pixels with 44px native targets. Keep resource selection separate from the consolidated action menu. Preserve one header row, source labels, canonical ayah references, state, source text and offline owners. Narrow labels may ellipsize, with full resource attribution in the protected resource menu; move secondary context out of the narrow header rather than adding rows. Retain accessible menu names without visible repeated titles.

Verify actual geometry, hit testing, resource and action-menu focus recovery, fixed header/footer height, both resource modes and Arabic/English at desktop, tablet, phone and 320px/200% text. Capture screenshots, run focused component and browser checks, lint, typing and the complete quality gate. Record exact failures and preserve independent checkout work.

## Boundary

No religious content, persisted state, source acquisition, playback, progress recording, dependency or publication changes are part of the visual implementation. Release readiness remains subject to the complete local and exact-commit CI gates.
