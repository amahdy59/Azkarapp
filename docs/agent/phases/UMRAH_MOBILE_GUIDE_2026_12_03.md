# Umrah mobile chapter guide — 2026-12-03

## Owner request

The owner confirms the chapter guide above the reading takes too much space on mobile. Preserve the completed Umrah source text, references, PDFs, navigation and saved identities.

The owner also questions the decorative divider above the opening heading. Remove that redundant leading ornament in the full Umrah native reader, preserving section separators inside the reading. Use presentation-only selectors for the existing top-level heading and source-heading wrapper; retain wording, heading semantics and PDF identities.

## Inspection and plan before editing

The closed guide at source p86 measures 127px at 390px width. Its decorative icon/disclosure occupy one row and its repeated context/section labels occupy a second row. At 320px/200% text it grows to 252px.

Use a mobile container rule to arrange the icon, section label and disclosure in one row, omit the redundant context line visually, and reduce excess padding/margin. Retain a 44px minimum disclosure target, native details/summary semantics and the full nine-section list on demand. At enlarged narrow widths omit only the redundant decorative summary icon so the section name retains room to wrap. Desktop layout, ordinary reading text and all PDF inputs/identities remain unchanged.

Verify Arabic/English at 390px and 320px/200%, closed height, untruncated label geometry, keyboard open/close and navigation, zero horizontal overflow and axe. Run the affected browser tests, formatting, content/guide units and build/type gates as appropriate. Record before/after measurements and screenshots in the phase report. No commit, push or deployment.
