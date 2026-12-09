# Mushaf reference fidelity — approved visual correction, 7 December 2026

## Status and authority

The owner approves the updated reference-matched Translation/Tafsir depictions and requests continuation with no clutter or unnecessary spacing. Implement the concrete visual correction and show actual application evidence. Preserve all current implementation and independent work. The latest approved depictions are the visual targets; the first implementation screenshots are the rejected baseline. Existing reader control behavior and the local publication hold remain authoritative. Keep the full responsive/accessibility verification in this approved continuation, while reporting owner/device acceptance separately.

## Diagnosis

The existing viewer paints the whole reader from its named Mushaf palette plus `--paper-grain`, while the study panel mixes that ground with the app card. This produces a brighter textured canvas and an unrelated flat inset. The facing panel was also constrained by the fixed Arabic frame's width. Changing only border radius and adding a generic system serif cannot reproduce the reference composition. The panel title/source, contextual reference, disclosures and navigation require their own consistent anatomy.

## 1. Freeze measurable visual targets

Use cropped app interiors from the supplied references, excluding the cream presentation board, external title/captions and device frames. Compare the same source page, selected Ayah, locale and viewport. Reference text is illustrative; use only existing verified scripture, translations and Tafsir. Record sampled background/selection/accent ranges, normalized panel proportions, spacing, radii, line height and header alignment in a reference sheet before coding. Approximate reference navy sits near #0E1B35–#131C33; sampled playback gold near #D29E34–#DDA333. These are starting measurements from raster images, not global theme replacements.

## 2. Match the complete study composition

Give the study workspace one locally scoped visual treatment shared by the reading canvas, panel, header/footer and existing rail surfaces while study is active. Match the reference's deep navy, subtle surface depth, warm reading ink, restrained blue-gray boundaries and warm gold. Suppress the current conspicuous grain in this workspace only; retain its existing preference and ordinary-reader presentation. Keep Light/Dark/OLED and accessibility choices usable through semantic fallback roles. No global palette rewrite.

Keep the current header selectors, sidebar settings, dock/collapse, fullscreen, zoom, playback and physical page-turn controls and their callbacks. Preserve verified Arabic page geometry. On a 1440px desktop aim for a roughly 520–580px study measure when actual rail/page clearance permits, about 45–48% of usable content width, with a 24–32px gap and matching top/bottom alignment. At 1024px retain a split only if both surfaces remain usable; otherwise use the existing full-width study surface. Do not shrink sacred text or clip prose to satisfy a screenshot.

## 3. Rebuild shared panel anatomy to the references

Use a 14–18px rounded outer panel, fine muted border and 24–28px content gutters. Center the title and source independently of side-control widths. Keep Close at the physical start shown by the reference and the existing linking action quiet. Add only the references' restrained short gold title rules. Avoid a separate dominant toolbar or persistent bottom settings strip. Keep text sizing and switching to the other study view reachable through secondary contextual disclosure without duplicating global controls.

Translation: one title/source group, continuous English reading, complete gold verse references, a thin gold start rule and faint warm fill for the selected verse. Match English letterforms and regular weight using a deliberate offline-capable Latin serif selection; verify actual Windows/browser/phone rendering instead of assuming generic `serif` matches. Target 20–22px desktop text, 1.6–1.7 leading and 16–24px verse separation. Preserve user enlargement/bold/accessibility overrides. Bundle a licensed font only if existing local fonts cannot meet the visual target; retain its license and add no runtime dependency.

Tafsir: use the actual source title and issuer beneath the centered heading, a compact source-aware Ayah reference, collapsed optional Ayah translation, full readable commentary, quiet Source/Offline disclosures and one contextual previous/current/next Ayah group. Keep attribution/version/reference data complete in the existing source disclosure. Arabic commentary stays explicitly Arabic in English UI; no invented English Tafsir or source dropdown.

## 4. Preserve and verify reading behavior

Reuse the present canonical study state and verified source services. Test selection from both panes, modes retaining the same Ayah/page, navigation at page/Surah boundaries, separate selected/playback highlights, follow opt-out, manual scrolling, loading/retry/offline states, stale-response cancellation and stable audio/bookmarks/progress. Correct the already identified pointer-down/follow reveal race through tests. Update older compact-layout tests to the owner-approved study surface while retaining their offline, geometry, keyboard, focus and source-integrity coverage; do not remove assertions merely to pass.

## 5. Concrete visual checkpoint before broad verification

First finish only the default navy Translation composition and the corresponding Tafsir panel. Capture the actual app at 1440×900 using the same Al-Mulk page/Ayah and locale as the reference. Deliver reference-versus-implementation comparisons and inspect palette, panel proportion, heading placement, English line wrapping, source treatment and selected-Ayah appearance. Do not call the appearance matched based on functional tests. Obtain owner visual acceptance of this concrete result before extending the styling matrix.

## 6. Responsive, accessibility and completion evidence

After the visual checkpoint, verify 1920×1080, 1440×900, 1280×720, 1024px, 390px and 320px/200% in RTL/LTR, Chromium/Firefox/WebKit, all supported reading themes, reduced motion, high contrast/forced colors and opaque Glass fallbacks. Measure hit targets, focus visibility/restoration, header/prose/footer overlap, actual contrast and independent scroll ownership. Keep 44px targets and native semantics. Human screen-reader/device acceptance remains separately identified.

Run the affected unit/browser suites, typecheck, lint/format, `pnpm check` and Pages build without weakening coverage or budgets. The combined checkout already has unrelated unit/format/bundle failures; report exact scope and results separately. No commit, push or deployment. Completion requires actual-app evidence and the repository phase report, including remaining source/device/gate limitations.

## Expected files

MushafStudyPanel, mushaf-study.css, local study presentation in MushafPageViewer, QuranTranslationText, the two reader hosts, AyahTafsir, feature i18n and their focused unit/browser tests. Retain reusable primitives and existing services. Additional file changes require a direct connection to the reference or a demonstrated regression.
