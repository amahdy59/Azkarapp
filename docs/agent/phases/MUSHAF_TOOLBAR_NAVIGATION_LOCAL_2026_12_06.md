# Mushaf toolbar sizing, navigation and floating canvas — local 6 December 2026

## Owner request and scoped authority

The owner requests equal-width toolbar actions, reliable Previous on the physical left and Next on the physical right in Arabic and English, and effective canvas use when tools float. Continue locally without committing, pushing or deploying. This supersedes older reversed edge-tap fallbacks and the permanent rail-column reservation when floating. Preserve independent current changes, content, source-page order, normalized progress, playback and offline reading.

## Inspection and plan before editing

The shared viewer exposes physical Previous/Next buttons, but immersive surah reading relies on reversed edge-tap fallbacks rather than explicit semantic handlers. Edge taps themselves use the opposite physical direction to buttons/keys. Floating and collapsed tools retain the entire expanded rail grid column. Playback and enlargement use content-sized capsule faces unlike the full-width ordinary tool cells.

1. Wire explicit previous/next handlers in both hosts and make shared fallback/edge taps agree with the physical left-earlier/right-later contract. Preserve canonical source-page pairing and language-independent keyboard direction. Verify single pages, spreads and boundaries in both languages/hosts.
2. Give main tool actions, external playback and enlargement the same usable width and consistent side inset. Keep compact collapse/dock utilities full-sized and distinct; enlarged labels wrap without shrinking targets.
3. Float tools over a full-width canvas; reserve only the live clearance required to protect scripture and page-turn targets. Docking reserves its real column, and collapsed tools recover the unused width. Keep footer identities aligned with their fitted pages, protected settings/index and source-owned fifteen-line geometry.
4. Add meaningful unit/browser geometry and actual page-number regressions, capture actual screenshots, run focused tests and the intact quality gate. Diagnose WebKit under isolated execution after the earlier contended run. Report unrelated checkout failures separately without weakening assertions.
