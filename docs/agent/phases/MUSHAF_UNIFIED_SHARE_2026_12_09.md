# Unified Mushaf sharing and ayah actions — 9 December 2026

## Owner request

Combine the Share button and adjacent three-dot copying/options menu shown in the supplied screenshot. This supersedes the separate footer Share/More presentation. Keep existing fixed header/footer geometry and the separate study preferences contract.

## Plan and inspected owners

1. Reuse MushafAyahSelectionBar and the shared portalled protected dropdown in both reader hosts.
2. Replace the compact footer's two buttons with one Share/icon/chevron trigger. Include sharing, copying, optional bookmark and details using existing host callbacks.
3. Preserve canonical selection, source strings, export studio, clipboard feedback, busy protection and focus restoration. Add localized accessible menu names.
4. Update meaningful component and browser tests; verify opacity, viewport bounds, hit testing, minimum targets, unchanged footer geometry, keyboard recovery and studio return across languages and responsive sizes. Run the complete quality gate and report its exact result.

## Boundaries

No content, persistent state, source loading, audio or new dependency changes. Preserve independent checkout changes. Publication requires successful repository gates.
