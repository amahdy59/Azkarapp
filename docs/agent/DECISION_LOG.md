## 2026-12-19 — Android Glance feasibility

The owner approved Kotlin, the Compose compiler plugin, and Glance 1.2.0 app widget and Material 3 dependencies in an isolated preview. The owner selected strict Glance text with best-effort minute updates and requested review after each phase. The preview adds no runtime permission. See the [phase brief](phases/ANDROID_GLANCE_FEASIBILITY_2026_12_19.md) and [report](reports/ANDROID_GLANCE_FEASIBILITY_2026_12_19_REPORT.md).

## 2026-12-15 — Local multi-wave integration and release assembly

Following the 2026-12-15 cross-worktree audit and owner authorization (`apply recommendations`), assembled Wave 1 (`fix/tajweed-v4-rendering`, `codex/r2-organization-20261214` `7a49ff1a`, `codex/audio-player-consistency-20261215`) and Wave 2 (`codex/widget-merge-candidate-20261215` `347fe7c8`, `feat/tajweed-learning-ux` with owner-approved `13.25 MiB` `totalOutput` budget and dedicated `Tajweed` options tab) in clean release worktree `codex/local-integration-20261215` off `origin/main` (`bd71726d` + `7a49ff1a`). Rewrote `public/release-notes.json` (`2026-12-15-combined`) and archived it before running the full local pre-push release gates and pushing to `origin/main`. See [Local integration phase](phases/LOCAL_INTEGRATION_2026_12_15.md).

## 2026-12-15 — Audio player dock non-overlap and cross-app consistency, local

Following owner review of the Repeat pill overlapping adjacent transport controls and approval of the consistency plan: remove Speed from the expanded player dock (`AudioPlaybackSettingsRow`) and Worship recitation controls (`WorshipSupplicationCard`), placing Speed in the options menu with the shared `PLAYBACK_RATES` (`0.75×`–`2×`) while retaining passive non-`1×` indicators. Protect `.audio-reference-dock` with child-width measurement (`data-settings-density="full" | "icon" | "hidden"`) so Repeat, Sleep Timer, and Queue never collide with transport in RTL or LTR. Align `NawawiPlayer` (`<X />` close icon, shared chip surfaces/active state) and `WorshipSupplicationCard` (`ReaderControlPopover` options, shared `formatNumerals`) with the Azkar groups player.

## 2026-12-14 — R2 bucket consolidation, canonical `media.wa-zaker.com` cutover, and repo hygiene

Following owner approval to apply all recommendations ("apply all reocmmendations. don't delete something that is needed"), consolidated Cloudflare R2 storage under `azkar-audio` (`https://media.wa-zaker.com` with edge caching and preserved CORS) across `audio/`, `images/`, and `data/`; deleted 6 zero-reference junk markers and 287 unreferenced single-file duplicate folders (`data/tafsir/<1..114>/`, `data/tajweed/<1..114>/`, `data/reminder-data/`, `images/learning/<slug>/`); retired and deleted redundant `azkar-quran`; and moved 663 unserved originals and archived photography derivatives to private `InfrequentAccess` bucket `azkar-media-archive`. Switched app manifests, CSP, Workbox caching, Android Range allowlist, and scripts to canonical keys and `media.wa-zaker.com` with offline SHA-256 cache promotion for existing users and preserved legacy R2 keys during soak. See [R2 Layout](../media/R2_LAYOUT.md).

## 2026-12-14 — Media catalogue and additive R2 organization

The owner approves applying all media organization recommendations in order while retaining the no-media-download instruction. Use stable byte identities and source-backed recording sets, preserve all existing public URLs and private delivery, and retain the four recordings with incomplete fresh verification. Execute eligible copies within Cloudflare with pinned source ETags, create-only destinations, enforced SHA-256 and preserved metadata. Record lifecycle, shared uses and copy receipts in an authoring catalogue outside app installation assets. The narrowly scoped Android Range CORS correction is included. Keep the existing release checks intact. Application publication is pending because mandatory hosted CI downloads every registered recording, which conflicts with the current no-download instruction. See [phase](phases/MEDIA_ORGANIZATION_2026_12_14.md).

## 2026-12-14 — Android widget visual polish pass across prayer and companion families, local

Following owner mockup reviews, refine all Android home-screen widgets strictly inside `android/` and `scripts/pack-widget-*` without altering web `src/` state, prayer calculations, or reviewed religious text. Standardize layered `20dp` outer surfaces, `14dp` inner tray/cell radii, `36dp` compact action controls (`12dp` primary pills, two-tone gold-center `•••` options icon), warmer WCAG-compliant Light amber-gold button/progress gradients, and `3dp` capsule-edge progress lines embedded at the bottom of prayer trays and reading cards (omitting linear bars where `WidgetCounterRing` already communicates Tasbih progress, and avoiding split-contrast cell fills). Minimal `340×240` prayer overview (`artwork="hide"`) places its countdown pill at the trailing edge of the hero row to balance the layout while keeping start-edge alignment everywhere else. Expanded `4×3` timetables render 8 cells (including `Last third ≈` from `supportingTimes.lastThirdStart`) inside 4 seamless full-width alternating bands with no center hairline divider, `22dp` header metadata icon badges, `15dp` prayer icons, equal `40dp` cell heights, and the localized countdown embedded inside the single upcoming prayer cell (`Fajr tomorrow` after Isha). Unify Masbaha (icon-only `36dp` Undo, luminous ring tip, calmer beads/Natural horizons), Quran (`bottom|end` rehal artwork, non-duplicated goals), Daily Adhkar (`28dp` icon badges and clear in-progress tinting), Hadith (`2dp` Arabic diacritic leading), and Ayah/Dhikr type-specific fallback strings.

## 2026-12-10 — Reading view in the expanded player toolbar

The owner approved replacing the in-canvas language switch below with a labelled Reading view menu immediately before Options. Keep the selected reading visible in the menu, preserve playback and retain the paired presentation on wide screens.

## 2026-12-10 — Compact listening language switch

The owner requests a small Arabic/English switch within the expanded listening window instead of the full-width bar. Reuse the existing radio control inside the reading canvas, with full labels, 44px targets, keyboard focus and enlarged-text recovery. [Bounded phase](phases/LISTENING_LANGUAGE_SWITCH_2026_12_10.md).

## 2026-12-10 — Four-phase E2E test suite repair, cross-browser smoke scoping, and consolidation

The owner explicitly approves the full four-phase plan (`"I agree. 1. I approve the full 4phase plan."`) following investigation of Quality run `48422333999` (1,289+ failures across 104+ specs, 42–105m shard runtimes, 327 spec files, 293 tagged `@cross-browser`).

1. **Phase 1 (Triage & repair):** Repair genuine accessibility/application defects exposed by the run (such as generic-role `<bdi aria-label>` naming on `#home-prayer-countdown`) and reconcile outdated assertions against the active Dec 4–9 contracts.
2. **Phase 2 (Coverage architecture & consolidation):** Scope `@cross-browser` (`desktop-firefox-smoke` and `mobile-webkit-smoke`) strictly to engine-sensitive smoke and risk contracts (~150–250 high-signal tests covering RTL/Arabic shaping, layout/overflow/safe areas, portals/overlays/focus traps, audio/media, canvas/PNG sharing, offline/SW/storage, and core journeys), stopping desktop-only hover/matrix repetition on mobile WebKit while keeping complete functional depth on `desktop-chromium` plus `mobile-chromium` and `tablet-chromium`. Consolidate superseded historical single-phase specs into durable feature-owned contract suites without weakening active product, accessibility, offline, or content-integrity guarantees.
3. **Phase 3 (Resilience, fail-fast & balanced shards):** Centralize contract-first helpers in `e2e/helpers/`, lower default Playwright test timeout to `45_000` (with explicit `test.slow()` for heavy media/export tests), use `retries: 1` with a per-shard `maxFailures` cap in CI so systemic regressions fail fast, and rebalance `BROWSER_PARTITIONS` / `browser-timing-baseline.json` while keeping all five projects and exact-inventory verification intact.
4. **Phase 4 (Adaptability & permanent freshness):** Add diff-aware feature E2E selection to pre-push / local verification alongside core smoke, and codify domain-spec ownership in `AGENTS.md` and `docs/TESTING_AND_DEPLOYMENT.md` so future phases update existing domain suites rather than accumulating phase-named spec files. Standing main-branch release authority applies; existing Cloudflare deferral remains. See [phase brief](phases/TEST_SUITE_MODERNIZATION_2026_12_10.md).

## 2026-12-09 — Reduced zoom tools and quieter Mushaf background

The owner says “apply all recommendations” following the theme/background audit and reduced zoom-toolbar proposal. Keep only actions that work within enlargement; use a collapsible rail at suitable desktop/tablet capacity and a protected phone popup. Bookmark and palette changes retain enlarged size/position. Omit source-only actions and soften surrounding paper grain locally. This supersedes the prior zoom-tools behavior that returned to the printed page for settings/study actions; source-only actions are now absent from zoom. See phases/MUSHAF_ZOOM_TOOLBAR_BACKGROUND_2026_12_09.md.

## 2026-12-09 — Direct Mushaf access and graphical progress dialog

The owner requests direct access from the Mushaf button without the Quran-wird overview, moving useful tracking and plan controls into the existing toolbar radial dialog. Navigation/Home/Alt+2 open the saved reader directly. A graphical summary precedes the existing draft-only plan choices; manual recording and undo remain secondary. Preserve legacy URLs, exact numbered links, existing source/state/offline owners and independent work. This supersedes the intermediate overview for ordinary entry only. [Scope](phases/MUSHAF_DIRECT_ACCESS_2026_12_09.md).

## 2026-12-08 — Daily progress in the Mushaf header stroke, local

The owner requests embedding daily reading progress into the header’s lower stroke, then adds separation from controls and asks about its width and the footer divider. Use a slim source-width track on desktop and 16px phone/tablet insets, a compact localized count in the line, and at least 8px clearance from controls with text-sized recovery. Remove the daily reader’s redundant decorative footer rule. This supersedes detached daily progress placement and permits the necessary lower header breathing room; preserve source text, single-surah position progress, all recording/persistence/audio owners and the local publication hold. [Phase](phases/MUSHAF_HEADER_PROGRESS_LOCAL_2026_12_08.md).

## 2026-12-08 — Page-wide Tafsir default, local

The owner expects the main Tafsir resource to open commentary for the entire current page first. This supersedes single-ayah-only content in the study panel: preserve ordered complete commentary and retain surrounding entries when an ayah is selected. Contextual ayah details remain single-ayah. Preserve the reviewed edition, footnotes/attribution, independent page/audio/state/offline owners, other pending work and existing local publication hold. [Phase](phases/MUSHAF_PAGE_TAFSIR_LOCAL_2026_12_08.md).

## 2026-12-08 — Selected-theme dropdown correction, local

The owner requests dropdowns matching the current selected theme and provides the study-options mismatch. Preserve the selected reading palette through portalled menus rather than forcing the app Glass navy surface. Opaque text protection, accessibility precedence, existing controls and the local publication hold remain. [Scope](phases/DROPDOWN_READING_THEME_LOCAL_2026_12_08.md).

## 2026-12-08 — Approved study resource capsule and concise end matter, local

The owner accepts the generated design and requests application. Study uses the Mushaf capsule anatomy for one labeled resource dropdown and plain selected-ayah context. Options groups text size, linking and selected-ayah actions; omit the introductory paragraph and duplicate resource switch. Preserve direct selected Share. After commentary/footnotes, place ayah navigation then compact Source and Offline access disclosures. Keep complete attribution and verified status, on-demand inventory, download progress/cancel/removal, canonical source/page/state/audio owners, responsive/keyboard recovery and existing publication hold. This supersedes the previous study header switch and disclosure order only. [Phase](phases/MUSHAF_STUDY_CONTROLS_ENDMATTER_LOCAL_2026_12_08.md).

## 2026-12-07 — Approved integrated study header and continuous canvas, local

The owner accepts the generated recommendation and requests implementation. Desktop Translation/Tafsir identity and primary controls share the main header above their own fitted reading pane. Remove the study outer outline instead of adding a Mushaf enclosure; use balanced header tracks and a quiet central divider. Preserve ordinary header/footer heights, sidebar controls, content/state/offline/audio owners and the protected mobile sheet. Exceptional enlarged/colliding controls may reflow. This supersedes the earlier rounded study card and body header only. Existing local publication hold applies. [Phase](phases/MUSHAF_INTEGRATED_STUDY_HEADER_LOCAL_2026_12_07.md).

## Translation and Tafsir reading polish — approved local 2026-12-07

The owner approves the second review and image concepts, with a narrower English reference column and smaller numbering. Use scalable 13px reference text at the standard root size, one intrinsic shared column and 44px minimum targets. Preserve the established compact chrome. English context follows the English size preference. Study navigation follows its visible position in DOM order, full source attribution remains in its disclosure, and selected sharing names identify the canonical ayah. Offline inventory refresh is on demand and responds to resource invalidation independently of ayah navigation. [Phase](phases/MUSHAF_STUDY_POLISH_LOCAL_2026_12_07.md).

## Direct Ayah selection, shared actions and compact study — approved local 2026-12-07

The owner approves the complete direct-selection and sharing recommendations and revised image concepts, then requests implementation. Ordinary tap/click and touch/pen/mouse hold select the canonical Ayah without opening details. Enabled word taps retain meanings; marker, reference and keyboard alternatives remain. Right-click can intentionally open details. Manual selection stays independent of playback, survives study open/close and freezes a requested sharing target. Quran-only shares through the existing footer; Translation retains direct Share in its existing header; both Translation and Tafsir expose sharing and secondary selection actions in their existing options menus. Tafsir gains no header row. The subsequent owner screenshots explicitly reject every extra hint/action footer and any header/footer height increase: retain one original footer, original page controls/help, 44px targets, and horizontal recovery for enlarged/narrow controls rather than adding rows. Remove Quran-only hint rows.

The owner replaces the previous serif choice with sans-serif English, equal fitted study/Arabic widths, a 20px central gutter and reduced side padding. The final spacing correction uses normal word/letter spacing, 1.55 leading, 8px paragraph gaps and a stable reference column; the reference button must not stretch the first prose line or shift the text edge. Preserve exact source text, original Arabic fonts/layout, all offline/state/audio owners and independent pending changes. Generated images are concepts only. No commit, push or deployment. [Scope](phases/MUSHAF_SELECTION_SHARING_LOCAL_2026_12_07.md).

## 2026-12-07 — Approved bounded Mushaf toolbar/options consolidation, local only

The owner rejects page-click hiding and the proposal to replace المعاني with Study. They approve Option A: keep the existing difficult-word highlight toggle and add a separate explicit تفسير وترجمة button. Their subsequent scope correction requires retaining current Translation/Tafsir panels and concentrating work on the toolbar and settings menus. Reuse those panels and their current resource switch; do not introduce their illustrative mockup tabs, restyle prose or change sources/state. One combined Reading options surface replaces More plus Reading settings, organized as View / Appearance / Help with no slider or Advanced disclosure. Preserve necessary layout/side controls under their explicit View names and dedicated Enlarge/browser text resizing. Hide controls only explicitly; retain visible named recovery. Desktop options anchor beside their toolbar with protected portal/collision/focus behavior. Preserve independent pending work and the local no-commit/no-push/no-deployment hold. This supersedes the earlier centre-tap Focus and duplicate More/settings presentation only. [Bounded phase](phases/MUSHAF_TOOLBAR_OPTIONS_LOCAL_2026_12_07.md).

## 2026-12-07 — Worship follow-up polish, approved local

The owner approves all recommendations after reviewing the desktop/mobile concepts and asks for a slightly narrower canvas and closer, higher arrows. Set the outer frame to 68rem and circle centres to 40% of frame height. Preserve reserved gutters and stationary controls across step lengths; bottom/short-window recovery stays responsive. Align the header title to the reading edge. Attach neutral image controls beneath photos, use localized counts in words and distinguish the visible Next lesson caption at boundaries. Consecutive reminders share label/icon/rule chrome while every authored clause remains in sequence. The compact step identity opens a protected step list with full titles/current state and explicit focus recovery. Apply shared presentation to comprehensive/basic wudu and salat. Work remains local. [Phase](phases/WORSHIP_COMPACT_POLISH_LOCAL_2026_12_07.md).

## 2026-12-07 — Shared worship frame and keyboard, approved local

The owner accepts the journey review and fixed-arrow concepts and explicitly adds keyboard navigation. Use one 72rem outer lesson canvas, independent reading/media columns and a body scroller. Desktop side controls occupy reserved gutters and remain stationary across content changes; the same native buttons become a protected bottom row when width or text size needs it. Exceptionally short windows use ordinary whole-frame scrolling. Keep first Previous disabled in its slot, concise Next/Previous captions with full destination names, numerals/current/visited cues and permanently visible recitations. No image-sized text rows, width switch on closing steps or stretched recitation tiles.

Arabic lesson Next uses Left and Previous uses Right; English reverses these. This is the worship-course contract and does not alter the separate owner-approved Mushaf direction. Arrow keys yield to native widgets, secondary tools, audio, selection, modifiers, composition and overlays. Image controls own their arrows in both inline and enlarged views; a single/native named picker replaces the chip wall. On narrow layouts, instructions and visible recitations stay together before supporting media in semantic DOM order. Preserve all reviewed strings, source identities, full image assets, offline/state/audio owners and local no-publication scope. Other source readers may adopt the primitives only in separately bounded phases. [Phase](phases/WORSHIP_SHARED_FRAME_LOCAL_2026_12_07.md).

## 2026-12-07 — Grouped quick destinations and stable index, local only

The owner accepts the desktop/mobile concept: 2 continuation actions, 9 arithmetic page landmarks and 6 editable example Surah/Juz shortcuts. They explicitly reject changing dialog height between tabs and scrollbars around footer/controls. Keep the compact width, stable viewport-bounded height, one body scroller, native enlarged/short-window recovery, theme colors and 44px targets. Custom shortcuts are a normalized ordered preference with explicit Save/Cancel, removal/empty/order preservation and private-data reset. Page-based fractions are not canonical religious division boundaries; named defaults imply no devotional ranking. Preserve exact number access and add source-data-based Surah/Ayah destination lookup. This supersedes prior content-sized-height guidance. No commit, push or deployment. [Phase](phases/MUSHAF_QUICK_DESTINATIONS_LOCAL_2026_12_07.md).

## 2026-12-07 — Theme-consistent Mushaf index, local only

Follow-up: the owner requests a substantially smaller desktop modal and explicitly requires all 30 Juz choices to be easily visible. The later request supersedes the 72rem/fixed-height revision: use a content-sized 62rem shell capped at 40rem/80dvh, six columns by five rows, tighter header spacing and four quarter cards per Hizb row beside the selector. Preserve 44px targets, Arabic type and enlarged-text recovery. Keep the Surah search shell stable while filtering. Verify 1024×768 and 1280×720. Do not force all-30 visibility at 200% text or exceptionally short heights. No publication.

Owner asks to preserve the index layout while restoring visual consistency and reliance on existing design-system colors in a beautiful accessible way. The selected Mushaf reading palette owns its index surfaces and text across inline/portal presentations. Reuse existing named palettes and accessibility overrides; quieter tonal secondary states retain check/bookmark semantics, with full accent reserved for the main action. Preserve opaque overlays, optional texture, source data, persistence and independent work. No commit, push or deployment. [Phase](phases/MUSHAF_INDEX_THEME_LOCAL_2026_12_07.md).

## 2026-12-07 — Wudu and salah usability refinement, local

The owner approves all findings in the targeted UX review and requests fixing glitches and unexpected scrolling, with a visual depiction. This supersedes the prior fixed single-row/count layout when it prevents readable enlarged titles: secondary course counts may move to About, and titles may wrap naturally. Written actions precede full-frame teaching images on phones; image selection must not scroll the reader. Keep one named image-choice family, deliberate pane-local step navigation, compact primary actions and identical displayed-source deduplication. The owner explicitly requires Words to say to remain always visible and compact, without expand/collapse, and rejects a separate padded Step X of Y band; narrow layouts use quiet inline metadata with tight wrapping. Preserve content, images, persisted identities, offline/audio behavior and review-only availability. Concept pictures are illustrative; actual app evidence must reflect all corrections. Preserve independent pending work and local publication holds. [Phase](phases/WUDU_SALAH_UX_REFINEMENT_LOCAL_2026_12_07.md).

## 2026-12-07 — Approved compact desktop worship hierarchy and recitation refinement

The owner approves the holistic plan and concept boards, then explicitly requests smaller desktop text and implementation for both salah and wudu. This lifts the preceding planning gate for the bounded shared reading scope. Use stable relative roles (16px English/18px Arabic instructions, 18–20px headings, 24px recitations at the ordinary root), compact named progress controls, course count in About, visible qualifications, contextual Start/Continue and direct final-step continuation. The subsequent recitation screenshot correction requests more side padding, a more polished compact surface and a relevant icon: use a shared decorative speech icon with restrained semantic inset styling and a 44px Listen control. Recitations never collapse. Preserve all content/images/sources/state/offline/audio/review-only owners and independent local publication holds. [Phase](phases/WUDU_SALAH_UX_REFINEMENT_LOCAL_2026_12_07.md).

## 2026-12-07 — Connected Translation and Tafsir reading, local only

The owner explicitly keeps current control behavior, rejects the attached brief's control relocation and approves the generated reading previews, then requests implementation. Preserve sidebar settings, dock/collapse, canvas page turns, keyboard direction, page-aligned header/footer, zoom, focus and playback. Reuse one facing study panel beside one authentic page on desktop and the protected full-width study sheet on narrow screens; connect canonical Ayah selection, existing English translation and existing Arabic Tafsir without new sources, global tabs or content edits. Preview scripture/text is illustrative only. Keep independent work and the existing publication hold. [Bounded phase](phases/MUSHAF_CONNECTED_STUDY_LOCAL_2026_12_07.md).

## 2026-12-06 — Responsive Mushaf index, local only

Owner approves the review and generated concepts, asks to begin implementation with careful mobile layout, and explicitly withholds pushing. Implement the wider Surah grid, independent current/preview Juz states, explicit destination action and full-label responsive recovery through existing owners. Preserve phone toolbar replacement, all theme/texture choices, source text/data, persistence, bookmarks, latest page-turn direction and independent work. Generated image typography/data are illustrative; repository metadata remains authoritative. No commit, push or deployment. [Phase](phases/MUSHAF_INDEX_RESPONSIVE_LOCAL_2026_12_06.md).

## Owner Mushaf button-consistency correction — local 6 December 2026

The owner requires consistent icon/text alignment, padding and button treatment, with single-line button captions. Use shared 20px icon tracks, 8px gaps, 6px/12px main-face padding and concise localized captions. At enlarged interface text, named icon-only rail controls preserve full actions and tooltips without two-line labels. This supersedes earlier Mushaf main-tool caption wrapping only; source text and 44px targets stay unchanged. Preserve independent pending work and the no-push hold.

## Owner correction — Mushaf direction and keyboard, local 6 December 2026

The owner confirms that the existing left-pointing arrow is Next (advance content), and the existing right-pointing arrow is Previous. Keep arrow glyph directions and physical positions unchanged; provide localized tooltips and matching keyboard arrows in both app languages and all Mushaf views, including zoom. This supersedes the earlier same-day Previous-left/Next-right contract. Preserve native vertical scrolling in enlarged pages, source-page order, normal spread steps, offline/state owners and independent pending changes. No commit, push or deployment. [Scoped phase](phases/MUSHAF_DIRECTION_KEYBOARD_LOCAL_2026_12_06.md).

## Approved page-aligned Mushaf header — local 6 December 2026

The owner approves right-page surah / left-page juz alignment within the top header for spreads, and one joined centered selector group over a single page. MushafPageViewer projects actual rendered source-page centers into header geometry through its existing ResizeObserver boundary, including rail-state, font and page changes. Native selector identity, index callbacks and focus remain stable; edge-action collisions recover a second header row. This supersedes whole-header location centering for ordinary Mushaf only. Audio, source text, page fitting, persistence and navigation retain their existing owners. [Scoped phase](phases/MUSHAF_PAGE_ALIGNED_HEADER_LOCAL_2026_12_06.md). No commit, push or deployment.

## Mushaf sidebar settings and docked insets — local 6 December 2026

The owner subsequently approves the final usability recommendations: a panel/window glyph for Float instead of an external-link arrow, neutral Collapse/Dock utility surfaces, and keyboard/pointer tooltips for collapsed controls. Keep explicit state cues, gold Play, existing action geometry and protected tooltip surfaces. The later direction/keyboard decision at the top of this log remains authoritative; this polish does not reverse page arrows. Preserve local-only/no-commit/no-push/no-deployment scope.

The owner explicitly approves moving Reading settings from the header into the sidebar. Keep its single native trigger available when collapsed, above Enlarge when expanded, and retain the existing local Mushaf sheet rather than global app-settings navigation. Docked ends receive at least 20px internal padding plus the control-group inset; keep all important tools, Play/Pause and existing target dimensions. Dock/Float uses a distinct visible icon in both sizes. Preserve independent live canvas clearance and continuous zoom decisions. No commit, push or deployment. See [the scoped correction](phases/MUSHAF_EDGE_CHROME_LOCAL_2026_12_06.md).

## Mushaf toolbar, physical page turns and floating space — local 2026-12-06

The owner requests equal-width main toolbar actions, Previous at the physical left for earlier pages and Next at the physical right for later pages in both languages. The owner also requires the canvas to use space according to floating/docked toolbar state. Wire explicit semantic handlers in both reader hosts, align edge-tap fallbacks with the same physical direction, keep canonical source-page pairing and boundary guards, and reclaim collapsed-tool width while protecting text/turn targets. Floating tools overlay a full-width canvas with live clearance; docked tools reserve their real column. This supersedes reversed edge-tap mapping and the permanent expanded rail reservation while floating. [Scoped phase](phases/MUSHAF_TOOLBAR_NAVIGATION_LOCAL_2026_12_06.md). Keep all work local; no commit, push or deployment.

## True-center audio names — local 2026-12-06

After image review, the owner approves moving surah and reciter names into the top row alongside phone edge actions, centered on the entire screen/canvas rather than the leftover gap. Apply locally and fix related issues without pushing. Supersede the fixed below-actions phone row only when complete names and full-size controls fit; long names and enlarged/narrow canvases retain centered lower recovery. Existing scripture, control dimensions, playback and persistence stay authoritative.

The owner subsequently extends the same requirement to the Mushaf surah name and juz number, then reiterates continuing without pushing. Center the entire location group against the full header and balance chevron slots around the actual labels inside their capsules. Apply shared presentation to both reader hosts and preserve all existing controls, source text and state.

The owner requests surah/track and reciter names fixed to the header's true center regardless of either side's buttons, globally, and explicitly says not to push. Remove the canonical-Quran asymmetric grid override and share equal side tracks with devotional listening. Narrow/enlarged layouts retain the full-width centered identity recovery below the action row. This supersedes the reading-first single-row requirement where necessary for symmetry and readable recovery; controls, scripture, playback, reading fitter and persistence remain unchanged. [Scoped phase](phases/AUDIO_HEADER_SYMMETRY_LOCAL_2026_12_06.md). Preserve independent pending work; no commit, push or deployment.

## Preserve the compact QR footer container — local 2026-12-06

During implementation review, the owner requests a smaller QR area and the previous container appearance. Restore the existing 216px theme-filled rounded footer, 164px app QR (four-pixel modules), established two-column labels/site and Arabic mirroring. This supersedes the generated concepts' larger three-part promotional footer only. Keep the approved polished reading frames/plaques and independent optional passage QR.

## Final-card QR follow-up — local 2026-12-06

Following the symbol-only footer review, the owner approves the recommendation to add the native Arabic `وَذَكِّرْ` name below the crescent/star as one compact, optically centered, theme-adapted group. Keep the wordmark smaller than the download headline, preserve existing footer/QR geometry and the final-card-only boundary, refresh screenshots and continue locally without pushing. This supersedes symbol-only identity for the sharing footer only.

The owner subsequently approves the generated ivory/emerald table/footer concepts and requests implementation plus actual-app screenshots, explicitly withholding push. Use less vertical footer padding with measured text gaps, the exact existing symbol-only logo in theme ink, a measured two-column RTL glossary and concise image-only source attribution. Preserve reviewed definitions and full source metadata/captions. Keep the continuous decorative frame clear of the title plaque and retain the final-card-only QR boundary. No commit, push or deployment.

The resumed share-card handoff explicitly requests local continuation without pushing and placing the QR area only on the final page when a zikr spans multiple pages. Both canvas export engines omit the complete compact footer on preceding cards, retaining both existing destinations on the final generated card and the footer on single-card exports. Preserve complete content, stable pagination and selected-card identity. This supersedes repeating the download footer on every continuation only; no commit, push or deployment is authorized.

## Approved polished share-card concepts — local 2026-12-06

The owner approves the generated Classic Emerald, Ivory Editorial and Signature Emerald concepts after requesting closer fidelity to the original ornate references, then explicitly requests implementation with precise spacing/alignment. This supersedes earlier minimal/quiet frame, plaque, wordmark sizing and footer presentation only. Frame choice stays independent of the existing Ivory/Emerald/Midnight palettes. Render verified text and native verse markers rather than generated concept pixels; retain exact caption choice, all four export sizes, complete continuations and independent app/passage QR codes. Keep work local for actual-app review and preserve concurrent changes and publication holds.

## Sharing UX consolidation, caption parity & proportional mosque horizon — local 2026-12-06

Owner approved applying the sharing investigation recommendations locally and requested fixing the horizontally stretched/squished mosque silhouette so it keeps natural proportions above the lower horizon. Consolidated `CollectionShareModal` and `AyahShareStudio` from three-step wizards into **Quick Share -> Customize / Select Cards** (`view`), fixed caption parity across Web & Android (`imageShareText`), routed Ayah exports through `saveFile`, added serialized base64 + UUID Android cache isolation, added `ShareAppearance` parity to Ayah cards, vertically balanced single short cards with quieter separated `attribution`, slimmed the footer to `216px` (`qrModule: 4`), preserved uniform SVG scaling (`scaleX === scaleY`) for `mosqueSilhouette` and `sunGlow`, and kept Quick Share focus recovery from scrolling the preview out of view. All edits stay local with no commit, push, or deployment.

## Home icon progress and quiet meaning approved — local 2026-12-05

Owner contrast/depth correction (6 December): strengthen active/background arc separation and add restrained depth. Use a quieter surface-aware track, a 4px active arc over a 5.5px surface separator, and a static 1px arc-only drop shadow. Require measured active/track contrast of at least 3:1; retain the existing padding and count semantics. App/OS reduced transparency, high contrast and Forced Colors remove the shadow; patterned forced-color tracks remain visible. The shadow never animates, filters an entire card or becomes the only progress cue. All work remains local.

Owner visual correction, 6 December: the arc is too thin and too close to its icon. Refine to a minimum 48px diameter, centered 20px icon, 3.5px ordinary / 4px high-contrast stroke and at least 4px true corner clearance. This supersedes the earlier 32px narrow-ring compromise. At 320px move the passive chevron into the icon row, giving labels their full width while preserving the existing compact-card bound and external 4px minimum. Retain both style choices, readable progress, theme/material roles, reduced motion and the no-push hold.

The owner subsequently requests both reviewed progress treatments as a Settings choice. Appearance now offers Icon ring / Horizontal line, defaults to ring and saves a device-only `wirdProgressStyle` through existing App state. Both treatments retain identical counts, sources, reading actions and daily completion semantics; free reading has no goal indicator. Foreign synchronization cannot replace the device's presentation. This extends the same local phase and retains the no-commit/no-push/no-deployment hold.

The owner selects generated concept C (a progress ring around each existing main Home zikr/wird icon) and requires at least 4px between ring and following text. Apply the selected design with 8px normal clearance, truthful selected-mode zikr/page progress, existing daily completion semantics and plain icons for goal-free Quran reading. Keep the highlighted meaning/reflection content available in one initially collapsed native Meaning and source disclosure, without gold heading/rule emphasis; preserve reviewed wording and independent source/context access. The owner explicitly requests implementation without pushing. No commit, push, deployment or release-note rewrite; preserve concurrent changes. [Phase](phases/HOME_WIRD_RINGS_LOCAL_2026_12_05.md).

## Masbaha bead/scroll polish; local verification only — 2026-12-05

The owner requests investigating unnecessary scrolling globally, fixing the desktop Masbaha's oval bead arrangement, improving its material and using beads for progress instead of the radial arc. Implement locally, test and supply actual screenshots without pushing. This supersedes the earlier decorative-only bead presentation and publication authority for this follow-up. Preserve unrelated pending work and all content/state/audio contracts. See [the bounded phase](phases/MASBAHA_SCROLL_POLISH_LOCAL_2026_12_05.md).

## Optimize testing and deployment verification — 2026-12-05

The owner requests implementation based on current GitHub failures: improve reliability, shorten feedback time and simplify deployment verification. The [bounded tooling phase](phases/TEST_PIPELINE_OPTIMIZATION_2026_12_05.md) preserves complete inventory/engine/device assertions, source integrity, coverage, bundle budgets and hooks. Preparation may run independently; publication still requires every exact-commit gate. Historical successful CI measurements may refresh scheduling only after their complete original inventory verifies. No runtime dependency, content or state change is authorized as a speed shortcut. Standing main-branch release authority applies; the existing Cloudflare credential deferral remains.

## Defer Cloudflare and finish GitHub Pages release — 2026-12-05

After Cloudflare rejected the existing CI token and reconnection still lacked Account API Tokens Write, the owner explicitly requests ignoring Cloudflare for now and ensuring everything else is pushed and deployed. Complete all-worktree preservation, local gates, exact-main Quality/Security and GitHub Pages production verification. Do not repair Cloudflare credentials or claim primary-domain/Worker deployment. Preserve the Quality-gated primary pipeline for a later authorized resumption. This narrows the coordinated release's publication acceptance; application, content, accessibility and complete-test contracts remain unchanged.

## Text-only sharing wordmark approved — 2026-12-05

The owner subsequently requests the heading `English Translation` rather than its Arabic equivalent. Export headings follow the language of that English section in both interface locales, with LTR/start alignment; studio controls remain localized. A dedicated i18n heading key separates this from existing UI summaries. Preserve translator attribution and exact reviewed translation text.

After asking about removing the icon for symmetry, the owner explicitly requests applying the recommendations and preparing without pushing. Use the existing Arabic wordmark above the smaller Latin name, centering each line by its measured visible ink. Remove the crescent only from sharing headers and their active packed artwork; preserve all source SVGs, fonts, source text and measured spacing. This supersedes the retained-crescent choice within sharing. Preserve independent work, dependency quarantine and the no-commit/no-push/no-deployment hold. [Scoped phase](phases/TEXT_ONLY_SHARE_BRAND_LOCAL_2026_12_05.md).

## Share-card layout, RTL and accessibility refinement approved — 2026-12-05

The owner's subsequent cropped translation-heading screenshot requests better title-to-content spacing. Apply a shared 64px section-label block to both measured renderers and continuation pagination, preserve existing fonts/text/sizes, and capture the resulting visible gap. This is a local refinement within the same approved scope; the publication hold remains.

The owner supplies two illustrative layout references and explicitly requests applying the bounded refinement while preserving the approved identity and religious text. Use an 8px grid, approximately 96–108px symmetric content insets (104px selected), optically centered complete branding, measured reading/footer groups, locale-aware paragraph/label alignment, explicit mixed-reference isolation, authentic Quran shaping, nearby Surah references, proportionate architectural framing and a unified locale-mirrored genuine QR/download component. Preserve four-module quiet zones, all themes/aspect ratios, complete long-text continuations and accessible plain-text alternatives. Capture every theme in RTL/LTR before and after, inspect at original/360px width, verify QR decoding and preview/export parity, and provide the detailed report. This supersedes earlier frame/wider-measure/footer presentation requirements within the sharing scope. The owner explicitly says not to push; all work remains local, with no commit or deployment. [Phase](phases/SHARING_LAYOUT_RTL_LOCAL_2026_12_05.md).

## Apply readiness recommendations; preserve active visual work — 2026-12-05

The owner explicitly requests implementing all final recommendations locally and waiting for their signal to push. Sharing-card and Masbaha appearance work continues independently. Prepare compatible security/tooling repairs, strict browser-test typing and isolation, bundle headroom, production-feature gating, header/browser verification, remote-base reconciliation and combined notes without overwriting active designs. Preserve assertions, coverage, bundle ceilings, reviewed content and normalization boundaries. No commit, push, live infrastructure change or deployment. Seven-day dependency quarantine remains in force unless the owner explicitly accepts a narrowly identified exception; elapsed time and broad readiness authority do not silently waive it.

## Compact sharing header and app QR approved — 2026-12-04

After the owner identifies the disorganized wordmark and excessive title gap, they explicitly request implementing all shared-card recommendations and a suggested meaningful Masbaha image. Apply compact aligned bilingual identity, remove flourish, pin ordinary title near the brand, preserve sacred-text hierarchy and add a labelled public Play Store QR footer separate from source/passage links. This supersedes ordinary single-card vertical centering only; explicit milestone centering remains. Preserve content, offline/export ownership and publication hold. Masbaha remains generated proposal artwork; no counter implementation is authorized by this request.

## 2026-12-04 — Exhaustive word-meaning source/diacritics audit, local

The owner requests completing the disclosed outstanding exhaustive review and validation of word-meaning diacritics, then explicitly says to continue without pushing. This authorizes source-supported extraction and individually evidenced mark corrections in the existing glossary scope, superseding this scope's earlier definition-unchanged presentation boundary only. Keep exact original archives, per-entry before/after corrections, canonical Quran bytes and seven separately reviewed Al-Baqarah paraphrases. Preserve the reviewed Al-Imran bundle subset during regeneration. Distinct repeated meanings in 2:230 and 65:2 use exact canonical word positions; normalized spelling alone cannot choose their explanation. The corpus inventory, independent-parser comparison, printed flagged-case checks and actual runtime evidence are separate validation levels; do not call them independent scholarly certification. Preserve the approved content-hugging card and all concurrent phases. No commit, push, upload, workflow or deployment. See [the audit phase](phases/WORD_MEANING_DIACRITICS_AUDIT_LOCAL_2026_12_04.md).

## 2026-12-04 — Complete local Tafsir/Tajweed phases; hold publication and refine desktop controls

The owner asks to complete all remaining phases, repeatedly says not to push changes, and requests screenshot evidence at the end. The latest screenshot requests more internal padding, breathing room and relevant desktop Mushaf tools. Complete local implementation and verification, preserve independent work and all quality/content gates, and report concrete results. **No commit, push, workflow dispatch, content upload or deployment.** This explicitly supersedes standing autonomous release authority for the pending work.

Use the verified Quran Foundation production Content Sync edition and original documented V4 fonts with active account attribution. Preserve the three semantic/two glyph-group differences as source-specific V4 data, without changing V2 or fuzzy study reanchoring. Named CSS palette overrides fail Chromium accessibility/canvas measurement; a private modified-font proof does not authorize distribution. The accepted engineering continuation uses unchanged font bytes, stable base palettes and CSS paint filters, with complete contrast/source/hash checks. Dormant saved copies receive corrections on connected app use; private backend daily refresh is prepared but stays disabled until publication approval. See the [Phase 4 report](reports/TAJWEED_FULL_PAGE_4_2026_12_04_REPORT.md) and [operations](../external-sources/QF_TAJWEED_OPERATIONS_2026_12_04.md).

## Sharing concept approved for local implementation — 2026-12-04

The owner requests applying the sharing look-and-feel improvements and separately asks for further Masbaha counter exploration. A subsequent instruction explicitly requires screenshot evidence after implementation and reiterates no push. Apply individual full-canvas sharing, wider reading measure, larger English, source-preserving continuations, destination guidance and Story default for Home reminders. This supersedes individual inset-panel presentation and Home's portrait default within this scope. Preserve explicit formats, prepared artwork, complete reviewed content, persistence and offline/export boundaries. Masbaha remains a concept, without counter-code changes. No commit, push, deployment or release-note rewrite.

## 2026-12-04 — Compact meaning cards and stable playable titles, local

The owner requests smaller word-meaning cards/text, accurate tashkeel, single-line playable titles and actual screenshot evidence, then explicitly asks for tighter inner spacing and a box hugging its contents. Reuse the selected Reading font, opaque portalled surface, collision recovery and 44px Close. Use intrinsic card width without a minimum, 18px word/16px definition with 1.6/1.5 leading, 8px/10px insets and a close column spanning both text rows. This supersedes earlier meaning-card size/gap guidance. Exact tapped canonical/passage text supplies displayed word marks; glossary lookup normalization never becomes a display source. Definitions/source data remain unchanged. Keep complete accessible audio titles and ellipsis; compact reciter labels also stay on one line for stable metadata height, with full names in expanded/Queue views. No commit, push or publication. See [the local phase](phases/COMPACT_MEANINGS_AUDIO_LOCAL_2026_12_04.md).

## 2026-12-04 — Accepted audio trims and audio-UI repair

The owner subsequently grants the narrow exception “Allow these four media uploads and local activation.” Publish only the four accepted immutable v2 MP3s, verify hosted checksums/MIME/range/CORS before installing their local explicit assignments and matching waveforms, and preserve all v1 objects. This does not authorize an application commit, push or deployment, other media publication, or a live bucket CORS-policy change.

The owner explicitly accepts all four linked local Arabic/English review recordings for `friday-dua-18` and the shared `m-hm-85` / `e-hm-85` / `s-hm-109` reading. Acceptance is bound to the exact hashes in `evidence/audio-v2-trim-candidates-2026-12-04.json`; originals, source text, counts and exact-file timing rules remain unchanged. Record this as owner listening acceptance, not independent scholarly certification. The owner also says “Include both audio-UI repairs” for the ZIP-cancel focus and expanded-player ayah-badge unit failures exposed by the full gate. Diagnose and repair within that scope, preserving all assertions and independent Tajweed work. The existing application publication hold remains in force.

## 2026-12-04 — Testing/deployment audit; defer publication

The owner asks for testing reliability/current-standard recommendations and necessary documentation updates while implementing more changes: “will publish all remaining items soon but not now.” This is an explicit hold on publishing the pending batch, superseding standing autonomous release authority until the owner resumes publication. Local independent feature work may continue. No dependency installation, workflow/gate change, commit, push or deployment is included in this audit. The agent may correct its identified screenshot-fixture defect locally and document measured gaps.

Earlier book commits `466f71df` and `9e91d14a` were pushed before this hold. Quality [47338065683](https://github.com/amahdy59/Azkarapp/actions/runs/47338065683) was cancelled on the hold; Pages was skipped. Preserve observed successes and actual failures without claiming deployment. See [the audit](reports/TESTING_DEPLOYMENT_AUDIT_2026_12_04_REPORT.md) and [current guide](../TESTING_AND_DEPLOYMENT.md).

# Phase 4 source verification and active account — 2026-12-04

The owner requests proceeding with Phase 4 and authentic-source confirmations, confirms an active Quran Foundation Developer Console account, then directs a local-file credential search. Record the active account as owner-confirmed. Current official terms conditionally permit documented fonts in an attributed integrated app; offline layout remains subject to Content Sync. The accessible local search did not locate a production client pair and recorded cloud-file read errors. Complete font cmap coverage does not approve every source layout/colour/rule. Keep activation withheld until authenticated source/layout, browser contrast and app integration gates pass. See [the current source confirmations and limits](../external-sources/TAJWEED_V4_SOURCE_CONFIRMATIONS_2026_12_04.md) and [incomplete Phase 4 report](reports/TAJWEED_FULL_PAGE_4_2026_12_04_REPORT.md).

# Isolated Tajweed rendering comparison authorized — 2026-12-04

The owner says “yes, go wih next phase” after Phase 2 identifies an isolated full-page rendering proof of concept. Complete the local alternatives comparison and source/device/rights evidence without requesting the accepted Phase 2 review again. Do not infer approval of V4 resource rights, complete 604-page compatibility or a production toggle from sample rendering. The [Phase 3 report](reports/TAJWEED_RENDERING_POC_3_2026_12_04_REPORT.md) records exact sample/source differences, actual browser capability, successful atomic saved-resource recovery and remaining Phase 4 prerequisites. Preserve all independent app/book/audio work and intact release gates.

# Tajweed review accepted and implementation authorized — 2026-12-04

The owner says “good. incorporate it and continue. consider it fully reviewed and accepted from my side.” Record the primary-reference review and its five findings as accepted by the owner. This supersedes the deferred-owner-review and runtime-off instruction for the controlled Phase 2 implementation; do not ask the same approval again. Preserve the source audit's actual measurements and distinguish owner acceptance from external scholarly certification. Implement optional word-level study from exact word/context matches, preserve stop/join/ayn alternatives, exclude the identified opening-qaf and ambiguous focus cases, and leave partial-reference families outside the first enabled set. No fuzzy reanchoring or rewriting of Quran/source data; original QCF v2 reading, meanings, sharing, state and release gates remain intact. See [the accepted implementation brief](phases/TAJWEED_WORD_LEARNING_2_2026_12_04.md).

# Tajweed primary-reference review now, owner review later — 2026-12-04

The owner explicitly says “follow it and I'll review it later can you do the review and validate against authentic resources?” Complete an agent-conducted primary-source comparison and concrete review material now. Do not repeatedly request a named reviewer before doing that authorized work. Record owner review as deferred; do not label the agent a qualified scholar or convert source-family support into occurrence certification. The review pins primary references, retains disputed/context-dependent findings and every source flag, and leaves unresolved exact-text provenance/mapping and licences explicit. No runtime annotations or full-page font replacement is enabled. This supersedes the earlier request for immediate reviewer/source input within the Phase 2 review scope. See [the completed comparison report](reports/TAJWEED_PRIMARY_REVIEW_2026_12_04_REPORT.md).

## 2026-12-04 — Apply the complete book and worship review

The owner explicitly requests applying all recommendations and fixing the identified issues. The controlled implementation retains source/reading identities, original source files and review-only availability. Source-supported content repairs follow exact authoring evidence; presentation changes do not authenticate additional routes or imply independent scholarly, learner, pose or device accessibility acceptance. Existing release gates and standing release authority remain intact.

# Word-level Tajweed continuation — 2026-12-04

The owner says “good. continue with next phase” after the Tafsir 1B–1D report. The agreed next milestone is Phase 2: optional word-level Tajweed with approved annotations and reviewed explanations, keeping QCF v2 and full-page rendering separate. Source qualification and exact-mapping tooling are authorized; no reviewed source/reviewer is supplied by that instruction. Public availability, generic platform terms, software status flags and model-generated explanations cannot substitute for content acceptance. The pinned source audit establishes a reference-provenance gap, exact-text differences and pending/disputed rules. Keep runtime Tajweed off and request a reviewed source or qualified reviewer after preparing the concrete handoff. Preserve independent work, all existing release gates and the open 1D WebKit reload check. See [the Phase 2 brief](phases/TAJWEED_WORD_SOURCE_2_2026_12_04.md) and [source review](../external-sources/TAJWEED_WORD_SOURCE_REVIEW_2026_12_04.md).

# Tafsir 1B–1D and concise action labels — 2026-12-04

The owner explicitly requests completing phases 1B through 1D, selects another clearly permitted concise Tafsir after the exact Al-Mukhtasar clearance question, and requests shorter single-line ayah actions. Use the official Al-Muyassar edition under QuranEnc’s explicit Tafsir copying/republication statement and published conditions, preserve unchanged full source strings/footnotes and identify issuer/provider/version. Record exact source and application-resource versions separately. Short visible actions retain descriptive accessible names and enlarged-text reflow. Preserve the other pending scopes, original Quran geometry, reading/progress/bookmarks/audio and normalized state. Local phase acceptance and integrated release are distinct. See the 1C/1D briefs.

The owner’s screenshot follow-up requests all four ayah actions beside each other and limits shared content to the ayah, translation and difficult-word meanings. Keep four readable actions at ordinary desktop/phone widths, concise localized labels and a two-column enlarged-text fallback. Tafsir remains a reading-only section, excluded from clipboard/text/image payloads. This is a product sharing boundary, independent of the source’s republication permission.

## Desktop scrollbar access and ordinary 44px controls — 2026-12-03

The owner requests checking both reading indexes and other long dialogs for accessible desktop scrollbars, consistent theme colors and ordinary button heights of 44 CSS pixels. The owner explicitly keeps documented larger targets. Ordinary Button sizes and single-line actions/fields use a 44px minimum, with content-driven growth for wrapped or enlarged labels. Existing documented playback, repetition, compact-form/select, sharing export, pill/tab-frame and multi-line card roles retain their size contracts. Scrollbars use local semantic muted/foreground colors, native geometry and system forced-color recovery. Native wheel, pointer drag and keyboard access, focus return and actual Arabic/English evidence form the verification scope. See [the phase brief](phases/AYAH_INTERACTIONS_1B_2026_12_03.md).

## Tafsir source and resource contract — 2026-12-03

After the independent takeover review recommends Phase 1A only, the owner says: “I agree to the plan. let's start”. Complete the source/rights/version/mapping/offline-delivery contract and bounded evidence first. Preserve all independent overlay, audio, book and worship work. The supplied takeover protocol retains separate approval for subsequent implementation milestones. This phase authorizes documentation and bounded source diagnostics, not a full corpus import, runtime feature, hosting change, upload, commit, push or deployment. General QuranEnc site terms and a visible source version do not silently resolve the exact edition's missing API metadata, transcript requirements or update authority. See [Phase 1A](phases/TAFSIR_SOURCE_CONTRACT_2026_12_03.md).

## Overlay and Mushaf recommendations approved — 2026-12-03

The owner requests applying all recommendations in OVERLAYS_MUSHAF_UX_AUDIT_2026_12_03_REPORT and actual screenshot evidence, then explicitly requests images depicting the changes. Approval covers consolidating page appearance under Reading settings, direct date presets/custom fields in one dialog, early ayah actions, quieter quick-page navigation, explicit sharing/reset scope, book file-tool disclosure and stable English page-translation paper. Retain existing canonical geometry, source text, audio/offline/persistence boundaries and the separate book/worship review work. This supersedes older presentation preferences only within those approved changes. Provide actual implementation screenshots; publication remains subject to the existing required quality gates.

## Approved audio experience — 2026-12-03

Screenshot follow-up: the owner requires the zikr title to always occupy one line and requests nearby UX improvements. Use a single-line title label with native ellipsis when necessary, complete accessible/source names and full wrapping Queue recovery. Phone/enlarged metadata uses the full header width beneath balanced Stop/Options/Collapse controls. Do not shrink type, animate a marquee or shorten the reviewed text. This supersedes prior complete-wrapping header-title guidance only. The settings sliders glyph stays upright; existing palettes and reading geometry remain.

The owner approves all twelve audio-review recommendations after three visual concept boards and requests implementation. Use a compact title/reciter with an adjacent expansion chevron, separate options, distinct Stop/Hide, in-place preparation/failure/cancel/retry, visible transport at enlarged text, compact contextual speed/repetition/sleep information, consistent binary switches, optional high-visibility word emphasis, devotional Return to current word and on-demand exact-recording timing details. Preserve scripture/word geometry, recording identities, native/web controller ownership, offline data and completion. The illustrative concepts do not authorize copying generated scripture or shrinking enlarged labels. High visibility is a visit-local choice shared with the ordinary Mushaf while listening; no persistence migration or new recording is required. This supersedes the older clickable expanded-title options/compact separate-chevron presentation only. Actual screenshots and checks precede publication under the existing visual-review gate; preserve all independently changing work. See [the scoped phase](phases/AUDIO_EXPERIENCE_2026_12_03.md).

## Worship image-control simplification — 2026-12-03

After inspecting the integrated image controls, the owner rejects the control density. They request **Next / Previous** rather than instruction/step-qualified labels, remove the separate Full image/Detail zoom controls, and request concise single-line view buttons. Remove the Show all views mode as part of the same clutter correction; retain one fully framed image and short localized action choices (for example Feet / Hand). View position may remain in a screen-reader-only status. Preserve actual anatomical direction, focus, 44px targets, full text, image error recovery and enlarged-text reflow; do not force single-line text at the expense of accessibility. This supersedes the earlier all-view/detail UI proposal, not image/source acceptance or persistence contracts.

## New worship image selection and head-wipe permission — 2026-12-03

The owner supplies `Downloads/New Images`, requests inspection/integration and asks for remaining image/visualization needs. They explicitly answer **“Yes, use the unlabelled image”** when asked about visible eyes in the clean head-wipe candidate. This permits that supplied still specifically, with a caption explaining that it does not demonstrate the full movement. It does not revoke the general eyes-out-of-view brief or accept a pose by filename. Integrate suitable unlabelled supporting views through existing verified asset boundaries; preserve source wording and record unsuitable candidates and actual gaps. The new image review records limited pointing/partial-sitting use and the remaining whole iftirash/tawarruk/exact-hand requests. No independent teaching/pose acceptance or production activation is inferred.

## Release all pending changes — 2026-12-03

The owner requests checking further improvements and pushing all changes, with material missing implementation reported before pushing. This authorizes the intact main-branch release cycle and supersedes earlier local-only push holds. Preserve unfinished curriculum/media review gates and independent device acceptance. Referenced publication/audit assets ship; unreferenced intermediate exports remain locally archived under ignored output. The integrated quality and deployment results must be fresh and recorded.

## Simple sourced worship teaching and complete image list — 2026-12-02

The owner requests the complete externally generated image list and directs the salat/ablution content to check إجماع or select the most authentic resources, while mentioning other opinions briefly without confusing the learner with school comparisons. Present one clear, well-supported practical path. Claim consensus only with a verified identifiable scholarly source and the exact scope; a majority, one named fatwa or a source link alone does not establish إجماع. Preserve exact authentic variants and use reliable scholarly interpretation rather than treating hadith authenticity as an automatic resolution of every fiqh question. Put recognized relevant alternatives in a brief optional «يجوز أيضًا / Also valid» tip; keep fuller attribution under Sources. Essential conditions affecting application, safety or validity stay beside the instruction. No school picker is requested. This presentation decision does not itself rewrite approved religious text or establish new consensus findings.

The [complete 40-slot image checklist](../learning/worship-artwork/COMPLETE_IMAGE_CHECKLIST_2026_12_02.md) covers foundational ablution/salat and supporting practical views; two existing authorized overviews may be reused, leaving 38 new outputs. Keep generated images subject to exact pose/source review and preserve existing media permissions. No generation or activation is authorized by this documentation update.

## Prayer widget date calendar — 2026-12-02

The owner subsequently requests one-line prayer names and timings after showing the Maghrib wrap, and asks for improved widget-settings UX/arrangement. Use measured native text, complete single-line labels and grouped settings with visible selected values and fixed Apply/Cancel. The owner then supplies a compact icon-rail reference and explicitly requests a second prayer widget without removing the current one. Add a separate provider/launcher choice with the shared local projection and appearance/calendar settings; preserve all current provider identities. Reference attendance circles do not authorize inventing tracked records.

The owner requests settings on the prayer widget to display either Hijri or Gregorian dates. Add a per-instance choice in existing native appearance settings, retaining Gregorian by default and the app's existing Hijri adjustment/calendar convention. Preserve prayer calculations, records, routes, selected place, compact-date visibility and all independent work. Continue local native screenshot evidence and the recorded owner-controlled push boundary.

## Widget visual refinements and screenshot evidence — 2026-12-02

The owner subsequently requests refinement of the underline beneath the next prayer time. Use a shorter, thinner rounded capsule while preserving its layout slot, theme-derived gold, selected tile and semantic next-prayer status. Provide fresh native screenshot evidence.

The owner requests applying the widget visual-review recommendations with screenshot evidence so the implemented result can be compared directly. Use quiet visible action surfaces, stronger Tasbih dhikr ink, logical-start reading actions and a thinner completed-wird outline. Preserve prayer composition, native accessible typography, compact spacing, read-only projections and reviewed content. Produce actual native before/after captures, not generated concepts. This follow-up preserves the existing owner-controlled push boundary and independent physical-device acceptance.

## Owner source-conflict authority — 2026-12-01

The owner explicitly instructs: “remember that muslim and bukhari are authoritative and can be relied on for any conflicts in sources or text”. For this book and comprehensive ablution/salat review, verified narrations in Sahih al-Bukhari and Sahih Muslim take precedence when resolving a conflicting source attribution or narration wording in a supplied book, adaptation or secondary compilation. This supersedes treating the supplied original's conflicting reading as the preferred devotional text. Bind every correction to the exact identified report and its Arabic wording; keep attribution, conditions and count within that report's support. Where the two collections contain different authenticated forms, retain separately cited alternatives and their contexts rather than merge them or infer that one valid form invalidates the other. Preserve original archived files and trace any digital/derived-PDF change through the existing correction and verification boundaries. An automated normalized wording match still does not verify diacritics or resolve unrelated fiqh. Record unresolved cases explicitly when neither identified report settles the particular claim. This is the owner's source-priority decision, not a claim of a new independent reviewer acceptance.

## Al-Wird and Al-Mukhtar completion — 2026-12-02

The owner requests completing the visual design, arrangement, structure and comprehensive review of the duaas and Al-Mukhtar book modules, and explicitly clarifies that duaas means the Al-Wird book. This chat follows that two-book scope while preserving the separately active Umrah and worship-curriculum work. The owner offers to generate images elsewhere; this is not an instruction to require new art or generate it in this chat. After the stale shared English export input is disclosed, the owner explicitly chooses “Rebuild and verify both books.” Use the existing verified export/install boundaries, preserve source authoring, immutable originals, reading identities and availability decisions, and keep unresolved reference/translation claims explicit. The existing owner-controlled push boundary remains in place.

## Prepare all changes for the owner's push — 2026-12-01

The owner requests closing remaining implementation/recommendation gaps so they can push all changes today. Prepare verified commits on main and fresh bilingual release notes, then leave the push to the owner. Previously consolidated side-worktree snapshots retain their recorded review gates. Source review, measured field performance and physical-device acceptance remain open evidence boundaries.

## UX audit follow-up decisions — 2026-12-01

The owner authorizes applying the remaining recommendations from the 30 November experience audit and chooses wa-zaker / وَذَكِّرْ for the bilingual public landing. The owner agrees to preserve statistics-only Progress while asking about starting a routine there. A future navigation link could open the existing reader and record activity through its existing completion boundaries. This question does not activate routine recording inside Progress.

Continue the isolated UX checkout, preserve source-review gates and record the distinction between reproduced defects, proposed experiments and human acceptance. The audit's source-reference comparison remains subject to the existing source ledger and content review.

## Push all pending changes with coordinated integration — 2026-11-30

The owner explicitly requests all pending changes be pushed to GitHub, beyond this chat's current audit, and asks to be told when pushing begins. The owner additionally chooses **Yes—coordinate and consolidate all pending work** after the overlapping active books/lessons work is disclosed. Preserve recoverable snapshots and coordinate stable handoff. This supersedes historical source-code commit/push holds; it does not invent independent content/listening acceptance or enable rejected media. Include the approved widgets, persistent native downloads, complete source-English authoring/exports, isolated lessons and current audit, resolving conflicts semantically and verifying the combined result before deployment.

## Continue the book-reference accuracy audit — 2026-11-30

After the pre-existing CI failure is disclosed, the owner explicitly chooses **Include the audio repair and release verification**. Include the narrow seek-control layout repair and continue the full exact-commit release cycle, preserving all assertions and source/recording identities.

The owner instructs continuing the audit, completing the work and fixing findings. Continue exact source-backed repairs through the established authoring and atomic reader boundaries. Preserve originals, saved identities and the independently active books/lessons checkout. This request is not evidence that all references, translations or narration are already complete; record remaining scope and actual test results. Do not generate or publish review-only teaching media by inferring acceptance from a book correction.

## Compact widget cards and accessible type — 2026-11-30

The owner selects native accessible widget text after reviewing Android's RemoteViews restriction on bundled custom fonts. Match the application's type hierarchy while retaining native accessibility and enlargement. Cards default to Fit content, with a per-instance Fill widget space option. Reduce outer vertical padding to 8dp and related gaps to 1dp. Use a clean rounded tasbih progress arc and position marker. See the [spacing report](reports/ANDROID_WIDGETS_SPACING_2026_11_30_REPORT.md).

## Android home-screen widgets — 2026-11-30

The owner approved the five [native widget designs](phases/ANDROID_WIDGETS_LOCAL_2026_11_30.md), with physical left corners for location and date and Glass covering the entire surface. Keep Arabic reading order, visible completion at large text, source integrity and solid accessibility fallbacks. Implementation and evidence stay on the isolated widget branch for later merge.

## Close each source correction in digital editions and PDFs — 2026-11-30

The owner directs: “once you identify text from a book (reference) you should include it and correct any mistakes if any with our digital editions or PDFs. we should complete this cycle efficiently and effectively.” Complete each supported finding through source comparison, exact corrected reading, reference, native digital edition and newly generated PDF appearances, then verify the actual artifacts. Audit-only findings do not close an applicable correction. Preserve immutable original source PDFs as evidence; this restriction does not prohibit correcting the app’s derived publication PDFs. Keep the distinct original-page English draft faithful and distinguish its original wording from the corrected digital reading. Do not invent primary-route certainty or independent religious/language acceptance. No push is requested.

## Full-book corrections and owner review after publication — 2026-11-30

The owner agrees to all four proposed review decisions and directs: “apply all recommendations. I agree to them. I'll review after publishing.” Prepare the complete 138-page Umrah original as the main Umrah edition after the actual content checks; retain the 16-page adaptation separately labelled abridged, with its existing saved records. Preserve the books' attributed fiqh positions and add brief source-supported clarification where recognized alternatives matter. Expand abbreviated supplications using complete, identified source readings with concise notes across all three books; never combine narration routes or rewrite immutable original PDFs.

The owner explicitly defers their personal review until after publication. This supersedes owner-review-before-publication holds for this scope. Do not invent independent specialist acceptance, publish nonexistent/incomplete English editions as complete, or bypass source integrity, accessibility, quality or exact-commit deployment gates. The earlier rejected prayer imagery and media/pronunciation constraints remain distinct from these book decisions. Work in `codex/books-lessons-audit` follows phases/BOOKS_LESSONS_AUDIT_2026_11_30.md.

## Consolidate, push and verify deployment — 2026-11-30

The owner explicitly selects **Preserve separately and report remaining work** for the unfinished prayer/ablution learning prototype in codex/learn-worship. Its dirty files are outside this main release and remain untouched.

The owner requests consolidating all changes so far, pushing and verifying proper deployment, with a full report of started but unfinished work. This supersedes the main-checkout batch's earlier commit/publication holds. Preserve review-only content gates and the separate learning prototype's rejected-media boundaries; deployment is not independent religious, listening or physical-device acceptance. Integrate already-deployed c49c5044 before testing and retain recoverable snapshots. Run the intact local hook, exact-commit Quality/verify and Pages build/deploy, then check production metadata/resources and actual application smoke. See phases/CONSOLIDATED_RELEASE_2026_11_30.md and REMAINING_WORK_2026_11_30.md.

## Compact global audio dock approved locally — 2026-11-29

The owner approves the supplied desktop and condensed-phone concepts and requests local implementation with actual screenshot evidence, explicitly no push. Phone names, Stop and Previous/Play/Pause/Next share one horizontal band with a slim seek row underneath; desktop uses the horizontal timeline. Their subsequent screenshot correction requires the expansion chevron directly beside the track/reciter text. Preserve independent local scopes, recordings/content/data, existing enlarged recovery and temporary Reader counter. No commit, deployment or release-note rewrite. See phases/COMPACT_AUDIO_DOCK_LOCAL_2026_11_29.md.

## Temporary Reader counter — 2026-11-29, local

The owner's screenshot follow-up rejects Share/Listen/Benefit icons showing behind the pill/player. Hide the entire covered original toolbar, including every child icon, and remove its interaction/accessibility exposure until recovery. The screenshot's different-recording case uses actual rectangle coverage of the global compact player: show the same temporary Reader-owned count only while needed and restore ordinary controls when coverage ends. Preserve stable layout, shared tally and the local/no-push boundary.

The owner approves the compact pill mockup above the audio player, explicitly requires it to be temporary, and requests implementation without pushing. Reuse the existing displayed-zikr tally, completion, partial persistence and announcements. Mount it only in the compact Reader audio dock that displaces ordinary counter controls; pause retains it, expansion removes it, and Stop restores the normal counter with its count/focus. No extra permanent counter, persisted preference, media-derived manual count, content change or canonical Mushaf counter. This supersedes the earlier audio-dock presentation without a manual counter for this bounded surface only. Preserve all independent local work; no commit/push/publication.

## One book header and quieter index — 2026-11-29, local

The owner flags two headers, repeated “الفهرس” labels and excessive control spacing, and requests improving the look and feel. Consolidate book controls into one header and remove redundant index/reading furniture. This supersedes the preceding title-row-plus-toolbar presentation requirement: language availability and complete review details live in Reading options while the review badge stays visible. The shared header's Index action toggles desktop contents and opens compact contents; retain dialog close/focus recovery. Preserve source wording and all reading/bookmark/offline records. The current local-only publication hold remains.

The owner additionally requests explicit index expand/collapse, removal of visible Index text from the header and a highlighted selected unit. Keep one named 44px icon action with exposed expanded state, state-specific hover labels and a mirrored panel glyph for the open desktop sidebar. Highlight the containing chapter on continuation pages and the exact unit in search/bookmarks; use a structural edge and stronger type as well as colour. Reopening/navigation/reflow reveals the selection within the index's own scroller without changing reading position or focus. Keep ordinary bars compact and all work local.

## Complete book reference verification and preferred narration — 2026-11-29, local

The owner directs: “complete the Full reference verification and close the gaps and do recommendations.” They further specify: “when narrations routes differ, provide the most authentic one and keep brief.” Prefer the strongest clearly supported primary narration, retaining its exact wording, attribution, conditions and counts with a brief citation. Do not blend routes or guess a grading preference. Preserve the original archived PDFs and separate source-transcription evidence from any explicitly source-compared correction or preferred-reading layer; do not label changed wording as an unchanged transcription. Independent scholarly approval is not inferred from coding-agent verification. This supersedes the earlier default of retaining a disputed printed choice as the only recommended reading; it does not authorize silent rewriting of originals or unrelated reviewed app collections. The existing no-commit/no-push/publication hold remains.

The owner supplies four layout references and requests considering their improvements while retaining best practices. Apply compact shared book chrome, visible language availability, on-demand edition details, stable save feedback, clear primary navigation and mirrored RTL contents through existing accessible components. Preserve source content and reading state.

## Three Haram reciters and offline downloads — 2026-11-29, local

The owner reiterates: “don't push changes yet … I'll do the push later.” Leave commit/push to the owner, preserve their concurrent edits, and keep this phase local. No app release or release-note rewrite.

The owner selects Abdullah Al-Juhani, Bandar Baleela and Ali Jaber with user-selectable downloads, following the discussion of exact-recording word highlighting. Reuse the existing source permission and automated media verification with explicitly estimated word cues; no independent human listening approval is inferred. Add one-surah/full-recitation offline acquisition through existing cache/session boundaries. Preserve defaults, prior downloads, reviewed text, independent pending scopes and this chat's no-commit/no-push/app-publication hold. See [the phase](phases/HARAM_RECITERS_DOWNLOADS_LOCAL_2026_11_29.md).

## Audio navigation, synchronization and player refinement — 2026-11-28, local

After the full local gate exposes unrelated book-source renderer errors, a canonical-reader separator assertion and offline-cache timeouts, the owner directs: “finish audio locally; report unrelated blockers.” Preserve those independent scopes, complete the audio-specific fixes/evidence and report the aggregate gate honestly. No publication or release-note rewrite.

Owner screenshot feedback rejects the separate outlined/tinted surface behind the listening Mushaf. Blend scripture into one continuous player background, removing its nested Glass layer and decorative boundaries. Preserve word emphasis, functional focus, canonical geometry, and readable contrast when the selected Mushaf color differs from the application theme. This is part of the authorized local stabilization; no publication.

The owner approves the proposed local stabilization and screenshot pass after reviewing the interrupted handoff: resolve current focus/following regressions, capture fresh responsive evidence, run the affected three-engine browser checks, complete `pnpm check` and the Pages build, and update the local report. This supersedes the preceding pause for review for these repairs. No commit, push, deployment or release-note rewrite.

The owner approves applying all diagnosed transport, shared text-following and timing-coverage recommendations locally and authorizes further industry-standard player UX/visual refinements. Add separate track and ten-second actions, lazy Quran track navigation, same-voice continuity where available, truthful timing/loading/recovery states and shared exact-recording following. Extend estimates through compatible source data or the existing offline authoring boundaries; preserve reviewed religious text, exact checksums, offline use, persisted identities and natural-completion rules. No commit, push, deployment or release-note rewrite. See [the scoped plan](phases/AUDIO_NAVIGATION_SYNC_LOCAL_2026_11_28.md).

Owner follow-up in this chat requires screenshots of the running local app along the way and approval before further implementation. Pause at the [visual checkpoint](reports/AUDIO_NAVIGATION_SYNC_LOCAL_2026_11_28_CHECKPOINT.md), retain its known English manual-browsing failure and await explicit feedback/approval before continuing fixes or refinements.

The owner subsequently approves the revised header-led mobile/desktop concept boards and directs implementing all recommendations locally with efficient whitespace. Resume implementation: one clickable two-line track/surah + full-reciter header opens the unified Tracks/Options panel; remove the permanent estimate/status/metadata row and separate menu triggers; ordinary transport retains the seek row and five buttons. The searchable shared reciter dropdown supports future voices. Approximate timing remains explained inside Options. This supersedes the screenshot approval pause for this approved design, the prior separate queue/options/repeat controls and optional options side column. Capture actual-app evidence throughout; no commit, push, deployment or release-note rewrite.

## Approved completion greeting — 2026-11-27, local

The owner requests more space above the greeting, removal of the completed-zikr tally and acceptance beside the greeting. After reviewing a generated comparison with source-based discussion, they approve the recommended `بارك الله فيك · تقبّل الله منك` and explicitly request local implementation without pushing. Use the corresponding English goodwill, one completed-collection h1, additional check-to-greeting spacing and optional existing streak inside Session details. Preserve the compact content-sized card, complete reviewed evidence/source, all actions, saved progress, actual collection/prayer/mode sharing and desktop modal with Close. This approves interface copy, not a newly prescribed formula after zikr or a claim that acceptance is assured. No commit, push, deployment or release-note rewrite. See [the greeting phase](phases/COMPLETION_GREETING_LOCAL_2026_11_27.md).

During implementation the owner asks for consistent spacing, 4px more between elements, a larger checkmark and more visual interest. Apply the increased layout/card/header/action spacing steps and a 56px check with 28px official glyph, static semantic gold finish and existing finite/still motion. Keep all ordinary actions visible and short/enlarged recovery intact. The same local/no-push boundary remains.

## Completion viewport correction — 2026-11-27, local

Density follow-up: after accepting the local result, the owner requests removing empty space/clutter, increasing top/bottom padding and removing unnecessary whitespace inside the Hadith card. Fit the card/composition to its content up to the viewport bound, remove automatic vertical quotation centering and reserve 1.5rem outer edge padding. Preserve every available action, complete reviewed text/sources, source/Benefits visibility, quotation-only scrolling when necessary and short/enlarged recovery. This supersedes forced card expansion only. The local/no-commit/no-push boundary remains.

The owner then explicitly requires desktop completion to appear as a modal with Close. Reuse the documented 900px desktop/rail boundary and shared protected Modal; Close/Escape returns Home with completion/progress preserved. Phone/tablet keep the compact page. Nested Session details/sharing must dismiss independently and restore their completion opener. No publication is authorized.

The owner supplies the completion phone screenshot and requests a clutter-free page without ordinary scrolling, a stable-height benefit/Hadith card and all available buttons. After requesting depictions first, they explicitly authorize continuing local implementation with screenshot evidence. Apply the recommended compact centered composition, stationary source/Benefits and native internal quotation scrolling. Session details may use the existing protected Modal so expansion cannot move controls; frozen session data, complete reviewed evidence, optional quiet progress and collection-sharing payloads remain unchanged. Keep reachable intrinsic reflow for enlarged text and very short windows. This supersedes the previous completion-only content-sized-card, native-details and ordinary page-scroll presentation rules. No commit, push, deployment or release-note rewrite. See [the phase](phases/COMPLETION_VIEWPORT_LOCAL_2026_11_27.md).

## Bounded modal sizing — 2026-11-27, local

The owner requests repairing unnecessary full-screen dialogs and Android status-bar/Close crowding globally, locally only, with screenshots. This supersedes the previous full-screen phone sharing and modal excerpt presentation. Shared modals reserve a 16px gutter beyond each physical safe inset; sharing editors use a stable bounded work area, while short enlarged excerpts size to their text and long readings retain portions. Keep canonical inline Mushaf zoom, existing native inset delivery, ordinary reader content-slot panels, reviewed content and persistence boundaries. Do not commit, push or deploy. See [the phase](phases/MODAL_SIZING_LOCAL_2026_11_27.md).

## Learn Arabic language and source refinement — 2026-11-27

The owner identifies the fasting/forceful-inhalation review note as unnatural and asks for relevant, natural Arabic aligned more closely with hadith and authentic resources. Revise the proposed lesson explanations and reviewer language, distinguish source text from educational paraphrase, and cite the specific support for details. Teach the fasting exception at the nasal-rinsing step using the report of Laqit ibn Sabrah (Abu Dawud 142; Tirmidhi 788); do not imply a general prohibition on the thorough rinsing taught for a non-fasting person. Keep internal production notes separate from narration. Preserve all devotional/Quran text and the existing script-approval boundary: no generation, upload or application changes in this revision. See the [revised Arabic draft](../audio/learn-narration/SCRIPT_REVIEW.ar.md) and [evidence/preparation notes](../audio/learn-narration/REVIEW_NOTES.ar.md).

## Learn Arabic scripts before audio generation — 2026-11-27

The owner requests using supplied HeyGen API credentials to generate the proposed prayer/ablution lesson audio and upload it to the existing Cloudflare R2 bucket, then explicitly selects **Prepare Arabic scripts for review first**. Prepare the exact Arabic narration, independently replayable devotional wording, source-linked review notes and immutable-asset production plan before that approval step. This later instruction authorizes audio preparation within that gate; it does not authorize application implementation, paid generation before script approval, unreviewed content activation or deployment. Preserve all keys outside repository files/output, retain existing source/audio review boundaries, and do not use multiple keys to bypass provider quotas. See [the script-review phase](phases/LEARN_AUDIO_SCRIPT_REVIEW_2026_11_27.md) and [Arabic review package](../audio/learn-narration/SCRIPT_REVIEW.ar.md).

## Learn prayer and ablution concept requirements — 2026-11-27

The owner is considering two interactive modules under Learn: prayer and ablution for adults and children. The soft 3D concept direction feels good to the owner, who explicitly requires human figures without visible eyes. The owner subsequently confirms that audio must detail the steps, including what to say within each prayer stage and relevant audio notes for ablution, and requires eLearning, UX, cognitive-load and visual-design best practices. These are requirements for the proposed modules, not authorization to implement, add dependencies, generate final teaching content, commit or deploy. Preserve the owner's concept-agreement gate and the independent active release.

### Required direction

- Apply the no-visible-eyes treatment consistently to adult/child illustrations, small previews, 3D models and animations; no closed-eye marks or eye animation. This records the owner's visual preference, not a universal religious ruling.
- Provide step-specific audio for movement explanations and the reviewed words to say at each applicable prayer stage. Keep explanation and devotional recitation distinguishable and individually replayable. Provide concise, relevant ablution audio notes where supported; explanatory narration must not invent or imply a prescribed supplication for each action.
- Build lessons around a small learning objective and learner-paced segments: demonstration, supported practice, explanatory feedback and optional review. Introduce unfamiliar names before complex sequences, reduce hints as confidence grows, and adapt language/pacing for adults and children without altering reviewed teaching. Exact child age range and final curriculum remain to be agreed.
- Coordinate narration, animation and focused visual cues around the same step. Default camera framing must show what matters; exploring the model is optional. Use 3D where it clarifies movement or spatial relationships, with equivalent illustrated/text learning when 3D is unavailable or reduced motion is preferred.
- Control cognitive load through concise narration, one dominant action, consistent controls, progressive disclosure and removal of unrelated decorative motion/sound. Avoid forcing learners to read long explanatory paragraphs while following a moving demonstration. Keep the actual words being learned readable; accessible transcripts/captions and learner-selected text remain available. Do not use the redundancy principle to remove necessary language-learning or accessibility support.
- Keep audio learner-controlled with pause, replay and suitable speed choices; no surprise playback on page entry or overlapping explanation/recitation. A listen-and-repeat activity waits for the learner rather than grading speech or automatically advancing. Provide equivalent access without hearing audio. Reuse the existing single-controller ownership and explicit verified offline-download boundaries; lesson listening must not count as worship completion.
- Feedback explains the relevant answer or detail and offers a retry. Practice and optional later retrieval should support learning without punishment, competition or a claim that an on-screen answer proves the learner physically performed worship correctly. No camera or microphone assessment is approved.
- Use the existing Arabic-first RTL/LTR typography, theme tokens, spacing, icon and shared-control contracts, with clear hierarchy, proximity, contrast, stable geometry, protected opaque overlays and ordinary 44px targets. Keep the movement and learning text visually primary. Preserve keyboard access, narrow/enlarged text and app/OS reduced-motion alternatives.
- Content, accepted variations, poses, narration wording, pronunciation, recording permissions and exact media/text identities require the existing source/audio review process. Do not infer new religious wording, repetition counts, obligations or validity judgments from concept illustrations. Generated sample poses/copy are draft design references, not validated teaching or final 3D assets; prior phase-specific audio activation exceptions do not approve these new recordings.
- Before implementation, agree the storyboard and a representative short lesson for each module, including audio roles and feedback. Evaluate the eventual prototype with representative adults and children for comprehension, retention, task success and usability, as well as responsive/accessibility checks; visual appeal and activity completion alone do not establish learning effectiveness.

### Design evidence consulted

These sources inform the proposed application above; they do not establish that an unbuilt module is effective or that one presentation suits every learner.

- [Mayer: multimedia learning and cognitive-load foundations](https://assets.cambridge.org/052183/8738/excerpt/0521838738_excerpt.htm).
- [Mayer and Fiorella: coherence, signaling, redundancy and contiguity](https://www.cambridge.org/core/books/abs/cambridge-handbook-of-multimedia-learning/principles-for-reducing-extraneous-processing-in-multimedia-learning-coherence-signaling-redundancy-spatial-contiguity-and-temporal-contiguity-principles/CD5B7AE1279A9AB81F8EEBB53DBEC86E).
- [Mayer: learner-paced segmentation](https://www.cambridge.org/core/books/abs/multimedia-learning/segmenting-principle/37240877DDA0362355ADB39936027982).
- [W3C WAI: transcripts](https://www.w3.org/WAI/media/av/transcripts/) and [audio control](https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html).

## Owner-supplied prayer images and resumed work — 2026-11-30

The owner requests continuing books/translations, prayer/ablution lessons, native downloads and audio/device acceptance without affecting the pending release. They supply `C:/Users/AhmedMahdy/Downloads/prayer images`, allow visible eyes, and confirm: “Yes, I created them and authorize app publication”. This supersedes the earlier no-visible-eyes restriction for these supplied candidates. It does not certify posture/teaching detail, approve historical rejected assets or authorize fresh generation. Preserve the isolated prototype and current main release. Record exact image identities and visible limitations before integration; keep independent teaching acceptance separate. See [the inspected ten-image review](../learning/worship-artwork/OWNER_IMAGE_REVIEW_2026_11_30.md).

For physical Android acceptance, the owner chooses “Prepare the build and checklist; I’ll test later”. Prepare an exact-commit installable candidate and non-destructive upgrade checklist; do not claim device results or erase app data. No connected phone or independent reviewer is presumed.

## Prayer image generation stopped; real-video frame approach — 2026-11-28

The owner rejects the sideways head direction, prostration placement and distorted head in the generated samples. After authorizing local corrections, the owner asks to stop generating salat imagery, requests external-production descriptions, then asks whether images can be based on Osman Al-Khamees's practical video. Use the actual video as source/reference; do not reconstruct heads, limbs, gaze or floor contacts with generative enhancement. The newest generated candidates have not been applied. Preserve no-visible-eyes presentation and the local publication hold.

The official channel links the [four-rak'ah demonstration](https://www.youtube.com/watch?v=SKQ4wPM_nOA) and [longer explanation](https://www.youtube.com/watch?v=sU4JIFbPhDI). A 1920×1080 video-only source was obtained for local still selection after browser playback failed. Original frames, timestamps and source identity remain available; a 1080p container does not establish sharp original photographic detail. Some angles show eyes, crop feet, hide contacts or contain dissolves. Do not present those as accepted lesson assets, infer heel contact through opaque clothing, or synthesize missing anatomy. No redistribution permission or scholarly endorsement is inferred. See [the frame/production brief](../learning/worship-artwork/VIDEO_FRAME_BRIEF.md).

Source-bound presentation must distinguish the heels-together choice from squeezing all knees/legs together, and distinguish valid juristic variations from obligatory conditions. Keep approved lesson/recitation wording unchanged. The immediate deliverable is an inspectable frame selection and exact shot descriptions, not activation of rejected imagery.

## Cinematic stylized-realism set accepted — 2026-11-27

The owner requests generated samples combining realism with a near-illustrated warmth, accepts the final four-panel set, and says “continue with this approach; ensure consistency and perfection”. The accepted reference is `exec-a732adfa-eb5b-4cc3-ae64-730606d7216f.png`: warm natural lighting, tactile ivory linen and stone, sage/dark teal, consistent actor and modest clothing. Preserve no visible eyes through framing, rear angles or naturally occluding hands. This supersedes the temporary photographic-reference hold and rejected clay visuals. Generate cohesive single frames, inspect anatomy and exact stage suitability, and integrate through explicit image metadata. Retain a separate source/pose review status; approval of appearance does not certify teaching detail.

Replace the procedural renderer with lightweight images and honest learner-controlled detail views. Remove unused Three.js, preserve every approved Arabic/Quran/dua byte, separate playback and learning progress, keep complete accessible text and image-error recovery. No simulated camera, fictitious physical animation, eye-bearing crop or arbitrary RTL mirroring. The isolated candidate remains behind its review gate until teaching/media release prerequisites are resolved. See [the implementation plan](phases/LEARN_CINEMATIC_IMAGES_2026_11_27.md).

## Photographic worship-learning direction — 2026-11-27

After inspecting the implemented illustrations, the owner rejects the cartoonish/dull clay graphics and asks to try photorealistic images while maintaining Islamic values. This supersedes the clay-model visual direction below, not the approved Arabic, learner-paced interactions, source integrity, audio separation or independent progress. Keep eyes out of view through rear camera angles and body-detail framing, with modest opaque clothing and clear views of the learning target. Prepare visual references before selecting replacement teaching assets; the old renderer is an unaccepted prototype, not the approved final visual.

Built-in image generation returns 429 `usage_limit_reached`. The owner explicitly selects photographic references for now rather than the estimated four-credit Higgsfield option. No Higgsfield generation is submitted. Reference photographs are for visual comparison only and do not replace the approved lesson wording or constitute checked posture diagrams. No reference is copied into production assets.

## Interactive prayer and ablution candidate approved — 2026-11-27

The owner approves the revised source-linked v2 Arabic narration and requests implementing all recommendations. Preserve its exact canonical/Quran wording and keep production notes separate. The learning experience uses learner-controlled faceless 3D scenes with no eyes or eye marks, stepwise explanation, separate words to say, adult/co-learning presentation, accessible still/text alternatives, practice with recovery, source detail and device-only continuation independent of worship completion. Three.js is the sole new runtime dependency for the isolated candidate; no second media owner, camera/microphone grading or invented recording/timing is authorized.

The owner explicitly authorizes HeyGen Turbo Free after all three authenticated accounts report zero paid balance. The standard model returns 402; Turbo Free returns terminal workspace daily-quota 429. Stop generation, do not cycle credentials to evade quota, and preserve truthful pending-media state. Existing exact-text registry recordings may be reused through the one audio controller with `purpose: learning`; they never complete worship records. The v2 draft remains historical, while `docs/audio/learn-narration/approval.json` records subsequent owner approval separately. Independent scholarly, pose and listening reviews are not claimed.

Work is isolated from concurrent dirty main changes in `codex/learn-worship`, based on `eb127a7c`. It is a development/review candidate. Ordinary production continues withholding the guides; the review runtime currently also exceeds the existing total-output budget. Resolve activation size and teaching/media review before shipping; do not raise ceilings, publish draft assets or rewrite the independent main release notes.

## Expanded audio and three-book publication authorized — 2026-11-26

The owner requests responsive audio-options UX/visual improvements, Mushaf audio, open-source dua reciters and all three books with PDFs, without another confirmation. The owner explicitly defers their own review and requires proper automated testing and requirements to ensure recordings match displayed text, without relying on human review for this phase. This supersedes earlier publication/listening holds within this scope. Retain source/draft notices, real permission evidence, exact explicit mappings, immutable media identity, normalized content boundaries, offline integrity and existing defaults. Deferred review must never be described as completed; mismatched or ambiguous recordings remain unavailable. See phases/AUDIO_LIBRARY_EXPANSION_2026_11_26.md.

## Quran and Progress clarity approved locally — 2026-11-26

The owner approves the generated responsive concepts and the subsequent feature-removal plan and requests all improvements locally. Keep four fixed metrics and one calendar in Overview; Trends owns contextual breakdowns, automatic charts and matched comparisons. Remove Progress metric customization, routine doughnut, duplicate overview charts/insights, generic detail navigation and garden/reflection/streak sharing. Preserve Friday/individual-zikr access, Settings exports, saved data and date/goal semantics. Quran retains all modes and Undo, with compact plan and one weekly view. This supersedes the corresponding earlier presentation contracts only. No commit, push or release-note change. See phases/QURAN_PROGRESS_CLARITY_LOCAL_2026_11_26.md.

## Optional OpenDua voice accepted after listening — 2026-11-26

After the concrete complete-Al-Mulk comparison was prepared and verified, the owner replies “I approve all.” This is owner listening acceptance of the exact Al-Minshawi, Al-Hussary and Yasser Al-Dosari Al-Mulk files in docs/audio/quran-reciter-pilot/activation.json. Add them as optional variants for the existing complete Al-Mulk asset, preserve Abdullah Muhammad as default and the separate dua preference, retain provider permission/credits and verify immutable hosting/offline coverage. Quran options expose only recordings actually available for the current reading. No other surah or provider word timings are accepted by this statement; existing highlighted timings must never cross recording identities.

The owner narrows Quran options to Al-Minshawi, Al-Hussary and a Saudi third voice, then explicitly selects Yasser Al-Dosari. Prepare only those three Hafs/Murattal recordings for local listening comparison, beginning with complete Al-Mulk. Preserve current defaults. MP3Quran's official policy states copying permission; pin the exact source files and separate provider ayah timings. No independent listening or app word-timing acceptance is inferred from reciter selection.

The owner explicitly approves optional audio integration without changing current default reciters, then confirms listening to all three pinned OpenDua samples: “Yes all three samples. there' good as a second option.” This is recorded owner listening acceptance for those exact recordings, superseding their pending-activation status; no independent scholarly qualification is inferred. Add Muhammad Jumah as an optional voice for the three existing exact-text assets, retain all current defaults/preferences/downloads/timings, preserve CC BY 4.0 attribution, and verify immutable hosting. Assess further Quran reciters separately; approval of these three dua samples does not approve other recordings or provider permissions. The actual development catalogue has all three Arabic review books and the English Umrah draft; keep their source/translation gates and direct the owner to /#/learn. Work remains local in the next-release worktree. See phases/OPTIONAL_AUDIO_ACTIVATION_LOCAL_2026_11_26.md and the checksum-bound docs/audio/opendua-pilot/activation.json.

## Consolidated recommendations in a separate release — 2026-11-26

The owner later supplies a Qibla phone screenshot and requests removing unnecessary text, stable mobile card/text positions, no scrolling on ordinary phones, screenshot evidence before release, and local implementation only. They explicitly remove the ordinary Start/Stop action: Qibla should run automatically unless sensor permission needs to be requested first. This supersedes prior explicit-activation presentation authority for mobile Qibla. A permission-requiring browser must retain an explicit gesture; no prompt is invoked automatically. Already permitted orientation events may populate the view directly. Preserve automatic hidden/unmount cleanup, fresh location privacy, static/poor/stale recovery and every heading/declination/alignment assertion. Secondary instructions move to Details, with concise visible state and accessible full context; short/enlarged layouts retain scrolling recovery. Do not publish this candidate or change the current main release.

The owner requests consolidating other chats' recommendations and beginning implementation in a separate release without conflicting with the current one. This authorizes the follow-ups previously held at investigation-only: compact protected dialogs, consistent offline location labels/notices, a quiet Home book continuation/discovery entry replacing the detached Azkar shortcut while retaining More → Learn, and honoring the shared sheet initial-focus override. Work is isolated in codex/recommendations-next-release; the existing coordinated main release remains independently owned. No current-release files, notes, previews, workflows or deployment are changed. This placement decision supersedes the earlier More/Azkar placement only for the candidate. Existing religious-source, translation, listening/licensing and physical-device review prerequisites remain; no draft content/audio is approved by this instruction. See phases/RECOMMENDATIONS_NEXT_RELEASE_2026_11_26.md for provenance and controlled checkpoints.

## Meaningful completion and symmetrical collection sharing approved locally — 2026-11-25

During final verification the owner explicitly reiterates local implementation and no push. This phase remains local with no commit, push, deployment or release-note rewrite.

The owner approves the combination of the generated navy completion layout, reviewed hadith/Quran reminders and actual collection sharing, emphasizing that the final preview card feels symmetrical. Use centered reading text, balanced insets and aligned actions with existing theme/typography/icon tokens. Reuse complete reviewed Benefits evidence and source links; keep one stable reminder per session, with no inferred reward or new religious wording. Replace achievement export on this screen with the actual current collection/mode/prayer and its reviewed sources/repetitions, balanced image composition and existing copy/link/download recovery. Compact counts and preference-dependent streaks remain private; frozen elapsed time and date move behind native details with an honest pause-time explanation. Retain core/additional continuation, restart, progress, offline behavior and accessibility. This supersedes the earlier completion-only phrase export contract for this entry point, not other sharing flows. Preserve the independent Home/Settings/Learn work and existing publication hold: no commit, push, deployment or release-note edit. See [the local phase](phases/COMPLETION_REFLECTION_LOCAL_2026_11_25.md).

## 2026-11-05 — Approved relevant notification catalogue

## English reader polish approved locally — 2026-11-25

## Remaining Learn integration approved locally — 2026-11-25

After confirming the Arabic editions are wired up and the new English Umrah is standalone, the owner requests “integrate any remaining items.” Connect the complete current English Umrah adaptation to native Learn reading, book-language selection, separate normalized positions/bookmarks, verified offline packs and its exact three PDFs. Retain Arabic Quran beside attributed English meanings, full source details and the existing source-bound diagrams. Keep existing Arabic routes/keys and the More → Learn/Azkar shortcut organization. Do not expose unfinished Al-Mukhtar/Wird translations. Existing contracts prohibit publishing unreviewed content, so the English review draft is visible in development/isolated browser-review builds only; ordinary production excludes it. This does not confer independent religious/language approval or lift the publication hold. No commit, push, deploy or release-note edit. See [the integration phase](phases/ENGLISH_LEARN_INTEGRATION_LOCAL_2026_11_25.md).

The owner says “apply all reocmmendations” after the final English-document review. Apply all eight local presentation/tooling recommendations: 44px targets, compact persistent Contents/options controls, normalized standalone appearance/size persistence, narrower desktop prose, one title/compiler with full About details, source-bound accessible tawaf/sa'i diagrams, actual verified English PDF contents page numbers, and shared styles/validated book metadata. Preserve Arabic/English Quran pairings, every devotional/source block, existing More → Learn/Azkar placement and future resource kinds. Independent content/language and real-device/screen-reader acceptance remain pending; this does not complete Al-Mukhtar/Wird translations or authorize source corrections as styling. Preserve the publication hold and concurrent Home/Settings/Learn work: no commit, push, deployment or release-note changes. See [the local phase](phases/ENGLISH_READER_POLISH_2026_11_25.md).

## 2026-11-06 — Home date rail and approved release

The owner approves the revised Home reference and requests a smooth responsive handoff, fixed Mushaf header and footer, and visual evidence for each checkpoint. The latest instruction authorizes committing and pushing the complete pending batch. Keep the existing Glass, paper texture and theme settings. Phone Home compacts to the next prayer and an entry to all prayers, while wide Home keeps the five times. Preserve the selected calendar, prayer calculation, reading content, persistence, and prior release gates. The compact countdown uses the existing minute clock. See [the release phase](phases/HOME_DATE_RAIL_AND_RELEASE_2026_11_06.md).

The owner approves the notification catalogue conditional on authentic Quran/hadith, relevance to each prayer or featured zikr and appropriate timing. Implement the reviewed payloads with preserved conditions and references, stable dated rotation and corrected delivery/navigation. Pending-payload topics and new calendar/guide work retain their catalogue readiness gates. Implementation remains local under the preceding screenshot and commit review gate.

## 2026-11-05 — Team, help, notification settings and brand

The owner requests two programmer profiles with thumbnails, short bios, and LinkedIn and email links, a simpler FAQ, and a clearer Notifications settings page. The app name is wa-zaker in English and وَذَكِّرْ in Arabic. Reuse the installed web app's navy, gold crescent and star for app identity. Palms keep their progress and garden meaning. Notification delivery copy, rotation, timing, and new destinations still require separate catalogue approval. This working tree stays local for owner review before any commit or push.

## 2026-11-05 — Notification approval package and programmer contact credits

The owner requests an authentic-text rotation shortlist, time-relevant reminders with verified destinations and a broader sourced good-deed backlog, including missing sections. Review all notification wording, schedules, rotation and future sections before incorporation. Prepare requested local Information credits for Ahmed Mahdy and Mohamed Hussien, Ahmed's public LinkedIn and public email/contact actions. Public GitHub metadata supplies the requested colleague email; preserve Ahmed's existing support address. The owner explicitly requires approval **before any commit**, in addition to the preceding no-push gate. No notification code, scheduling or reviewed content changes are approved by drafting the catalogue.

## 2026-11-05 — Approved Mushaf presentation and review before push

The owner approves the latest desktop screenshot with grouped tools, visible Focus, top Surah/Juz navigation and one centered page-range capsule without the total. Remove duplicated desktop furniture and the redundant Quran tile. Apply the preceding approved mobile and tablet concepts with familiar capsules, clear Focus and quiet tablet framing. Preserve canonical page data, normal gestures, reading modes, audio and offline behavior. This supersedes the historical rail-only desktop and per-page desktop metadata contracts. The owner requires actual result screenshots and a code/visual audit before pushing. Keep this change local until that review.

## 2026-11-03 — Optional updates and mobile Masbaha settings

The owner approves local implementation of background update preparation with explicit acceptance or Later, and a compact Masbaha settings button opening a sheet for dhikr and goals. Keep desktop selector behavior and the save/reset confirmation for an active count. The owner explicitly prohibits pushing this phase.

## 2026-11-03 — Narrow Progress tabs, notification wording and combined release

The owner confirms the blank Progress toggles at 384px and below, requests removal of the obsolete icon-hiding rule with a narrow-screen regression, and requests notification enablement wording suitable for Android and browsers. The existing native permission adapter remains authoritative; shared permission labels become platform-neutral and blocked Android permission points to device app settings. The owner explicitly requests applying all fixes and pushing all changes. This supersedes the preceding local publication hold and authorizes releasing the complete pending working tree after unchanged local and exact-commit CI gates. Physical-device/AT acceptance remains separate from browser and adapter tests.

## 2026-11-02 — Dedicated light paper and complete surface coverage

Owner screenshots reveal flat blocks across Settings, Library, Home and Progress. Texture belongs to filled semantic canvases/card/field owners; transparent structure reveals its parent's material. Preserve image layers through state color changes and nested Glass flattening. The owner then rejects the stronger dense grain on white and asks for a better-suited light texture. Replace only light grain with sparse warm pores/short fibres over a mostly clear ground; keep dark calibration, local switch/plain accessibility precedence and static-asset performance. Validate real screens at normal zoom and enforce sparse density, perceptibility, bounded average tint and unchanged payload/bundle ceilings. Owner aesthetic acceptance and the existing local publication hold remain.

The owner further requests a noticeable light material with a colour that matches the design. Select muted brass derived from existing light control-edge/primary tokens, rather than a new arbitrary accent. Final visual review catches double grain on the transparent Mushaf text canvas; only the filled paper ancestor should paint it. Preserve all earlier diagnostic/checkpoint provenance and rerun exact-input quality plus material/core browser checks after the final bounded correction.

## 2026-11-01 — App-wide visual consistency sweep

The owner expands the review to all pages/items and requests a concrete record of improvements and consistency checks. Inventory ordinary pages, focused readers/counters, onboarding/completion and overlays rather than forcing every task into the same composition. Ordinary Search now uses the shared visible title/back band and outer frame, retaining its labelled input and deferred search behavior. Utility tiles reflow their icon/text at narrow/enlarged widths. Review shared controls, cards, theme/material tokens, typography, protected overlays and reduced motion, preserving intentional Home prayer geometry, devotional reading/Mushaf chrome and two-pane Settings. Report implemented fixes, unchanged verified patterns, evidence and acceptance limits.

## 2026-11-01 — Clearer adaptive metric-card hierarchy

The owner rejects the screenshot's flat tinted metric cards and requests a polished adaptive treatment in every color mode. Replace full-card category washes with stable theme surfaces and a restrained brand accent, consistent line-icon tiles, readable labels and stronger numeric hierarchy. Keep zero/unknown states explicit and distinct, retain exact denominators and meaningful progress tracks, and align footers without fixed card heights. Reuse one presentation component and semantic tokens; preserve four/two/one responsive columns, 44px actions, keyboard recovery and calm reduced-motion-aware feedback. Custom icons are permitted by the owner but should only be added through the existing icon layer if the current coherent set cannot serve the task. No metric definitions or stored data change.

## 2026-11-01 — Matched controls and compact wider Progress empty state

The owner supplies the wide empty-period screenshot and prioritizes visual quality after functionality. Match adjacent date-picker/tab heights through shared row stretching and a 48px minimum, retaining auto growth for enlarged text; keep the range's accessible label while avoiding a redundant wide label row. Replace the oversized centered empty-state photo with a compact rounded image beside the message/actions on tablet/desktop, with a bounded stacked treatment on phones. At sufficient content width use four summary cards across; retain two columns where each card remains readable and one column for narrow/enlarged content. This supersedes the always-2×2 wide summary and oversized empty-art layout, preserving exact data, offline operation and the shared title/gutter contract. See phases/PROGRESS_FILTER_EXPORT_2026_11_01.md.

## 2026-11-01 — Consistent page-title bands and responsive page gutters

The owner requires all page titles in the same area, with consistent margins, padding and spacing. Use one ordinary-page 80rem frame, existing responsive page gutters and a shared 44px title row; put subtitles below that row so their presence cannot raise the title. Library and Settings reuse the same typography/row recipe. Back actions retain their leading navigation slot; Settings retains its two-pane hierarchy. Focused reading/form content can keep its readable measure while ordinary outer headers align. Preserve Home's prayer-card alignment and immersive reader/Mushaf modes. This supersedes Progress's narrower frame, fixed utility/Settings gutters and divergent ordinary-title recipes. See phases/PROGRESS_FILTER_EXPORT_2026_11_01.md.

## 2026-11-01 — Standard Progress title, collapsed mobile dates and Settings export

The owner requests consistent dropdown/title anatomy, a mobile filter icon for hidden date controls, JSON export in Settings and no Records tab on Progress. Restore the standard visible h1, retain Overview/Trends with recognizable applied dates, and move dated progress JSON alongside full backup under Settings Account & data Export. Preserve the opaque header, date-sheet/mobile fit, exact chart tables and saved data. This supersedes earlier hidden-title, always-exposed-phone-filter and three-tab decisions. See phases/PROGRESS_FILTER_EXPORT_2026_11_01.md.

## 2026-11-01 — Protect Progress scrolling and mobile date access

The owner rejects content visible behind the scrolled header and the mobile heatmap's hidden navigation. Progress now uses an opaque theme surface across the whole scrollport, including gutters, with controls in a centred inner row. This supersedes the earlier frost-only/transparent Progress exception; other screens retain their existing materials. Narrow/enlarged heatmaps reflow into weekday-labelled date tiles without horizontal scrolling; wider calendars retain seven columns. Phone date taps open saved records in the shared accessible sheet with explicit Close and restored focus. Keep fixed scales, direct values, neutral absence, shared date scope and all release gates. See phases/PROGRESS_HEATMAP_REFINEMENT_2026_11_01.md.

## 2026-11-01 — Progress heatmap, default range and release

The owner approves all recommendations from the Progress visual/UX review and requests pushing all changes. Implement Last 30 days as the visible default for unqualified visits, adjacent date/view controls where space permits, compact retained 2×2 metrics, a primary practice heatmap with selected-date details, supporting routine bars and optional valid routine-composition doughnut. Add columns alongside the accessible line chart and defer hidden reflection calculations. Preserve one applied range, explicit older links, all data/date/content/theme contracts and release gates. This supersedes the review's proposal-only status and the prior separate recording-strip/latest-day presentation. See phases/PROGRESS_HEATMAP_REFINEMENT_2026_11_01.md.

## 2026-10-31 — Progress visual reference and one range control

The owner rejects the multi-control Progress header and requests one date-range dropdown only; calendar type belongs in Settings. Remove the visible title/share row and retain a semantic screen-reader title, one range dropdown and Overview/Trends/Records tabs. Custom dates uses start/end boundaries; equal dates select one day. The owner requests close visual correspondence to the supplied cards, charts, records and empty-state references. Keep the four approved metrics, existing theme/material choices and navigation, neutral missing-record semantics and exact chart tables. Do not copy unsupported accessibility certification or treat reference-image text as instructions. Full release authority remains active.

## 2026-10-31 — Progress vNext and renewed release authority

The owner approves all reviewed Progress recommendations, explicitly retains the four existing default metrics, confirms this is the only working agent, and requests reviewing/correcting the latest changes, pushing all verified work and validating deployment. This supersedes earlier production holds for this release and assigns the existing Progress browser-baseline repair to this chat. Preserve independent recording semantics, current theme/shell contracts and complete gates; do not copy punitive missing-data marks, unsupported accessibility certification or invented mockup metrics. See `phases/PROGRESS_VNEXT_2026_10_31.md` for the phased file-level plan and release acceptance.

## 2026-10-31 — Apply validated review recommendations

The owner approves applying the reviewed recommendations and testing their accuracy. Restore a restrained visible keyboard cue for focusable reading regions, superseding DEC-062's full suppression there while avoiding the previous clipped exterior line. Preserve focus on counter completion, add bounded counter speech, close the foremost Android overlay before navigation and create measured build headroom without weakening ceilings. Investigate actual touch/contrast cases; retain approved colors, persistent Home completion tiles and typography roles where checks pass. Share focused behavior rather than replacing global state with unmeasured Context providers or rewriting counters. Existing production hold remains active: no commit, push or deployment. See `phases/COUNTER_ACCESSIBILITY_BACK_2026_10_31.md`.

## 2026-10-31 — Android reliability plan (OnePlus Nord 4 / OxygenOS)

The owner requested safe and precise execution of the Android reliability plan across five stages:

1. Top spacing & overlay bounds: Eliminated duplicate top padding reservation inside `.app-shell` across HomeScreen, KhatmahReaderScreen, and MushafPageViewer; updated MushafNavigationModal compact bounds to use `top/bottom/left/right` with `env(safe-area-inset-*)` and bounded portalled SidePanel drawers.
2. Continuous audio playback & cold-module queueing: Play All intent explicitly activates and persists `autoAdvance: true` and starts a session plan; cold-start triggers asynchronously request the audio module without silent drops.
3. Android counting haptics: Added `android.permission.VIBRATE` to the Android manifest, created `AzkarHapticsPlugin` with native vibration and haptic feedback capabilities, and bridged via TypeScript with non-blocking browser stubs.
4. Home motion touch-focus release: Added touch-start focus release on the Home content scroll container to prevent lingering pointer focus from pinning expanded prayer geometry.
5. Mushaf index current position: Added automatic scrolling to current page/quarter/juz on opening or switching tabs, added `aria-current` to active Juz header, and ensured WCAG AA compliant 44×44px touch targets.
   These are implementation decisions, not device acceptance results. The follow-up review found additional haptics, inset, index and queued-playback defects; see `phases/ANDROID_RELIABILITY_FOLLOWUP_2026_10_31.md` for fixes and exact verification. Android/OxygenOS version and hardware behavior remain unverified. Production hold remains strictly active: no commit, push, or deployment.

## 2026-10-31 — Download, layout and performance repair

The owner subsequently requests holding production while resolving and validating further items. Keep the repair local and finish local checks only. No commit, push or deployment until that hold is explicitly lifted.

The owner requests fixing all findings from the current-main audit. Validate native audio using real HTTP metadata, release cancelled bridge waits promptly, and recover invalid derived Mushaf cache entries without touching verified downloads or user progress. Compact Settings headings/navigation must remain readable at Arabic 320px/200% text; page resources use page-specific status copy. Preserve reviewed content and purposeful motion while reducing measured Home layout work. Existing complete release authority and all gates apply; unrelated Android PR work and the untracked brief remain separate. See phases/DOWNLOAD_LAYOUT_PERFORMANCE_REPAIR_2026_10_31.md.

## 2026-10-21 — Larger prayer times and Home microinteractions

The owner also requests matching gloss and then matching the routine button's color on the “Now” indicator, slightly larger remaining-time digits and a clearer interval indicator. Use the CTA's semantic primary/foreground tokens with a quiet static highlight, unchanged dimensions and flat high-contrast/forced-color alternatives. Increase countdown digits to 15px expanded/13px condensed at the default root size, retaining the compact line footprint. Simplify the small ring with a thicker arc and no clock hands. Keep its existing clockwise fill as the next prayer approaches and numeric countdown primary; no new clock, loop or calculation change.

The owner approves larger prayer-time digits within the existing expanded Home cards, unchanged collapsed typography/dimensions, proper reversible expand/collapse motion and stronger action feedback throughout Home, particularly Share and Refresh. Fit 40% larger digits into the original line footprint, keep period labels small and retain enlarged-text reflow. This supersedes the historical identical-type-size contract only; reuse the existing 220ms inherited handoff, scroll ownership, focus holds, countdown semantics and both reduced-motion alternatives. Share receives a finite focus/hover cue and shared press response; Refresh acknowledges actual activation once with a brief icon half-turn/fade, a bounded exception to the general rotation restriction. Retain native focus, truthful busy/disabled states and immediate actions. No devotional-text/photo motion, new dependency/timer, content/persistence change or weakened quality gate. See phases/HOME_PRAYER_TIME_AND_ACTIONS_2026_10_21.md.

## 2026-10-20 — Universal Progress date selection and focused detail topics

The owner expands Progress polish and then explicitly rejects the Records date-search box and verbose descriptive text. Remove that secondary filter and use the shared selected period for every view, including exact records and exports. The displayed date becomes an obvious picker action; Today and existing presets remain, and its reversible editor offers one date, a Gregorian month or an inclusive range, with native date controls and existing protected selectors. Month entry explicitly uses Gregorian labels and selects Gregorian month navigation; Hijri display/presets remain available. Keep scope/denominator explanations in Help rather than stacked prose. This supersedes prior table-search requirements and always-stacked detail context. Use one selected topic (Prayer, Azkar/Quran, Friday, day-only Reflection), concise card labels with full accessible names, truthful empty-period navigation and a direct Week action for one-day Trends. No record mutation, new persistence or religious-content changes. All original assertions about exact data, export scope, accessibility and release gates remain required.

## 2026-10-20 — Predictable Mushaf interactions and focused Progress tabs

Owner follow-up: ensure Back points outward. Both phone Mushaf hosts select physical left/right arrows from their actual leading edge, independent of the printed page's RTL ancestor. Desktop rail arrows already follow their physical edge and retain that behavior. Verify actual SVG geometry in both languages and both rail positions.

The owner approves all six recommendations from the three-screen review and requests implementation. A paper tap has one visibility/navigation owner; word and gloss actions do not fall through into reading gestures. The same word or the gloss closes its explanation, preserving All meanings and keyboard/outside recovery. Upward/downward swipes advance/reverse the same three-colour Mushaf cycle, superseding downward focus-mode toggling; only explicit Follow app inherits application appearance. Current fonts and page data start concurrently; meanings decorate a ready page independently, with stale work cancelled and speculative fonts deferred. Keep a single brief, cancellable paper turn, stationary tools and both reduced-motion preferences. Short mobile reading options use shared bottom sheets with visible close actions; larger canvases keep dialogs/side panels, contextual glosses stay anchored, and sharing stays full-screen on phones. Progress uses shared-range Overview/Trends/Records tabs, independent icon-labelled metrics, truthful denominator bars and direct card-to-trend navigation. Filter disclosures show their purpose, selected context and explicit expand/collapse cues. This supersedes always-stacked overview/chart/records presentation without changing statistics, content, persistence or exports. Complete direct-main release authority and every existing gate apply. See phases/MUSHAF_INTERACTIONS_PROGRESS_TABS_2026_10_20.md.

## 2026-10-20 — Mobile sharing, compact filters and protected listening release

The owner approves every recommendation from the screenshot review and explicitly requests implementation and pushing changes. This supersedes earlier local-only holds for the current work and includes the committed integration repair. Compact sharing fills the available screen with stable chrome, larger previews and safe scrolling; individual Reader sharing can switch to its actual collection while retaining design. This supersedes ordinary-phone no-settings-scroll expectations and top alignment for short single readings only. Progress/Library use native compact disclosures with applied context visible, completed choices auto-collapse, typing/Custom drafts stay open and focus returns predictably. Add factual two-second hold progress, background/pointer cancellation and internal navigation protection while preserving Escape and playback. Do not simulate OS confinement or push synthetic history: explain device pinning through official Android/iPhone help. Preserve all content, data, quality gates and complete exact-commit release verification. See phases/MOBILE_SHARING_FILTERS_LOCK_2026_10_20.md.

## 2026-10-18 — Actionable Progress charts, local only

The owner asks for relevant patterns and actions instead of numerical tables, unclear aggregate bars and large dropdowns. Apply locally; no commit, push or deployment. Supersede the earlier daily-table and historical chart/selector presentation with read-only daily statuses, strongest/needs-attention comparisons, explicit chart units, approximate weekly rhythm and separate routine trend lines. Exact data belongs in explicit JSON downloads. Preserve prayer, Quran, reviewed content and normalized persistence contracts. Exclude the unfinished progress day from historical rankings and state the denominator; missing records never establish missed worship. Explain that individual zikr history is unavailable rather than deriving false per-zikr rankings from collection completions. Preserve all other pending work.

## 2026-10-18 — Home card alignment, local only

The owner requests matching all Home cards to the top prayer-card alignment on desktop and tablet. Use the existing 52rem prayer measure plus responsive gutters for the shared frame, accounting for the prayer row's 4px inset in content. This supersedes the older 64rem outer Home measure at 600px and wider. Preserve phone layout, material, reviewed content, prayer calculations and persistence. No commit, push or deployment.

## 2026-10-18 — Titles aligned with devotional toolbar controls, local only

The owner again highlights the separate collection-title row and requests titles level with the top controls, raised progress and shorter heroes globally, including Masbaha and Salawat. Supersede the still-separate h1 row with a shared centered toolbar implementation across Reader and ReadingScreenChrome. Retain responsive wrapping, control sizes, mobile chrome and reviewed content. This is explicitly local; do not commit, push or deploy. Preserve all pending workspace changes.

# Decision Log

## Protected dropdown surfaces — 2026-10-20

The owner supplies the overlapping Quran Juz picker screenshot and requests a local fix with a durable rule for every layout and color mode. Searchable pickers move to the existing Radix portalled/collision-aware primitive; all shared dropdowns explicitly own an opaque protected surface. This supersedes ordinary card/80% Glass overlay material for dropdowns only. Preserve surrounding Glass, source content, saved plans, keyboard control and pending concurrent work. Record geometry/hit testing and theme/accessibility coverage. No commit, push or deployment. See phases/DROPDOWN_PROTECTION_2026_10_20.md.

## 2026-10-19 — Complete sharing, common sizes and Home attribution, local only

The owner requests complete Benefits sharing through multiple images, approved Mushaf lettering for Quran sharing, a Home share action beside Reload and explicit prophetic attribution where omitted. This supersedes the old indivisible-single-image restriction. Continue complete readings and selected additions at existing readable sizes; repeat title/source and preserve original semantic text, item order and long-surah Mushaf reminders. Share the full Benefits section independently of its visible batch. Reuse QCF evidence mappings; add attribution as presentation text without editing reviewed narrations, retaining Companion/action distinctions.

Follow-ups require identical size options across dialogs with one or two platform tags, and Share styled like Reload with slight emphasis. Use a shared Story/Square/Portrait/Tall selector, common dimensions and two localized destination suggestions each. Match Home's borderless circular target/icon/focus anatomy with accent ink. Preserve unrelated pending work. No commit, push, R2 upload or application deployment this session.

The owner's numeral correction supersedes the earlier Arabic-Indic-in-both-languages export rule: English card/page/part/repetition labels use Western digits, while Arabic uses Arabic-Indic digits. Reading/source display follows its own language and canonical religious text, URLs and filenames remain byte-preserving. Both image studios and readable previews follow this policy.

The owner rejects a continuation ending mid-sentence in the Ayat al-Kursi narration. Prefer complete sentence boundaries, move a sentence to a fresh card before splitting it, and explicitly label previous/next continuation in both languages. Oversized sentences prefer existing clause/pause punctuation; no new punctuation or religious wording is authored. Keep the selected image dimensions and readable type. Preserve the complete ayah-fit contract and provide matching cues for ayah sharing.

## 2026-10-18 — Rounded Reader surface and collapsed collection panel, local only

The owner highlights the abrupt rectangular desktop reading surface and requests a local repair plus a sidebar collapsed by default. Apply shared 16px card corners while retaining its reading material, gap and content geometry. Initialize the visit-local collection panel closed; preserve explicit open/close, resizing, focus recovery and responsive drawer behavior. This supersedes the earlier initially expanded desktop panel. Preserve unrelated pending changes. No push or deployment is authorized.

## 2026-10-18 — Routine-card frost benchmark, local only

The owner requests using the supplied morning-routine card as the reference for cards throughout Glass mode and applying the result locally without pushing. Share its 24% navy/22px/135% material and 5.5%/1.2% reflection through semantic tokens, replacing the brighter ordinary interface sheen. Preserve stronger reading/overlay contrast, header scroll frost, selected prayer emphasis, flat elevation, nested filter suppression and independent Home/App fallbacks. No commit, push or deployment; preserve all pending local refinements.

## 2026-10-18 — Localized prayer selection connection, local only

The owner approves the recommendation to replace the full-width glowing detail edge with a short selected-card underline, a slightly wider fading receiving highlight aligned beneath that card, contained inner warmth and 16–20px breathing room. The receiving light follows the visible selection through resizing/horizontal scrolling and fades when its card leaves view. This explicitly supersedes the earlier matching full-width edges/no-geometry-observer constraint. Preserve current compact cards, glass, reviewed content and state behavior. Provide actual image evidence during development; do not commit, push or deploy.

## 2026-10-18 — Compact prayer cards, local only

The owner initially requests compact mobile/desktop cards, then explicitly prefers the previous design after reviewing the preview. The follow-up screenshot supersedes the small-badge/context-line experiment: restore the earlier full-width status pills, icon tiles, copy and rounded glass anatomy. Tighten highlighted space through a 52rem row cap, smaller header insets and 52px footer minimum; preserve shared material, current/next visibility, accessible saved context, free scrolling, tracking/calculation boundaries and coordinated sticky handoff. The owner separately authorizes repairing the existing Progress scroll-elevation failure. Preserve other pending changes. No commit, push or deployment. See phases/COMPACT_PRAYER_CARDS_2026_10_18.md.

## 2026-10-18 — Consistent interface header material, owner correction

The owner rejects the solid scrolling backgrounds in Library, Progress and Settings, then explicitly requests stronger frost when content flows behind headers, imitating Home prayer cards. Keep 36% navy tint/sheen unchanged; use 22px/135% frost at rest and 32px/135% while scrolled with a quiet separating edge/shadow. No blur interpolation or frame-driven state. Disable the named app-content route capture in Glass because actual browser evidence shows it blocks descendant backdrop sampling; Opaque retains that transition. Progress retains content beneath its sticky controls, native scrolling and existing focus recovery; this supersedes the interim clipped records viewport. Solid, high contrast, reduced transparency and forced colors remain authoritative. Preserve accepted Home cards and local-only scope. No publication.

## 2026-10-18 — Owner live-preview Home motion correction

The owner approves the smaller scrolling cards but rejects the abrupt shell-only transition and the shared backing behind the prayer row. Use one inherited 280ms CSS expansion value to coordinate natural footer height/opacity, icon size, card spacing and row clearance. Do not scale devotional text or synthesize scroll inertia. Restore/retarget from the currently interpolated state; OS/app reduced motion applies the final state immediately. Home's 96px/8px hysteresis remains.

The owner subsequently removes the compact next-prayer countdown and requests visible frost on the scrolled header/cards with no horizontal scrollbar. The full expanded footer retains its countdown and accessible description; compact cards show prayer identity/time only. Keep native swipe/keyboard access and individual card/header frost, with no full-row background/filter. Remove the prayer row's retained opacity entrance, which isolated descendant backdrop sampling from moving content in the browser evidence. This supersedes the shared Home scrolling ground and shell-only handoff; other screens retain their approved protected headers. Preserve all local-only authority and accessibility fallbacks.

## 2026-10-18 — Balanced glass and scrolling, local preview only

The owner asks to apply all code-review recommendations locally with image evidence throughout, and selects “Keep this balanced frost” after the first phone preview. Use shared 24% navy card tint, 36% reading tint and stationary 22px/135% frost. Quiet secondary elevation and explicit shared-card ownership replace class-substring glass matching. Overlays retain 80%/28px. Preserve the later complete-text-occlusion header decision: use an opaque slate ground with subtle sheen, immediate coverage and no invisible backdrop-filter work. This supersedes the older translucent 42%/36px header note and the 36%/48% card proposal for this bounded preview.

Headers observe their actual vertical viewport, initialize restored position and use 8px-enter/2px-exit hysteresis. Nested horizontal/reading scrolls do not alter elevation. Home retains its 96px-collapse/8px-restore contract, with one 180ms outer-shell height transition and detail opacity rather than per-card layout effects. OS/app reduced-motion cancellation remains. Do not commit, push or deploy this phase. Physical-device performance and human assistive technology remain separate acceptance.

## 2026-10-17 — Header scroll occlusion and glassmorphic clarity

The owner requested that headers completely occlude scrolling text across all pages (specifically Progress, Settings root and subpanels, and Azkar Library) so that content gliding beneath headers does not show or bleed through. In Settings, the search input was pinned directly to the sticky header container so settings items glide under both the header and search input seamlessly.

- Scrolled headers across Progress (`.progress-screen-controls[data-scrolled="true"]`), Settings root and subpanels (`.settings-subpanel-header[data-scrolled="true"]`), and Azkar Library receive an opaque `#0a1228` visor with subtle ambient gradient and elevation shadow, eliminating text bleed-through while preserving ambient warmth.
- SubHeader in `SettingsPrimitives.tsx` tracks scroll state via capture scroll listener, ensuring all 15 settings subpanels elevate consistently.
- Search input in `SettingsRootPanel.tsx` is pinned to the header block for unified gliding.
- AppearancePanel bilingual strings were localized cleanly via `t(language, ...)` in `src/app/i18n/ar.ts` and `src/app/i18n/en.ts`.
- High contrast, prefers-reduced-motion, and WCAG 2.2 AA accessibility baselines are fully preserved.

## 2026-10-17 — Frostness visual benchmark

The owner supplied the canonical visual reference for "frostness" (frosted glass / glassmorphic devotional style), captured in `docs/agent/evidence/design-references/frostness-reference.png`. All future sessions and UI tasks referring to "frostness" or glass surfaces follow this specification:

- Deep translucent navy/slate wash (~18%–35%) with rich backdrop blur (`blur(16px - 24px) saturate(130% - 150%)`).
- Fine 1px beveled border with directional top-edge highlight and inner top rim reflection (`box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20)`).
- Nested squircle sub-elements (e.g. icon tiles) with their own frosted container (`rounded-xl` / `rounded-2xl`, subtle dark wash, hairline border) for tactile glass layering without extra active GPU filter layers.
- Soft ambient warm glow behind active focal points (such as current/next prayer).
- High-contrast, calm devotional typography (`#f8fafc` / `#fff0bd`) with prominent Arabic-Indic numerals.
- Graceful solid theme fallback under high-contrast, forced-colors, and reduced-transparency modes.

## 2026-10-17 — Complete global image-first entry points

The owner's global sharing scope includes session completion and the ayah menu, discovered during the final entry-point audit. Bring completion into the existing lazy studio with its unchanged localized phrase/category link and no added private metrics. Give the existing ayah-image action visual and DOM priority over text while retaining text/copy/bookmark and focus recovery. This is a separate bounded follow-up to the shared-studio commit; preserve Quran rendering and full release gates.

## 2026-10-17 — Image sharing takes priority

The owner requests global sharing/visual organization with image export weighted above Text/Link and authorizes thoughtful improvements. Keep the generated studio as the existing default and supplied artwork unchanged. Increase the image preview, move artwork controls below it on phones, quiet secondary methods/Copy, show only applicable settings, and fetch alternate packs only on selection. Explicit Image copying must not silently send words; Text remains available. Milestone sharing joins the existing image studio with unchanged localized metrics/date, no devotional repetition metadata and explicit-only export. Preserve source/content policy, native cancellation, offline files, accessibility and release gates.

## 2026-10-16 — Owner simplifies appearance and requests visible locked learning

The owner requests two visible appearance choices, Opaque/Glass for all, the current Home photograph on Glass pages, and unobscured text/audio while touch controls are locked. This supersedes the earlier visible Follow device and four-way Home selector: retain stored compatibility and place independent Home appearance behind optional customization. Global selection applies to Home too, even if reselected; Home can subsequently override. Keep solid reading, automatic contrast/device fallbacks and no extra animated blur. Retain the approved two-second hold, focus restoration and Escape recovery for the transparent touch shield. Full existing main release gates and production verification remain required.

## App-wide appearance, performance and complete release — 2026-10-16

The owner accepts app-wide Follow device/Glass/Solid plus Home Same as app/independent override, then explicitly requests applying all remaining work and pushing all changes. This chat owns implementation and the release; the previous release chat acknowledges a source/build/commit freeze. The owner additionally requests efficient, accessible behavior on older devices/slow networks and removal of the sluggish scroll feel. Use static translucent interface cards, bounded shared-chrome blur, dense reading surfaces, a shorter 180ms Home handoff, threshold-only header state, paused hidden-screen clocks, immediate automatic reader positioning and Save-Data decorative fallback. Preserve explicit existing preferences, religious content/counts and offline data. Add desktop brand Home navigation and repair outstanding CI cases without loosening assertions or coverage. Verify both GitHub Pages and the separately Git-integrated Cloudflare custom domain after exact-commit CI succeeds.

## Coordinated local verification hold — 2026-10-16

The owner authorized coordination between the reminder and Home refinement chats. The latest direct instruction reported by the Home chat is “Coordinate; keep these changes local.” Complete the combined local implementation, source review and quality checks; do not commit, push or publish the shared snapshot. Earlier release authorizations do not override this current hold.

## Owner-approved authenticated reminders and Home scrolling — 2026-10-16

In this chat the owner first requested an editable content-review pack, then explicitly authorized inclusion of authenticated hadith/dua and successful implementation of both existing and expanded relevance plans. This supersedes the workbook approval gate. Use Sahih evidence plus specifically named Hasan grading, separate editorial suggestions, canonical existing dua text, deferred/precached offline data and selected-timezone scheduling. Preserve narrow devotional contexts, add daily-shifted topic rotation and a short Wednesday/Sunday advance fasting window with conservative calendar exclusions. Do not introduce counts, remote publication, bulk Dorar imports or notifications.

The owner additionally requests stationary next-prayer copy, appropriate scroll transitions and restoration of the missing visitor estimate. Stabilize summary columns/header spacing, keep the original compact row, use finite cancelable transform/opacity motion honoring both reduced-motion preferences, and restore the existing VisitorCount/provider composition. See phases/HOME_PRAYER_SCROLL_AND_PRESENCE_2026_10_16.md and phases/HOME_RELEVANT_REMINDERS_2026_10_16.md. Earlier independently approved appearance/audio/Qibla changes remain subject to their intact verification before publication.

## Qibla desktop shortcuts — 2026-10-16

The owner requests hiding Qibla on desktop and explicitly says not to push changes yet. Use the established compact/medium versus expanded/large layout boundary at 900px: omit Qibla entry points on desktop layouts, including Home, the legacy More destination and the sidebar. Preserve existing Qibla deep links and an already-open screen across resize. Masbaha remains available and fills Home's remaining utility row. Width determines layout rather than device detection; wider tablets use their selected shell tier. This supersedes earlier all-tier shortcut guidance while preserving route compatibility. No publication is authorized.

## Friday content and Home follow-up — 2026-10-16

The owner explicitly approved the sourced Friday approach: noon uses Jumu‘ah attendance, after-prayer adhkar and one Sunnah-after-Jumu‘ah action. Its information sheet explains four rak‘ahs (Muslim 881a) and two at home (Muslim 882a); the benefit uses Muslim 857a. This supersedes the earlier display-only Friday restriction. Product-owner approval is not an independent scholarly review. Keep the Dhuhr key, dates, times and existing stored fields; hide the weekday before-Sunnah action without deleting previous records.

The owner requests full-card Wird photos at the current grid sizes, restored completion/fruit badges, authorized upload of the optimized backgrounds to R2, and an opaque themed fallback on failed background loading without changing normal glass. The latest connector request supersedes paired notches: one symmetric Bézier neck with the joining segments of both card borders removed, a shared theme accent, stationary layout and no motion or hit target. The owner then approved the fused-silhouette revision. The Friday illustration is requested eagerly with an icon fallback after a blank lazy-loading capture. Inspect local images before the authorized release.

## Home background selection and release — 2026-10-16

The owner approved the generated Home background set after seeing phone and desktop composites, including the calmer blue Friday-morning choice, and authorized implementation and push. Use ordinary dawn, subdued evening, night, Friday morning, and later-Friday courtyard scenes. Friday morning is visual only and runs from Fajr until Dhuhr; existing Friday daytime content continues through Maghrib. Keep the established photo scrim and opaque reduced-transparency fallbacks. Serve each scene as responsive AVIF with WebP fallback and a small blurred placeholder. Verify in-app screenshots, accessibility, exact-commit CI and deployed production before reporting release completion.

## Home grid measure and mobile notch refinement — 2026-10-16

The owner rejects empty visual space around a selected compact prayer and requests the paired notch remain visible while small-card gaps stay identical across phone and desktop. The owner also requests consistent widths across Home. Use one centered 64rem outer Home measure with existing page gutters, yielding a 60rem inner content grid on desktop for the prayer strip, disclosure, contextual pair, Wird row and lower sections. Keep the five summary tracks equal with an 8px gap, reveal a selected compact summary fully while retaining a visible neighbor, and position both decorative tips on the same screen-space anchor on first paint. Preserve vertical scroll, keyboard order, reduced motion/transparency and accessibility.

## Stable full-width prayer disclosure approved — 2026-10-16

The owner accepts the recommendation to replace the side-swapping desktop prayer panel with a full-width disclosure directly beneath the summary row. Keep contextual cards in fixed horizontal positions for Fajr through Isha, using two columns inside the expanded panel on wider screens and stacked content on phones. Verify every available checkbox by pointer and keyboard, independent saved fields after reload, and existing future-recording restrictions. The owner also asks about removing header strokes; apply the recommended borderless Home utility header for local visual review, retaining tint/contrast, safe areas and focus. This supersedes the previous selected-half alignment correction, with no new commit/push authorization.

## Home prayer notch alignment — 2026-10-16

The owner requests the paired notches line up. Use a shared measured horizontal anchor that follows selection, native horizontal scrolling and responsive resize. On desktop the expanded panel follows the selected prayer's half of the existing composition; tips remain within both surfaces and hide together when the selected summary is off-screen. Preserve semantics, focus, user scrolling, prayer state and the local screenshot review gate. No publication is authorized for this follow-up.

## Final reading and offline polish — 2026-10-15

Latest screenshot correction: the owner rejects the reserved right column, requests equal left/right paragraph padding and increases the old 12px left inset by 2px. Use equal calc(0.75rem + 2px) padding and absolute corner placement without a number-only row; a chip overlay is explicitly permitted. This supersedes the earlier no-overlap/inline-clearance recommendation.

The owner approves all six final recommendations: calmer current-ayah emphasis, English reading clearance/chip, offline download discoverability, explicit reset guidance, shared interaction consistency, evidence-supported WebKit repairs and available Android acceptance. The subsequent screenshot correction explicitly supersedes the chip's own-row implementation: absolute bottom-right, bottom padding exactly 2px greater than top, remove English furniture rules. Overlay compact Mushaf playback without shrinking pages, with an explicit Hide/Show affordance and unchanged playback. Show actual images before pushing. Existing canonical text/fonts/line identity, progress history, permission restrictions and full release gates remain intact. Physical phone/TalkBack/store signing evidence cannot be substituted with browser tests. See phases/FINAL_READING_AND_OFFLINE_POLISH_2026_10_15.md.

## Evidence sharing and palm explanation placement — 2026-10-15

The owner requests that Share on the importance-of-Wird evidence page open the existing studio with image/text/link options and applicable existing customization, rather than a direct WhatsApp destination. Preserve all original evidence text, source URLs, translations and salaf attribution. Reuse CollectionShareModal with typed bilingual custom evidence and explicit source-link support; options without source data remain honestly unavailable. Move the existing palm explanation into the collapsed Progress reflection section. The owner also explicitly removes the floating Benefit pill during compact playback; normal reading controls return when audio closes. Existing immersive Mushaf reading help remains in its reading context. See phases/WIRD_EVIDENCE_SHARING_2026_10_15.md.

## Cards, explicit situational sessions and usable compact seeking — 2026-10-15

The owner approves the preceding recommendations: smaller shortcut/tool vertical padding, the Arabic food shortcut “أذكار الطعام”, a reserved completion badge at the top left in Arabic (mirrored in English) and an inset outline. Preserve completion text, contrast and touch targets. Home/travel/distress/mosque/food/illness collections retain unfinished progress across exits and midnight; completed collections offer Done and Start new session. Starting again clears only current collection counters, never session history; manual reset remains confirmed. Daily/Friday cycle behavior remains unchanged. The owner also requests compact-player click/drag seeking and separation of Close/Expand controls. Implement native range semantics, keyboard support, visible thumb/time labels and independent hit regions without dependencies. See phases/CARDS_AND_COMPACT_AUDIO_2026_10_15.md.

The owner further clarifies that the two محمد الشرع recordings were supplied directly by their author for noncommercial listening/sharing, with no separate license document. Record this as owner-reported provenance, not an independently verified public license. The earlier Android exclusion remains pending traceable permission; web downloads remain available.

## Android build tools and audio release policy — 2026-10-15

The owner explicitly accepts Google Android SDK terms and authorizes JDK/SDK installation. The owner chooses to exclude uncertain Muhammad Al-Shara recordings from Android pending permission, then clarifies that only Al-Kahf and Al-Baqarah use محمد الشرع; the other recordings use Abdullah Muhammad or English narration. A complete AST inventory confirms 2 Muhammad Al-Shara variants and 23 Abdullah Muhammad variants incorrectly linked to the former generic source. Correct those 23 source links to the existing owner-authorized Abdullah Muhammad source; exclude only the 2 Muhammad Al-Shara variants at Android playback/download resolution. Preserve web availability, exact bytes/checksums, devotional text and attribution identity. Retain offline downloads and file export for eligible audio. No permission evidence is fabricated.

## Coordinated audit remediation and Capacitor Android approved — 2026-10-15

The owner requests applying all audit recommendations as one coordinated effort and explicitly approves “Capacitor Android (recommended)” with native widgets and reminder services while preserving React/PWA. Implement in bounded verified phases under phases/APP_AUDIT_REMEDIATION_2026_10_15.md. This supersedes the earlier widget deferral; it does not authorize invented recording permissions, deletion of user data, or claims of physical-device/Play acceptance without evidence. Existing autonomous release authority and intact gates apply.

## Historical Progress visualization — 2026-10-14

The owner approves all screenshot-based Progress recommendations, welcomes multiple stacked bars where they make the data clearer, requests waiting for a concurrent session, then explicitly resumes this phase. Implement historical-only trends with correctly clipped ranges and synchronized selectors; monthly columns and an explained annual line; five-row prayer comparisons with mutually exclusive location stacks only; separate Rawatib/adhkar measures; optional exact records and accessible responsive controls. Preserve existing prayer-first ordering, today-inclusive recording denominators, reviewed Asr Rawatib applicability, independent Quran, offline state and merge boundaries. This supersedes future analytical placeholders and dense prayer metric cards. The existing autonomous main release authority applies after intact gates. See phases/PROGRESS_VISUAL_HISTORY_2026_10_14.md.

## Ordinary radio arrow-key approval — 2026-10-13

The owner explicitly chooses “Use arrows to focus and select (recommended)”. This supersedes DEC-022’s focus-only limitation for ordinary ChoiceRadioItem and SegmentedControl groups, including onboarding language choices. Immediate capture navigation preserves direction, disabled-option skipping, loop behavior, Home/End, Space activation and single-value semantics. Mushaf controls and their geometry remain unchanged. The existing pinned Radix dependency is retained.

## Visual coherence approval — 2026-10-13

The owner approves this chat's complete visual/UX review and adds consistent radio buttons, buttons, dropdown menus and related controls. Apply in scoped sequential phases through existing shared components and semantic tokens. This supersedes conflicting ordinary-page presentation choices only as explicitly documented by the phase. Mushaf is already solid: preserve all control dimensions/alignment and canonical reading geometry. No sacred text, persistence, prayer semantics or architecture changes. The owner explicitly authorizes coordination with the running performance/polish chat; it confirms reliability release dd448416 is complete, clean workspace, no running gates and no further planned edits/releases. Visual/control/page work and release ownership belong to this session. See phases/VISUAL_COHERENCE_2026_10_13.md.

## Performance, motion and Quran density — owner request, 2026-10-12

Follow-up: the owner supplies a magnified mobile Library screenshot and explicitly asks to prevent whole-interface pinch zoom, allowing more accessible alternatives. Apply coarse-pointer gesture policy with native panning; preserve unrestricted viewport/browser zoom, app text-size choices and explicit 100–200% Mushaf magnification. This supersedes prior mobile pinch behavior without suppressing platform accessibility overrides. Verify pinch scale, scrolling, 200% text and automated accessibility; physical device gestures remain a separate manual check.

The owner says to apply the performance, robustness and motion recommendations, with screenshot-directed refinements: reduce Quran text outside the printed Mushaf, especially Tabarak/Al-Mulk listening; match its calmer density; tighten basmalah spacing; remove Read again on phones and desktops and keyboard help on mobile; remove other redundant actions. This explicitly supersedes the previous 125% continuous-listening enlargement and flowing 22/24/28px, 1.85-leading presentation. Use shared 21.5/23/27px and 1.65 leading while retaining explicit enlargement and canonical printed-page fitting. Remove duplicated Focus and keyboard-help dropdown entries while retaining their dedicated controls where useful. Apply bounded font-loading/diagnostic recovery improvements and finite keyboard/completion feedback without changing reviewed text, normalized progress, synchronous count durability, prayer calculation or media identity. The owner additionally requests screenshot references as each visible refinement is completed. Repository main/Pages release authority applies after verification.

## Owner-approved efficient release verification — 2026-10-12

The owner reports excessive delay and credit use and asks how to make testing and deployment more efficient. End the redundant broad local browser run, retain its diagnostics, finish focused regressions for concrete integration repairs, and push through all existing local hooks. Complete exact-commit CI remains the full browser release gate and Pages deploys only after it passes. Update AGENTS/README to make this the future default, including broad releases: local affected feature/engine checks plus full non-browser quality, fast smoke and Pages build; one full matrix in CI. Full local runs remain available for explicit requests and failures that targeted reproduction cannot resolve. No test, engine, coverage, source, accessibility, security or bundle requirement is removed from CI. Preserve owner fixes. Keep monitoring concise and do not duplicate successful checks.

## Owner authorization — Preserve and publish all pending fixes, 2026-10-12

The owner instructs this chat to “push all changes to github and improve testing efficienty if need be, ensure you don't delete anything I've fixed.” This supersedes local-only holds for the current 91-file pending workspace. Preserve a hashed backup, review the combined implementation, refresh only the new bilingual release summary/history, record deliberate measured bundle growth without raising any hard ceiling, verify all required local gates and the complete browser inventory, then commit/push to main through the tracked hook. Monitor every exact-commit Quality/Pages job and smoke-test production. Retain the existing measured nine-group CI and exact-content local receipt optimization unless new evidence justifies a further change; no test, assertion, coverage, source or accessibility gate reduction.

The owner's follow-up asks to reduce repeated testing and agent-credit cost per push. Add focused Progress/control development groups and preserve audio/meaning cross-feature coverage. Routine small changes use relevant feature tests and the unchanged pre-push hook once; complete local browser runs remain necessary for broad/cross-cutting work, browser infrastructure changes, uncertain scope and CI diagnosis. Finish tracked code/tests/docs before the final quality pass to preserve exact-content receipt reuse. Keep monitoring concise, retain full CI, and avoid rerunning unchanged successful checks without a new failure or changed input. This combined 91-file release still receives the complete local inventory.

## Owner request — Faster push verification, 2026-10-12

While publication was finishing, the owner requested faster and more efficient tests on each push. Use measured browser-group costs to improve scheduling and setup, include offline ayah sharing in focused development, preserve the entire inventory and all quality/coverage/accessibility/source/bundle gates, and measure the complete next CI run. No application content or test assertion reduction is authorized or needed.

## Owner authorization — Combined release, 2026-10-12

The owner now instructs this English sharing chat: “push all changes after completion.” This supersedes the local-only publication holds for the current combined workspace. Complete the card review and integrated source/diff review, update the bilingual release notes/history, pass the required local gates, then commit/push all completed changes to main and monitor exact-commit Quality/Pages and production smoke. No force push, hook bypass, weakened gates, dependency replacement or unrelated content interpretation is authorized.

## Owner authorization — Consolidated release, 2026-10-11

The owner instructs this session to consolidate all settled working-session changes and push them now. This supersedes the publication hold recorded below. This session owns the combined review, required local gates, commit/push to main, workflow monitoring and production verification; completed feature work is preserved.

## Owner confirmation — Publication hold, 2026-10-11

After clarification of the conflicting publication instructions, the owner explicitly selected “Keep the release on hold”. Continue approved local verification only; do not commit, push or deploy until renewed publication authorization.

## Owner correction — Reader Mushaf lettering, 2026-10-11

The owner approved all reader presentation recommendations locally and confirmed an active Quran Foundation developer account. In Reader, the first-use count strip and its hand button disappear completely after counting or dismissal; no learned disclosure or reserved space remains. This supersedes earlier learned-hand guidance contracts for Reader only. Standalone counters retain their existing help.

Explicitly identified Quran passages and cited quotations may use matching QCF v2 page glyphs after display-only source verification. Original reviewed text, semantic text, copy payloads, timing hashes and repetition counts remain unchanged. Missing fonts or uncertain mappings retain the shared Amiri Quran fallback. Full Mushaf page fitting stays unchanged; snippets wrap naturally and short surahs retain canonical line boundaries where space allows.

Four daily page fonts (42, 49, 603, 604) are bundled with provenance and Quran Foundation attribution under its developer terms; their page JSON and fonts are precached. Credentials stay in the ignored local environment file and are not required for public font assets. No commit, push or deployment is part of this local request.

## Unicode Mushaf fallback — 2026-10-10

The owner requests a more polished fallback while preserving the specific page lines and reading appearance. Refine the existing locally bundled Amiri Quran face, remove artificial QCF ink thickening from Unicode rendering, and use font-relative natural word spacing. Preserve canonical Arabic bytes, word-to-line assignments, fifteen line slots and the existing diacritic fitting contract. Verify ordinary and dense end pages on phone/desktop and all three engines; no new font dependency or religious-content edit is authorized or required.

## Standalone counter alignment — 2026-10-10

The owner explicitly includes Masbaha and صلاة على النبي in the current visual update. Reuse the Zikr footer's grid, spacing, icon alignment and tools disclosure while preserving standalone targets, counting, sound, reset, benefits and saved progress. This extends the authorized release scope; it does not authorize devotional content changes.

## Main Mushaf listening and single-line actions — 2026-10-10

The owner explicitly requests audio synchronization on the main paired reading page, with the expanded player reflecting the same desktop arrangement. Reuse the single audio controller and exact-recording annotations for page, Arabic-word and English-verse emphasis. Manual navigation or native meaning scrolling pauses following; provide return controls in the rail and Reading options. Listening changes page position without recording completion. Prefer compact playback on entry and reserve the dock's measured height. English meaning starts beside Arabic without an enclosing card and uses slightly larger shared type. Arabic timestamps cannot establish English phrase or word correspondence; retain verse-level emphasis. The owner also requests single-line action labels with abbreviation or ellipsis, retaining complete accessible names. Include these explicit follow-ups in the already authorized release after verification.

## Release authority — 2026-10-10

Owner follow-up requests improved Audio options menu, tools collapse/expand
control and footer feel. Refine hierarchy with labelled, aligned settings rows
and consistent secondary action surfaces. Preserve the two-row anatomy and
stable reading geometry while collapsed. Include this refinement in the same
authorized release after targeted and full verification.

Owner screenshot follow-up requires more separation between footer rows,
centered icon/text groups and corrected mobile disclosure direction. Use an
18px row gap, centered navigation groups and down-to-hide/up-to-show chevrons;
retain hidden-row geometry, counting, RTL semantics and 44px minimum targets.

Owner desktop screenshot follow-up authorizes a shared four-column footer grid
with a counter spanning the middle two cells. Use available container width,
retain compact mobile fallback and add only calm opacity/chevron state motion,
disabled under OS or application reduced motion. No reading layout animation.

The owner requests review and publication of all pending application changes,
superseding the earlier local-only holds for these completed refinements. Integrate
current origin/main without replacing newer reading-only Benefit, ayah sharing or
release-history behavior. Review the complete English meaning corpus against its
identified source and publish it without editing reviewed Arabic or interpreting
religious sources. The owner explicitly allows the pending **11 MiB total output
limit for this release**; all other bundle ceilings, growth checks, coverage and
accessibility checks remain enforced. Preserve plain Mushaf JSON endpoints for
previously installed readers. Pre-existing workplace notes and the unrelated
credential file remain local and are excluded from application publication.

## Paired Quran translation — 2026-10-09

Owner visual follow-up: reduce excessive English ayah gaps, make Arabic slightly larger through the shared renderer with consistent sizing rules, and contain enlarged text inside reading boundaries. English uses 1.65 leading and compact verse spacing; enlarged listening pages stack above meaning rather than exceeding a half-width column. Preserve the canonical fifteen-line page and reviewed wording. Owner reiterates all work stays local and uncommitted for a later push.

Owner asks to limit English meaning to the Arabic page being shown, improve reading measure/leading, pair the two pages, highlight translated text with recitation, automatically scroll and follow pages even when the site loses focus. Apply locally without committing or pushing. Reuse frozen page/range metadata and exact-recording owner-accepted verse cues; preserve reviewed text. English emphasizes the corresponding complete verse, since Arabic word timings do not establish English word correspondence. Wide canvases pair the panes; narrow/enlarged canvases stack without squeezing either text. Native media updates drive background following and focus/visibility restoration reconciles the actual clock. Manual navigation pauses following and remains explicitly resumable. Browser-level freezing is outside application control.

## Mushaf spacing, Home loading and startup performance — 2026-10-07

The owner requests natural printed Mushaf spacing, Al-Baqarah recitation on the right toolbar, stable Home photograph loading and lower startup cost on older devices. Implement these as phases 83, 84 and 85 with separate coherent commits. Preserve reviewed content, the single audio controller, offline reading, normalized progress, prayer calculations and the approved React/Vite/Tailwind architecture. Retain explicit audio requests while code loads, defer optional cache maintenance, and avoid initializing audio on Home. The owner cannot provide the affected Samsung's browser version; do not claim Android 6/7 engine compatibility from modern-browser simulation. Existing autonomous main-branch release authority applies after the required gates.

## Combined pending changes review and release — 2026-10-06

The owner asks to recheck all changes and push the complete pending tree, superseding the previous publication hold. Preserve the requested refinements; repair clear code and efficiency defects, run the unchanged quality/release gates and monitor deployment. Existing Al-Baqarah content/recording metadata and Reader integration are preserved. No new religious interpretation, dependency, persistence schema or data migration is authorized by this review.

## Reader collection scenes — 2026-10-05

Owner approves the local visibility repair after the published header showed only its fallback. Static gradient/SVG artwork must remain visible under app and OS reduced-transparency preferences: both header tiers already provide an opaque backing and the scene has no backdrop filter. Forced colors still omit decoration. This supersedes the earlier reduced-transparency scene-hiding decision only. Preserve sizing and borderless mobile controls; do not commit, push or deploy.

Owner approves the follow-up reading-column alignment, quieter skyline, title/progress hierarchy, consistent toolbar anatomy and compact theme tuning. Explicit preference: mobile header buttons stay borderless; preserve existing header height and mobile spacing. Keep this work local while other agents are working; no commit, push or deployment.

Owner visual follow-up moves the individual zikr title and Rare words switch out of the wide collection header into the reading area. Keep collection header dimensions consistent across groups/entries within each responsive tier; preserve the existing compact header and reading-row sizing. No extra mobile space, content change or publication is authorized.

The owner approves the CSS-gradient and small-SVG approach for azkar Reader headers, requiring attractive proportionally fitted desktop/mobile artwork, unchanged header heights, accessibility and offline fallbacks. Implement as an absolute decorative layer: desktop retains the dark brand surface, compact retains the theme surface with a muted vignette. Morning, Evening and Before Sleep use coordinated collection-specific skies; other collections receive neutral treatment. Hide artwork for reduced transparency and forced colors. Preserve content, functional controls, prayer scenes and persistence. This explicitly permits decoration on the compact Reader's otherwise opaque shared header without changing the ordinary-header scroll containment contract. Local verification only: do not push or deploy.

## Compact combined shared cards — 2026-10-05

Owner follow-up explicitly supersedes the earlier mandatory citation requirement for sharing: sources become an optional export setting, on by default. Image citations use the first listed reviewed reference rather than an inferred most-important source, and never exceed two lines. Abbreviate exceptionally long names visibly without editing reviewed data; retain the numeric reference where it fits. Source-enabled Text/ZIP keep the complete reference, while source-disabled exports omit it. Preserve separate glossary attribution and long-surah QR/reading links.

The owner approves all recommendations from the supplied combined-card review, explicitly removes the website pill, and requires Arabic-Indic (Hindi) numerals. Implement measured compact panel/header spacing, optional collection subtitle, shared source/repetition metadata, centered short and right-aligned long Arabic passages, complete mandatory citations without redundant headings, plain website text, and Arabic-Indic visible export digits in both label languages. Preserve reviewed payloads, source wording, reading size, collection sequence, indivisible items, offline behavior, optional supporting sections and QR/link integrity. This supersedes earlier combined-card count-pill and website-badge presentation decisions; individual count pills retain their established geometry. Complete repository-authorized release verification; human device/share compression and assistive-technology evidence remain pending.

## Reading, update and sharing reliability — 2026-10-05

The owner instructs applying all six recommendations reviewed in this conversation. Preserve ordinary 100ms exit/240ms arrival reading motion and existing feedback timings; interrupt unfinished motion on further navigation so the latest selection wins. Protect burst counting and cancel pending automatic advance on reset/restore. Later defers the same waiting release for 24 hours across navigation/reload, with Settings → About manual review and independent eligibility for a newer release. Give sharing a definite viewport height while retaining exact geometry assertions. Replace pressure-oriented interface copy in Arabic/English without changing factual progress or reviewed religious content. Verify browser engines, landscape, enlarged text, reduced motion, audio and accessibility; physical-device and human screen-reader checks remain pending until actual evidence exists. Existing repository release authority applies.

## Latest changes release review — 2026-10-04

The owner authorizes reviewing and pushing all pending application/testing changes, superseding the earlier local-only restriction. Ask before altering owner edits. The owner approved current repetition progress in the footer, separate from header queue position; correcting two reviewed Masbaha references without wording/count changes; Reader source-only citation recovery; the English Translation display label with narrator identity retained in source metadata; and matching menu-selection documentation and keyboard coverage.

The owner approves deterministic local audio catalog validation with complete hosted probes required separately in Quality CI. This resolves the network-independent check contract without removing recording checks or weakening coverage, assertions or budgets. Preserve existing release gates and content-bound quality receipts.

## Essential local testing and quality — 2026-10-04

The owner requests local testing improvements while making application changes in another session. Scope is testing infrastructure, deterministic regression coverage and duplicated verification work; no application feature removal, commit, push or deployment. Verify on an isolated checkout of the last released commit and transfer only testing/documentation changes to the primary checkout.

Keep all release gates, assertions, coverage thresholds, bundle budgets and distinct device/engine checks. Run tooling suites in Node, add offline reading/counting to the fast smoke, use the normal bounded worker pool, expose local failures without automatic retries, forbid focused browser tests in CI, and report every browser attempt for timing analysis. Remove the helper that terminates arbitrary preview-port listeners. Replace selected readiness sleeps with actual conditions and make the fixed prayer accessibility fixture fail if its expected prayer is missing. Extend the shared-registry guard to dynamic mocks and cache resets.

Hosted-audio validation uses four bounded requests instead of serial probes while retaining every approved recording, HTTP/MIME assertions, retries and timeout. Shared URLs are fetched once per run and each variant retains its own metadata assertion. Cancel response bodies after headers; the full-byte checksum audit remains separate. Only remove duplicated test scenarios after proving their unique assertions survive elsewhere.

Concurrent-session verification lost its original default-port preview and produced connection refusals. The invalid run was stopped, its error evidence preserved, and infrastructure repaired with a validated `E2E_PORT` shared by Playwright and the Vite launcher. Rerun the complete suite on a separate port. Preserve browser timing artifacts on every Quality run to support evidence-based future optimization.

Record user-approved product, design and architectural decisions here. Do not erase prior decisions; supersede them with a new entry.

## Audio player review refinements — 2026-10-04

Release follow-up: the owner approved English-first text in the English expanded player, with a Show Arabic / Hide Arabic disclosure, explicit recording language and Arabic fallback when no reviewed translation exists. This changes display only and preserves reviewed wording and playback. The owner now authorizes reviewing and publishing all pending changes to GitHub; this supersedes the earlier local-only restriction for this release. See phases/ENGLISH_AUDIO_AND_REFINEMENTS_RELEASE.md.

The owner approved applying the audio-player review recommendations locally, explicitly without pushing. Scope: dock containment, short-screen transport visibility, reciter-only recording identity, compact metadata priority, consistent scalable reading type, responsive metadata grouping, explicit speed selection, prescribed-count repeat wording and stronger initial-visibility regression coverage. Preserve reviewed content, playback/completion ownership, canonical Mushaf typography and concurrent changes. See phases/AUDIO_PLAYER_REFINEMENT.md. No commit or deployment.

Owner follow-up: remove audio attribution from the player and its active guidelines. The selected reciter name is sufficient. Optional credits or contributor information belong in Settings → About. This supersedes the player-attribution requirements in DEC-172/214 and earlier audio phase reports only; recording identity, permission evidence and source metadata stay intact.

Owner screenshot follow-up: reduce empty space between reciter and zikr text and place Speed/Volume below the main transport controls. Preserve native semantics, keyboard order, reading scroll and short-screen visibility.

## Template

### DEC-000 — Decision title

- **Date:** YYYY-MM-DD
- **Status:** Proposed / Approved / Rejected / Superseded
- **Owner:**
- **Related phase:**
- **Context:**
- **Options considered:**
- **Decision:**
- **Why:**
- **Consequences:**
- **Files/contracts to update:**
- **Tests/evidence required:**
- **Supersedes:** None

---

## DEC-001 — Wide-screen shell strategy

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner
- **Related phase:** Phase 00 / Phase 04
- **Context:** Existing design documentation preserves a centered mobile-sized canvas on wide viewports, while the current UX improvement direction favors a more productive desktop layout.
- **Options considered:** Preserve mobile canvas; fully fluid desktop; hybrid shell.
- **Decision:** Hybrid shell (Option C)—responsive dashboards and settings, constrained reader/focused flows.
- **Why:** It uses desktop space effectively without making devotional reading lines too wide.
- **Consequences:** Requires updates to `docs/DESIGN_SYSTEM.md`, responsive Playwright tests, shell components and screenshots.
- **Tests/evidence required:** Mobile, tablet and desktop viewport matrix; Arabic/English; reader measure; keyboard navigation.
- **Supersedes:** None

---

## DEC-002 — Home primary action design

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner
- **Related phase:** Phase 05
- **Context:** The Home screen needs a clear focal point for devotional routine initiation.
- **Options considered:** Multiple equal cards; single dominant CTA with contextual recommendation.
- **Decision:** One contextual Start or Continue primary action card.
- **Why:** Gives each screen one dominant next action, reducing cognitive friction and decision fatigue.
- **Consequences:** HomeScreen CTA hierarchy focus, routine continuation logic.
- **Tests/evidence required:** HomeScreen tests, keyboard tab order, Playwright visual check.
- **Supersedes:** None

---

## DEC-003 — Functional content surface treatment

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner
- **Related phase:** Phase 02 / Phase 03
- **Context:** High transparency or heavy background patterns can degrade text legibility for sacred and devotional text.
- **Options considered:** Glassmorphism with heavy transparency; stable opaque surfaces.
- **Decision:** Use stable opaque surfaces for functional reading content.
- **Why:** Guarantees strict WCAG contrast compliance and high legibility across light, dark, and midnight themes.
- **Consequences:** Theme CSS tokens use controlled card opacity/solid surfaces for reading content.
- **Tests/evidence required:** Contrast audits across light/dark/midnight themes.
- **Supersedes:** None

---

## DEC-004 — Reader measure and container width

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner
- **Related phase:** Phase 07
- **Context:** Wide text lines cause fatigue when reading long Arabic adhkar or Qur'anic text.
- **Options considered:** Fluid full-screen text width; constrained reading width.
- **Decision:** Constrained reader width (~430px–600px maximum).
- **Why:** Maintains optimal line length (50–75 characters) for devotional focus and calm reading.
- **Consequences:** Reader container remains max-w constrained on tablet and desktop screens.
- **Tests/evidence required:** ReaderScreen responsive layout tests across viewports.
- **Supersedes:** None

---

## DEC-005 — Progress tone and streak framing

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner
- **Related phase:** Phase 08
- **Context:** Gamified streak penalties or guilt-inducing warnings conflict with a calm devotional app.
- **Options considered:** Punitive streak resets and loss warnings; supportive and non-punitive progress experience.
- **Decision:** Supportive, encouraging, non-punitive progress framing.
- **Why:** Keeps sacred and devotional reflection peaceful and encouraging without punitive gamification.
- **Consequences:** Progress microcopy and garden states emphasize reflection over punishment.
- **Tests/evidence required:** ProgressScreen content review and i18n copy verification.
- **Supersedes:** None

---

## DEC-006 — Status token scope (success/warning/info)

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner (via Phase 02 analysis)
- **Related phase:** Phase 02
- **Context:** `--success`/`--warning` existed as a single global (non-theme-aware) pair, unused anywhere in `src`, and would fail AA contrast if ever used as text on the light theme. No `--info` token existed despite being documented as a required semantic family.
- **Options considered:** Leave as-is until a component needs them; make theme-aware now with paired `-foreground` tokens.
- **Decision:** Made `--success`/`--warning`/`--info` theme-aware (base/dark/light/midnight/high-contrast) with paired `-foreground` tokens, mapped into `@theme inline` as `bg-success`/`text-warning`/etc. utilities.
- **Why:** Prevents the next component that reaches for a status color from either failing contrast on light theme or bypassing the token system with a raw Tailwind palette color (as `ProgressViews.tsx`/`RoutineGarden.tsx` already had).
- **Consequences:** New hex values on light theme were hand-computed against the WCAG luminance formula, not verified with an automated tool — flagged for manual verification.
- **Files/contracts to update:** `src/styles/theme.css`, `docs/DESIGN_SYSTEM.md`, `docs/agent/DESIGN_SYSTEM_DELTA.md`.
- **Tests/evidence required:** Contrast verification with a real tool before/soon after release; `theme.test.ts` token assertions.
- **Supersedes:** None

---

## DEC-007 — `bg-card` opaque by default (DEC-003 reconciliation)

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** User (asked directly during Phase 02 implementation)
- **Related phase:** Phase 02
- **Context:** DEC-003 approved stable opaque surfaces for functional/devotional content, but `theme.css` applied `backdrop-filter: blur(16px)` to `.bg-card` itself — the utility nearly every card in the app uses — making glassmorphism the default, not an opt-in, which conflicted with DEC-003 and with `docs/DESIGN_SYSTEM.md`'s "Opaque, high-contrast cards" line.
- **Options considered:** (a) Make `bg-card` opaque by default, move blur to an explicit `.glass-card`/`.wird-card` opt-in; (b) keep `bg-card` translucent, reinterpret DEC-003 as Reader/counter-only; (c) per-surface-type decision.
- **Decision:** Option (a) — `bg-card` is opaque by default; `.glass-card`/`.wird-card` remain the explicit opt-in for decorative, non-functional surfaces only.
- **Why:** Directly matches DEC-003's language and `docs/DESIGN_SYSTEM.md`'s existing "Opaque, high-contrast cards" contract; lowest contrast risk.
- **Consequences:** Visual look of most cards app-wide changes (loses backdrop blur) unless they explicitly opt into `.glass-card`/`.wird-card`.
- **Files/contracts to update:** `src/styles/theme.css`, `docs/DESIGN_SYSTEM.md`.
- **Tests/evidence required:** Before/after screenshots across Light/Dark/Midnight.
- **Supersedes:** None (reconciles ambiguity left open by DEC-003)

---

## DEC-008 — Shadow/elevation token set

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner (via Phase 02 analysis)
- **Related phase:** Phase 02
- **Context:** No shadow token existed; components used Tailwind's raw default shadow scale ad hoc (`shadow-sm`/`-lg`/`-xl`/`-2xl` all appeared on nominally-equivalent card surfaces), conflicting with `docs/DESIGN_SYSTEM.md`'s "three levels only" elevation rule.
- **Options considered:** Full elevation redesign with new values; smallest-delta token set reusing existing shadow values already in use.
- **Decision:** Added exactly two new tokens, `--ds-shadow-raised`/`--ds-shadow-overlay`, mapped to `shadow-raised`/`shadow-overlay` Tailwind utilities, using the pre-existing `.glass-card` and `.word-meaning-dialog` shadow values so no surface's shadow visibly changes yet.
- **Why:** Makes the documented "three levels" (flat/raised/overlay) achievable without inventing new visual values or a redesign.
- **Consequences:** Existing `shadow-lg`/`shadow-xl`/etc. call sites are not migrated yet — deferred to Phase 03 as a wide, low-risk find/replace.
- **Files/contracts to update:** `src/styles/theme.css`, `docs/DESIGN_SYSTEM.md`.
- **Tests/evidence required:** Visual check once Phase 03 migrates call sites.
- **Supersedes:** None

---

## DEC-009 — Focus-ring color-token bypass fix

- **Date:** 2026-08-06
- **Status:** Approved (implemented — color only; width/opacity normalization deferred, see DEC-013)
- **Owner:** Product owner (via Phase 02 analysis)
- **Related phase:** Phase 02
- **Context:** `HomeScreen.tsx` (reminder toggle, primary CTA), `TasbeehCounterButton.tsx`, `ProgressViews.tsx`, and `RoutineGarden.tsx` used a raw hex (`#fbbf24`) or raw Tailwind palette color (`amber-500`) for their focus ring instead of the `--ring` token, meaning colorblind-support mode (which remaps `--ring`) gave zero benefit on those controls.
- **Options considered:** Fix only the token bypass now; bundle with a full width/opacity normalization across all ~30 files with a `focus-visible:ring-*` override.
- **Decision:** Fixed the token bypass only (7 call sites → `ring-ring`); left width (`ring-1`/`ring-2`/`ring-[3px]`) and opacity (`ring-ring`/`ring-ring/40`/`ring-ring/50`) variance untouched.
- **Why:** The color bypass is an unambiguous accessibility defect (breaks an already-shipped colorblind feature). The width/opacity question is cosmetic and touches far more files with genuine judgment calls (e.g. scroll-container vs. primary-control treatment) — bundling it risked a rushed, under-reviewed pass across ~30 files.
- **Consequences:** Focus rings are now always token-colored; visible width/opacity is still inconsistent app-wide pending DEC-013.
- **Files/contracts to update:** `src/app/screens/HomeScreen.tsx`, `src/app/components/TasbeehCounterButton.tsx`, `src/app/components/ProgressViews.tsx`, `src/app/components/RoutineGarden.tsx`.
- **Tests/evidence required:** `pnpm test:e2e` (accessibility, responsive suites).
- **Supersedes:** None

---

## DEC-010 — Reader/modal max-width compliance fix

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner (via Phase 02 analysis)
- **Related phase:** Phase 02 / Phase 07
- **Context:** `QuranWordMeaningSheet.tsx` and `ReaderReferenceSheet.tsx` used `max-w-2xl` (672px) for their desktop dialog variant, exceeding DEC-004's approved ~430–600px cap. A separate, orphaned `.word-meaning-dialog` CSS rule (640px, unreferenced by any component) also would have violated the cap had it ever been wired up.
- **Options considered:** Leave as-is; cap both dialogs at the DEC-004 limit and delete the orphaned CSS.
- **Decision:** Both dialogs now use `max-w-[var(--content-reading)]` (600px, the same token `.reader-column` uses). The orphaned `.word-meaning-dialog`/`.word-meaning-dialog-positioner` CSS was deleted.
- **Why:** Brings implementation in line with an already-approved decision; reuses the existing token instead of a new magic number.
- **Consequences:** Desktop word-meaning and reference dialogs are narrower (600px vs. 672px).
- **Files/contracts to update:** `src/app/components/QuranWordMeaningSheet.tsx`, `src/app/components/ReaderReferenceSheet.tsx`, `src/styles/theme.css`.
- **Tests/evidence required:** Tablet/desktop visual check of both dialogs.
- **Supersedes:** None

---

## DEC-011 — Remove duplicate hard-coded palette (`theme.ts` `T` object)

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner (via Phase 02 analysis)
- **Related phase:** Phase 02
- **Context:** `src/app/theme.ts` exported a second, hand-maintained hex palette (`T`) duplicating `theme.css`'s values, with 24 of its 26 properties unused — a drift risk if either file were edited without the other.
- **Options considered:** Keep for potential future use; remove and inline the two values actually consumed.
- **Decision:** Removed `T`; the `theme-color` meta tag now uses two inlined literals with a comment pointing to `theme.css` as the source of truth.
- **Why:** Eliminates a second source of truth for colors that was already drifting (unused) from the real token file.
- **Consequences:** None — values were already identical; PWA `theme-color` behavior is unchanged.
- **Files/contracts to update:** `src/app/theme.ts`.
- **Tests/evidence required:** `pnpm typecheck`, manual PWA chrome-color spot check.
- **Supersedes:** None

---

## DEC-012 — Border-token aliasing documented, not collapsed

- **Date:** 2026-08-06
- **Status:** Approved
- **Owner:** Product owner (via Phase 02 analysis)
- **Related phase:** Phase 02
- **Context:** `--border`/`--border-subtle` and `--input`/`--border-control` are set to identical values in every theme — four token names expressing two visual weights.
- **Options considered:** Collapse to two token names (wider rename across every consumer); keep four names with a comment documenting the intentional aliasing.
- **Decision:** Kept all four names; added a comment in `theme.css` explaining the aliasing is intentional (a passive-separator pair and a stronger control-boundary pair) so it isn't "fixed" as a bug later.
- **Why:** Lowest-risk option; a rename touches every consumer of these tokens for a purely cosmetic naming cleanup.
- **Consequences:** None functionally; a future theme could diverge the two pairs if needed.
- **Files/contracts to update:** `src/styles/theme.css`.
- **Tests/evidence required:** None (comment-only change).
- **Supersedes:** None

---

## DEC-013 — Focus-ring width/opacity mechanism normalization

- **Date:** 2026-08-06 (proposed) / 2026-08-07 (resolved)
- **Status:** Approved — implemented in Phase 03 batch 7
- **Owner:** Product owner
- **Related phase:** Phase 02 (follow-up) / Phase 03
- **Context:** Roughly 30 files applied `focus-visible:ring-*` overrides with 4 different widths (`ring-1`/`ring-2`/`ring-[2px]`/`ring-[3px]`) and inconsistent opacity (`ring-ring`, `ring-ring/40`, `ring-ring/50`), on top of the shared `Button` primitive's own distinct border+translucent-ring treatment.
- **Options considered:** (a) Standardize on the existing global `outline`-based `:focus-visible` rule and delete all per-component ring classes; (b) standardize on the Tailwind `ring-*` box-shadow approach app-wide.
- **Decision:** Option (b), but with a correction to the premise. Auditing the call sites showed the variance was **not** uniform drift — it split cleanly along a real functional line:
  - **Controls** (all 24 `ring-2` sites, both `ring-[2px]` sites, and the 57 already-correct sites — zero of which were scroll regions) → normalized to `focus-visible:ring-[3px] focus-visible:ring-ring`.
  - **Scroll regions** (all 9 `ring-1` sites — every one a `tabIndex={0}` container with `overflow-y-auto`, focusable only so keyboard users can scroll) → kept deliberately subtle at `focus-visible:ring-1 focus-visible:ring-ring/40`.
    The global `outline` rule in `theme.css` is retained as the automatic fallback so a component that opts out of both still cannot ship with no focus indicator.
- **Why:** Option (a) would have required per-case negative `outline-offset` to replace the 5 `ring-inset` sites (rows inside `overflow: hidden` cards, where an outward outline is clipped) — no simpler than (b), with a much larger blast radius. And flattening scroll regions to the full 3 px control ring would have been a UX regression, not a consistency win: `docs/DESIGN_SYSTEM.md` scopes the 3 px rule to "focusable **controls**", and a page-sized region is not one.
- **Consequences:**
  - 26 control call sites got a slightly thicker ring (2px → 3px); `Button` and `Select` lost their translucent `ring-ring/50` in favor of the full-opacity token; `Button` also lost a stray `focus-visible:border-ring` that no other control had.
  - `Button`'s destructive variant was simplified from `ring-destructive/20` + a `dark:` override to a single `ring-destructive`, matching the 3 other destructive-action rings already in the app.
  - `ui/scroll-area.tsx` was reclassified from the control treatment to the scroll-region treatment, which is what it actually is.
  - `focus-visible:ring-inset` (5 sites) and `focus-visible:ring-offset-2` (6 sites) are retained as documented, technically-required variants rather than drift.
- **Files/contracts to update:** ~20 files across `src/app`; `ui/button.tsx`, `ui/select.tsx`, `ui/scroll-area.tsx`; contract documented in `docs/DESIGN_SYSTEM.md`.
- **Tests/evidence required:** Full `pnpm check` + `pnpm test:e2e` (keyboard-navigation and accessibility suites).
- **Supersedes:** None

---

## DEC-014 — Interim focus-ring contract for new Phase 03 shared components

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 analysis)
- **Related phase:** Phase 03
- **Context:** DEC-013 (focus-ring mechanism normalization) is unresolved, but new shared components in Phase 03 (`Card`, and later `Button`/`RadioCard`/`SwitchRow`) need _some_ focus-visible answer now.
- **Options considered:** Block new component work until DEC-013 resolves; adopt today's majority pattern (`focus-visible:ring-[3px] focus-visible:ring-ring`) as an explicit interim contract for anything new, revisited when DEC-013 lands.
- **Decision:** Adopt `ring-[3px] ring-ring` as the interim contract for all new Phase 03 components.
- **Why:** Already the majority pattern in the app (~40+ existing correct call sites); unblocks Phase 03 without prejudging DEC-013's outcome.
- **Consequences:** If DEC-013 later picks the outline-based mechanism instead, every new Phase 03 component gets revisited alongside the rest of the app in that follow-up — not a special case.
- **Files/contracts to update:** None beyond noting the contract here; enforced by convention until DEC-013 resolves.
- **Tests/evidence required:** None beyond normal component tests.
- **Supersedes:** None

---

## DEC-015 — Card primitive as the DEC-008 shadow-token migration vehicle

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 analysis)
- **Related phase:** Phase 03
- **Context:** The base card surface fragment (`rounded-3xl border border-border/40 bg-card ... shadow-lg/xl shadow-black/5 backdrop-blur-xl`) was duplicated 70 times across 22 files, with 3 different raw Tailwind shadow values standing in for the one documented "raised" elevation level. `backdrop-blur-xl` is additionally now dead weight on every one of these — Phase 02 made `bg-card` opaque, and blurring behind a fully opaque background has no visible effect.
- **Options considered:** Migrate all 22 files in one large diff; build the `Card` primitive and migrate a small representative usage first (per the phase's own Step 3 guidance), deferring the full rollout.
- **Decision:** Built `src/app/components/Card.tsx` (elevation: flat/raised/overlay, mapped to `--ds-shadow-raised`/`--ds-shadow-overlay`). Adopted it in `StatCard`/`CompactActionCard` (plain wrapper `<div>`s, a clean fit). `CategoryCard`'s root `<button>` was aligned to the same `shadow-raised`/`shadow-overlay` tokens and had `backdrop-blur-xl` dropped, without being wrapped in `Card` itself, since forcing an interactive element with many one-off props through a generic wrapper risked the "deeply configurable god component" the phase explicitly prohibits.
- **Why:** Matches the phase's explicit instruction to migrate a small representative usage before broad adoption; the remaining ~20 files are a separate, mechanical follow-up batch.
- **Consequences:** `StatCard`/`CompactActionCard`/`CategoryCard` shadows shift slightly from Tailwind's default `shadow-lg`/`shadow-xl` to the DEC-008 token value; `backdrop-blur-xl` removal has no visible effect (confirms it was already dead). While touching these files, also fixed raw Tailwind-palette colors (`amber-500`→`primary`) on `StatCard`'s icon badges and `CompactActionCard`'s action button, and added a missing focus-visible ring to that button.
- **Files/contracts to update:** `src/app/components/Card.tsx` (new), `StatCard.tsx`, `CategoryCard.tsx`.
- **Tests/evidence required:** `Card.test.tsx`, `StatCard.test.tsx`, `CategoryCard.test.tsx` (all new); full `pnpm check` + `pnpm test:e2e`.
- **Supersedes:** None

---

## DEC-016 — Home/Friday/Progress plain-div progress bars are correctly decorative, not a gap

- **Date:** 2026-08-07
- **Status:** Approved (finding, not a code change)
- **Owner:** Product owner (via Phase 03 analysis correction)
- **Related phase:** Phase 03
- **Context:** The Phase 03 analysis flagged `HomeScreen.tsx`, `FridayModeScreen.tsx`, and `ProgressViews.tsx`'s week view as having "non-accessible" plain-div progress bars needing `role="progressbar"` via the shared `ProgressBar` component. Direct inspection found all of these bars sit immediately next to visible text already stating the same value (e.g. "4 of 10", "6 of 7"), and `FridayModeScreen.tsx`'s bars are already explicitly `aria-hidden="true"` for exactly this reason.
- **Options considered:** Adopt `ProgressBar` everywhere as originally proposed; leave these as-is since they're decorative reinforcement of already-announced text.
- **Decision:** Leave these three locations unchanged. Adding `role="progressbar"` here would create a redundant second announcement of the same number for screen-reader users, which is worse, not better.
- **Why:** The original analysis pattern-matched on "plain div with width%" without checking for adjacent equivalent text; verifying directly avoided introducing a real regression under the banner of an accessibility fix.
- **Consequences:** None — no code changed at these three locations.
- **Files/contracts to update:** None.
- **Tests/evidence required:** None.
- **Supersedes:** None

---

## DEC-017 — Delete dead `PalmTreeReward`, keep `HomeScreen`'s header as canonical

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 2, supersedes an earlier stated intent)
- **Related phase:** Phase 03
- **Context:** The Phase 03 analysis characterized `RoutineGarden.tsx`'s `PalmTreeReward` and `HomeScreen.tsx`'s hand-rolled streak/palm header as a byte-for-byte duplicate. Direct inspection found only the aria-label i18n string template matches; the actual visual markup differs (one shared bordered bar vs. two separate bordered pills). More importantly, `PalmTreeReward` hardcodes `maxLeaves = 3` ("3 core categories: morning/evening/sleep"), while `HomeScreen` correctly uses `MAIN_CATEGORY_IDS.length`, which is now 4 after the after-prayer tracking feature landed. `PalmTreeReward` was stale, not just unused (confirmed zero import sites anywhere in `src`).
- **Options considered:** Merge by having `HomeScreen` adopt `PalmTreeReward` as originally planned; fix `PalmTreeReward`'s stale category count and then merge; delete `PalmTreeReward` outright since it's dead and its logic no longer matches current domain rules.
- **Decision:** Deleted `PalmTreeReward` from `RoutineGarden.tsx`. `HomeScreen.tsx`'s implementation remains as-is (unchanged, already correct).
- **Why:** Forcing a merge onto stale, unused code would have meant fixing/redesigning dead code rather than a safe dedup; deleting it removes the actual duplication risk (a second, drifted implementation of the same feature) with zero behavior change to any real screen.
- **Consequences:** `GoldenLeafMark`/`PalmTreeMark`/`Zap` (used elsewhere in `RoutineGarden.tsx`) were kept; only the `PalmTreeReward` wrapper function was removed.
- **Files/contracts to update:** `src/app/components/RoutineGarden.tsx`.
- **Tests/evidence required:** `pnpm check` (lint confirms no orphaned imports).
- **Supersedes:** The Phase 03 kickoff message's stated plan to have `HomeScreen` adopt `PalmTreeReward`.

---

## DEC-018 — `StatePanel` gains an `empty-saved` kind, adopted in `AzkarLibraryScreen`

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 2)
- **Related phase:** Phase 03
- **Context:** `AzkarLibraryScreen.tsx`'s "no saved azkar yet" block matched `StatePanel`'s anatomy closely (dashed-border card, centered icon, heading, body, action button) but `StatePanel`'s `AppStateKind` union had no kind for "nothing saved yet," and no `Bookmark` icon mapping.
- **Options considered:** Leave `AzkarLibraryScreen`'s block as its own one-off; add a new `empty-saved` kind to `StatePanel` and adopt it.
- **Decision:** Added `empty-saved` to `AppStateKind` (with a `Bookmark` icon and baseline English copy, both overridden in practice by `AzkarLibraryScreen`'s localized `title`/`description`/`actionLabel` props) and adopted `StatePanel` in place of the hand-rolled block.
- **Consequences:** The circular icon badge background `AzkarLibraryScreen` previously had behind its bookmark icon is gone — `StatePanel` renders a bare icon. Accepted as a minor, low-risk simplification rather than adding a new icon-badge variant to `StatePanel` (which would have needed to stay opt-in to avoid silently changing the existing `SearchScreen.tsx` `StatePanel` usage's appearance too).
- **Files/contracts to update:** `src/app/components/StatePanel.tsx`, `src/app/screens/AzkarLibraryScreen.tsx`.
- **Tests/evidence required:** `pnpm check`, `pnpm test:e2e` (no test referenced the old markup/ids).
- **Supersedes:** None

---

## DEC-019 — `SettingsSection` wrapper, adopted across all 7 sections in `SettingsRootPanel`

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 2)
- **Related phase:** Phase 03
- **Context:** `SettingsRootPanel.tsx` hand-rolled the same `SectionLabel` + card-wrapper pair 7 times, in two slight variants: a padded wrapper for arbitrary content (theme section) and an `overflow-hidden`, unpadded wrapper for a list of `SettingsRowItem` rows (6 sections). Card's `padding` prop didn't support a zero-padding option needed for the row-list variant.
- **Decision:** Added `padding="none"` to `Card`. Added `SettingsSection` to `SettingsPrimitives.tsx` (optional `label` renders `SectionLabel` above; `variant: "rows" | "content"` selects unpadded+clipped vs. padded). Migrated all 7 sections in `SettingsRootPanel.tsx` onto it.
- **Why:** Continues the DEC-008 shadow-token migration (all 7 now use `shadow-raised` instead of `shadow-lg`) and drops the same dead `backdrop-blur-xl` found in Batch 1, while removing the two-line label+wrapper boilerplate from every section.
- **Consequences:** None visible — same `SectionLabel` component, same `SettingsRowItem` children, same shadow-token-driven visual as Batch 1's other migrations.
- **Files/contracts to update:** `src/app/components/Card.tsx`, `src/app/screens/settings/SettingsPrimitives.tsx`, `src/app/screens/settings/SettingsRootPanel.tsx`.
- **Tests/evidence required:** `SettingsSection.test.tsx` (new), extended `Card.test.tsx`, full `pnpm check` + `pnpm test:e2e`.
- **Supersedes:** None

---

## DEC-020 — `InformationCard` gains an action slot; `Card` gains prop forwarding; adopted where the shape genuinely matches

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 3)
- **Related phase:** Phase 03
- **Context:** `HelpPanel.tsx`, `DownloadsPanel.tsx`, `AccountDataPanel.tsx`, `NotificationsPanel.tsx`, and `SourcesPanel.tsx` all had hand-rolled `rounded-3xl border bg-card ... shadow-lg` sections. On inspection, only some were genuine icon+title+body(+one action) matches for `InformationCard`; several others (`DownloadsPanel`'s status/audio sections, `AccountDataPanel`'s account-status block) have multiple paragraphs, `<dl>` tables, or multiple buttons — too rich for `InformationCard`'s simple shape. `Card` also didn't forward arbitrary props, so `aria-labelledby` (used throughout these sections) would have been silently dropped if used as a drop-in.
- **Options considered:** Force every flagged block through `InformationCard` regardless of shape (matches the original Phase 03 analysis literally); classify each block individually and only adopt `InformationCard` where the anatomy genuinely matches, using the generic `Card` wrapper (content untouched) elsewhere.
- **Decision:** Extended `CardProps` to spread arbitrary HTML attributes (fixes the `aria-labelledby` gap). Added `actionLabel`/`actionIcon`/`onAction` to `InformationCard`, built on `Card`. Adopted `InformationCard` for genuine matches: `HelpPanel`'s intro + "still need help" blocks, `SourcesPanel`'s correction block, `DownloadsPanel`'s bundled-content block, `NotificationsPanel`'s availability block. Wrapped the richer blocks (`DownloadsPanel`'s status/audio sections, `AccountDataPanel`'s account-status and data-summary sections) in plain `Card` only, keeping their custom content as-is. Left `AccountDataPanel`'s local `DataAction` component unmerged — it has a real `destructive` tone variant (different icon-badge color and an outline vs. filled button) plus an existing quirk where `destructive` mode silently ignores the passed `icon` prop in favor of a hardcoded `LogOut`; merging would have meant fixing or replicating that quirk rather than a safe dedup.
- **Why:** Matches the phase's own instruction to classify each pattern individually rather than force a uniform merge; avoids either data-loss (dropped `aria-labelledby`) or an over-configured `InformationCard` trying to cover every shape.
- **Consequences:** `NotificationsPanel.tsx` still has several more `shadow-lg` sections (`ReminderScheduleRow`, prayer-location, permission blocks) not touched in this batch — explicitly deferred to the separate, later "wider Card rollout" step rather than partially converting one large file inconsistently.
- **Files/contracts to update:** `src/app/components/Card.tsx`, `src/app/screens/settings/InformationCard.tsx`, `HelpPanel.tsx`, `SourcesPanel.tsx`, `DownloadsPanel.tsx`, `AccountDataPanel.tsx`, `NotificationsPanel.tsx`.
- **Tests/evidence required:** `InformationCard.test.tsx` (new), full `pnpm check` + `pnpm test:e2e`.
- **Supersedes:** None

---

## DEC-021 — Complete the DEC-008 shadow-token rollout; remove dead `backdrop-blur-xl`

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 4)
- **Related phase:** Phase 03
- **Context:** DEC-008 deferred the bulk `shadow-lg`/`shadow-xl` → token migration to Phase 03 as "a wide, low-risk find/replace". At the start of this batch, 53 call sites across 16 files still used `shadow-lg shadow-black/5` or `shadow-xl shadow-black/5` for what the design system defines as a single "raised" elevation level, and 30 elements still carried `backdrop-blur-xl`.
- **Options considered:** Convert every card call site to the `Card` component (large structural churn across 16 files); do the mechanical class-level migration only, leaving markup structure untouched.
- **Decision:** Mechanical class-level migration only. All `backdrop-blur-xl shadow-lg shadow-black/5`, `shadow-lg shadow-black/5`, and `shadow-xl shadow-black/5` combinations collapsed to the single `shadow-raised` token (53 sites, 16 files). `backdrop-blur-xl` removed only from elements whose background is fully opaque (`bg-card` with no alpha), where it has no visible effect since DEC-007 made cards opaque — 26 sites.
- **Why:** Matches DEC-008's own stated intent (find/replace, not restructure) and keeps the diff reviewable as pure 1:1 line swaps with zero logic changes. Wrapping every one of these in `Card` would have been a much larger, riskier diff for no additional token-consistency benefit.
- **Consequences:** Card shadows across the app shift from Tailwind's `shadow-lg`/`shadow-xl` defaults to the single DEC-008 token value — an intentional, pre-approved consolidation, but a real visual change on ~53 surfaces. `backdrop-blur-xl` was deliberately **kept** on the 5 elements with genuinely translucent backgrounds (`bg-emerald-500/10`, `bg-muted/40`, `bg-card/65`, and `AccessibilityPanel`'s color-blind swatches), where the blur still does something. `shadow-2xl` (11 sites) was left untouched — it is consistently used for overlay-level surfaces (dialogs, sheets, modals, app shell), which is a different elevation level and will be handled with the dialog/`ResponsiveSheet` work.
- **Files/contracts to update:** 16 files across `src/app/components` and `src/app/screens` (mechanical; no structural changes).
- **Tests/evidence required:** Full `pnpm check` (222 unit tests) + `pnpm test:e2e` (142 tests) — both passed with no assertion changes needed.
- **Supersedes:** None (completes the migration DEC-008 deferred)

---

## DEC-022 — `SegmentedControl`: radio-group semantics for mutually exclusive mode choices

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 5)
- **Related phase:** Phase 03
- **Context:** The app had six independent "choose one of N" implementations spanning three different ARIA patterns. Two of them — `HomeScreen.tsx`'s routine-mode toggle and `CategoryScreen.tsx`'s routine-mode toggle — used `role="group"` + `aria-pressed`, which directly violates `docs/agent/ACCESSIBILITY_REQUIREMENTS.md` §9 ("Mutually exclusive appearance/mode choices use radio-group semantics"). Two more (`SettingsRootPanel.tsx` language, `LanguageScreen.tsx` onboarding language) had correct roles but were hand-rolled, so they had no roving tabindex and no arrow-key focus movement.
- **Options considered:** Merge all six onto a single richly-configurable component (matches the Phase 03 analysis literally, but risks the "deeply configurable god component" the phase prohibits); build a semantics-only primitive that callers style themselves, and migrate the cases that share a visual pattern.
- **Decision:** Added `src/app/components/SegmentedControl.tsx` — a Radix `RadioGroup`-backed primitive that owns **semantics and keyboard behavior only** (`role="radiogroup"`/`"radio"`, roving tabindex, RTL-aware arrow keys), with callers supplying their own `className`/`itemClassName`. Migrated the two ARIA violations (`HomeScreen`, `CategoryScreen`) plus `SettingsRootPanel`'s hand-rolled language picker. Converted `LanguageScreen.tsx` to Radix primitives directly (keeping its distinct full-width row visual) so it gains roving tabindex without being forced into a shared visual shape.
- **Why:** Fixes the actual conformance gap while respecting the phase's prohibition on god components — the shared thing is the accessibility contract, not the styling.
- **Consequences:**
  - **Real behavior change for assistive tech**: the two migrated toggles now announce as a radio group with checked state instead of a group of pressed buttons. Intentional, and the point of the fix.
  - **Broke an existing e2e selector**, caught by the suite: `e2e/audio.spec.ts` queried the CategoryScreen mode toggle via `getByRole("button", …)`, which no longer matches now that it is `role="radio"`. Updated to `getByRole("radio", …)`; the accessible name is unchanged. This is the selector-drift risk the Phase 03 analysis flagged, and it failed loudly rather than silently.
  - **Selection does not follow focus on arrow keys** in the pinned Radix version (1.2.3). Radix intends this (there is an `isArrowKeyPressedRef` + `onFocus` → `click()` path) but it is defeated by a listener-ordering race: the group's keydown handler moves focus before the `document`-level keydown listener sets the ref. Verified by probe that the **pre-existing, untouched** `ThemeModeSelector` behaves identically, so this is app-wide upstream behavior, not a regression introduced here. Arrow keys move focus; Space/Enter activates. Flagged for a separate decision (Radix upgrade or a local `onKeyDown` shim) rather than silently asserted as working.
  - The card-style grid pickers (`ThemeModeSelector`, `AccessibilityPanel`'s text-size and calendar groups, `ProgressPanel`'s weekly goal) were **left as-is** — they are already correct Radix radio groups with distinct visual anatomies; merging them would have required icon/sample/check-indicator slots and grid configuration, i.e. exactly the god component the phase prohibits.
- **Files/contracts to update:** `src/app/components/SegmentedControl.tsx` (new), `HomeScreen.tsx`, `CategoryScreen.tsx`, `SettingsRootPanel.tsx`, `onboarding/LanguageScreen.tsx`, `e2e/audio.spec.ts`, `e2e/settings-experience.spec.ts`.
- **Tests/evidence required:** `SegmentedControl.test.tsx` (new, 6 tests) for roles/checked state/click/caller classes; real-browser keyboard assertions added to `e2e/settings-experience.spec.ts` (roving tabindex and arrow-key focus movement cannot be verified in jsdom — Radix leaves both items at `tabindex="-1"` without real layout, confirmed by probe). Full `pnpm check` + `pnpm test:e2e` (145 passing).
- **Supersedes:** None

---

## DEC-023 — `TabList` primitive: complete tabs semantics and keyboard support

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 6)
- **Related phase:** Phase 03
- **Context:** Two independent `role="tablist"` implementations existed. Neither had `aria-controls`, a roving tabindex, or any keyboard navigation, so both violated `docs/agent/ACCESSIBILITY_REQUIREMENTS.md` §9 ("tabs expose `tablist`, `tab`, `tabpanel`, selected state and keyboard behavior"). `RoutineGarden.tsx`'s day/week/month/year switcher additionally had **no `role="tabpanel"` at all** — its four view components rendered as bare siblings, so the tabs pointed at nothing.
- **Options considered:** Add `@radix-ui/react-tabs` (consistent with the Radix primitives already used elsewhere); hand-roll a small semantics primitive.
- **Decision:** Hand-rolled `src/app/components/Tabs.tsx`, exporting `TabList` plus `tabPanelProps`/`tabId`/`tabPanelId` helpers. Migrated both call sites; `RoutineGarden.tsx`'s four conditional views are now wrapped in a real `tabpanel`.
- **Why:** AGENTS.md requires that new runtime dependencies only be added when existing platform utilities cannot solve the problem. The APG tabs pattern needs no portal, focus trap, or positioning — it is roving tabindex, four key handlers, and id wiring (~110 lines). A hand-rolled version also let both call sites keep their existing DOM: in `AzkarLibraryScreen.tsx` the tab list sits in a `<header>` with the panel as a scrolling sibling, and in `RoutineGarden.tsx` a date-navigation bar sits between list and panel — neither fits Radix's `Root > List + Content` composition without restructuring.
- **Consequences:**
  - Both tab groups are now a single tab stop (roving tabindex) with Arrow/Home/End navigation and RTL-aware arrow direction — behavior that did not previously exist.
  - `RoutineGarden.tsx` gains a `tabpanel` wrapper `<div>` around its four views. This is a new DOM element in the Progress tree; verified it does not disturb layout (no flex/grid parent depends on those children being direct siblings) and the full e2e suite passes unchanged.
  - Existing e2e selectors (`getByRole("tab", { name: /Saved/ })` in `navigation.spec.ts`, `getByRole("tab", { name: "Month" })` in `quiet-garden.spec.ts`) continue to work — roles and accessible names are preserved, so unlike DEC-022 there was no selector drift here.
  - `RoutineGarden.tsx`'s active-tab pill also moved off the raw `bg-amber-500 text-slate-950` palette onto `bg-primary text-primary-foreground`, continuing the DEC-009/DEC-021 token direction.
- **Files/contracts to update:** `src/app/components/Tabs.tsx` (new), `src/app/components/RoutineGarden.tsx`, `src/app/screens/AzkarLibraryScreen.tsx`.
- **Tests/evidence required:** `Tabs.test.tsx` (new, 9 tests) covering roles, `aria-controls` wiring, roving tabindex, click activation, LTR/RTL arrow direction, wrap-around, and Home/End. Full `pnpm check` + `pnpm test:e2e` (145 passing).
- **Supersedes:** None

---

## DEC-024 — Align `Button` to the app's conventions, then adopt it

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 8)
- **Related phase:** Phase 03
- **Context:** A complete, accessible `Button` primitive existed but was imported in exactly **one** file, while ~39 sites hand-rolled button classes. The Phase 03 analysis framed this purely as an adoption problem. Measuring the actual call sites showed the blocker was the component itself: the app's established convention is `min-h-11 rounded-xl bg-primary px-4 font-semibold`, while `Button` shipped shadcn's defaults of `font-medium` and — more importantly — a **fixed** `h-11`/`h-12` in its size variants.
- **Options considered:** Migrate call sites onto `Button` as-is (restyles every migrated button to a lighter weight and a fixed height); pass `className` overrides at every site (no real consolidation); align `Button` to the documented conventions first, then migrate.
- **Decision:** Aligned `Button` first — `font-medium` → `font-semibold`, and all size variants from fixed `h-*` to `min-h-*` — then migrated the standalone action buttons.
- **Why:** The fixed height was a latent defect, not just a style mismatch. Arabic labels run longer than their English equivalents and `docs/QUALITY_CHECKLIST.md` still has a pending 200%-text-scaling row; a fixed-height button clips wrapped labels in exactly those cases. Every hand-rolled button in the app had independently used `min-h-11` — the convention was already right, and `Button` was the outlier.
- **Consequences:**
  - `Button` adoption went from 1 file to 10. Migrated: `StatePanel`, `InformationCard`, `PwaNotice`, `NotificationsPanel` (3 buttons), `AccountDataPanel` (2), `DownloadsPanel` (3), `SettingsRootPanel`.
  - The `lg` size now resolves to `min-h-12` alone (tailwind-merge dedupes the base `min-h-11`), where it previously produced `min-h-11` + fixed `h-12`. Still ≥ the 44px target and now able to grow.
  - This broke `ZikrShareButton.test.tsx`, which asserted the literal class `min-h-11`. Rather than swap in the new literal, the assertion was rewritten to test the actual contract: the button carries a `min-h-*` of at least 44px **and** no fixed `h-*` that could clip. That is a stronger test than the one it replaces.
  - **`AppErrorBoundary.tsx` was deliberately left hand-rolled.** It renders only after the app has crashed; importing `Button` would pull Radix `Slot` and `cva` into the crash-recovery path, so a failure inside those libraries would break the very screen meant to recover from failures.
  - Selected-state styling inside `SegmentedControl`, `Tabs`, and picker components was left alone — those are radio/tab items, not buttons, and are already covered by DEC-022/DEC-023.
  - Buttons needing a primary-tinted outline (`border-primary text-primary`) use `variant="outline"` plus a colour override rather than a new variant, keeping the variant set small.
- **Files/contracts to update:** `src/app/components/ui/button.tsx` and the 9 adopting files listed above.
- **Tests/evidence required:** Strengthened `ZikrShareButton.test.tsx`; full `pnpm check` (237 unit tests) + `pnpm test:e2e` (145 passing).
- **Supersedes:** None

---

## DEC-025 — `Modal`/`ResponsiveSheet`: real focus containment for all dialogs

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Product owner (via Phase 03 batch 9)
- **Related phase:** Phase 03
- **Context:** Six hand-rolled `role="dialog"` overlays existed with no focus containment, no focus restore, and (in three cases) no Escape handling — violating `docs/agent/ACCESSIBILITY_REQUIREMENTS.md` §9 ("dialogs have focus containment and reliable dismissal"). Three of them duplicated the same compact-vs-desktop branching logic.
- **Options considered:** Hand-roll a focus trap; adopt `@radix-ui/react-dialog`.
- **Decision:** Adopted `@radix-ui/react-dialog`, promoting it from a transitive to a direct dependency. Added `src/app/components/ResponsiveSheet.tsx` exporting `Modal` (centered Radix Dialog) and `ResponsiveSheet` (Vaul drawer on compact, `Modal` on medium+). Migrated all six overlays.
- **Why (dependency justification per AGENTS.md):** `@radix-ui/react-dialog@1.1.6` was **already in the production bundle** — `@radix-ui/react-alert-dialog` (used by `ConfirmDialog`, mounted in `App.tsx`) depends on it. Promoting it to a direct dependency therefore costs **zero bundle bytes** and removes the fragility of importing through a transitive path. Focus trapping is also notoriously error-prone to hand-roll (containment, restore, scroll lock, `aria-hidden` on background, portal ordering), and the app already standardises on Radix elsewhere.
- **Consequences / two real defects found while verifying:**
  1. **Escape closed the reader underneath the dialog.** `ReaderScreen` treats Escape as "leave the reading session" and its guard only suppresses that while its own sheet state is open. With the dialog portaled, the same keypress reached both. Fixed by having `Modal` consume Escape (`onEscapeKeyDown` → `stopPropagation`) — correct behaviour for a modal regardless.
  2. **Focus was not restored on close** (it fell to `<body>`). Radix and Vaul both restore focus, but only while their root stays mounted; every call site conditionally renders (`if (!open) return null`), tearing the root down in the same commit. Fixed with a `useRestoreFocusOnClose` effect-cleanup hook inside `ResponsiveSheet.tsx`, which runs after React commits the removal and so works for both mount patterns.
     Neither defect would have been caught by the existing suite — both were found by writing a real-browser focus-trap test first.
  - `ShareableCardModal`'s hardcoded `bg-green-500`/`amber-500` accents and `CustomCounterScreen`'s success badge were moved onto `bg-success`/`text-success` while in the file, continuing DEC-006/DEC-021.
- **Files/contracts to update:** `package.json`; `src/app/components/ResponsiveSheet.tsx` (new); `QuranWordMeaningSheet.tsx`, `ReaderReferenceSheet.tsx`, `AuthenticZikrLibrarySheet.tsx`, `CounterTargetPicker.tsx`, `ShareableCardModal.tsx`, `CustomCounterScreen.tsx`.
- **Tests/evidence required:** New `reader-microinteractions.spec.ts` test asserting focus containment across 12 Tab presses, Escape dismissal with the reader still mounted, and focus restore to the trigger. Full `pnpm check` (237 unit) + `pnpm test:e2e` (148 passing).
- **Supersedes:** None

---

## DEC-026 — Decorative background imagery is Home-only

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User (requested directly)
- **Related phase:** Phase 03 (user-directed; anticipates Phase 05/06/07 screen work)
- **Context:** `TimeOfDayBackground` (a full-bleed time-of-day photographic hero with a theme-aware gradient scrim) was rendered on nine screens: Home, Library, Category, Completion, Custom Counter, Friday Mode, Friday Salawat, Progress, and Settings.
- **Options considered:** Keep decorative imagery everywhere; restrict it to Home.
- **Decision:** `TimeOfDayBackground` is now rendered only by `HomeScreen`. Removed from the other eight screens.
- **Why:** Consistent with `AGENTS.md`'s UX principles — "use decorative photography only where contrast is controlled" and "functional content should use stable surfaces" — and with DEC-003's direction for functional content. Home is the time-aware dashboard where the imagery carries meaning; on the functional screens it was decoration competing with content.
- **Consequences:**
  - Verified before removing that no affected screen relied on the image for text contrast. The only `text-white`/`bg-black/` usages on those screens (`CategoryScreen:313`, `FridayModeScreen:63,221`) are white text on solid coloured button fills, not text floating over the hero — so no contrast regression.
  - The eight screens now render on the plain themed `--background`. Their existing `relative z-10` content wrappers were left in place; they are harmless without a sibling background layer.
  - `AzkarHeroBackground` and the background asset set remain in use by Home across all five time-of-day variants, so PWA precaching of those assets is still warranted.
  - This anticipates screen-level work formally scheduled for Phases 05–07. Recorded here because it was user-directed during Phase 03 rather than deferred.
- **Files/contracts to update:** `AzkarLibraryScreen`, `CategoryScreen`, `CompletionScreen`, `CustomCounterScreen`, `FridayModeScreen`, `FridaySalawatScreen`, `ProgressScreen`, `settings/SettingsScreen`.
- **Tests/evidence required:** Full `pnpm check` + `pnpm test:e2e` (148 passing). Visual confirmation across Light/Dark/Midnight still owed with the rest of the Phase 02–03 screenshot debt.
- **Supersedes:** None

---

## DEC-027 — Phase 04 shell and navigation defect fixes

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User (three choices made directly; remainder delegated)
- **Related phase:** Phase 04
- **Context:** The Phase 04 analysis found the DEC-001 hybrid shell already ~80% implemented — typed `View` state, real History API, the four-tier CSS grid, three nav variants, `aria-current` throughout, the settings two-pane, and a DEC-004-compliant reader column all worked. What remained was a set of concrete defects rather than a build-out.
- **Decisions and rationale:**
  - **BottomNav active state was colour-only** (icon and label differed only by colour; both weights `font-semibold`; the sole non-colour cue was a 220 ms entrance animation that `prefers-reduced-motion` disables). Added a persistent 3 px `--primary` indicator bar plus `font-extrabold` on the active label. This failed an explicit Phase 04 acceptance criterion and WCAG "colour alone", on the variant most users see.
  - **Navigation dead zone at ≥900 px wide × <500 px tall.** The rail's media query carried `and (min-height: 31.25rem)` while `useLayoutMode` is width-only, so JS chose `expanded` (dropping BottomNav) while CSS hid the rail — **no navigation at all**. Dropped the height term so CSS matches the hook's contract. User chose this over teaching the hook a height term, which would have shifted sheet-vs-dialog behaviour for `useLayoutMode`'s six consumers.
  - **431–599 px rendered a letterboxed 390 px phone card** belonging to no documented tier. User chose extending full-bleed to 599 px, aligning CSS with `useLayoutMode`'s own 600 px compact boundary.
  - **Focus never moved on view change.** `useScreenFocus` guarded on a per-instance `isFirstMount` ref, but screens are lazily mounted fresh on every navigation, so the guard was always true and it always returned early. Split into `useScreenFocus` (title only) and a new app-level `useViewFocus(view)` in `App.tsx`, where view identity actually persists.
  - **Two `main` landmarks** — `App.tsx` rendered `#main-content` and `ScreenContainer` nested another inside it. `ScreenContainer` is now a `div`; `App.tsx` owns the single landmark.
  - **All three navs announced as "Bottom Navigation".** Added `common.primaryNavigation` ("Main Navigation" / "التنقل الرئيسي") for the rail and sidebar.
  - **Rail/sidebar rendered during splash, onboarding and auth.** All three variants now share the existing `showBottomNav` view whitelist.
  - **Sidebar theme toggle was binary dark↔light in a three-theme app**, stranding Midnight users in Light. User chose to keep the sidebar controls (rather than remove them per Step 3 item 4) and fix the toggle, which now cycles midnight → dark → light with a matching icon and an `aria-label` naming the current theme.
  - **`window.history.length > 1` back-guard** counted the whole browser tab's session, so arriving from another site made Back navigate _out of the app_. Replaced with an in-app depth counter, decremented in the `popstate` handler only (not in `pop()`, since `history.back()` fires `popstate` — decrementing in both would double-count). User scoped this to the narrow fix; the mixed `push`/`replaceState`/bare-`setView` pattern across onboarding is recorded but untouched.
- **Consequences:** Renaming the rail/sidebar labels broke the shared `enterEnglishGuestMode` helpers in three specs, which waited on `getByRole("navigation", { name: "Bottom Navigation" })` — on desktop that had been resolving against the _sidebar_. Helpers are now tier-agnostic. This is the same selector-drift class as DEC-022 and again failed loudly rather than silently.
- **Files/contracts to update:** `LayoutShells.tsx`, `App.tsx`, `hooks/useScreenFocus.ts`, `ScreenContainer.tsx`, `i18n/en.ts`, `i18n/ar.ts`, `styles/theme.css`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, four e2e specs.
- **Tests/evidence required:** Seven new e2e tests (tier matrix, dead-zone regression, full-bleed band, onboarding nav suppression, `aria-current` + non-colour cue, single-`main` + focus-on-navigation). Dead-zone test verified to fail against the pre-fix CSS. Full `pnpm check` + `pnpm test:e2e` (166 passing).
- **Supersedes:** None

---

## DEC-028 — Phase 05 Home redesign against the supplied Figma

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User (supplied the Figma node and delegated execution)
- **Related phase:** Phase 05
- **Context:** User supplied Figma node `940-26629` as the target Home design and asked for the screen to be updated to match, working autonomously.
- **Changes made to match the design:**
  - **Top utility bar.** Replaced the floating translucent header (badges on the start edge, date/prayer on the end edge, over the hero image) with an opaque bar on `bg-card`: quick actions on the start edge, next-prayer countdown and Hijri date as centred pills, lifetime palms and daily streak as end-edge badges. Moving off the image also removes the text-over-photo contrast risk the Phase 02 analysis flagged as unverifiable.
  - **Three stat cards, not four.** Ordered This Week / Streak / Total Azkar per the design. The fourth "Resume Reading" `CompactActionCard` was dropped — it duplicated the hero's primary CTA, which already resumes the same collection, and the design does not show it. `CompactActionCard` remains exported for other callers.
  - **Labelled section divider** (`SectionDivider`) introducing the Friday section, matching the centred rule-and-label treatment.
- **Two deviations from the Figma, both deliberate:**
  1. **No settings gear in the top bar.** The design shows a gear beside the bell, but Settings is already a top-level nav destination, and `PHASE_04_SHELL_NAVIGATION.md` explicitly prohibits duplicated top-level destinations. It also produced a real defect: two controls with the accessible name "Settings" broke nine e2e tests with strict-mode violations, and would be genuinely ambiguous for assistive tech. The bell is kept — notification settings is a sub-screen, not a nav destination.
  2. **The "وردك اليوم" card is the existing `TodayRoutineGarden`, not a new component.** A bespoke `TodayWirdCard` was written first, and a screenshot showed the result rendered _two_ cards both headed "وردك اليوم" with overlapping routine navigation. `TodayRoutineGarden` with `hideTabs` already is this card, and carries existing test coverage, so the duplicate was removed and the garden restored to the hero-adjacent slot with its `quietProgressEnabled` gate intact.
- **Consequences:** Home no longer shows the hero background image behind the header area in the same way, since the header is now opaque; `TimeOfDayBackground` still renders behind the scrollable content per DEC-026. The `hijri-date` and `next-prayer` test ids are preserved.
- **Files/contracts to update:** `src/app/screens/HomeScreen.tsx`, `src/app/App.tsx`.
- **Tests/evidence required:** Full `pnpm check` + `pnpm test:e2e` (166 passing). Visual verification captured at 1280×900 in Arabic during development; before/after screenshots across Light/Dark/Midnight remain outstanding with the rest of the Phase 02–05 screenshot debt.
- **Supersedes:** None

---

## DEC-029 — Phase 05 Home rebuilt against the Figma node itself

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User
- **Related phase:** Phase 05
- **Context:** DEC-028's Home pass was inferred from a screenshot and got the page structure wrong. With direct Figma access to node `940:26629`, the design was read rather than guessed. Instruction was to follow it thoroughly while keeping the existing design-system foundation, and specifically to keep the scene image inside the main card.
- **What the node actually specifies, and what changed:**
  - **`hero-banner` is `1136×373`, inset 32px inside `hero-container`.** The image belongs to the hero card, not the page. `TimeOfDayBackground` gained a `variant="card"` that swaps the fade-to-page gradients (correct behind a full screen, wrong inside a rounded card, where a fade-to-page edge reads as a rendering bug) for a flat direction-agnostic scrim. Home no longer washes the scene across the whole screen.
  - **The hero is one card containing both zones** — the zikr content at the start edge and the "وردك اليوم" card overlaid at the end edge. Previously these were sibling grid cells with the image floating behind everything.
  - **`left-controls` (settings gear _and_ bell) is `hidden="true"` in the node.** Both are removed. This confirms DEC-028's gear call and extends it: the bell went too, so `onOpenNotifications` is gone from `HomeScreen` and `App.tsx`.
  - **`friday-detail-card`** rebuilt to the node's three zones — artwork at the start, the Kahf message and its CTA in the middle, virtues list at the end — with the node's actual copy, replacing invented strings. The CTA now uses the `primary` token instead of hard-coded `#e2a84a`/`#ebd074` hexes.
  - `home-grid-full` (`grid-column: 1 / -1`) usages were dropped: the container is a flex column now, so they described a grid that no longer exists.
- **Two defects found while verifying, unrelated to layout:**
  1. **`StatCard` mis-aligned its value in Arabic.** `dir="auto"` on a digits-only string resolves to **LTR**, so the number left-aligned against its own right-aligned subtitle. Removed so it inherits container direction.
  2. **Two `<main>` landmarks survived Phase 04.** `HomeScreen` and `CustomCounterScreen` still nested one inside `App.tsx`'s `#main-content`. DEC-027's test passed _vacuously_: `toHaveCount(1)` polls and matched the shell's lone landmark before the lazy screen mounted. The test now waits for screen content first and checks a second screen; verified to report `Received: 2` against the unfixed code.
- **Consequences:** DEC-028's claim that the design's "وردك اليوم" card could not be `TodayRoutineGarden` was wrong in emphasis — the card is the garden (its heading already matches), it simply belongs _inside_ the hero card. The garden keeps its `quietProgressEnabled` gate and its four e2e tests. The design draws three routine rows where the app has four (it includes أذكار ما بعد الصلاة); the fourth is kept, since dropping a routine is a product change, not a layout fix.
- **Files/contracts to update:** `HomeScreen.tsx`, `CustomCounterScreen.tsx`, `TimeOfDayBackground.tsx`, `StatCard.tsx`, `App.tsx`, `e2e/responsive.spec.ts`.
- **Tests/evidence required:** Full `pnpm check` + `pnpm test:e2e` (166 passing). Landmark regression verified by reverting the fix. Visual verification at 1440×900 in Arabic/Midnight.
- **Supersedes:** Structural portions of DEC-028.

---

## DEC-030 — Home's wird card lists three routines, not four

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User
- **Related phase:** Phase 05
- **Context:** DEC-029 kept the fourth routine (أذكار ما بعد الصلاة) in Home's "وردك اليوم" card even though Figma node `940:26629` draws three rows, on the grounds that dropping a routine is a product change rather than a layout fix. User confirmed the design is intentional: after-prayer azkar are getting their own dedicated card later.
- **Decision:** Home's wird card lists only the three time-of-day routines. Implemented as an opt-in `visibleCategoryIds` prop on `ProgressDayView`, threaded through `TodayRoutineGarden`, rather than by overloading the existing `hideTabs` flag — `hideTabs` means "this is the compact Home rendering", and conflating it with "show fewer routines" would silently couple two unrelated concerns for the next caller.
- **Scope guard:** The change is display-only, and deliberately narrow:
  - `ProgressScreen` passes no `visibleCategoryIds`, so it still lists all four and after-prayer azkar stay reachable.
  - Leaf and palm arithmetic is untouched: a palm still requires all four main collections, and the header still announces "Today's leaves: N of 4". Filtering the rendered list must not quietly redefine what completing a day means.
- **Consequences:** Until the dedicated after-prayer card ships, that routine is not reachable from Home directly — only via Progress or the Azkar library. This is a known, accepted interim gap, not an oversight.
- **Files/contracts to update:** `ProgressViews.tsx`, `RoutineGarden.tsx`, `HomeScreen.tsx`, `e2e/quiet-garden.spec.ts`.
- **Tests/evidence required:** Existing all-complete test updated from 4 to 3 rendered rows, with the all-complete message left as the real assertion that palm maths is unchanged. New test asserts Home omits after-prayer while Progress still shows it. Full `pnpm check` + `pnpm test:e2e` (169 passing).
- **Supersedes:** The four-row decision recorded in DEC-029.

---

## DEC-031 — Phase 04/05 cleanup: status grid area, dead CSS, screen titles

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Claude (delegated — user asked for the outstanding items to be closed out)
- **Related phase:** Phase 04 (carry-over)
- **Context:** Closing the tracked Phase 04 items that were deferred when the phase shipped.
- **Decisions:**
  - **`NetworkStatus`/`SyncStatus` now share one `.app-status` grid area** spanning the full shell width at the top of every tier. They had been unplaced grid children, so auto-placement put them in an implicit row _inside the rail column_ on the expanded and large tiers — a full-width offline banner rendering underneath the navigation rail. Both are wrapped in a single element so they stack rather than fighting over one named area.
  - **Removed the dead context pane** (`.app-context`, `.app-shell[data-context-open]`, and the 90 rem grid template). `data-context-open` is never set anywhere in `src/`, so the entire third-column feature was unreachable CSS.
  - **Removed `active-sidebar-link`** from `NavSidebar`. The class had no definition anywhere; the sidebar's active state is carried by `.nav-sidebar-item[aria-current="page"]`, which was verified before deletion.
  - **`screenName` added to the six screens that omitted it**, but with a correction: the task had been recorded as "pass the prop", and doing so surfaced that `ScreenContainer` also rendered an **sr-only live region** with the same text as each screen's visible `Header` title. That duplicated the announcement — and, since Phase 04's `useViewFocus` moves focus to `#main-content` on every view change, made it a third redundancy. The live region was removed; `screenName` was kept for `document.title`, which genuinely was missing on those screens. A unit test caught this ("Found multiple elements with the text").
  - **Added `useLayoutMode.test.ts`** covering every tier boundary (599/600/899/900/1199/1200), width-only behaviour, `matchMedia` subscribe/unsubscribe, and the no-`matchMedia` fallback. This hook's contract mismatch with `theme.css` caused the DEC-027 navigation dead zone, so its boundaries now have direct coverage.
- **Consequences:** The offline banner's e2e test could not drive real offline state — `lazyWithRetry` reloads the page when a chunk fails, destroying the execution context. The test asserts the `.app-status` wrapper's computed grid area and geometry instead, which is deterministic and still catches the regression.
- **Tests/evidence required:** Both CSS fixes verified by reverting them and confirming the new tests fail; the `useLayoutMode` suite verified by introducing an off-by-one at 900 px. Full `pnpm check` + `pnpm test:e2e` (249 unit, 172 e2e).
- **Supersedes:** None

---

## DEC-032 — Phase 06: Arabic search normalization, category card states, roadmap copy

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Claude (delegated — user asked to proceed through phases autonomously)
- **Related phase:** Phase 06
- **Context:** Phase 06 Step 1 analysis of the Library index, category cards and search.
- **Primary finding — Arabic search was effectively broken.** `SearchScreen` matched Arabic with a raw `arabicText.includes(query)`. Verified against the corpus: **100% of sampled azkar carry diacritics** and 56% use hamza-alef variants. Confirmed live in a browser — searching `باسمك اللهم`, text that _is_ in the corpus as `بِاسْمِكَ اللَّهُمَّ`, returned "لم يتم العثور على أذكار". In an Arabic-first app, the primary search path returned nothing for ordinary typing.
  - **Fix:** new `content/searchNormalization.ts` building a comparison key — strips tashkeel/tatweel, folds alef variants, taa marbuta, alef maqsura and hamza carriers, lowercases Latin, collapses whitespace.
  - **Acceptance criterion "content text is not altered by normalization" is honoured structurally:** normalization produces a _match key only_ and is never applied to rendered strings. Verified in the browser — results still display `بِاسْمِكَ اللَّهُمَّ` with diacritics intact, and an e2e test asserts this.
  - **Folding is deliberately conservative.** Only variants routinely dropped when typing are folded, and a unit test asserts distinct roots (`كتب`/`كسب`, `نور`/`نار`) do **not** collapse. Aggressive stemming would create false matches in devotional content, which is worse than a missed match.
  - **Performance:** normalized keys are cached per zikr id rather than recomputed per keystroke; the corpus is static.
- **Secondary findings fixed:**
  - **Internal roadmap messaging in production UI** — the Library footer read "New collections will appear after their content review is complete." Removed with its i18n keys (Step 3 item 6). The separate `legal.reviewNotice` in Settings is left alone; it belongs to Phase 09.
  - **Category cards marked completion by colour alone** — a finished collection differed from an in-progress one only by the chevron's hue. Added a check glyph beside the progress text. Same defect class as DEC-027's `BottomNav` finding.
- **Already correct, no change needed:** `CategoryCard` already suppressed the progress bar for not-started collections (an explicit acceptance criterion), and the Library tabs already used the APG `TabList` from Phase 03 with proper `aria-label` and panel wiring.
- **Tests/evidence required:** 10 unit tests for the normalizer, a `CategoryCard` test asserting the completion cue is non-colour, and four e2e tests (undiacritized matching, content-not-altered, live-region count, empty state). The search defect was proven in a real browser _before_ the fix and re-verified after. Full `pnpm check` + `pnpm test:e2e` (260 unit, 184 e2e).
- **Not done / deferred:** taxonomy grouping (Step 1 item 4) is presentation-only per the phase's own prohibition on ID migration, and is left for a follow-up since it needs product input on group names. No search dependency was added, per the phase's prohibited list.
- **Supersedes:** None

---

## DEC-033 — Phase 07: reader counter render waste and announcement urgency

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Claude (delegated — user asked to proceed through phases autonomously)
- **Related phase:** Phase 07
- **Context:** Step 1 analysis of the reader, count interaction, session state and announcements.
- **Most of the phase's acceptance criteria were already met**, and are recorded as verified rather than changed: the tap-ignore list is thorough and also guards text selection and full surahs; `ZikrCounterSurface` is a real `<button>` so keyboard counting already worked; and every autoplay path originates in an explicit user gesture.
- **Decisions:**
  - **Removed dead `pulse` state from `useZikrCounter`.** `setPulse` fired on every tap and on reset but nothing consumed it — `CustomCounterScreen` maintains its own separate `pulse` for `PulseRings`. Each count was forcing an extra render on the app's hottest path for no observable effect.
  - **Reader announcement region changed from `aria-live="assertive"` to `polite`.** The region carries counting progress and completion, none of which is urgent enough to interrupt a screen reader mid-sentence — and in a reader, that sentence is usually the zikr. `ZikrShareButton` already established the right precedent by reserving assertive for errors, so the reader was the inconsistent case. Trade-off accepted: polite announcements can be queued behind other speech, which is preferable to cutting off devotional content.
- **Flagged, deliberately not fixed:** `handleReset` clears local counter state but does not undo the recorded completion — `onComplete` has already fired and `isDone` restores it on remount. This is Step 1 item 8, but resolving it means changing session state, which the phase's prohibited list excludes without separate approval. Recorded rather than silently changed.
- **Tests/evidence required:** New `useZikrCounter.test.ts` (9 tests) covering counting, completion, the surface-tap guards, surah behaviour, reset and haptics gating — the hook had no direct coverage despite being the hottest logic in the app. Two new e2e tests for keyboard completion and the polite region. The announcement fix was verified by reverting it and confirming the test fails. Full `pnpm check` + `pnpm test:e2e` (268 unit, 190 e2e).
- **Supersedes:** None

---

## DEC-034 — Accidental completions are recoverable from the reader

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User (explicitly approved the session-state change Phase 07 had deferred)
- **Related phase:** Phase 07 (follow-up)
- **Context:** DEC-033 flagged that "Reset counter" cleared the local counter but left the recorded completion, so an accidental tap on the reader canvas was permanent. Phase 07's prohibited list required separate approval before touching session state.
- **Decision:** "Reset counter" now also clears that zikr's recorded completion. Chosen over a separate "Mark as not completed" action to avoid adding a second, near-identical destructive control.
- **Implementation is deliberately not new state logic.** `toggleZikrCompletion` already existed, was already wired to the collection list, and already handled un-completing safely. The reader now calls that same path via a new optional `onUncomplete` prop. Reusing it means the ledger semantics are unchanged and already covered by existing behaviour — notably that un-completing a zikr **does not revoke a palm that was already earned**, which is the conservative and correct choice for a devotional tracker.
- **Behavioural note discovered while verifying:** completing a zikr auto-advances to the next one, so reset pressed immediately after a completion acts on the _next_ zikr, not the one just completed. Recovery therefore means stepping back to the affected zikr and resetting it there. This is a real constraint on the feature and is asserted directly in the test rather than glossed over.
- **Tests/evidence required:** New e2e test completes a zikr, confirms it reaches stored progress, steps back, resets, and asserts the entry is gone from `localStorage`. Verified by removing the fix and confirming the test fails. Full `pnpm check` + `pnpm test:e2e` (268 unit, 214 e2e).
- **Process note:** the first version of this test was wrong and passed against unfixed code — it asserted on `completed.morning` while the fixture opens `waking_up`, so it was checking a permanently empty array. It was caught by the revert check, not by it passing. A test that has never been seen to fail is not evidence.
- **Supersedes:** The "flagged, not fixed" entry in DEC-033.

---

## DEC-035 — Automate the machine-checkable manual-checklist rows; fix Light-theme hero contrast

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User
- **Related phase:** Cross-cutting (feeds Phases 11–12)
- **Context:** All 11 rows of the Manual release record in `docs/QUALITY_CHECKLIST.md` read `Pending`. The table conflated work that genuinely needs a human with work a machine can prove.
- **Decision:** Added `e2e/manual-checklist.spec.ts` covering the five rows that do not need a person — contrast across all five modes, responsive reflow at 320/390/tablet/desktop, largest text setting and 200% zoom, prayer-time timezone/offset including offline, and keyboard tab order with visible focus and no traps. Those rows are now dated as automated evidence and run in CI on every push.
- **Six rows deliberately remain `Pending`,** with the reason recorded next to them: screen reader (needs a real VoiceOver/NVDA/TalkBack session), safe areas (needs notch/cutout hardware), performance (needs a representative device), media alternatives (needs human review), RTL and poor connectivity (partially covered elsewhere but not to the row's full bar). The keyboard row is explicitly marked **partial** — automation proves focus moves and is visible, not that the flow makes sense.
- **The automation immediately found a real defect,** which is the point of writing it: **Light theme failed contrast on Home.** The hero's hardcoded `text-white` measured **1.98:1** against a required 4.5:1, because the page scrim fades to _white_ in Light while the text assumed a dark backing. Two further failures at 3.91:1 and 4.46:1 on the routine selector and estimate row.
- **Fix and its consequence:** a dark scrim now sits behind the hero column in every theme. That surfaced a fourth failure the first three had masked — the gold heading used `text-primary`, which is a **dark** gold (`#835806`) in Light and dropped to 1.07:1 once the backing darkened. Rather than hardcode a hex, added `--on-media` / `--on-media-muted` / `--on-media-accent` tokens: content over photography sits on a dark scrim in every theme, so it needs light-on-dark values that deliberately do **not** follow `--primary`.
- **Tests/evidence required:** 13 tests in the new spec. Contrast is asserted per mode with a named failure message so a regression identifies the mode. Full `pnpm check` + `pnpm test:e2e` (268 unit, 253 e2e).
- **Supersedes:** None

---

## DEC-036 — Library taxonomy grouping

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User (approved the proposed groups and names before implementation)
- **Related phase:** Phase 06 (deferred item)
- **Context:** Phase 06 Step 1 item 4 called for user-facing grouping without changing source content. It was deferred because group names are a religious-content decision, not a layout one. The grouping was proposed for review and approved as drafted.
- **Decision:** Five presentation-only groups in `CATEGORY_GROUPS` — Daily Azkar (5), Place & Travel (3), Everyday Life (3), Hardship & Healing (2), More Azkar & Du'as (4). Built on the routine/occasional split the data already encodes rather than inventing a parallel taxonomy.
- **Explicitly unchanged:** category IDs, ordering within groups, and all content. The phase prohibits ID migration and this respects that — `CATEGORY_GROUPS` references existing IDs and nothing else moves. `friday_kahf` stays ungrouped because the Library already filters it out; it is reached through the Friday screen.
- **A corrupted-Arabic near-miss, worth recording.** The Arabic group names shipped to the working tree as mojibake (`Ø£Ø°ÙØ§Ø± Ø§ÙÙÙÙ`) because the script that wrote them round-tripped UTF-8 through `unicode_escape`. **Every test passed** — unit, e2e and axe — because none of them asserted on Arabic copy. It was caught only by looking at a rendered screenshot. Added `src/app/i18n/encoding.test.ts`, which scans the whole Arabic bundle for Latin-1 mojibake sequences and reports the offending key path; verified by reintroducing the corruption and confirming it fails. This protects all Arabic copy, not just these five strings.
- **Tests/evidence required:** `categoryGroups.test.ts` asserts every Library category appears in exactly one group, no group is empty, ids are unique, and `friday_kahf` is absent — so a future category cannot be silently dropped from the index. Browser check confirmed all 17 cards render across the five headings. Full `pnpm check` + `pnpm test:e2e` (274 unit, 253 e2e).
- **Supersedes:** The "not done / deferred" taxonomy note in DEC-032.

---

## DEC-037 — Phase 08: the week grid was invisible to screen readers

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Claude (delegated — user asked to proceed through remaining phases autonomously)
- **Related phase:** Phase 08
- **Primary finding:** the Progress week grid rendered completion as **shape alone with no text**. A completed cell held an icon `<div>`; an incomplete cell held an empty bordered `<div>`. Neither carried a label. A screen reader therefore announced all 21 cells as blank, so the entire week view conveyed **nothing** — a direct failure of the phase's "charts are understandable without color or vision" criterion.
- **Fix:** extracted `WeekStatusCell`, which renders an `sr-only` "Morning: Completed" / "Not completed" string and marks the visual shape `aria-hidden`. Added `scope="col"` to the header cells so column association is explicit during grid navigation.
- **Verified already correct, deliberately unchanged:** the month calendar is well built — every day is a `<button>` with a descriptive `aria-label` covering complete / partial / unstarted. Streak copy is already gentle ("You kept up with {category} today"); no punitive language exists, so the phase's criterion on that is met without edits.
- **A repeat mistake, and the systemic fix.** The Arabic strings in the new cell shipped as mojibake, exactly as in DEC-036, because the same script pattern round-tripped UTF-8 through `unicode_escape`. The DEC-036 guard did not catch it: that guard only scanned `ar.ts`, and this Arabic was inline in a component. The guard now scans **every** `src/**/*.{ts,tsx}` file and reports `file:line`; verified by reintroducing the corruption in `ProgressViews.tsx` and confirming it fails. Two occurrences of the same defect class in one session is a process signal, not bad luck — the check now covers the whole surface rather than the one file that failed first.
- **Tests/evidence required:** e2e asserts 21 labelled cells, that the table text contains "Morning: Completed/Not completed", and that column headers are scoped. Browser check confirmed the rendered table text. Full `pnpm check` + `pnpm test:e2e` (275 unit, 256 e2e).
- **Deferred, not done:** splitting `ProgressViews.tsx` (905 lines) and `RoutineGarden.tsx` (781 lines, **2.45% coverage**) is still outstanding. Refactoring a file that large with almost no coverage is how regressions get introduced silently; characterization tests should land before the split, and that is a larger piece of work than this fix.
- **Supersedes:** None

---

## DEC-038 — Characterization tests before splitting RoutineGarden

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** User (chose "characterization tests first" over splitting immediately)
- **Related phase:** Phase 08
- **Context:** `RoutineGarden.tsx` is 781 lines at **2.45% statement coverage** — the lowest in the codebase — and is scheduled to be split. Splitting it in that state would mean no test could tell a behaviour-preserving refactor from a regression.
- **Decision:** land characterization tests first. Coverage moved **2.45% → 61.47% statements** (2.75% → 59.63% lines) with 13 tests.
- **Written deliberately against observable output, not implementation**, so they survive the refactor they exist to protect: date-label shape per tab/language/calendar, filled-vs-unfilled marks being visually distinguishable, `GrowthEventStatus` remaining a polite live region with a distinct message per event kind, Arabic copy not silently falling back to English, and the summary components surviving an empty summary.
- **A note on what "passing" proved.** `vitest` passed these tests while `tsc` rejected them — `GrowthEvent` requires `dayKey` and `leafCount`, which the fixtures omitted. Runtime green is not the same as correct; the type gate caught it.
- **Tests/evidence required:** 13 tests in `RoutineGarden.characterization.test.tsx`. Full `pnpm check` + `pnpm test:e2e` (288 unit, 256 e2e).
- **Still open:** the split itself. The safety net now exists, so it can proceed as a separate reviewable change — which is the point of doing this first.
- **Supersedes:** The deferral recorded in DEC-037.

---

## DEC-039 — CI Node mismatch, and verifying i18n completeness properly

- **Date:** 2026-08-07
- **Status:** Approved
- **Owner:** Claude (delegated)
- **Related phase:** Cross-cutting / Phase 09
- **Deployment defect found and fixed.** The Arabic mojibake guard from DEC-037 used `fs.globSync`, which only exists from **Node 22**. Local Node is 24, so it passed here; CI pins **Node 20**, where it threw `globSync is not a function` and failed the quality gate. A guard written to protect the build became the thing breaking it, and two subsequent pushes failed for the same reason before it was caught. Replaced with a recursive `readdirSync` walk (Node 10+) and `String.replaceAll` (Node 15+). Verified CI green and the live site serving current `HEAD`.
- **Lesson recorded rather than glossed:** passing locally is not evidence of passing where the code runs. The pre-push hook runs the same commands but on the _local_ toolchain, so it cannot catch a runtime-version gap by construction.
- **Phase 09 criterion "Arabic/English copy is complete" — verified, not assumed.** A first attempt used a regex over the i18n source files and reported **36 keys missing in Arabic and 15 in English**. All were **false positives**: the parser did not handle single-quoted strings, and spot-checking three of them found each present in both bundles. Reporting that as a defect would have been wrong.
- **Decision:** replaced the throwaway regex with `src/app/i18n/parity.test.ts`, which imports both bundles and compares real key paths. Result: **full parity, no empty strings**. The criterion is genuinely met. The test also guards against empty-string values, which parity alone would miss, and was verified by removing a key and confirming it names `library.saved`.
- **Tests/evidence required:** 3 parity tests; CI run green; live `deployment-meta.json` matching `HEAD`. Full `pnpm check` (291 unit).
- **Supersedes:** None

---

## DEC-040 — RoutineGarden split, behind the characterization tests

- **Date:** 2026-08-08
- **Status:** Approved
- **Owner:** User (approved "characterization tests first", which this completes)
- **Related phase:** Phase 08
- **Context:** `RoutineGarden.tsx` was 672 lines and the largest remaining technical debt. DEC-038 raised its coverage from 2.45% to 61.47% specifically so this split could be verified rather than hoped.
- **Decision:** cut the two seams with no data dependencies:
  - `GardenMarks.tsx` (176 lines) — the eight pure SVG leaf/palm marks.
  - `gardenDateLabel.ts` (110 lines) — Hijri/Gregorian parsing and `getGardenDateLabel`. Pure functions with no React import, so `.ts` rather than `.tsx` and testable without rendering.
  - `RoutineGarden.tsx` drops **672 → 418 lines**.
- **Every extracted symbol is re-exported from `RoutineGarden.tsx`**, so no call site changed. The split is invisible to consumers, which keeps the blast radius at zero and makes the diff reviewable as pure movement.
- **Evidence it was behaviour-preserving, not just green:** the 13 characterization tests pass **unchanged**, and overall coverage is byte-identical before and after — **2478/3836 statements, 2314/3517 lines**. Identical totals are the strongest available signal that code moved without changing what executes. Full e2e also unchanged at 256.
- **Deliberately not extracted:** `TodayRoutineGarden` itself, which is the remaining bulk of the file. It owns tab state, offset navigation and summary recomputation, so cutting it is a behavioural refactor rather than a move, and it deserves its own change with its own tests.
- **Coverage note that looks alarming but is not:** `RoutineGarden.tsx` now reads 29% rather than 61%. The well-tested marks and date helpers moved out, leaving the untested `TodayRoutineGarden` as a larger share of a smaller file. Nothing lost coverage; overall totals are unchanged.
- **Tests/evidence required:** 291 unit, 256 e2e, bundle budget passed.
- **Supersedes:** The "still open: the split itself" note in DEC-038.

---

## DEC-041 — Preserve user-controlled PWA updates

- **Date:** 2026-08-08
- **Status:** Approved
- **Owner:** User (approved the stabilization sequence before Phase 09)
- **Related phase:** Phase 13 / release hardening
- **Context:** The app already implements an update-available notice through `registerSW({ onNeedRefresh })`, lets the user choose Refresh or Later, and documents understandable update behavior. Changing VitePWA to `registerType: "autoUpdate"` bypassed that product contract and could reload an active reading or settings flow without the user's choice.
- **Decision:** Restore `registerType: "prompt"` and retain the existing `onNeedRefresh` event bridge and update notice. Add a regression test that keeps the build strategy aligned with the application UI.
- **Tests/evidence required:** Targeted PWA configuration test, mandatory local release gate, successful GitHub Quality and Pages workflows, and production smoke verification.
- **Supersedes:** Commit `1d2b8de`'s automatic-update policy; the deployment itself remains current through the normal prompt flow.

---

## DEC-042 — Phase 08 progress metrics must reflect only recorded main-routine data

- **Date:** 2026-08-08
- **Status:** Approved
- **Owner:** User (approved the stabilization sequence and Phase 08 integrity pass)
- **Related phase:** Phase 08
- **Context:** The period views displayed hard-coded fallback values whenever a real metric was zero, including invented streaks, active days, completion rates, monthly comparisons, and totals. The selectors also counted unrelated collections in four-routine totals, omitted after-prayer from several summaries, and let future calendar dates reset the current-year streak. This contradicted the Phase 08 prohibition on fabricated metrics and the four-main-routine contract in DEC-030.
- **Decision:** Every displayed metric now derives directly from `dailyCompletions`. Empty periods show recorded zeros and neutral guidance; best-routine/month selectors are nullable when no activity exists. Week, month, and year calculations count exactly `MAIN_CATEGORY_IDS`, include after-prayer consistently, ignore unrelated collection categories, and preserve a current-year streak through future calendar cells.
- **Accessibility consequence:** The weekly text-equivalent matrix expands from 21 to 28 labelled cells so the fourth routine is represented. Month day labels and visible fractions now use a four-routine denominator, and selected-day details include after-prayer.
- **No migration:** The completion ledger, persisted record shape, merge boundary, and remote sync contract are unchanged. This is a read-model and presentation correction only.
- **Tests/evidence required:** Selector and component regression tests for empty periods, unrelated-category exclusion, after-prayer dominance, and current-year streaks; relevant Playwright coverage; mobile and desktop browser evidence; mandatory local release gate; green GitHub Quality and Pages workflows; production smoke verification.
- **Supersedes:** DEC-037's incorrect verification claim that every displayed value already derived from stored data. DEC-040 remains authoritative for the completed `RoutineGarden` split.

---

## DEC-043 — P0 UI geometry fixes and evidence-based closure

- **Date:** 2026-08-08
- **Status:** Approved
- **Owner:** User (approved the sequential stabilization and P0 release)
- **Related scope:** `docs/agent/UI_FIX_BACKLOG.md` items 5.3, 5.4, and 4.4
- **Counter:** `ZikrCounterSurface` animated the circular form to 164px even though the Reader contract specifies 184 CSS px and its collision footprint already reserved 206px. Restored 184×184 with a 92px radius. Browser tests assert the circle fits a 320px viewport and remains 184px on desktop.
- **Bottom navigation:** The selected indicator and icon both began at the nav button's top edge. Making each button fill the nav row gives the centered icon 7px of clearance below the indicator while preserving `aria-current`, the bold label, and the persistent non-color cue.
- **Friday CTA:** No code change. Rendered SVG inspection confirmed the arrow already points right in LTR and left in RTL, matching the directional-icon contract. Changing correct behavior to satisfy a stale report would create a regression.
- **Browser warning:** React 18 warned about the camel-cased `fetchPriority` prop. The image now emits the standard lowercase `fetchpriority` attribute through a spread, preserving the `high` resource hint without the warning.
- **Tests/evidence required:** Component test for the resource hint and warning-free render; real-browser counter and nav geometry tests across configured projects; fresh-console browser check; mandatory release gate; green GitHub Quality and Pages workflows; production smoke verification.
- **Supersedes:** The open P0 entries for 5.3, 5.4, and 4.4 in the UI backlog.

---

## DEC-044 — Pre-Phase-09 UI fix-list closure contracts

- **Date:** 2026-08-08
- **Status:** Approved
- **Owner:** User
- **Related phase:** Cross-cutting closure of Phases 02, 05, 06, 07, and 08 before Phase 09
- **Context:** The user required every item in `docs/agent/UI_FIX_BACKLOG.md` to be resolved before Phase 09 and explicitly authorized implementation of the named Home-header and non-Home-surface changes despite conflicts with earlier design decisions. The same fix list adds Saved and Benefits access, a reviewed long-surah page structure, Friday contribution feedback, and optional counter sound. These choices need explicit boundaries so a visual fix cannot become a content, persistence, or accessibility regression.
- **Options considered:** Defer the conflicting items to their original phases; implement the entire list as unconstrained visual overrides; implement the named supersessions while preserving all unaffected content, state, offline, and accessibility contracts.
- **Decision:** Implement the named supersessions with the following limits:
  - **Home utility header:** compact Home uses at most two rows: date on the first row, current time and prayer context on the second, with streak above the palm status. This replaces only the prior Figma-derived utility-header structure; the contextual primary action, contained hero imagery, reviewed routines, and quiet-progress contracts remain unchanged.
  - **Non-Home surfaces:** decorative photography remains Home-only. Non-Home screen backgrounds may use one very low-opacity, tonal noise texture behind content. The texture is removed in high-contrast mode, reduced-transparency mode, and `prefers-reduced-transparency`; devotional and functional cards remain opaque. This is a page-background exception, not permission to restore glassmorphism or texture Quran/zikr reading surfaces.
  - **Library and Saved:** keep the Collections/Saved filter as a first-class tab group and place it beside search when desktop space permits. Home gains a saved-item preview and a route to the existing full Saved library; it does not replace or fork the Saved source of truth, IDs, persistence, merge, or sync behavior.
  - **Mushaf pagination:** page numbers and ayah ranges are reviewed structural metadata from an identified authoritative Madani Mushaf pagination source. They may split only the existing exact Quran string at existing ayah markers. Concatenating rendered page segments must reproduce `arabicText` byte-for-byte; this work authorizes no Quran wording, spelling, diacritic, verse-marker, translation, attribution, or repetition-count change. Multi-page metadata, not `isSurah` alone or text length, defines long-surah interaction.
  - **Friday dua contribution:** completing a comprehensive dua through the session opened from Friday Mode contributes its stable ID to a device-local set for the current ISO week. That Friday-origin flow reads the weekly presentation set in Category and Reader while the existing lifetime completed collection and synchronized snapshot remain separate. Ordinary Library comprehensive-dua sessions keep their existing completion semantics; no new AppState or remote-sync field is introduced.
  - **Counter click feedback:** Reader and custom counter share one restrained optional click generated with the platform Web Audio API. The enabled preference and easy on/off control are device-local; unsupported or blocked audio must fail silently and never block counting. No audio asset, remote call, runtime dependency, or synchronized preference is added.
  - **Benefits:** Home links to a dedicated Benefits screen assembled only from existing reviewed `benefit`, localized benefit, and source fields. WhatsApp sharing is an explicit per-item action. No new virtue, promise, religious interpretation, or uncited educational claim is introduced by this feature.
- **Why:** These boundaries satisfy the user-approved UI corrections while preserving the repository's Arabic-first, offline, content-integrity, accessibility, and data-normalization contracts.
- **Consequences:** The Home header and non-Home page background intentionally differ from the earlier Figma/plain-background result. Saved data and lifetime completion state retain their existing persistence and sync semantics. Weekly Friday contribution and counter-sound preference remain narrow, namespaced, device-local state. Long-surah behavior applies only to content with reviewed multi-page metadata.
- **Files/contracts to update:** `docs/CONTENT_AUTHORING.md`, `docs/agent/UI_FIX_BACKLOG.md`, pre-Phase-09 release evidence, Home/Library/Reader/Friday/Benefits/counter screens and tests, Friday progress utilities, Mushaf metadata/types, i18n, and semantic theme CSS.
- **Tests/evidence required:** Content invariance and page-boundary tests; Home two-row and Friday-background tests; Library search/label/RTL tests; long-vs-short-surah interaction tests; Saved and Benefits navigation tests; weekly Friday progress tests; sound persistence/fallback tests; contrast, keyboard, touch-target, responsive, full `pnpm check`, full `pnpm test:e2e`, Pages build, CI/deployment, and production smoke evidence.
- **Supersedes:** The utility-header structure in DEC-028/DEC-029 and DEC-026's consequence that non-Home screens render on a completely flat `--background`. DEC-026's Home-only photography rule remains authoritative. DEC-003/DEC-007 remain authoritative for opaque functional and devotional surfaces; this decision adds only the bounded page-background texture exception described above.

---

## DEC-045 — Benefits screen uses a dedicated evidence catalogue

- **Date:** 2026-08-08
- **Status:** Approved
- **Owner:** User (provided the conservative source review and explicitly requested removal of non-Qur’an/non-hadith cards)
- **Related scope:** Pre-Phase-09 Benefits content correction
- **Context:** DEC-044 assembled the Benefits screen by scraping every reviewed `benefit` field in the app. Those fields include contextual editorial summaries, so generic statements appeared as if they were standalone religious benefits. The user supplied a source-led review prioritizing the Qur’an, Sahih al-Bukhari, Sahih Muslim, and explicitly authenticated reports.
- **Decision:** The Benefits screen now uses a dedicated bilingual catalogue in this order: seven Qur’anic evidence entries, 21 authenticated hadith entries, and exactly 30 concise benefits directly mapped to their hadith evidence IDs. The UI groups the material with accessible tabs and subgroups, keeps sources visible and linked, and batches lists over 20 items. General collection `benefit` fields are no longer a Benefits-screen data source.
- **Content boundary:** A derived card may restate or separate promises explicitly contained in its linked hadith, but may not create a reward, count, timing, protection claim, or interpretation. Qur’anic excerpts remain source-linked and are not represented as full verses when excerpted.
- **Review evidence:** User-supplied research dated 2026-08-08; implementation cross-check against the linked Quran.com and Dorar al-Saniyyah records; invariant tests enforce group sizes, source domains, stable evidence links, and the removal of the reported generic cards.
- **Tests/evidence required:** Catalogue invariant tests; bilingual component tests; WhatsApp source-preservation test; desktop/mobile browser test; mandatory local release gate; green GitHub Quality and Pages workflows; production smoke verification.
- **Supersedes:** DEC-044’s Benefits data-source rule. DEC-044 remains authoritative for the route, Home entry, sharing action, and all unrelated pre-Phase-09 contracts.

---

## DEC-046 — Bilingual user-facing release highlights in the update notice

- **Date:** 2026-08-09
- **Status:** Approved
- **Owner:** User
- **Related scope:** Narrow update-notice improvement; Phase 10 system-state behavior without starting the full phase
- **Context:** The PWA update notice only said that improvements were available. Users could not tell what mattered to them before choosing whether to refresh. The notice is rendered by the older client while a newer service worker waits, so notes compiled into the React bundle would describe the wrong release.
- **Decision:** Every deployment maintains `public/release-notes.json` with the 3–5 most important user-facing changes in simple Arabic and English. The waiting-update flow fetches the deployed file without cache, validates both language lists, and renders the selected language as a semantic bullet list. Invalid or unavailable notes use the existing generic localized message. Refresh and Later remain explicit user choices.
- **Why:** A small same-origin manifest keeps the old client informed about the new deployment without a dependency, persisted state, polling, or automatic reload.
- **Consequences:** Release maintenance must update both language lists before each deployment. The first deployment of this mechanism cannot retrofit detailed notes into clients running code from before the mechanism existed; subsequent updates use the deployed manifest.
- **Files/contracts to update:** `public/release-notes.json`, `src/app/releaseNotes.ts`, `PwaNotice.tsx`, `App.tsx`, README maintenance workflow, and PWA architecture documentation.
- **Tests/evidence required:** Manifest validation tests, bilingual browser coverage, mandatory local release gate, green GitHub Quality and Pages workflows, and production smoke verification.
- **Supersedes:** None

---

## DEC-047 — Evidence-led Reader refinement for desktop and tablet

- **Date:** 2026-08-09
- **Status:** Approved
- **Owner:** User
- **Related scope:** Narrow Phase 07 follow-up before Phase 09
- **Context:** Two proposed Reader visuals showed useful ideas for reading focus, progress prominence, and control proximity, but also conflicted with established contracts through excessive empty canvas, detached edge navigation, duplicated progress, alternate icons, and a reduced counter treatment. The user explicitly requested selective adoption rather than literal implementation.
- **Decision:** Preserve the existing Untitled icons, every Reader action, the 184px counter, the 600px reading measure, the ≥1200px hero/card boundary, and all content/session behavior. Reposition the persistent keyboard guide from the bottom action area to the session-progress area: beneath progress inside the desktop hero and beneath progress above the tablet reading region. Keep narrow-screen actions below the counter and center the tablet action row. Product labels for the guide move into bilingual i18n.
- **Why:** Readers see the available keyboard controls before beginning, while the counter and primary actions retain a calmer, less crowded finish. The change takes the references' hierarchy benefit without importing their weaker spacing, duplicate status, or unapproved visual language.
- **Consequences:** Desktop hero height increases slightly; the reading card gains that space back by removing the old shortcut footer row. Tablet actions retain the same controls and semantics but align around the reading axis. Compact layouts remain unchanged because the keyboard guide stays hidden below the medium breakpoint.
- **Files/contracts to update:** `ReaderScreen.tsx`, Reader i18n, `docs/DESIGN_SYSTEM.md`, responsive Reader tests, and release highlights.
- **Tests/evidence required:** Desktop/tablet browser screenshots; geometry assertions for guide placement, tablet action centering, fixed counter size, full local release gate, green Quality and Pages workflows, and production smoke verification.
- **Supersedes:** Only the keyboard-guide position described by the earlier wide-desktop Reader implementation; all other Reader contracts remain authoritative.

---

## DEC-048 — Shared rectangular counter and simplified Reader card

- **Date:** 2026-08-09
- **Status:** Approved
- **Owner:** User
- **Related scope:** Narrow Phase 07 follow-up before Phase 09
- **Context:** The approved visual review found the circular counter, duplicate position strip, bottom navigation arrows, and hero-level shortcut guide unnecessarily consumed or fragmented the reading layout.
- **Decision:** Use one shared 220×76px rectangular counter with a bottom progress track in Reader and Custom Counter. Remove the desktop "Zikr {index} of {total}" strip. On tablet and desktop, place Previous/Next at the card's logical side edges and vertical midpoint. Place keyboard guidance below the counter with at least 20px clearance; compact layouts keep navigation beside the counter and hide keyboard guidance.
- **Why:** This keeps the zikr primary, uses less vertical space, and makes navigation spatially predictable without adding controls or changing content.
- **Consequences:** The Reader no longer measures content to switch between circular and compact counter variants. DEC-043's fixed circular geometry and DEC-047's shortcut placement are superseded; counting, completion, keyboard, accessibility, and session behavior remain unchanged.
- **Files/contracts to update:** Shared counter component/styles, Reader composition, Custom Counter, Reader tests, design-system contract, release notes, and phase evidence.
- **Tests/evidence required:** Focused Reader/Custom Counter unit and browser coverage, desktop/tablet visual review, and the normal release gate once before publication.
- **Supersedes:** DEC-043 counter geometry and DEC-047 keyboard-guide placement.

---

## DEC-049 — "Clear local data" sweeps every app-owned storage namespace

- **Date:** 2026-08-09
- **Status:** Approved (2026-08-10 — user approved clearing offline audio too, "if it's recommended by UX and code best practices").
- **Owner:** User (storage sweep raised by Claude; the offline-audio question answered directly).
- **Related scope:** Cross-cutting robustness pass before Phase 09
- **Context:** `clearStoredAppData` cleared a hand-maintained list of six named keys plus an `azkarapp.friday-` prefix sweep. The list had fallen behind the code: **search history (`azkarapp_recent_searches_*`), cached prayer times (`azkarapp.prayer_times_cache.*`), the cached timezone (`azkarapp.prayer_time_zone.*`), the last sync stamp, and audio preferences all survived it.** Search history and location-derived caches outliving a "delete my local data" action is the part that matters — the app ships an account-deletion page and this same function runs after account deletion.
- **Options considered:** Keep the named list and append the five missing keys; sweep by owned prefix so the function cannot fall behind again.
- **Decision:** Sweep by prefix over the three namespaces the app actually writes under — `azkarapp.`, `azkarapp_`, and `azkar.audio-preferences`. Unrelated origin storage is still untouched, which an existing assertion continues to guard.
- **One key is deliberately excluded, and this is the part worth review.** `azkar.audio-downloads.v1` is the **only** index of which URLs live in the `azkar-audio-v*` Cache API bucket. Deleting it without the cache entries would strand those bytes — potentially hundreds of MB — with nothing able to find or remove them. Clearing it properly means awaiting `removeDownloadedAudio()`, which would make this sync function async and change both call sites. That is a larger change than a robustness fix should make unreviewed, so the exclusion is documented in the code and recorded here as the open question.
- **Consequences:** "Clear local data" and post-account-deletion cleanup now also remove search history, prayer-time and timezone caches, the sync stamp, audio preferences, and — per the 2026-08-10 resolution below — downloaded offline audio. No persisted state shape, merge boundary, or remote-sync contract changes; this only widens what the destructive action removes.
- **Files/contracts to update:** `src/app/state.ts`, `src/app/state.test.ts`.
- **Tests/evidence required:** The existing clear-data test now asserts all 13 owned keys are removed, that unrelated origin storage survives, and that the audio-download registry is deliberately retained. Verified by narrowing the prefix list and confirming the test fails naming `azkarapp.state.v1`. Full `pnpm check` green.
- **Resolution of the open question (2026-08-10):** yes — downloaded offline audio is now cleared with local data, and it is the correct behaviour on both counts. **UX:** "Erase all local Azkar data on this device" that silently leaves hundreds of MB of cached audio behind does not match its own promise, and offline audio is the largest thing the app stores. **Code:** the two halves (Cache API bytes and the `azkar.audio-downloads.v1` index) must be removed together or not at all.
- **Implemented at the caller, not in `state.ts`.** A new `clearAllLocalData()` in `hooks/useSettingsHandlers.ts` awaits a dynamically-imported `removeDownloadedAudio()` — which removes cache entries and empties the registry together — and only then calls `clearStoredAppData()`. Both destructive paths use it: "Erase Local Data" and post-account-deletion cleanup.
- **Why the caller and not `state.ts`:** `state.ts` is the persistence and normalization boundary; importing the audio module there would pull the Cache API and the audio catalogue into it. `main.tsx` already reaches that module through a dynamic import, so this matches the established pattern and keeps it out of the settings bundle.
- **`azkar.audio-downloads.v1` stays out of `OWNED_STORAGE_PREFIXES`,** now for a stronger reason than before: the ordering guarantee. If the Cache API step ever fails, the registry must survive so the bytes remain findable. Sweeping it from `state.ts` as well would silently break that. The comment there says so.
- **The audio step cannot block the local clear.** It is wrapped so an unsupported or blocked Cache API still leaves the user able to erase everything else — asserted by a test, alongside one proving the audio removal is awaited _before_ storage is cleared.
- **2026-09-11 dependency-owned storage addendum:** prefix sweeping only stays complete for namespaces the application knows about. Supabase writes `sb-*` session tokens and the audio-review tool writes `azkar.audio-content-review.*`; both now belong to full erasure. Full erasure attempts remote sign-out but still removes the local token if offline. Ordinary account sign-out uses a narrower private-cache sweep so search/location remnants go while device preferences and downloads stay.
- **Supersedes:** None

---

## DEC-050 — Phase 09 settings IA and control semantics

- **Date:** 2026-08-10
- **Status:** Approved
- **Owner:** User (approved each open question, delegating the specifics: "merge or separate depending on best UX practices you decide", "you can keep and do whatever necessary", "follow best practices on screen reader", "follow best practices").
- **Related phase:** Phase 09 (clears its Step 2 approval gate)
- **Context:** The Step 1 analysis in `docs/agent/evidence/phase-09/PHASE_09_STEP_1_ANALYSIS.md` found five open questions and three defects against the phase's own acceptance criteria.

### Decisions

- **(a) Merged the two rows that opened the same panel.** "Prayer Times & Location" and "Notifications" were two labels with two different values both calling `onNav("notifications")`. One row, one destination is the principle; two labels pointing at one screen is precisely the ambiguous-chevron problem AGENTS.md §7 names. The single row is "Prayer Times & Reminders", naming both concerns so either intent finds it by text, with the location pin as its icon since the value is a place.
- **(b) Kept the sidebar theme and language controls,** re-affirming DEC-027 rather than applying the phase's blanket prohibition. Fixed the contradiction inside the language control instead: it labelled itself with the **target** language ("English") beside a badge showing the **current** one ("AR") — two opposite mental models in one control. It is now label + current value, matching the theme button directly beneath it and every settings row in the app.
- **(c) Screen-reader support is help text, not a row.** It was already a non-interactive `<div>` (`SettingsRowItem` renders a plain div without `onPress`), so this was never a semantics bug — it was an affordance bug: identical anatomy to the working toggles above it. It now reads as a short note. Screen reader support is not something a user switches on, so it should not look switchable.
- **(d) Calendar system moved from Accessibility to Preferences, beside Language.** It is a locale preference, not an accessibility aid, and it sat under a "Visual" label inside the Accessibility panel. It now uses the same `SegmentedControl` as Language, which also gives it the radiogroup semantics and the DEC-013 focus ring its hand-rolled radio items lacked. **Presentation move only** — the persisted `calendarType` field, its normalization and its default are untouched.
- **(d, cont.) The prayer-times row shows a real unset state.** It rendered `locationSettings?.cityName || "Cairo"`, presenting a fallback as though the user had configured it. It now shows the configured city or an explicit "Not set".

### Also fixed, no approval needed

- **Colour-blind support had the wrong control semantics.** Four plain buttons carrying `aria-pressed` inside a bare `<div aria-label=…>`. `aria-pressed` models an independent toggle, so a screen reader announced four unrelated on/off controls rather than one single-choice group, and a label on a roleless div is ignored outright. Now a Radix `RadioGroup`, matching Text size in the same panel. Same defect class as the Home header fix earlier in this series.

### Consequences

- Two e2e specs referenced the old row label and were updated — the DEC-022/DEC-027 selector-drift class, which has now failed loudly rather than silently three times running. That is the pattern working.
- `AccessibilityPanel` loses its `calendarType`/`onCalendarTypeChange` props; `SettingsRootPanel` gains them.
- Inline bilingual strings in every touched file moved into the i18n bundle, so `parity.test.ts` now covers them.

- **Files/contracts to update:** `SettingsRootPanel.tsx`, `AccessibilityPanel.tsx`, `SettingsScreen.tsx`, `LayoutShells.tsx`, i18n bundles, `e2e/settings-experience.spec.ts`, `e2e/manual-checklist.spec.ts`.
- **Tests/evidence required:** New `AccessibilityPanel.test.tsx` (4 tests) covering the radio-group semantics, the calendar's absence, and the screen-reader note not being a control. Full `pnpm check` and `pnpm test:e2e`.
- **Not done:** language and RTL remain on separate screens (analysis §4.5). `forceRtl` is a reading-direction override rather than a locale choice, and moving it was not approved.
- **Supersedes:** Re-affirms DEC-027 on the sidebar controls; supersedes the calendar's placement in the Accessibility panel.

---

## DEC-051 — Home prayer, Friday, and Saved-card refinement

- **Date:** 2026-08-11
- **Status:** Approved
- **Owner:** User (approved all four open decisions and said “go ahead”).
- **Related phase:** Phase 05 Home follow-up
- **Context:** The Home audit found that the prayer line prioritised the device clock over the actionable prayer schedule, the Friday feature had the same visual weight all week, and Saved quick access lacked robust loading/error feedback and clear empty-state routing. The cards also used inconsistent surface anatomy and several nested decorative treatments.

### Decisions

- **Prayer card:** Show the actual next prayer, its scheduled local time, and the live countdown inside the primary routine card. Remove the unrelated device clock. Keep the existing prayer calculation and location contracts unchanged.
- **Friday card:** Show the expanded Friday experience from Thursday Maghrib until Friday Maghrib, using the existing calculated Maghrib time and user location. Outside that window, show a compact entry. A development-only preview control may expose the expanded state for QA; no test switch ships in production.
- **Saved order:** Preserve the existing stable catalogue order. Do not add reordering, a new persisted field, or a synchronization migration.
- **Friday content:** Surface one already-reviewed benefit first and place the remaining existing virtues behind progressive disclosure. Do not invent or reinterpret devotional claims or sources.

### Consequences

- The primary routine card receives clearer prayer hierarchy, wrapping at narrow widths, a concise mode explanation, and a CTA that communicates remaining work when resuming.
- Saved quick access uses the shared card surface, announces its count and asynchronous state, distinguishes item sources visually and in accessible names, and sends an empty library to Collections rather than an empty Saved tab.
- The Friday feature uses one responsive component with compact and expanded variants, semantic disclosure, a non-emoji repository icon, and state-aware entry copy without fabricating precise reading progress.
- Presentation is extracted into focused Home card components. No runtime dependency, prayer-domain change, reviewed-content edit, or persisted-state change is introduced.

- **Files/contracts to update:** Home composition/components, bilingual i18n, Home tests, responsive browser coverage, design-system documentation, and Phase 05 evidence.
- **Tests/evidence required:** Focused unit/render tests for prayer presentation, Friday boundary logic and variants, Saved accessibility/loading/error states; `pnpm check`; Home browser coverage including narrow layout and axe; screenshots at phone, tablet, and desktop sizes.
- **Supersedes:** Only the earlier always-expanded Friday-card presentation and the device-clock treatment within the Home prayer line.

---

## DEC-052 - Responsive Wird, post-prayer context, and companion depth

- **Date:** 2026-08-11
- **Status:** Approved
- **Owner:** User
- **Related scope:** Focused Phase 05 Home, Friday, and Custom Counter follow-up
- **Context:** The user identified a reversed Arabic Wird arrangement, mobile cards too narrow for reliable reading, a routine card returning after completion, a fixed dark after-prayer surface, and a narrow masbaha entry and screen on wide devices. The Friday Home and companion screens also concealed too much of their already-reviewed contextual information.
- **Decision:** Keep Morning, Evening, and Before Sleep in a stable source and DOM order; use direction-aware CSS placement rather than reversing arrays. Use full-width Wird rows on compact screens and three columns from tablet width. The post-prayer tracker owns next-prayer name, calculated time, and countdown, and uses semantic theme tokens with explicit active/completed icons. A completed featured collection shows the existing short completion acknowledgement and then keeps its routine card hidden. The Home masbaha entry fills the available content width; the dedicated Custom Counter expands only at tablet and desktop widths, leaving Reader geometry unchanged. Friday uses existing reviewed virtue and source copy only: brief disclosure on mobile and direct tablet/desktop presentation.
- **Why:** This improves recognition, reading space, visual continuity across themes, and wide-screen ergonomics without new state, new content claims, prayer-domain changes, or a new dependency.
- **Consequences:** Home and Counter responsive assertions change. The existing Custom Counter is no longer visually identical to the Reader at wide breakpoints, but both retain the same accessible button semantics, progress outline, keyboard support, and compact-screen geometry.
- **Files/contracts to update:** Home, Progress, Friday, Counter, semantic theme styles, responsive tests, and the design-system contract.
- **Tests/evidence required:** Focused Home, Friday, Counter, and Wird tests; narrow/tablet/desktop browser geometry; full local release gate; green GitHub Pages workflow and production SHA smoke verification.
- **Supersedes:** The shared wide-screen Custom Counter geometry in DEC-048 and the next-prayer placement decision in DEC-051. Reader geometry, prayer calculation, and reviewed content contracts remain unchanged.

---

## DEC-053 - Focal Home imagery, prayer-state anatomy, and shared counting feedback

- **Date:** 2026-08-11
- **Status:** Approved
- **Owner:** User
- **Related scope:** Focused Phase 05/07 Home, Reader, Custom Counter, and Friday Salawat follow-up
- **Context:** The user identified a responsive gap above the Home hero, subject loss under image cropping, crowded Wird labels, a detached prayer-time strip, inconsistent Masbaha inputs, a missing arbitrary Salawat target, and a useful ripple that was isolated to one counter flow.
- **Decision:** Home begins flush at the screen edge and uses category-specific compact/wide focal points. A finite decorative particle drift may appear over Home imagery, but never loops and is removed for reduced motion, reduced transparency, and high contrast. The post-prayer rail keeps each calculated time inside its prayer card and differentiates completed, current, next, earlier, and upcoming states through localized text plus repository icons. Counter targets use labelled form semantics and 44px controls; compact targets wrap instead of clipping. The authentic-zikr selector remains a dialog, adds a labelled benefit-aware search, and shows concise zikr-plus-reviewed-benefit choices. Remove Custom Counter Undo and keep Reset as its single secondary action. Friday Salawat defaults to 100, accepts any validated target from 1 to 100,000, and reuses the target picker. The one-shot counter ripple becomes shared across Reader, Custom Counter, and Salawat and is disabled by reduced motion.
- **Why:** These changes preserve devotional focus while improving subject visibility, state recognition, touch ergonomics, form predictability, and responsive use without a dependency or religious-content change.
- **Consequences:** Custom Counter is intentionally larger than Reader at wide breakpoints. Friday target persistence now accepts validated integers rather than three literal values. Existing out-of-range persisted values are clamped safely. Hero particles are decorative and never announced. Prayer calculations, reviewed benefits, zikr text, repetition data, and offline behavior are unchanged.
- **Files/contracts to update:** Home/background components, post-prayer cards, shared counter styles, Reader, Custom Counter and zikr library sheet, Friday Salawat and persistence, shared Select geometry, i18n, motion/design documentation, tests, and release highlights.
- **Tests/evidence required:** Focused component/persistence tests; 320px large-text, phone, tablet, and desktop live-browser checks; reduced-motion verification; full local release gate; green Quality and Pages workflows; production metadata and smoke verification.
- **Supersedes:** DEC-052's detached next-prayer presentation and its earlier Custom Counter desktop size. All prayer calculation, reviewed-content, Reader full-surah, and persistence-merge contracts remain authoritative.

---

## DEC-054 — Phase 10 system-state recovery and transient connectivity feedback

- **Date:** 2026-08-12
- **Status:** Approved
- **Owner:** User (approved both open decisions: “A and A”).
- **Related phase:** Phase 10
- **Context:** The Phase 10 inventory found silent lazy-content failures, automatic reload recovery, persistent offline clutter, raw remote errors, incomplete permission guidance, and async actions without consistent busy, success, cancellation, or failure feedback.
- **Decision A — connectivity:** Announce and show the complete offline explanation when connectivity changes, then collapse it after five seconds to a compact, user-expandable indicator. Briefly confirm reconnection. Core reading and progress remain available, and account-sync failures can be retried or dismissed without clearing their underlying Settings state.
- **Decision A — content loading:** Never reload automatically after a screen or collection chunk fails. Show a focused recovery state with **Try again** and **Go to Azkar** while preserving local progress. Offer **Refresh app** only after the explicit retry also fails.
- **Supporting decisions:** Static empty states are not live regions. Blocking failures move focus to their recovery heading; non-blocking action outcomes use narrowly scoped polite status or assertive alert messages. Backend error text is never presented directly. PWA updates remain user-controlled, permission denial includes browser-settings guidance, and duplicate async actions are disabled while pending.
- **Consequences:** No persistence schema, sync merge rule, religious content, router, or runtime dependency changes. The hand-written `AppErrorBoundary` remains the last resort for true application crashes; recoverable chunk failures no longer depend on it.
- **Tests/evidence required:** Focused state/retry/permission tests, `pnpm check`, full Playwright, offline/reconnect and denied-permission manual checks, Pages workflow success, and production SHA smoke verification.
- **Supersedes:** The automatic one-time lazy-route reload behavior only. Existing offline-first, update-consent, and local-state ownership contracts remain authoritative.

---

## DEC-055 — Phase 11 responsive/i18n matrix and deterministic browser gate

- **Date:** 2026-08-12
- **Status:** Approved
- **Owner:** User (approved the recommended next decision and instructed the agent to complete Phase 11).
- **Related phase:** Phase 11
- **Context:** The pre-change responsive run passed all 13 desktop assertions, then the Vite HMR server exited and 26 mobile/tablet checks failed with `ERR_CONNECTION_REFUSED`. Static review also found desktop Progress capped at 44rem, new inline Arabic/English JSX copy, repeated `aria-label` use on roleless containers, and routine evidence capture rewriting tracked screenshots during ordinary test runs.
- **Decision:** Run Playwright against one built Vite preview on an isolated strict port, with no hidden CI retries and failure traces retained. Ordinary evidence tests write under Playwright output; committed screenshots change only when `EVIDENCE_DIR` is explicit. Enforce local ESLint rules against inline bilingual conditional copy and roleless `aria-label`, while preserving the documented crash-boundary exception. Complete the current i18n cleanup and widen Progress views at desktop widths without reducing compact text size, reversing semantic order, or changing reviewed content.
- **Responsive contract:** Validate Arabic and English across 320px, 390px, tablet, desktop, 200% zoom equivalence, large app text, short landscape, and both directions. Preserve logical navigation order, mixed-direction isolation, safe-area shell padding, and one reachable navigation variant.
- **Consequences:** E2E startup includes one production build but removes HMR/on-demand-transform contention. A real application failure is no longer silently retried in CI. Progress uses available desktop space while compact and Home-specific reading measures remain bounded. No persistence, prayer calculation, reviewed content, runtime dependency, or route contract changes.
- **Tests/evidence required:** Unit tests for both lint rules; targeted responsive and i18n tests; full `pnpm check`; full retry-free Playwright matrix; Pages build; deliberate compact/tablet/desktop evidence refresh; green Pages workflow and production SHA smoke verification.
- **Supersedes:** The dev-server and implicit-current-screenshot defaults in the test harness only.

---

## DEC-056 — Pre-Phase-12 reproducible toolchain and dependency quarantine

- **Date:** 2026-08-13
- **Status:** Approved
- **Owner:** User (approved all recommended tooling-hardening actions before Phase 12).
- **Related scope:** Pre-Phase-12 release and supply-chain reliability
- **Context:** A fresh local gate was blocked before tests because `@testing-library/user-event@14.6.4` entered the lockfile one day after publication while the repository requires a seven-day package quarantine. The repository also declared pnpm 9.15.0, the Codex runtime used pnpm 11.19.0, and the existing pre-push hook did not run the frozen install, browser suite, or Pages build required by `AGENTS.md`.
- **Decision:** Pin pnpm 11.19.0 in one package metadata source and make local verification and GitHub Actions enforce it. Preserve Node 24 as the supported local major and `.nvmrc` as CI's exact patch source. Pin `@testing-library/user-event` to eligible 14.6.3, preserve the seven-day quarantine with no exception, and require frozen install, quality, full browser, and Pages gates before push. The frozen install activates the tracked hook through `core.hooksPath`. Quality runs on pull requests and direct `main` pushes and additionally runs the production dependency audit. Local and CI Playwright projects use the same pinned browser revisions instead of requiring a separate local Chrome channel. Local runs use two workers to avoid page crashes under sustained Windows desktop load; CI retains three workers. Retries remain disabled everywhere.
- **Consequences:** Dependency adoption can intentionally lag a newly published release by seven days. Local pushes take longer but now match the documented release gate. No runtime dependency, application behavior, persistence, religious content, or deployment topology changes.
- **Tests/evidence required:** Toolchain-verifier unit tests; pinned-toolchain check; frozen install; `pnpm check`; `pnpm test:e2e`; `pnpm build:pages`; `pnpm audit:prod`; green Quality and Pages workflows; production SHA smoke verification.

---

## DEC-057 — Phase 12 semantic remediation and one-line mobile headings

- **Date:** 2026-08-13
- **Status:** Approved
- **Owner:** User (approved the Phase 12 plan and explicitly required phone headings to remain visible, contained, and on one line).
- **Related phase:** Phase 12
- **Context:** The audit found skipped Progress heading levels, an unannounced in-place Library filter, duplicate same-name Benefit headings, mismatched Reader counter instructions, and ambiguous two-pane Settings headings. The user identified the OnePlus Nord 4 as the representative physical Android device and required that semantic remediation must not produce oversized or two-line phone headings.
- **Decision:** Correct semantic heading levels without increasing visual typography. Keep primary phone headings on one line, at or below 20 CSS px in the asserted phone profiles, with truncation only as a last-resort overflow safeguard. Validate 320px, 390px, and a 412×924 representative OnePlus Nord 4 CSS viewport; include Arabic at the OnePlus size. Add polite localized collection-filter announcements, one authoritative Benefit dialog heading, consistent Reader instructions, and a uniquely named Accessibility detail heading. Preserve all other Settings accessible names.
- **Manual evidence:** Automated emulation does not certify TalkBack speech or physical cutout behavior. Those rows remain pending until tested on the real OnePlus Nord 4.
- **Consequences:** Progress visual styling stays materially unchanged except the Week view uses 16 CSS px at the narrowest phone width to keep the complete English label visible. No content, persistence, prayer, route, dependency, or synchronization contract changes.
- **Tests/evidence required:** Focused unit tests, heading/live-region/dialog/Reader browser regressions, one-line English and Arabic viewport checks, `pnpm check`, retry-free full Playwright, Pages build, green workflows, production SHA verification, and dated real TalkBack/cutout evidence before Phase 12 is declared complete.

---

## DEC-058 — Bounded desktop pre-app and zikr-overview measures

- **Date:** 2026-08-13
- **Status:** Approved
- **Owner:** User (explicitly requested implementation and release)
- **Related scope:** Focused Phase 11 responsive follow-up before Phase 13
- **Context:** Desktop onboarding and authentication rendered controls across the entire main area and used flexible spacers to pin primary actions to the viewport bottom. Because the navigation element was hidden without collapsing its grid column, pre-app content was also offset from the viewport center. Zikr collection overviews had no desktop content measure.
- **Decision:** Collapse the rail/sidebar grid column whenever app navigation is absent. Use the existing `--content-form` 40rem measure for all pre-app interactive flows and the complete zikr overview. Preserve compact-phone bottom action placement where it supports reachability, but from the expanded desktop tier group actions with their related controls. Center short pre-app compositions only when viewport height is sufficient; otherwise top-align and scroll. Keep welcome artwork height-responsive rather than fixed.
- **Consequences:** Language, welcome, sign-in, email verification, profile completion, and category overview screens no longer stretch across wide desktops. Mobile remains fluid. No route, persistence, authentication, religious content, dependency, or reader-measure contract changes.
- **Tests/evidence required:** Desktop 40rem cap and centering assertions, short-height Continue visibility and spacing assertions, mobile category-fluidity and overflow checks, full responsive browser matrix, required local release gates, green GitHub workflows, and production SHA verification.

---

## DEC-059 — Apparent Home imagery and prayer-specific post-prayer flows

- **Date:** 2026-08-14
- **Status:** Approved
- **Owner:** User (explicit implementation request)
- **Related scope:** Home responsive follow-up, category controls, and reviewed after-prayer content model
- **Context:** Home imagery was obscured by stacked image-wide scrims, the utility header read as a colored bar, desktop Wird cards did not clearly consume their available grid width, and the shared after-prayer collection mixed universal and timing-specific items even though Home already presented five independent prayer trackers.
- **Decision:** Remove the Home header fill/border/shadow and increase the palm mark stroke. Display Home, Benefits, and Friday images without full-card color or gradient overlays, while placing functional copy on localized contrast surfaces. Keep the three Home Wird cards fluid: full-width rows on compact screens and three equal columns at larger breakpoints. Replace the category overview's full-width routine-mode segment with a compact radio dropdown in the action row. Build five post-prayer flows from one reviewed shared sequence plus source-established additions: Fajr adds the tenfold tahlil and beneficial-knowledge supplication; Maghrib adds the tenfold tahlil; Dhuhr, Asr, and Isha use the shared sequence. Add the three protecting surahs once after every prescribed prayer. Continue excluding the disputed seven-times protection card under the repository's conservative al-Albani-based review rule. Store completion with the existing prayer prefix so Home and Progress update independently.
- **Content corrections:** Use the exact `Allahumma a'inni...` wording in Abu Dawud 1522; record Tirmidhi 3233 as Hasan (Darussalam); preserve exact reviewed Qur'an text through canonical `QURAN_PASSAGES` records.
- **Consequences:** Fajr has 16 complete-mode items, Maghrib 15, and Dhuhr/Asr/Isha 14. The generic Library collection remains a complete reference view; prayer cards are the prescribed timing-aware entry points. No persistence migration or runtime dependency is introduced.
- **Tests/evidence required:** Content invariants for all five flows, isolated prayer-ledger completion, compact dropdown interaction, Home prayer routing, English OnePlus-class mobile and 1440px desktop visual checks, full local release gates, green Quality and Pages workflows, and production smoke verification.

---

## DEC-060 — Text-free Home artwork, unobstructed time scenes, and compact prayer carousel

- **Date:** 2026-08-14
- **Status:** Approved
- **Owner:** User (explicit implementation and release request)
- **Related scope:** Home imagery and compact-screen content order
- **Context:** Removing the hero scrim was insufficient because the time-of-day photograph still spanned the complete tall hero; its horizon and mosque remained behind opaque routine cards while compact users saw mostly empty sky. The Benefits and Friday raster assets also contained baked-in text, and five vertically stacked post-prayer cards delayed access to the Masbaha.
- **Decision:** Give the time-of-day photograph a dedicated responsive scene band before the routine cards. Render it at full opacity with no gradient, tint, particle, or decorative layer above it. Replace the two text-bearing feature images with text-free artwork and keep all visible copy in semantic HTML. Present the five post-prayer cards as a horizontal snap carousel below 640px, retain the grid from 640px upward, and place the Masbaha immediately after the post-prayer group in DOM and visual order.
- **Consequences:** Compact users see the image subject directly, can scan prayer states without a long vertical stack, and reach the Masbaha sooner. The carousel preserves button semantics and prayer-specific routing. The source JPGs containing embedded text are removed; the new PNG artwork remains recoverable from repository history after release. No reviewed content, persistence, prayer calculation, route, dependency, or synchronization contract changes.
- **Tests/evidence required:** Component assertions for the absence of overlay layers and the carousel/order contract; OnePlus-class visual checks for the visible image band, next-card cue, no horizontal page overflow, and Masbaha order; asset-load checks; complete local release gates; green Quality and Pages workflows; and production SHA verification.

---

## DEC-061 — Calendar-safe progress and integrated devotional surfaces

- **Date:** 2026-08-14
- **Status:** Approved
- **Owner:** User (explicit implementation and release request)
- **Related scope:** Pre-Phase-13 UX, accessibility, imagery, Reader, Benefits, and Progress correction
- **Context:** The Progress navigator displayed Hijri labels while month and year statistics still used Gregorian indexes, allowing activity to appear under the wrong Hijri month. Home's previous dedicated image band separated the routine cards from the scene against the user's intended composition. Benefits exposed hadith evidence and its derived summaries as separate filters. Reader progress, title, navigation, counter geometry, overflow menu, and reference sheet needed a consistent compact hierarchy.
- **Decision:** Keep completion storage on stable local Gregorian day keys, but construct actual Umm al-Qura month/year date ranges before filtering or presenting Hijri statistics. Every Progress view shares the same normalized completion index and configured devotional-day boundary; Progress surfaces are opaque and the duplicate Settings entry is removed. Home returns the routine and Today’s Wird cards to a responsive overlay over the full-opacity scene without a global scrim. Benefits exposes only Qur’an and Hadith filters; the 30 reviewed derived summaries remain traceably nested under their authenticated hadith without changing their wording or evidence links. Reader shows localized percentage, completed/total, and a concise per-zikr title; navigation aligns to the reading viewport; the counter uses a clipped internal fill; visible actions are excluded from overflow; and long reference text uses explicit progressive disclosure. Replace the hand and framed-mosque artwork with text-free edits.
- **Accessibility:** Maintain 44px minimum targets, visible focus, logical RTL positioning, Arabic numerals, non-color status text, named progress semantics, opaque contrast surfaces, keyboard navigation, focus-managed dialogs, and reduced-motion behavior. One-line titles use visual truncation only while retaining the full accessible value. The quiet-garden visibility control lives on the canonical Progress page, preserving preference access without restoring the removed Settings duplicate.
- **Consequences:** DEC-060's dedicated scene band is superseded by the integrated overlay composition. The earlier Reader rule prohibiting compact numeric session labels is superseded. Reviewed Qur’an, hadith, zikr wording, repetition counts, evidence relationships, completion storage schema, prayer calculations, offline behavior, and synchronization ownership remain unchanged.
- **Tests/evidence required:** Hijri range and cross-month leakage regressions; Benefits grouping tests; Reader/menu/counter/reference tests; OnePlus-class and 1440px browser inspection; complete local release gates; green Quality and Pages workflows; and production SHA verification.

---

## DEC-062 — Stable reading controls and quieter devotional hierarchy

- **Date:** 2026-08-14
- **Status:** Approved
- **Owner:** User (explicit implementation and release request; Mushaf-mode implementation remains pending a separate approval)
- **Related scope:** Home hero, Reader long-form behavior, Benefits index, collection controls, Masbaha, and Friday Salawat
- **Context:** Home's transparent utility header still occupied a separate strip instead of sitting on the scene, desktop hero cards were visually uneven, and compact hero edges were too sharp. In long Surahs the navigation moved with the text and the counter was deferred to the end, while focusing the reading region could expose a clipped horizontal outline. Benefits repeated category labels and foregrounded every derived hadith benefit at once. Target presets competed as many buttons, and the dedicated counters did not share the Reader's hierarchy or canvas-counting behavior.
- **Decision:** Make the Home utility header a transparent sticky overlay, stretch the two desktop hero surfaces to equal height, increase their internal rhythm, remove the redundant routine-mode hint, and use the shared large compact radius. In Reader, keep the logical-side navigation centered against the reading viewport and keep the existing counter visible in its established footer position from the first Mushaf page; only Quran content scrolls. Suppress the reading-region outline without suppressing interactive focus. Keep only Qur'an and Hadith as Benefits filters, use concise source footers, collapse derived benefits under one counted disclosure, and never invent missing narrator metadata. Put the collection mode filter between Continue and Reset. Replace inline counter-target presets with one accessible radio dropdown plus a custom-target dialog. Masbaha and Friday Salawat place evidence first and allow non-interactive canvas space to count while protecting controls.
- **Mushaf boundary:** A true Madinah-Mushaf presentation is feasible only as a separately approved, source-attributed reading mode using authoritative page layout/font data and an accessible semantic-text alternative. This decision does not change Quran text, page metadata, or content sources.
- **Consequences:** The long-Surah floating page/counter shortcut and end-only counter behavior are removed. Existing counter appearance, side-arrow appearance, completion semantics, canonical Quran bytes, persistence keys, prayer calculations, and synchronization ownership remain unchanged. Hadith narrator labels remain absent until independently reviewed source data exists.
- **Tests/evidence required:** Focused component tests, stable long-Surah control-position browser regression, OnePlus-class and desktop visual inspection, `pnpm check`, retry-free full Playwright, Pages build, green Quality and Pages workflows, and production SHA verification.

---

## DEC-063 — Compact discovery controls and one counter-session language

- **Date:** 2026-08-14
- **Status:** Approved
- **Owner:** User (explicit implementation and release request)
- **Related scope:** Library, Home, Progress, Benefits, Surah Reader, Masbaha, and Friday Salawat
- **Context:** Library scope tabs consumed a second mobile row; radio menus used a physical-left dot that collided with RTL copy; the Progress visibility banner duplicated a removed Settings concern; the current Wird used fixed midnight colors; Home retained excessive header clearance and unequal desktop columns; Benefits repeated derived disclosures and separators; Surah metadata duplicated the Reader title; and dedicated counters still used separate visual hierarchies.
- **Decision:** Put Collections/Saved in one radio menu beside Search. Use logical positioning, a checkmark, and semantic primary selected state for every radio menu. Remove the Progress visibility banner and always expose the canonical Progress views; legacy visibility values no longer hide Home's current Wird. Theme the current Wird and its states entirely through semantic tokens. Constrain the Home hero to the dashboard measure, use equal two-column cards with stretch height, and reduce top clearance at every responsive tier. Remove derived-benefit disclosures and footer separators from the Benefits index while preserving reviewed source data. Remove the redundant Surah-name pill. Give Masbaha and Friday Salawat the Reader's header-action, progress, centered-text, shared-counter, and compact-control hierarchy; move evidence to a focus-managed header modal.
- **Supersedes:** DEC-061's canonical Progress-page visibility control and DEC-062's collapsed derived-benefit disclosure. The underlying reviewed derived-benefit records and legacy persisted visibility field remain readable for compatibility but do not drive these surfaces.
- **Accessibility:** Menus expose radio roles and checked state; selected state is visible without relying on color; controls retain 44px targets; logical positioning supports RTL; progress bars have names and values; modals are focus managed; whole-canvas counting excludes all interactive descendants; narrow layouts reflow without horizontal page scrolling.
- **Consequences:** No religious wording, evidence record, completion key, prayer calculation, synchronization owner, or runtime dependency changes. Friday Salawat persistence keeps its existing key. The Home current Wird is consistently available even for installations carrying an old disabled visibility preference.
- **Tests/evidence required:** Focused component tests; updated Library/Progress/Benefits/counter Playwright flows; 320px, OnePlus-class 412×924, and 1440px browser inspection in light and midnight themes; `pnpm check`; retry-free Playwright; Pages build; dependency audit; green workflows; and production SHA verification.

## DEC-064 — Design-consistency audit and the Phase 15–20 remediation program

- **Date:** 2026-08-15
- **Status:** Approved
- **Owner:** User (explicit request to document the audit and work through phases)
- **Related scope:** CSS build configuration, overlay primitives, menus, elevation tokens, counter surface, colour/radius/spacing tokens, motion system, build weight, repository hygiene
- **Context:** A consistency review of padding, radius, colour, effects, animation and dropdown styling/position at commit `54b2b14` produced 36 findings, recorded in `docs/audits/DESIGN_CONSISTENCY_AUDIT.md`. The review combined source analysis with live computed-style probing of the running application in Light, Midnight and Dark. Its central result is that `src/styles/tailwind.css` excludes `src/app/components/ui/**` from the Tailwind source scan and then attempts an inert re-include, so 41 utility classes used only inside the design-system primitives are never compiled. This is verified both in `dist/assets/*.css` and against the live stylesheet. The user-visible consequences include a destructive-action confirmation dialog that renders at the shell's top-left at full width with a fully transparent scrim, transparent modal and drawer scrims throughout, menu items without padding or indicator gutters, and an unstyled OTP field on the sign-in path. Separately, `--ds-shadow-raised` carries a light-theme value in every theme and is imperceptible on the dark grounds; `.adaptive-counter-surface` is defined twice with conflicting values, shipping an orphaned `backdrop-filter` over an opaque surface; five dropdown call sites each restyle the menu surface differently; 251 raw palette classes bypass the token layer and therefore bypass the colour-blind and high-contrast modes; the `favorite-pop` keyframes the motion contract depends on do not exist; and roughly 24MB of unreferenced imagery is deployed on every release, outside the reach of the bundle-budget gate.
- **Decision:** Record the audit as a durable findings register and split remediation into six scoped phases rather than one change: Phase 15 repairs CSS delivery and adds the geometry regression coverage that automated accessibility scanning cannot provide; Phase 16 moves the elevation tokens into each theme block and gives every shared surface exactly one definition; Phase 17 unifies the menu surface, item anatomy and direction handling behind a Radix `DirectionProvider`; Phase 18 removes unreferenced assets from the deploy path and extends the budget gate to the whole output tree; Phase 19 migrates colour, radius and spacing back onto the documented scales and lands ESLint rules enforcing them in the same change; Phase 20 makes the motion contract real and splits `theme.css`. Phase 15 runs first because its root cause produces several findings the later phases address; measurements are retaken after it lands rather than carried forward from the audit. Phase 18 is independent and may run in parallel.
- **Open decision:** F15 — the counter's shipped radius (38px in Reader, 44/52/72px on Masbaha) contradicts the 24px stated in `DESIGN_SYSTEM.md`. Phase 16 is blocked on choosing whether the document or the implementation is authoritative. Either is defensible; the change-control rule requires the document and its regression coverage to be updated in the same change as the code.
- **Explicitly not changed:** The colour token values are correct and measured to pass AA with headroom in all three themes (foreground/background 16.38–17.13, control boundaries 3.57–4.39); they are not to be rebalanced. Reviewed azkar, Qur'anic text, benefits, references, translations, transliterations, repetition counts and attribution are untouched throughout. Completion storage keys, prayer calculations, offline behaviour, synchronization ownership and the audio manifest version are unchanged. The 500ms completion acknowledgement keeps its exact timing including under reduced motion. `docs/agent/evidence/screenshots/**` remains committed evidence.
- **Consequences:** Two user-visible behaviour changes are accepted. `SelectItem` moves its check indicator to logical start, matching the documented contract and `DropdownMenuRadioItem`; in RTL these controls currently place it on opposite sides. Entrance animations shorten from 500ms/400ms to the documented 240–300ms band, most noticeably on the four Progress views. Restoring the missing utilities may reveal focus outlines that were always intended but never rendered; these are to be kept, not suppressed.
- **Tests/evidence required:** A build check failing when primitive-only utilities stop compiling; Playwright assertions on dialog centring, scrim opacity and menu viewport bounds; RTL menu alignment and item target-size tests; a counter `backdrop-filter` assertion; re-measured contrast tables after the colour migration; lint rules demonstrated failing on deliberate violations; a `public/` reference map before any deletion; offline PWA verification after the asset cleanup; a built-CSS diff proving the `theme.css` split changed nothing; and a counter-session profile before any memoisation. Per phase: `pnpm check`, `pnpm test:e2e`, and `pnpm build:pages` where the build output changes.

## DEC-065 — CSS budget recalibration and the counter radius contract

- **Date:** 2026-08-15
- **Status:** Approved
- **Owner:** User (explicit decision during Phase 15)
- **Related scope:** `scripts/check-bundle-budget.mjs`, `docs/DESIGN_SYSTEM.md` counter geometry, Phase 15 and Phase 16
- **Context:** Two decisions arose during Phase 15 that the agent is not permitted to take alone. First, repairing the Tailwind source scan (DEC-064 / F01) restored 126 CSS rules that the design-system primitives require, growing `index.css` from 125.08 kB to 140.78 kB raw and 21.84 kB to 23.98 kB gzip, against limits of 134 kB and 23 kB. Removing the unused `scroll-area` component recovered only 0.47 kB, so the overage is the genuine cost of the missing rules rather than waste. The JavaScript budgets and the 200 kB initial-route gzip budget continued to pass. `AGENTS.md` forbids increasing bundle budgets to obtain a passing result, so the change required an explicit decision. Second, F15 recorded that `DESIGN_SYSTEM.md` specifies the counter fill is clipped to a 24px radius while the application ships 38px in Reader and 44/52/72px across the Masbaha breakpoints, leaving the document, the two stylesheets and the screen in disagreement and blocking Phase 16.
- **Decision:** Raise the CSS budget limits to 150 kB raw and 26 kB gzip. The previous numbers were calibrated against a build that was silently omitting required CSS and were therefore never a valid ceiling on a correct build; the new numbers preserve roughly the same proportional headroom over the corrected build. They are not to be raised again to make a build pass — the CSS is to be reduced instead. For F15, the document is authoritative: the counter becomes a 24px rounded rectangle at every breakpoint, restoring DEC-003's stable-surface intent.
- **Consequences:** The counter, the app's most-used control, changes shape from a pill to a rounded rectangle at every size in Reader, Masbaha and Friday Salawat. Phase 16 implements this by keeping the `ZikrComponents.css` definition, deleting the conflicting `theme.css` copy along with its orphaned `backdrop-filter`, and replacing the 38/44/52/72px literals so radius follows the geometry scale while the documented dimensions are unchanged. `DESIGN_SYSTEM.md` needs no counter-radius edit because the implementation is moving to match it; its responsive size table and the Reader contract are re-verified against the result in the same change. Phase 16 is unblocked.
- **Tests/evidence required:** Bundle budget passing at the new limits with the corrected build; `scripts/check-css-utilities.mjs` proving the restored utilities are present; counter radius assertions at compact, tablet and desktop widths; counter `backdrop-filter` asserted as `none`; and before/after counter captures in Light, Midnight and Dark.

## DEC-066 — Deploy-path cleanup, asset preservation, and a whole-output budget gate

- **Date:** 2026-08-15
- **Status:** Approved
- **Owner:** User (explicit instruction to proceed with Phase 18)
- **Related scope:** `public/`, new `design-sources/`, `.gitignore`, `scripts/check-bundle-budget.mjs`, `vite.config.ts` precache configuration, and the four `<img>` call sites
- **Context:** F24 recorded roughly 24 MB of imagery deployed on every release with no code path referencing it, and F25 recorded that `scripts/check-bundle-budget.mjs` iterates `dist/assets` only, so everything copied verbatim from `public/` escaped the gate entirely. A file-by-file reference map over all 114 files in `public/` confirmed this and corrected two errors in the original audit's reasoning. First, five root PNGs (`Morning.png`, `Evening.png`, `Before Sleep.png`, and the two palm-tree images, about 7 MB) initially appeared referenced because `vite.config.ts` named them — but only inside `globIgnores`, where an asset is listed precisely to keep it out of the precache. That is the opposite of a reference. Second, `512.png` initially appeared unreferenced because the whole of `vite.config.ts` had been excluded from the search, when its `manifest.icons` block is a genuine consumer. The corrected map found 47 unreferenced files totalling 30.8 MB. It also surfaced a hazard the audit had only predicted in the abstract: the 15 files that were **not** tracked by git — because F34's blanket `*.png` ignore rule hid them — were exactly the uncompressed master images and design references, meaning they existed in one copy each and deleting them would have been unrecoverable. Content hashing showed those 15 files deduplicate to 8 unique images, and that `friday.png` and `friday-master.png` are different images rather than duplicates.
- **Decision:** Separate preservation from deployment. Move `azkar-responsive-assets/` and the four background masters out of `public/` into a new `design-sources/` directory that Vite does not copy, after proving by SHA-256 that every hash in `public/assets/backgrounds/Originals/` also exists inside the moved tree, so removing the duplicate directory loses nothing. Delete only files that are both unreferenced and tracked in git, and therefore recoverable: the five root PNGs, the superseded `mosque_prophet.jpg`, the nine-file `webp/` generation, the three `*_sky.webp` images, and the unused `islamic-corner-pattern.svg`. Keep `account-deletion.html` and `landing/index.html` despite both being unreferenced from application code — the first is the account-deletion page required by app-store policy and the second is a published redirect, and both are externally linked URLs rather than dead assets. Narrow `.gitignore`'s blanket `*.png` to the directories that actually produce disposable screenshots, so product imagery is committed normally in future. Extend the bundle budget with a whole-tree total ceiling of 8 MB and a 2 MB single-file ceiling, both walking all of `dist/` rather than `dist/assets`. Remove the eleven now-dead `globIgnores` entries. Add `loading="lazy"`, `decoding="async"` and true 1254×1254 intrinsic dimensions to the three lazy `<img>` elements, leaving the LCP hero eager with `fetchpriority="high"`.
- **Deferred:** F27, the full-viewport `mix-blend-mode: overlay` noise layer, is **not** changed. The phase brief requires a measurement rather than an assumption, and this environment cannot produce one: the browser pane does not composite, with `requestAnimationFrame` delivering zero frames in four seconds, so any paint or scroll-cost figure would be fabricated. It carries forward to Phase 20, which already owns the remaining motion and structural work.
- **Preservation risk to resolve:** `design-sources/` is gitignored, so the 8 unique master images remain untracked and exist only on this machine. That is no worse than before — they were untracked inside `public/` too — but it is now a deliberate, recorded state rather than an accident. They are the source from which the deployed AVIF/WebP responsive set was generated. Committing them would add roughly 12 MB to every clone permanently and is difficult to reverse, so the choice is left open rather than taken silently.
- **Consequences:** `dist/` falls from 36 MB to 6.2 MB, a 30 MB reduction, larger than the 24 MB the audit projected because the audit had not yet accounted for the five root PNGs. No application behaviour, reviewed content, image the app actually displays, focal point, responsive source set, audio caching strategy, or persistence key changes. The precache is unchanged in composition at 129 entries, every one of which resolves to a real file on disk. The two remaining large assets, `images/mosque_prophet.png` and `images/benefits_zikr.png` at about 1.6 MB each, are genuinely referenced and now dominate the precache at 3.3 MB of 5.8 MB; re-encoding them is the next available win but touches reviewed artwork and is not taken here.
- **Tests/evidence required:** The reference map itself, retained as phase evidence; SHA-256 proof that the deleted duplicate directory's content survives the move; the bundle gate demonstrated failing when a source tree is dropped back into `dist/`; precache manifest validated entry-by-entry against disk; `e2e/offline-core.spec.ts` and `e2e/pwa-update.spec.ts` passing; and full `pnpm check` plus `pnpm test:e2e`.

## DEC-067 — Per-theme elevation and single ownership of the counter surface

- **Date:** 2026-08-15
- **Status:** Approved
- **Owner:** User (explicit instruction to proceed through the phase programme; counter radius previously decided in DEC-065)
- **Related scope:** `src/styles/theme.css`, `src/app/components/ZikrComponents.css`, `src/app/components/ZikrComponents.tsx`, and fourteen ad-hoc shadow call sites
- **Context:** F11 recorded that `--ds-shadow-raised` was a single value shared by every theme — `rgba(0,0,0,0.05)` and `rgba(0,0,0,0.03)` — carried over from the light-mode glass card. A 5% black shadow is imperceptible on the Midnight ground (`#0a1228`), so all 66 `shadow-raised` surfaces rendered flat and relied entirely on `--border-subtle`, which measures 1.88–2.40:1 against the card. That is the likely reason fourteen hand-written `shadow-xl`/`2xl`/`lg` usages had accumulated: people compensating for a token that did nothing on their screen. F12 recorded that `.adaptive-counter-surface` was declared in two stylesheets with conflicting values — 38px translucent glass in `theme.css`, 24px opaque in `ZikrComponents.css` — with the winner depending on bundler CSS ordering. The shipped result was a hybrid: the opaque background from one file with the other file's `backdrop-filter: blur(24px)` leaking through, i.e. a 24px GPU blur behind a fully opaque surface, costing paint time for no visual effect and creating an unexpected stacking context and containing block.
- **Decision:** Define `--ds-shadow-raised` and `--ds-shadow-overlay` per theme. The dark palettes take several times the alpha of the light one because a shadow is read against its own ground: dark and Midnight move to `0.4`/`0.55`, high contrast to `0.75`/`0.9`, and light to `0.05`/`0.12` — raised from the old value but deliberately restrained, since the alpha that reads as depth on a dark ground reads as soot on `#f8f5f0`. Give `ZikrComponents.css` sole ownership of the counter surface, its states, the tap ripple, the ripple keyframes, the pulse ring and the ripple's reduced-motion rule; delete every counterpart from `theme.css`. Apply DEC-065's 24px radius to the counter at all four size steps, and to Previous/Next, which the Reader contract requires to share the counter's radius and which would otherwise be left at 20px against a 24px counter. Move the pulse ring's duration and easing out of an inline style in `ZikrComponents.tsx` and into the `.pulse-ring` class, carrying the values over unchanged because Phase 20 owns motion timings. Retire the fourteen ad-hoc shadows onto the two tokens, mapping dialogs, sheets, menus, floating surfaces and the device frame to overlay, and cards, rows and buttons to raised.
- **Consequences:** Cards visibly separate from the ground in Midnight and Dark for the first time; the change is an 11× increase in shadow alpha there and is intended to be noticeable. The counter changes shape from a pill to a 24px rounded rectangle at every breakpoint, as does Previous/Next; dimensions are unchanged. `.glass-card`/`.wird-card` now consume the raised token instead of duplicating per-theme literals, so they cannot drift from other cards again. One retired shadow, `shadow-2xl` on `.app-shell`, turned out never to have rendered: `theme.css` sets `box-shadow: none` on that element both at ≤599px and at ≥600px, so it was dead at every viewport width and was removed rather than remapped. `.counter-ring-stage` was found to be unreferenced and went with the deleted block. The `!important` on the pulse ring's breakpoint width/height is retained and documented: `ZikrComponents.tsx` sets those two properties inline from the measured counter size, and inline styles outrank a class. No colour token, counter dimension, motion timing, reviewed content or persistence key changes.
- **Tests/evidence required:** Counter asserted at 24px radius with `backdrop-filter: none`; a single `.adaptive-counter-surface` definition across the codebase; resolved shadow alpha measured per theme; no `shadow-xl`/`2xl`/`lg` remaining outside a documented exception; reduced-motion behaviour unchanged; and full `pnpm check` plus `pnpm test:e2e`.

## DEC-068 — One menu surface, one item anatomy, logical alignment

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (explicit instruction to proceed through the phase programme)
- **Related scope:** `src/app/components/ui/dropdown-menu.tsx`, `src/app/components/ui/select.tsx`, six menu call sites, and `src/app/components/LayoutShells.tsx`
- **Context:** F06 recorded that every `DropdownMenuContent` call site restyled the surface — radius 20px against 8px, padding 6px against 4px, three different elevations, offsets of 4 and 8 — so the same control looked different on each screen. F07 recorded that `Select` and `DropdownMenu` were two design languages for one interaction pattern, disagreeing on radius, border, elevation, item radius, and, most sharply, the side the selected checkmark sits on: `DESIGN_SYSTEM.md` requires a logical-start checkmark and `DropdownMenuRadioItem` complied, while `SelectItem` placed it at the logical end, putting the two controls' checkmarks on opposite sides of an Arabic screen. F08 recorded that only `DropdownMenuItem` carried `min-h-11`, so checkbox, radio and sub-trigger items met the 44px target only where a call site happened to add its own padding. F09 recorded two contradictory RTL alignment patterns. F10 recorded that no menu set collision padding.
- **Correction to the audit's F09 reasoning:** the audit inferred that because no `DirectionProvider` was mounted, Radix defaulted to LTR and the manual flip in `CustomCounterScreen` was the correct one. That inference was wrong. Every `DropdownMenu` root already passes `dir={direction}`, so Radix resolved logical alignment correctly everywhere, which made the manual flip a **double flip** and the only incorrect site. The finding stands — two contradictory patterns, one of them wrong — but the culprit was the opposite of the one named. Verified by test rather than inspection: at desktop width the library scope menu now pins its logical-end edge to the trigger's right in English and to the trigger's left in Arabic.
- **Decision:** Put the correct values in `DropdownMenuContent` once — overlay radius, `p-1.5`, `border-border-control`, `shadow-overlay`, `sideOffset={8}`, `collisionPadding={8}` — and extract them as a shared `menuSurface` string that `DropdownMenuSubContent` and `SelectContent` also use, so the three cannot drift apart again. Strip the geometry overrides from all six call sites and the three item call sites, leaving only `align`, `min-w` where a menu needs a wider measure, and genuine typography. Move `SelectItem`'s indicator to the logical start and give it the same item radius. Add `min-h-11` to the checkbox, radio and sub-trigger items. Remove the double flip in `CustomCounterScreen`. Convert the remaining physical utilities in the primitive — `data-[inset]:pl-8`, `ml-auto` on the shortcut and sub-trigger chevron — to their logical equivalents, and mirror the sub-trigger chevron with `data-rtl-flip` like every other directional icon. Give the sidebar language control the localized `aria-label` and focus ring its theme sibling already had (F31).
- **Consequences:** One user-visible change beyond consistency: in `Select`, the checkmark moves from the trailing edge to the leading edge, which is what the design system always specified. Menu radius grows from 20px to 24px on the four menus that had been overriding it and from 8px to 24px on the two that had not. No menu contents, options, ordering, roles or checked state change. DOM and tab order are unchanged in both languages.
- **Tests/evidence required:** An RTL/LTR mirroring assertion at desktop width where collision shifting cannot confound the measurement; a surface assertion pinning radius, padding and elevation; a 44px assertion across every item in a menu; and full `pnpm check` plus `pnpm test:e2e`.

## DEC-069 — Token discipline, named exceptions, and a documented compact spacing sub-scale

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (explicit instruction to proceed through the phase programme)
- **Related scope:** All of `src/app`, `src/styles/theme.css`, `scripts/eslint-rules.mjs`, `eslint.config.js`, and the geometry contract in `docs/DESIGN_SYSTEM.md`
- **Context:** F17 recorded 252 raw Tailwind palette classes across 17 files plus raw hex in four components. The consistency argument was the lesser one: `high-contrast`, `deuteranopia`, `protanopia` and `tritanopia` all work by redefining `--primary`, `--accent` and `--ring`, so every hardcoded `amber-500` was a place those modes could not reach. F13 recorded arbitrary radii drifting off the documented scale. F14 recorded 175 spacing utilities on 2 px half-steps that the documented set omits.
- **Decision — colour:** Map `amber-*` to `primary` (158), `emerald-*` to `success` (66), and the remaining 27 to the token that carries their meaning — `info` for the informational marker, `success`/`warning` for the counter ring states, `muted-foreground` for inactive marks, `primary-foreground` for text on gold. Many amber usages were hand-rolled light/dark pairs such as `text-amber-900 dark:text-amber-200`; that is exactly what a theme-aware token does on its own, so 40 now-redundant `dark:` variants collapse away. Add three tokens rather than inventing colours at call sites: `--evening` (decorative, pairing with the `--sleep` token that already existed but had never been wired to Tailwind, which is why the code reached for raw indigo), `--on-media-surface` for panels sitting on the hero photography, and `--brand-hero` for the theme-independent navy band that `DESIGN_SYSTEM.md` already defines. Move the Reader's eight per-category accent pairs out of an inline `switch` of 32 hex literals in `ReaderScreen.tsx` into CSS keyed by `[data-reader-category]`, so the palette lives with the rest of the palette. Give the garden artwork seven named decorative tokens rather than forcing illustrations onto `--primary`, which would make the garden monochrome. Hold the confetti ramps as two comma-separated decorative tokens read at call time; the only hex remaining in components are the fallbacks those reads take when the stylesheet is unavailable, which is what a fallback is.
- **Decision — radius:** Map 17 arbitrary values onto the scale. Where a value legitimately sits outside it, name it rather than disabling the rule: `--ds-radius-micro` (2 px) for heat-map day cells, which are about 10 px square and would be nearly circular at the 8 px small radius, and `--ds-radius-device` (2.5 rem) for the phone-canvas bezel, now shared with `.app-shell`, which is device chrome rather than a product surface. No `eslint-disable` comments were needed anywhere.
- **Decision — spacing (F14):** **Amend the contract rather than the code.** The 175 half-step usages are coherent and deliberate — `gap-1.5` between an icon and its label, `py-2.5` in a compact row — and at the scale of a 20 px badge the next full step is a 100% jump. Rewriting 175 paddings would risk the 320 px no-overflow guarantee and the 44 px target rule for changes nobody can see. `DESIGN_SYSTEM.md` now documents a compact sub-scale (2, 6, 10, 14, 18 px) for spacing _inside_ a component, while page gutters, section rhythm and gaps between cards stay on the full 4 px set. This closes F14 by fixing the disagreement in the direction the evidence points.
- **Decision — enforcement:** Add `azkar/no-raw-palette-color` and `azkar/no-arbitrary-radius` to the existing rule plugin, both reading class strings through template literals, conditionals, logical expressions, arrays and `cn()` calls. `rounded-[var(--token)]` and `rounded-[inherit]` are the supported escape hatches. Seventeen unit tests cover the patterns, and both rules were demonstrated failing on a deliberately introduced violation and passing after revert.
- **Consequences:** The accessibility modes now reach every migrated surface — measured on an element that was `bg-amber-500`, the background is gold by default, `rgb(43,127,255)` under protanopia and `rgb(255,215,94)` under high contrast. Contrast against the card was re-measured in all three themes with a floor of 4.77 (primary 6.24–7.55, success 7.01–8.63, info 6.44–7.10, warning 4.77–5.92, sleep 5.23–7.10, evening 5.18–7.92). The two lint rules immediately caught three violations the migration itself had missed, including an `accent-amber-500` that the migration regex omitted because its utility list lacked `accent`. No reviewed content, copy, layout, dimension or persistence key changes.
- **Tests/evidence required:** Contrast re-measured per theme; a live demonstration that a migrated element responds to the colour-blind and high-contrast modes; unit tests for both lint patterns; the rules shown failing on a deliberate violation; and full `pnpm check` plus `pnpm test:e2e`.

## DEC-070 — Motion system repair, and what was deliberately left undone

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (explicit instruction to proceed through the phase programme)
- **Related scope:** `src/styles/theme.css`, 12 component files, `vite.config.ts`, `docs/DESIGN_SYSTEM.md`, and the removal of `src/app/components/ui/scroll-area.tsx`
- **Context:** F18 recorded that `@keyframes favorite-pop` did not exist anywhere, so the motion contract's "save heart pops once" did nothing in three components. F19 recorded that the motion tokens were defined but never exposed to Tailwind, so components used raw `duration-*` utilities. F20 and F21 recorded entrance animations outside the documented 240–300ms band on the wrong easing, and a `slide-up` that only animated opacity. F23 recorded `transition-all` in 19 files. F30 recorded two undocumented breakpoints. F36 recorded documentation drift.
- **Decision — motion:** Define the missing `favorite-pop` keyframes at the timing table's small state-change band, restrained scale only, and resolve both `.favorite-pop` and `.element-pop` to it so the two names cannot diverge. Give `slide-up` the translate its name promises. Add `--motion-duration-entrance: 260ms` and move `.fade-in` and `.slide-up` onto it with the enter easing; `.fade-in` is on all four Progress views, so this was the slowest entrance in the app on the most repeatedly opened screen. Expose the motion scale to Tailwind as `--transition-duration-*` and `--ease-*`, then migrate 17 raw `duration-150/200/300` utilities onto `duration-fast` and `duration-standard`.
- **Decision — what is NOT changed, and why:** `duration-500`, `duration-700` and `duration-1000` stay as they are. They are progress fills, a chart grow and a caret blink that belong in the contract's 440–600ms emphasis band, and `--motion-duration-emphasis` is currently 360ms — below that band. Mapping them onto the token would visibly speed up progress bars to fix a naming problem. **The token/contract mismatch is itself a finding** and is recorded rather than papered over.
- **Decision — breakpoints (F30):** Document rather than move. The four tiers govern the shell — which navigation mounts, how the page grid is laid out. Components may additionally step at 768px and 1024px, as the counter, Home grid and scrollbar treatment do; a control can outgrow its size before the whole shell changes shape. Moving them to tier boundaries would change when the counter grows, which is a visual change made to satisfy a rule rather than a need. `DESIGN_SYSTEM.md` now states the distinction.
- **Decision — dead code (F36):** `ui/scroll-area.tsx` was imported by nothing; it and its four `[data-slot="scroll-area-*"]` rules are removed, and the Tailwind source allow-list no longer names it. The `vite.config.ts` comment claiming Tailwind "is not being actively used" — a Figma Make scaffold leftover — is corrected.
- **Deferred, with reasons:**
  - **F27 (noise overlay).** Still unmeasurable here: `requestAnimationFrame` delivers zero frames in three seconds because the browser pane does not composite. The brief requires a measurement rather than an assumption, so the overlay is untouched for a second phase running. It needs a profile on real hardware.
  - **F28 (memoisation).** Same obstacle. The brief explicitly forbids speculative memoisation and requires a profile of a counting session first; a profile is not possible without a compositing browser.
  - **F23 (transition-all), partially.** 7 of 33 sites narrowed to explicit property lists. The remaining 26 each need their animated properties verified individually, and a blind rewrite risks breaking hover and press behaviour for no measurable gain.
  - **F35 (theme.css split).** Not attempted. It is a pure file move whose only risk is cascade order, and mixing a 1,400-line reorganisation into the same commit as behavioural motion changes would make both unreviewable. It deserves its own change, verified by diffing the built CSS before and after.
- **Consequences:** The save microinteraction animates for the first time. Entrance animations shorten from 500ms and 400ms to 260ms, most noticeably on the four Progress views. Reduced motion continues to collapse all of it — verified live, where the environment's forced reduced-motion setting resolved these animations to 0.01ms. The 500ms completion acknowledgement is untouched.
- **Tests/evidence required:** Animation names resolving where they previously did not; token values resolving; reduced motion still collapsing; and full `pnpm check` plus `pnpm test:e2e`.

## DEC-071 — Emphasis timing follows the contract, and the design masters are versioned

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (explicit decision on both open questions raised in the Phase 20 report)
- **Related scope:** `src/styles/theme.css`, `src/app/components/ZikrComponents.css`, four component files, `.gitignore`, and `design-sources/`
- **Context:** Two questions were left open rather than decided unilaterally. First, `--motion-duration-emphasis` was 360ms while `DESIGN_SYSTEM.md` documents an emphasis band of 440–600ms; because the token disagreed with the contract, the `duration-500` and `duration-700` sites that belong in that band had been left off the token rather than sped up to match a value that was itself wrong. Second, the eight uncompressed masters moved out of `public/` in DEC-066 were gitignored, so they existed in exactly one copy each, on one machine, and are the source from which the deployed AVIF/WebP set was generated.
- **Decision — timing:** The document is authoritative. `--motion-duration-emphasis` moves from 360ms to **500ms**, inside the documented band. 500 is chosen deliberately over the band's midpoint: the three existing `duration-500` sites — two progress-bar fills and the completion card — keep their exact current timing while moving onto the token, so the only site whose feel changes is the one that was genuinely out of band at 700ms. `counter-complete-pop` is wired to the same token, which preserves the protected 500ms completion acknowledgement exactly rather than restating it as a literal. The one remaining `duration-[360ms]`, a time-of-day background crossfade, belonged to no band at all and moves to `duration-entrance` (260ms). `duration-1000` stays raw: it is the OTP caret's blink cycle, an animation period rather than a transition, and the motion bands do not govern it. The 600ms counter readiness pulse and the 560ms tap ripple are left alone — both already sit inside the band, and the contract names the 600ms pulse explicitly.
- **Decision — masters:** Track `design-sources/`. Before committing, the tree was deduplicated so the repository does not carry redundant bytes: the entire nested `public/` subtree was removed after all 28 generated AVIF/WebP files were verified byte-identical to the tracked copies under `public/assets/backgrounds/`, and three of the four `Originals/*.png` were dropped after proving them byte-identical to their `*-master.png` counterparts. `friday` was the exception — its original and its master are different images, so both are kept, the original renamed `friday-original.png` to say so. The result is 17 MB reduced to 13 MB, 21 files, eight PNGs with eight distinct hashes. A `design-sources/README.md` records the layout, why the generated output is deliberately absent, and where new artwork goes.
- **Consequences:** One visible timing change: the Progress bar-chart grow shortens from 700ms to 500ms. Everything else keeps its current feel. The repository grows by roughly 13 MB permanently, which is the accepted cost of the artwork no longer having a single point of failure. `design-sources/` remains outside the deploy path, so the bundle budget and the shipped output are unaffected — verified by rebuilding after the change.
- **Tests/evidence required:** Byte-comparison proof for every file removed during deduplication; the emphasis token resolving to 500ms in the built CSS and `duration-emphasis` generating as a utility; the bundle budget unchanged; and full `pnpm check` plus `pnpm test:e2e`.

## DEC-072 — Product illustrations move to AVIF/WebP, halving the precache

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (explicit instruction to implement the remaining recommendation)
- **Related scope:** `public/images/`, `src/app/components/ProductImage.tsx`, `HomeCards.tsx`, `HomeScreen.tsx`, `design-sources/`, `e2e/product-images.spec.ts`
- **Context:** After DEC-066 removed the unreferenced assets, the two remaining large files dominated what was left: `images/mosque_prophet.png` and `images/benefits_zikr.png`, 1254×1254 PNGs at roughly 1.7 MB each, together 3.3 MB of a 5.8 MB precache. Both are genuinely referenced, and both are decorative illustrations that render at a few hundred CSS pixels — a 64 px avatar in the compact Friday card, a ~200 px panel in the expanded one, and a card background on Home. The earlier phase reports flagged re-encoding as the largest remaining win but did not attempt it, on the grounds that it touches reviewed artwork.
- **Decision:** Encode both to AVIF and WebP at the **same 1254×1254 dimensions** — no resize, no recrop, so the artwork itself is untouched and only the codec changes. Serve them through a small shared `ProductImage` component using `<picture>` with an AVIF source, a WebP source, and a WebP `img` element. **Deliberately no PNG fallback:** every browser that can run this app supports WebP, and retaining a PNG would have left the 3.3 MB sitting in the precache, which is the entire cost being removed. The PNGs move to `design-sources/azkar-responsive-assets/source-assets/images/` beside the background masters, so the originals stay versioned under DEC-071 while leaving the deploy path. A repeatable `tools/export_product_images.py` sits beside the existing background generator and uses the same PIL toolchain, so this is reproducible rather than a one-off.
- **Fidelity, measured rather than assumed:** at AVIF quality 62 and WebP quality 82, both images encode to about 4–5% of the source PNG at unchanged dimensions, with RMSE 2.31–2.74 and PSNR 39.4–40.8 dB. That is comfortably inside the range normally called visually lossless for photographic content, and the check was run against the source rather than eyeballed.
- **Consequences:** The precache falls from 5,977 KiB to 2,925 KiB, and `dist` from 6.2 MB to 3.3 MB. Combined with DEC-066 the deployed output is now 3.3 MB against the original 36 MB. The largest file in the build is JavaScript rather than an image for the first time. No layout, focal point, dimension or alt text changes; all three images keep `loading="lazy"`, `decoding="async"` and their intrinsic 1254×1254 attributes from DEC-066.
- **Tests/evidence required:** `e2e/product-images.spec.ts` asserts each `<picture>` image actually decodes — `complete` with a non-zero `naturalWidth`, which is the signature that distinguishes a rendered image from a broken source — that no `currentSrc` resolves to a PNG, and that the retired PNGs are no longer served as images while both encoded formats are. The assertion checks content type rather than a 404 because the preview server rewrites unknown paths to `index.html` with a 200 for client-side routing.

## DEC-073 — F27 and F28 measured and closed; F23 completed

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (explicit instruction to implement the remaining findings)
- **Related scope:** 21 component and screen files; measurement harnesses for the noise overlay and the counting session
- **Context:** F27 and F28 had been deferred twice, both because their briefs require a measurement rather than an assumption and the browser pane used for inspection does not composite — `requestAnimationFrame` returns zero frames there. That obstacle was specific to the inspection pane, not to the project: Playwright renders normally. Running the measurements under Playwright with CPU throttling settles both.
- **F27 — measured, no action.** Scroll cost on a 412×915 profile at 4× CPU throttle, 150 frames per run, driving a real scroll so the compositor must re-blend each frame:

  | Run                | Median | p95    | Frames > 20 ms |
  | ------------------ | ------ | ------ | -------------- |
  | With the overlay   | 16.9ms | 19.2ms | 6              |
  | Overlay disabled   | 16.7ms | 19.1ms | 4              |
  | Overlay re-enabled | 16.7ms | 19.0ms | 2              |

  The third run exists precisely so a warm-up effect could not masquerade as the overlay's cost — and it was the fastest of the three while the overlay was on. The difference between conditions is 0.2 ms of median frame time, inside the run-to-run noise. **The overlay stays.** The audit's concern was reasonable but hypothetical, and the SVG turbulence rasterises once into a 150 px tile rather than per frame, which is consistent with the result. The measurement is vsync-bounded, so the honest claim is that the overlay does not push frames past budget, not that it costs literally zero GPU time — which is the question that was actually being asked.

- **F28 — profiled, no action.** Tap-to-paint latency across 25 taps of a real counting session, same throttled profile, measuring to the second animation frame after the click so the painted count is included: median **27.4 ms**, p95 **33.1 ms**, one sample of 218 ms, one of 25 over 50 ms. At 4× throttle that implies roughly 7–15 ms on unthrottled hardware, comfortably inside a frame budget. **No memoisation added.** The brief forbids speculative memoisation and requires a profile first; the profile shows nothing to fix, and adding `React.memo` here would have bought complexity and bug surface for no measurable gain. The single 218 ms outlier is the first tap, a cold path.
- **F23 — completed.** The remaining 21 `transition-all` sites are narrowed to explicit property lists, taking the finding from 12 of 33 to 33 of 33. Each list was derived from the modifiers the site's own class string carries — `scale`/`translate` implying transform, `opacity`, `shadow`/`ring` implying box-shadow, hover/active colour utilities implying the colour group — rather than applied uniformly. Two sites needed judgement the derivation could not supply: `CategoryScreen`'s completed-card wrapper animates `opacity` and `filter` through a conditional appended after its class string, and every site was checked for properties driven by inline style, which is how `ProgressBar`'s animated `width` was caught earlier. The build emits 21 distinct `transition-property` declarations and no `transition-property: all`.
- **Consequences:** No user-visible change from F23 — the same properties animate, now declared rather than implied, so the browser stops watching every animatable property on those elements. F27 and F28 leave the application untouched; their value is that two open questions are now answered with data instead of remaining permanently deferred. The temporary measurement harnesses were deleted after use rather than left in the suite, since they measure rather than assert.

## DEC-074 — Home hero cards: display-title scale and vertical rhythm

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (direct visual review of the Home hero, with annotated screenshot)
- **Related scope:** `src/app/components/HomeCards.tsx`, `src/app/components/ProgressViews.tsx`, the typography contract in `docs/DESIGN_SYSTEM.md`
- **Context:** Review of Home's two hero cards found the routine card reading as airy and unbalanced beside the wird card. Measured at 1100 px and 1440 px, the two cards are the same height — the grid stretches them — but the routine card's content needs only 332 px of a 432 px row. Its inner container used `justify-between` across four children, so roughly 100 px of slack was sprayed into all three gaps: below the description, below the mode control, and above the primary action. Each gap inflated to about 46 px, which reads as accidental rather than intentional. The heading compounded it at 48 px on desktop.
- **Decision — display title:** Reduce the routine card heading from `clamp(1.75rem,7vw,2.25rem)` with `md:text-5xl` to `clamp(1.5rem,4.5vw,1.875rem)` with `md:text-[2.25rem]` — 28→24 px compact, 48→36 px desktop — and record it in the typography contract as the display-title role, the ceiling for in-app headings, so the next card that leads with a short phrase inherits the same scale rather than inventing one. At 36 px against 14 px body copy the ratio is 2.6×, still unmistakably dominant. The heading truncates to a single line, so the smaller size also delays clipping of long Arabic category names; verified not truncating at 412 px or 1440 px.
- **Decision — rhythm:** Group the title, mode control and progress into one content block with an even 16 px rhythm, and anchor the call to action at the bottom. The slack then belongs to one place instead of three. Grouping alone left a single 119 px void above the button, which is not an improvement, so the group takes the free space and centres within it: the content sits optically centred, the action stays anchored, and the space reads as deliberate margin. Measured after the change, the card has no dead space at the top or bottom edge and a 20 px gap between content and action.
- **Decision — wird tiles:** Increase the gap between each collection name and its status pill from 8 px to 12 px, so the label and its state are not crowded together. Applies to the shared tile used by both Home and Progress.
- **Consequences:** No change to card heights, which were already matched by the grid; the change is to how each card uses its height. Nothing moves on the compact layout beyond the smaller heading and the tile spacing, and there is no horizontal overflow at 412 px. The marketing landing page keeps its own larger type scale, being a separate context.
- **Tests/evidence required:** Card heights equal at 1100 px and 1440 px; the routine card free of dead space at its top and bottom edges; the heading not truncating at 412 px or 1440 px; no horizontal overflow at 412 px; and full `pnpm check` plus `pnpm test:e2e`.

## DEC-075 — Time-of-day icons, one page measure, the tablet pinch band, and honest release notes

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (direct visual review at 1024 px and 2560 px, with annotated screenshots)
- **Related scope:** `src/app/components/ProgressViews.tsx`, `src/app/screens/HomeScreen.tsx`, `src/styles/theme.css`, `public/release-notes.json`, `src/app/releaseNotes.ts`
- **Icons — morning and evening were identical.** Both rendered `<Sun>`, distinguished only by colour, at **nine** sites across Progress and Home. Distinguishing two of the app's three core collections by hue alone also sits badly with the rule against communicating by colour alone, even though an adjacent label carried the meaning. Morning becomes `Sunrise`, evening `Sunset`, sleep `MoonStar` — the vocabulary the prayer row already uses. `Sun` and `Moon` remain imported for the "best routine" and "most missed" stat cards, where they are decorative and carry no time-of-day meaning.
- **One page measure.** Measured at 2000 px, the hero was 1280 px centred while every section beneath it ran 1734 px, so nothing lined up. Two causes: the sections wrapper had no maximum width, and `px-page` was a constant 16 px while the hero padded to 24 px and 32 px at larger tiers — meaning even a constrained wrapper would still have missed by 32 px. Constrain the wrapper to the hero's `max-w-[80rem]`, and make `--spacing-page` responsive (16 / 24 / 32 px). Because `px-page` compiles to `padding-inline: var(--spacing-page)`, every consumer follows in step rather than each section being patched. After the change the hero content and all five sections share identical edges at 269 px and 1485 px.
- **The tablet pinch band.** The three collection tiles switch to a 3-across grid at `sm` (640 px), but the card halves when the Home hero splits into two columns at `lg` (1024 px). Between 1024 px and 1279 px each tile was therefore 109 px wide: the name wrapped to two lines and the status pill to **three**. Tighten the compact variant across that band — smaller icon, tighter padding, one type step down, and `whitespace-nowrap` on the pill, which is two short words and should never break. Restoring the roomy treatment at `xl` was tried and reverted: the large tier mounts a sidebar, so tiles are still only 123 px at 1280 px and the names wrapped again. The label size now holds from `lg` upward; only icon size and padding relax at `xl`. Result: names and pills on one line each, tile height 226 px → 202 px, both cards still exactly equal.
- **Release notes.** The mechanism was already sound — a bilingual manifest, validated, fetched with `no-store` and rendered as bullets. The content was the problem: it still described the previous release (sticky header, long-surah navigation, benefits disclosure), none of which is what users are about to receive. Replaced with four accurate items covering the download-size reduction, accessibility modes reaching the whole app, unified menus and dialogs, and the icon and card-depth work. The validator's ceiling drops from five items to **four**: past four bullets an update prompt stops being a summary and becomes a changelog, and a test now asserts a fifth is rejected.
- **Consequences:** No behaviour changes beyond layout and iconography. The page-gutter change is systemic and affects every `px-page` consumer by design; it was verified by measuring hero and section edges rather than by inspection.

## DEC-076 — The hero sets the Home card height, and one page measure for every screen

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (follow-up visual review at desktop width)
- **Related scope:** `src/app/screens/HomeScreen.tsx`, `src/app/components/HomeCards.tsx`, `src/app/components/ProgressViews.tsx`, `src/app/screens/AzkarLibraryScreen.tsx`, `src/app/screens/settings/SettingsScreen.tsx`
- **Context — the real cause of the routine card's whitespace.** DEC-074 treated the symptom. Measuring at 2000 px showed the height was never set by either card: the hero carries `lg:min-h-[34rem]` (544 px), and 544 minus the hero's own padding is exactly the 432 px both cards rendered. The tile grid inside the wird card carries `flex-1`, so it stretched to fill too — which is why densifying the tiles changed nothing. The routine card needs 332 px, so roughly 100 px had to be disposed of no matter how its children were arranged. Centring it, as DEC-074 did, simply split that into ~50 px above the title and ~70 px before the button — the two gaps flagged in this review.
- **Decision:** Reduce the hero's desktop minimum from `34rem` to `30rem`, so the row is 368 px and the cards sit near their natural size, and pack the routine card's content from the top with an even 20 px rhythm and the action anchored at the bottom. Measured after: both cards 368 px and exactly equal, 1 px above the title, and the gap before the call to action down from 111 px to 47 px — which now reads as deliberate separation for a primary action rather than a void. Verified identical at 1024 px and 2000 px, with no horizontal overflow and the tablet labels still on one line.
- **Decision — one page measure.** Four screens used three different rules: Home at `80rem`, Progress at `44rem` widening to `72rem`, and Azkar and Settings unconstrained, running the full 1744 px of the shell at 2000 px. Every screen shell is now `max-w-[80rem]`, matching the hero and the Masbaha button. Progress keeps its tighter `44rem` measure below `xl`: dense statistics read better on a narrower column, and the responsive contract already endorses constrained measures for focused content — this change aligns the _outer shell_, not every inner column. Verified at 2000 px: all four screens report a 1280 px content measure.
- **Consequences:** The Home hero band is 64 px shorter on desktop; the photographic scene still dominates, and the cards no longer float in it. Nothing changes below `lg`, where the hero keeps `36rem`/`38rem` and the cards stack. Reader keeps its own reading measure, which is a separate contract.

## DEC-077 — theme.css split into sequential parts, byte-identical

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (explicit instruction to proceed with the recommended approach)
- **Related scope:** `src/styles/theme.css`, new `src/styles/theme/`, `src/styles/theme.tokens.test.ts`
- **Context:** F35, the last open finding. `theme.css` had grown to 1,422 lines — it gained per-theme elevation, the Reader category accents, the decorative token set and the responsive gutter during this programme, so it was longer at the end than the 1,296 the audit measured. It mixed theme tokens, the Tailwind bridge, keyframes, shell surfaces, navigation and the responsive grid in one file, which is why rules had ended up duplicated in `ZikrComponents.css`: nobody could hold the file in their head. It was deferred twice on the grounds that a split by concern reorders rules, and the failure mode — a silently shifted cascade — is exactly what no test in this repository would catch.
- **Decision:** Split **sequentially**, not by concern. Each part is a contiguous slice of the original and `theme.css` becomes a barrel importing them in the original order, so the concatenation is unchanged by construction. Boundaries were placed only where a top-level rule ends and the next begins, with leading comments kept beside the rule they describe. The names — `tokens`, `tailwind-bridge`, `motion`, `surfaces`, `layout` — describe what each slice mostly holds rather than a clean taxonomy; a few rules sit in whichever neighbour they were already next to. Preserving behaviour was worth more than a tidy separation, and each file says so in its header along with the warning that reordering the imports can change which declaration wins.
- **Verification:** The built stylesheet is **byte-identical before and after**, 139,697 bytes, confirmed with `cmp` — and again after Prettier reformatted the new files. That is the whole point of choosing the sequential approach: the cascade is not argued to be safe, it is proven unchanged.
- **Consequences:** 1,422 lines become five files of 510, 178, 125, 314 and 296 lines behind a 21-line barrel. `theme.tokens.test.ts` previously read `theme.css` directly and broke, since that file is now imports; it reads the parts **through the barrel's own import list** instead, so it stays correct if a rule moves between parts and fails loudly if a part stops being imported. No runtime behaviour changes.

## DEC-078 — observe the transient completion cue with a recorder, not a locator

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (standing instruction to eliminate gate flakiness)
- **Related scope:** `e2e/reader-microinteractions.spec.ts`
- **Context:** The pre-push gate rejected the DEC-077 push on a single mobile-chromium failure: `counter-completion-cue` "element(s) not found" after a 5 s wait, in a test that had passed 432/432 half an hour earlier and passed on desktop and tablet in the same run. The cue is transient by construction — `useZikrCounter` holds `justCompleted` for `COUNTER_ADVANCE_DELAY_MS` (500 ms), then swaps the element's test id and advances the zikr, so the cue never returns. Four assertions queried it _after_ an action, which races that window: if the machine stalls between the action returning and the locator query, a healthy app fails. The failing run took 21.1 s against 4.6 s and 5.0 s on the projects that passed, so the stall is visible in the timings. One site already carried an `.or(friday-mode-screen)` fallback, so this had bitten before and been worked around rather than fixed.
- **Decision:** Arm a `MutationObserver` recorder before the action and assert on what it caught. It reads the `MutationRecord`s rather than querying live DOM, because under a hard stall the appearance and the disappearance batch into one callback and a live query would see only the final, absent state; disappearance is detected from `attributeOldValue` and from removed subtrees, in a second pass so an appear-then-vanish batch records both in order. The cue's checkmark, its `Done` label and the absence of the retired `Complete!` copy are captured at sighting, so those assertions describe the cue as it actually appeared. The wall-clock `elapsed >= 450` check around the click is replaced by the in-page interval between the two mutations: it measures the same contract more directly, carries no Node/browser clock skew, and keeps only a lower bound, since a stall can stretch the observed window but never shorten it.
- **Verification:** A temporary harness reproduced the failure deterministically by delaying observation 1,500 ms past the window. The old locator-based check missed the cue; the recorder latched it at `seenAt 3491.6 / goneAt 3992.8` — a 501.2 ms window against the 500 ms constant, with the `Done` label intact. The harness was removed after the run. The full spec then passed 48/48 across all three projects.
- **Consequences:** The four cue assertions no longer depend on the harness observing a 500 ms window in time, and the test now measures the cue's real duration instead of a wall-clock proxy. This is a test-only change; no application behaviour is touched. The `.or(friday-mode-screen)` at the full-surah site keeps its either-outcome meaning — a full surah may legitimately hand back to Friday mode — but no longer masks a missed cue as a pass.

## DEC-079 — reader header pared to two actions; reading size raised behind a floor

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (seven numbered requests against annotated desktop and phone screenshots of the reader)
- **Related scope:** `src/app/screens/ReaderScreen.tsx`, new `src/app/screens/readingTypography.ts`, `src/app/components/LayoutShells.tsx`, `src/app/App.tsx`, three e2e specs
- **Context:** The reader's top row carried five icon buttons on wide screens (menu, benefit, save, share, sound) and three on phones. On a 320px phone that left 136px for the collection name, so everything but `أذكار الصباح` truncated to `أذكار ال…`. Below the progress bar sat an `h2` derived by `getReaderZikrTitle`, which fell back to the zikr's own first clause when the zikr had no surah name — for a short dhikr the heading was a verbatim copy of the text directly beneath it, the same words twice, and its other fallback repeated the header title. Reading size was scaled by text length, but the corpus is not what that table assumed: of 203 azkar the median is 108 characters and 65% run past 80, so the majority sat at the unscaled 18.5px.
- **Decision:**
  - **Two header actions, everywhere:** Benefit and the overflow menu. Save, share and sound moved into the menu on all tiers, which also ended the split where the menu's contents depended on viewport width. The share-card font prefetch moved from the share button's hover to the menu trigger's — one step earlier in the same gesture.
  - **The heading is earned, not derived.** `getReaderZikrTitle` returns null unless the zikr carries a real surah name, and both layouts render the `h2` conditionally. A surah name identifies a passage the text itself does not; a truncated first clause identifies nothing. Where it does render it keeps its size and clears the progress bar by 10px on phones and 14px on desktop, past the 4px asked for, because Arabic harakat sit well above the cap line.
  - **Size scales, not bases.** `scale` is fixed at 1 for long surahs, so raising the length steps (1.6 / 1.45 / 1.32 / 1.22, from 1.3 / 1.15 / 1.05 / 1.0) lifts every other card by 22–33% while reviewed Mushaf pages keep the exact size their line breaks were reviewed at.
  - **A legibility floor at 21.3px** — what the 31-character reference dhikr `سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.` rendered at before this change (18.5 × 1.15 = 21.27, rounded up). Fully vocalised Arabic loses its harakat first as size drops, so the floor is set by the smallest text that still has to be legible rather than a generic body minimum. It binds only on the two longest bands at the smallest setting; the three steps stay distinct everywhere, which is asserted rather than assumed.
  - **Reading size in the menu**, as a labelled radio group bound to the one app-wide `textSize` setting rather than a new reader-only preference. A second setting would have to be reconciled with Settings → Accessibility → Text size forever. The cost is that changing it in the reader also resizes app chrome; that is the existing behaviour of the existing setting, surfaced where people actually reach for it.
  - **The header title wraps instead of truncating.** Fitting `أذكار بعد الصلاة · المغرب` (220px) on one line in 136px needs a ~14px h1, too small to read as a title, so `line-clamp-2` plus an 18px step below 360px is the trade. Measured in the browser: every real collection name, Arabic and English, fits in two lines at 320px, and the 56px header minimum absorbs the second line without growing.
- **Verification:** Sizes confirmed live in the DOM, not just in the table — 22.57px for the ≥80 band at medium, 26.83px for the 30–59 band, 23.2px for that band at small, and 21.3px where the floor binds. Title-fit measured against an unclamped probe at the same width, after a first measurement using `scrollHeight` proved meaningless under `-webkit-box`. `readingTypography.test.ts` pins the increase, the floor, the monotonic curve, the long-surah exemption and the three steps staying distinct. Three e2e specs that encoded the old header contract were updated, and three new tests cover the two-action header, the absent duplicate heading and the menu control.
- **Consequences:** Save, share and sound cost one extra tap on desktop, where they were previously one-tap. That is the price of a two-action header and it applies equally on both tiers now. Long surahs are deliberately untouched by both the increase and the floor, so Kahf/Sajda/Mulk at the smallest setting still render at 16px — the one place reading text may sit below the floor, and it is the case the user excluded by name.

## DEC-080 — the reference sheet names the zikr, states one benefit, and copies only the hadith

- **Date:** 2026-08-16
- **Status:** Approved
- **Owner:** User (seven numbered requests against a screenshot of the live sheet and a proposed redesign)
- **Related scope:** `src/app/components/ReaderReferenceSheet.tsx`, `src/app/content/azkar.ts`, `docs/DESIGN_SYSTEM.md`, `e2e/reader-microinteractions.spec.ts`
- **Context:** The sheet opened with the zikr's full text — the words the reader had just been looking at — behind its own show-more control, which pushed the evidence the sheet exists to serve below the fold. Below that sat four headed, card-wrapped sections and five copy buttons. The source card printed the word "source" as its heading and again inside itself. The timing section was headed "recommended time and prophetic guidance", making the benefit the subject of two sections rather than one. An audit of the 144 azkar reachable in the app found something worse than layout: **16 showed an authoring note where the benefit should be.** "Use the evening wording in the evening row" is an instruction to whoever maintains the content table; it was rendering to worshippers as a spiritual benefit, in both languages, because the note had been copied into the `benefit` field and then translated into `ARABIC_BENEFITS`.
- **Decision:**
  - **Three sections, in order: benefit, evidence, source.** The zikr is named by a single-line pill — surah name with verse range, or the opening words elided on a word boundary — not reprinted. Translation and transliteration leave the sheet; the reader already shows them under the reading preferences, and the sheet is about evidence.
  - **Timing folds into the benefit.** Same thought, one heading, marked by a clock with a screen-reader-only label rather than a second section that named the benefit again.
  - **One copy button, on the hadith.** The other four sat beside a name, a one-line summary and a citation — values read at a glance, not copied.
  - **Rules instead of cards**, and the source is named once.
  - **The 16 authoring notes were replaced with real benefits**, each restating only what that record's own already-reviewed hadith says — al-Falaq's hadith reads `تَكْفِيكَ مِنْ كُلِّ شَيْءٍ`, so its benefit says sufficiency, and the 100× tahlil records state the ten-slaves/hundred-good-deeds/shield virtue the hadith spells out, verified against each record's own `repetitionCount` before claiming it. No virtue is asserted that its own record does not already carry.
  - **The hadith is always `lang="ar"` and RTL.** It is the narration, not supporting copy; leaving it unmarked in English mode had screen readers reading Arabic with an English voice. The English-mode language-leak test now allows exactly this one element and asserts it is the hadith.
- **Consequences:** English readers no longer get the translation and transliteration inside this sheet; both remain on the reading screen under their existing preferences, and the sheet's subject is the evidence. The benefit heading keeps its longer accessible name ("Benefit details") because the sheet's own accessible title is already "Benefit" — without it a heading list showed "Benefit" twice. `authenticityNote` exists for 144 records and is still unsurfaced: it is English-only prose, so a takhrij disclosure like the one in the proposed design would leak English into the Arabic sheet and needs Arabic copy first.

## DEC-081 — an evidence screen for keeping a wird, drafted for review

- **Date:** 2026-08-16
- **Status:** Approved, content pending scholarly review
- **Owner:** User (chose the "draft from well-known primary texts, marked for review" option and named the anchor hadith)
- **Related scope:** new `src/app/content/wirdBenefits.ts` and `src/app/screens/WirdBenefitsScreen.tsx`, `ProgressViews.tsx`, `RoutineGarden.tsx`, `HomeScreen.tsx`, `App.tsx`, both i18n tables
- **Context:** The Zikr benefits index answers "what does this dhikr earn?" but nothing answered "why keep to it every day?" — which is the question the Today's Wird card provokes when a row is unfinished. The content is the hard part: unlike DEC-080, where new benefit text could be grounded in a hadith already reviewed and present in the record, there was no in-repo source to summarise here. Selecting verses, narrations and scholarly sayings is authorship, so the choice was put to the user rather than made silently.
- **Decision:** Draft from well-known primary texts, each cited to its collection and number, and mark the whole file for review in its own header. Nineteen items across three sections. The anchor the user named — `إِذَا مَرِضَ الْعَبْدُ أَوْ سَافَرَ، كُتِبَ لَهُ مِثْلُ مَا كَانَ يَعْمَلُ مُقِيمًا صَحِيحًا` (al-Bukhari 2996) — leads the Sunnah section, because it is the strongest single argument for a fixed portion: the portion keeps earning when illness or travel stops it. It is joined by `أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ` and, most directly on point, Muslim 747 on making up a missed _ḥizb_ between Fajr and Dhuhr — the one narration that names the practice this screen is about.
  - **Companions and later scholars share one section** (`السلف والعلماء`) rather than the four the user listed. Two reasons: at 320px a four-tab row is cramped, and more honestly, there were not four well-cited companion sayings specific to a wird that could be included without weakening the standard the rest of the file meets. Classical works group آثار السلف the same way. The section splits cleanly later if more companion material is supplied.
  - **Qur'an is always rendered in Arabic**, with the English as a meaning beneath it and never as a replacement, matching the Zikr benefits card.
  - **The entry point is a button inside the Today's Wird card**, not a menu item, because the question arrives while looking at an unfinished row.
- **Consequences:** The content is drafted, not reviewed. `wirdBenefits.ts` says so in its header, and the citations are precise enough that a reviewer can check each item against dorar.net or sunnah.com without reading the code. The salaf sayings link to dorar.net searches rather than fixed pages, since those texts have no stable canonical URL; the Qur'an and hadith items link to quran.com and sunnah.com by reference. `BenefitEvidence` is reused via `Omit<…, "kind">` so the two indexes cannot drift apart in shape.

## DEC-082 — the release notes are enforced, stamped, and readable after the update

- **Date:** 2026-08-19
- **Status:** Approved
- **Owner:** User ("contain the recent updates not a repeat of old updates… write this as a rule", then "apply all recommendations")
- **Related scope:** new `scripts/check-release-notes.mjs` and `src/app/screens/settings/WhatsNewPanel.tsx`, `src/app/releaseNotes.ts`, `usePwaLifecycle.ts`, `PwaNotice.tsx`, `App.tsx`, `AboutPanel.tsx`, `SettingsScreen.tsx`, both i18n tables, `.githooks/pre-push`, `AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md`
- **Context:** `public/release-notes.json` had not changed in 37 user-facing commits. It still advertised a smaller bundle, high-contrast coverage and unified menus while the Reader had gained mushaf paging and word meanings, prayers had gained five independently tracked cards, and Settings had gained a reciter picker — none of which any reader was told about. DEC-063 already required the manifest to be maintained on every deployment, so the failure was not a missing rule but an unenforced one. `releaseNotes.test.ts` could not catch it: a file frozen for months still has a perfectly valid shape.
- **Decision:**
  - **The rule is enforced, not documented.** `check-release-notes.mjs` finds the last commit that touched the manifest, lists user-facing commits since (excluding tests, docs and tooling, which have nothing to announce), and fails when any exist. It runs first in `.githooks/pre-push` so it costs milliseconds and fails before the slow gates. `ALLOW_STALE_RELEASE_NOTES=1` covers a release with genuinely nothing to announce, and must be declared in the phase report.
  - **The manifest carries a `release` stamp**, and the check fails when the notes change without it. The stamp is what lets the app distinguish notes it has shown from notes it has not; without enforcement it would be the first field to rot.
  - **The notes outlive the update.** Applying an update reloads the app, so the notes were destroyed at the exact moment they became true — readable only in the seconds before, in a corner, beside a button most people tap immediately. The client now compares the deployed stamp against the last one shown and recaps after the fact. Applying from the prompt records the stamp at that moment, so someone who read the bullets and tapped Refresh is not shown the same four lines again three seconds later; a first run records silently, because a new reader should not be met with a changelog.
  - **Settings › About › What's new** reads the same manifest on demand — the only place these notes are readable at all once an update has been applied.
  - **A malformed served manifest reports to observability.** Both the parse failure and the fetch failure previously fell back to the generic message and vanished. A failed fetch is ordinary offline behaviour and stays silent; a manifest that was served and is invalid is a broken deployment nobody could otherwise discover.
  - **`parseReleaseNotes` now rejects mismatched language counts** rather than serving one language a different set of notes than the other.
- **Consequences:** A push whose range contains user-facing commits cannot land without rewritten notes, which is the intended cost. The startup recap adds one small no-store request per launch, skipped when offline. The pre-existing parser test asserted 4 English notes against 3 Arabic ones — legal before the equal-count rule — and was corrected rather than the rule relaxed. The recap can only fire for readers who already have a recorded stamp, so this release itself is recorded silently and the first recap anyone sees will be the next deployment's.

## DEC-083 — daily progress and prayer state share a fixed midnight rollover

- **Date:** 2026-08-20
- **Status:** Approved
- **Owner:** User (explicitly requested a 12:00 AM reset and current-day prayer timing)
- **Related scope:** `src/app/progress.ts`, `src/app/state.ts`, `src/app/App.tsx`, Progress settings, the shared clock, and prayer-date refreshes
- **Context:** Midnight was the default, but a stored 02:00/04:00/06:00 preference could still delay the practice day, and the live rollover cleared only fully completed collections while reload-time migration cleared partial daily progress too. This made a continuously open app disagree with a freshly opened app. Home and Progress already used a minute-aligned clock and date-keyed prayer refresh, so the prayer pipeline itself was current-day aware.
- **Decision:** Local 00:00 is the only practice-day boundary. Legacy alternative boundaries normalize to midnight and Settings presents the boundary as fixed. When the calendar date changes, partial and complete state is cleared for Morning, Evening, Before Sleep, Waking Up, and After Prayer. Immutable daily-completion history, streaks, session history, saved items, and situational collection progress remain intact. The same date transition advances prayer tracking and triggers Home/Progress to resolve the current day's prayer schedule.
- **Consequences:** A before-sleep routine continued after midnight belongs to the new displayed calendar day. This is preferred over showing one date while writing progress to another. Existing completion-history day keys are not rewritten; only the obsolete boundary preference and active daily routine state migrate.
- **Tests/evidence required:** State migration, persisted new-day reset, live daily-routine reset, minute-clock midnight crossing and visibility resynchronization, focused prayer-time tests, full local gates, green Quality and Pages workflows, and production verification.

## DEC-084 — Angle-based high-latitude fallback

- **Date:** 2026-08-22
- **Status:** Approved
- **Owner:** User (first reliability batch)
- **Related scope:** `prayerCalculation.ts`, `PRAYER_TIMES.md`, and offline calculation tests
- **Context:** The local fallback could place Fajr after Dhuhr or Isha before Maghrib when the selected twilight angle does not occur.
- **Decision:** Retain the selected calculation method and use its twilight angle as a fraction of the real night (`angle / 60 × night duration`) only when that angle is unavailable. The normal solar calculation remains unchanged.
- **Consequences:** This protects ordering for high-latitude summer twilight gaps. Polar day and polar night remain subject to the reader's local authority.
- **Tests/evidence required:** High-latitude ordering regression test and the normal prayer-time suite.

## DEC-085 — Offline city presets reuse the manual location boundary

- **Date:** 2026-08-22
- **Status:** Approved
- **Owner:** User (approved the next non-Mushaf improvement while Quran work ran separately)
- **Related scope:** `prayerLocations.ts`, `NotificationsPanel.tsx`, both i18n tables, and `PRAYER_TIMES.md`
- **Context:** Readers who decline or cannot use GPS previously had to know and enter a city-centre latitude, longitude, and IANA timezone manually. That path works offline but asks for specialist data most readers do not know.
- **Decision:** Ship a curated, bilingual, searchable catalogue of representative city-centre coordinates and IANA timezones in the application bundle. Selecting a city immediately persists through the existing manual `LocationSettings` boundary with `autoDetect: false`. Keep the existing raw fields as the fallback for any place outside the catalogue. Do not add a geocoding service, runtime dependency, or persistence migration.
- **Consequences:** City search and selection work without GPS or network access and do not disclose a reader's location. The catalogue is intentionally finite and uses representative city-centre coordinates; it is not an address-level geocoder.
- **Tests/evidence required:** English, Arabic, country, and alias search coverage; unique IDs; valid coordinate ranges and runtime-recognized IANA timezones; component selection/persistence coverage; narrow-width and RTL visual inspection; full local release gates; green Quality and Pages workflows; and production verification.

## DEC-086 — one semantic Mushaf page; Wird progress stays in the overview

- **Date:** 2026-08-22
- **Status:** Approved
- **Owner:** User (explicit Mushaf and Today's Wird redesign request with four visual references)
- **Related scope:** `KhatmahReaderScreen.tsx`, `MushafPageViewer.tsx`, `QuranWirdScreen.tsx`, both i18n tables, tests, and the Reader contract
- **Context:** The reader repeated orientation through a page footer, a `page / 604` footer control, a Khatmah percentage, and a separate daily-Wird status strip. Difficult-word help existed but was hidden behind an unexplained “ع” switch. Page changes animated after buttons or arrow keys but the visible page could not be dragged. The overview used a rolling seven-day strip, offered a second place to record the last position as read, and rendered a large radial summary plus a separate reading-position card.
- **Decision:** Give the standalone reader one page surface and one visible page indicator. Remove Khatmah and daily-Wird progress from the page; keep one direction-aware linear bar in the dedicated overview. Keep recording explicit and page-local by removing the overview recorder. Always expose reviewed difficult words with colour plus dotted underline and accessible button names. Make the page horizontally draggable with persistent Previous/Next buttons and physical arrow keys as equivalent inputs. Flatten the phone page, preserve a bounded surface on wider screens, keep the reviewed 15-line Unicode data and offline Amiri Quran font, and do not describe that as an exact QCF facsimile. Collapse plan controls behind native disclosure and define the week as local Saturday through Friday.
- **Why:** One indicator answers “where am I” without competing status. The overview answers “how is today's Wird going”; the page answers “what am I reading”. Persistent button alternatives satisfy the same action without a precision drag, and the difficult-word underline prevents meaning from relying on colour alone.
- **Consequences:** Readers record a page only while that page is open. The overview is shorter and cannot accidentally record a stale last position. Exact Madinah print glyph placement remains a separate data/font integration using authoritative per-page QCF assets; the current source-aware semantic text remains selectable and assistive-technology readable.
- **Tests/evidence required:** Saturday-week unit coverage, RTL progress direction, permanent difficult-word button coverage, focused type/lint/unit tests, 320/390/tablet/desktop visual checks, swipe/button/keyboard interaction, full local gates, green Quality and Pages workflows, and production verification.

## DEC-087 — Quran Wird shell and page-specific QCF Mushaf enhancement

- **Date:** 2026-08-22
- **Status:** Approved
- **Owner:** User (explicit correction request with a Madani Mushaf reference)
- **Related scope:** `QuranWirdScreen.tsx`, `KhatmahReaderScreen.tsx`, `MushafPageViewer.tsx`, QCF content boundary, app navigation, i18n, PWA caching, tests, and the Reader contract
- **Context:** The Wird overview used a browser-native plan popup, a title that disagreed with Home, and no app navigation. The reader surrounded the Mushaf with separate application bars, permanently styled difficult words, and constructed verse-number medallions separately from the text. DEC-086 intentionally stopped short of exact QCF glyph integration and required permanently visible difficult-word affordances.
- **Decision:** Name the feature **ورد القرآن / Quran Wird** on Home and the overview; restore normal responsive navigation to the overview; and use the shared Radix Select primitive for its plan. Remove the reader's external bars and place orientation/actions in reserved header/footer space inside the Mushaf page, auto-hiding them after reading begins with an accessible reveal control. Replace permanent word marking with an explicit in-page meanings toggle. Preserve the reviewed local Unicode page as the immediate offline source, then merge official Quran Foundation QCF V2 glyph codes and line numbers by verse/word position without replacing local semantic Quran text. Load the official page-specific QCF V2 font at runtime and cache recently read page data/fonts; if either remote asset is unavailable, continue with local Unicode/Amiri rendering.
- **Why:** This makes sacred text visually dominant, removes redundant containers, gives the plan menu the same focus/shape/RTL behavior as the rest of the product, and aligns word help with user control. QCF's own verse-end glyphs resolve the separate-number alignment problem while semantic local text and offline fallback protect accessibility and reliability.
- **Consequences:** DEC-086's permanent difficult-word styling and fixed external navigation row are superseded. QCF fidelity applies after a page-specific font and glyph payload are available or cached; the app must not describe the Unicode fallback as pixel-identical. The feature adds no runtime dependency and changes no reviewed Quran wording, meaning, attribution, page count, progress shape, or persistence shape.
- **Tests/evidence required:** shared-select interaction, consistent naming, overview app navigation, meanings on/off behavior, QCF parsing/merge semantics, local fallback, one in-page page indicator, auto-hide/reveal, swipe/button/keyboard parity, responsive line-fit checks, full local gates, green Quality and Pages workflows, and production verification.

## DEC-088 — atomic Mushaf typography and labelled in-page controls

- **Date:** 2026-08-22
- **Status:** Approved
- **Owner:** User (explicitly requested the recent enlarged view only, 95% mobile fill, icon-plus-text options, difficult-word highlighting, perfect performance, and deployment)
- **Related scope:** `KhatmahReaderScreen.tsx`, `MushafPageViewer.tsx`, QCF loading/cache boundary, i18n, responsive browser coverage, and the Reader contract
- **Context:** DEC-087 rendered the reviewed local Unicode page immediately, then replaced its line data and font after the QCF payload and page-specific font arrived. That protected time-to-text but made readers watch a smaller fallback page resize into the intended Mushaf. The in-page header also exposed several icon-only actions at once, while difficult-word styling could inherit form-control metrics in the fallback renderer.
- **Decision:** Treat QCF page data and its page-specific font as one enhancement and mount a page only after the local and enhanced outcomes settle. Use the enhanced page once when both assets are ready; after a bounded 1.8-second wait, use the local Unicode/Amiri page once and do not replace it mid-read. Keep four resolved QCF pages in memory and preload the next page after the current enhanced page settles, except when the browser reports data-saving mode. Make the permanent header Back + surah/juz + Options and the footer Previous + Record page + Page number + Next; every target combines icon and visible text. Put bookmark, theme, and difficult-word help in the shared labelled Options menu. Preserve identical inline metrics when difficult-word help is toggled.
- **Why:** A short loading state is less disorienting than visible sacred-text reflow. Progressive disclosure leaves orientation and page turning immediately recognizable without crowding a 320px page. Bounded fallback keeps offline and poor-network reading reliable, while a small cache and adjacent preload speed the common forward-reading path without an unbounded download.
- **Consequences:** DEC-087's “immediate fallback, then enhance in place” sequence is superseded. Network failure never blocks beyond the bounded enhancement window; a page that falls back stays visually stable for that reading. The 320×700 page surface must occupy at least 95% of the viewport with zero horizontal overflow, visible reader targets must meet the 44px baseline, and the reveal action remains available after chrome auto-hide.
- **Tests/evidence required:** font-readiness unit coverage, difficult-word line-metric regression coverage, 320×700 page-fill and overflow assertions, labelled Options/menu/reveal checks, swipe/button/keyboard parity, full local gates, green Quality and Pages workflows, and production verification.

## DEC-089 — the Mushaf page is the whole screen, cut from one reference

- **Date:** 2026-08-23
- **Status:** Approved
- **Owner:** User (explicit request: fill the screen, keep the toolbar, bolder text, fix the reversed page turn, add a difficult-words switch, shrink the surah title, replace the sluggish animation, match the real Mushaf against one chosen reference, and cut gate time)
- **Related scope:** `KhatmahReaderScreen.tsx`, `MushafPageViewer.tsx`, `ScreenContainer.tsx`, `content/qcfMushaf.ts`, `public/data/mushaf/*`, `scripts/prepare-mushaf-pages.mjs`, PWA caching, `vitest.config.ts`, `playwright.config.ts`, `scripts/run-checks.mjs`
- **Context:** DEC-088 shipped a bounded page card inside screen padding, and treated QCF as a runtime enhancement fetched from api.quran.com with a page-specific font. Two renderings therefore existed — QCF and a Unicode fallback — and the shipped per-word line map did not always agree with the QCF layout. On page 599 the local map put ten words where the reference puts twelve and placed the surah-break slots four lines off, so the fallback lines ran past both paper edges and were clipped. The Arabic footer mapped its left control to "next", the difficult-word help lived inside the Options menu, the in-page surah heading was three line-heights tall, and each turn cost a spring slide plus a network round trip.
- **Decision:** Adopt the **King Fahd Complex Madani Mushaf, 15 lines per page, 604 pages, QCF v2** as the single reference and ship both halves of it. `scripts/prepare-mushaf-pages.mjs` rewrites `public/data/mushaf/<page>.json` with the reference line numbers and the `code_v2` glyph for every word, preserving each word's reviewed Uthmani text byte for byte; the runtime no longer calls api.quran.com at all, and the page font is stored in Cache Storage on first load. Render the page edge to edge at every width, with the existing header and footer chrome unchanged; on screens wider than the page's proportion the paper still fills the viewport while the fifteen-line column keeps the Mushaf's measure. Always lay out fifteen equal line slots, justify each line to both margins, and scale any overlong line down to fit rather than clipping it. Give the surah heading exactly one line slot. Add a hairline text stroke instead of synthetic bold. Map the forward-pointing control and `ArrowRight` to the next page in both directions. Expose difficult words through a `role="switch"` control on the page toolbar and drop the duplicate menu entry. Replace the spring slide and the motion-driven drag with a 150 ms cross-fade and pointer handlers that write one transform.
- **Why:** One reference is the only way "each page matches the Mushaf" can be verified; two half-agreeing layouts guaranteed the clipping. Shipping the glyph codes turns a page turn from a network round trip into a local cache hit, which is also what makes offline reading real rather than degraded. Faux-bold smears a single-weight glyph face, so weight has to come from a stroke.
- **Consequences:** DEC-088's bounded page card, its 1.8-second enhancement window, and its Options-menu difficult-word entry are superseded, as is DEC-086/DEC-087's Arabic-inverted page-turn mapping. `public/data/mushaf` grows by ~500 kB (2.31 MB → 2.80 MB); measured `dist/` stays near 6.1 MB against the 8 MB budget. Re-running the preparation script requires network access to api.quran.com but nothing at runtime does.
- **Also decided (gate speed):** Vitest moves to worker threads with a shared module registry, with the two suites that genuinely need a fresh registry named explicitly in `vitest.config.ts`; `pnpm check` runs its independent stages concurrently; and the two non-desktop Playwright device projects run only the specs whose assertions depend on the device, with `E2E_FULL_MATRIX=1` restoring the full matrix for release evidence. Playwright workers become 3 everywhere, the pool CI had already validated: the ceiling is the single `vite preview` process feeding every browser, not the cores, and above it the load-sensitive reader and navigation specs time out and the home hero's photograph is dropped often enough to fail the imagery spec. `retries` stays at 0. `reuseExistingServer` stays `false` — reuse saves ~13 s and lets a leftover preview serve a half-written `.playwright-dist`, which fails the offline spec in a way that reads exactly like a code regression.
- **Tests/evidence required:** fifteen-slot and justified-line coverage, no-bleed assertion at 320 px, page-fill assertion, switch semantics and geometry-stability coverage, next/previous and arrow-key mapping coverage in Arabic, page data parse/cache/prefetch coverage, full local gates, and before/after gate timings recorded in `docs/agent/MUSHAF_FIDELITY_CHECKLIST.md`.

## DEC-090 — one edition defines a page; the running heads stay on the paper

- **Date:** 2026-08-23
- **Status:** Approved
- **Owner:** User ("several issues still persist with the mushaf... and don't make the header or footer control disappear")
- **Related scope:** `scripts/prepare-mushaf-pages.mjs`, `public/data/mushaf/*`, `MushafPageViewer.tsx`, `KhatmahReaderScreen.tsx`, i18n, tests
- **Context:** DEC-089 named QCF v2 the reference but only took two of the three things that define a printed page from it — the line number and the glyph — leaving the verse-to-page assignment as it found it. The two disagree on 25 pages (361 words). On page 121 the reader printed verse 5:77 _after_ 5:83, drawn in page 120's glyphs, which page 121's font cannot render: the reader showed two lines of garbage. The trap that caused it is that `api.quran.com` answers a different question depending on the fields requested — `word_fields=page_number` returns the default script's pagination, `word_fields=code_v2,page_number` returns the v2 font's, and only the second matches the glyphs. Separately, a fixed `92cqh` measure left the widest line covering ~76% of the column on tablet and desktop, so every line fell below the justify threshold and the page rendered as a narrow ragged strip with wide margins; and the page chrome faded out after 3.5 s, taking the surah, juz, page number and all controls behind a small reveal button.
- **Decision:** All three page-defining facts — which words are on the page, which line each sits on, and which glyph draws it — come from the QCF v2 reference, placed by each word's **v2** `page_number`. The generator refuses to write unless every word in the Mushaf is accounted for exactly once, so a partial or reordered rebuild fails loudly rather than shipping. The reading measure is **derived** from the one fixed constraint (fifteen lines in the height of the paper) rather than chosen: the column is set to the width the vertically-limited type actually spans, so the widest line always lands on the margin. The page header and footer are **permanent** — no auto-hide, no reveal control. A page mounts once in its final typeface, with a bounded wait before settling for the Unicode fallback.
- **Why:** A page assembled from two editions is not a faithful page in the way that matters — it can print the Qur'an out of order. Deriving the measure makes the width and height constraints agree instead of competing, and costs nothing in type size (measured: 35.0 px at the old cap, 34.7 px at the derived one, with line fill going from 0.76 to 0.97). A printed Mushaf keeps its running heads on the paper; hiding them removed the reader's only answer to "where am I".
- **Consequences:** DEC-088's auto-hiding chrome and its reveal control are superseded, along with the `mushaf.pageControls` and `mushaf.showPageControls` copy. DEC-089's page assignment is superseded. 36 page files change; no Arabic character changes and the word count is unchanged at 83,665, verified by comparing every `verse:position` before and after. Re-running the generator needs network access to api.quran.com; nothing at run time does.
- **Also decided:** a word may never sit on an earlier line than the word before it in its own verse — that is an impossibility, not a layout choice. The reference carries exactly one such record (page 589 puts the ayah marker of 84:21 on line 13 while words 3-6 of that verse are on line 14, which would print the verse number mid-sentence a line above the words it closes). The generator pulls such a word down to its predecessor's line, the smallest correction that restores reading order, and reports how many it settled.
- **Tests/evidence required:** generator refusal on an incomplete rebuild, before/after word-identity comparison across all 604 pages, permanent-chrome assertion after the old 3.5 s hide window, line-fill and no-bleed assertions, full local gates, and screenshots at 390 px and 1085 px. `src/app/content/mushafPageData.test.ts` holds the offline invariants: the reading-order check it adds failed 1714 times on the pre-DEC-090 data and passes now.

## DEC-091 — the chrome belongs to the page, and steps aside while you read

- **Date:** 2026-08-23
- **Status:** Approved
- **Owner:** User ("the previous and next buttons are misplaced in desktop… the entire screen with the menu moves… the menu bars should hide after while… users should be able to see the progress for their wird")
- **Related scope:** `MushafPageViewer.tsx`, `KhatmahReaderScreen.tsx`, `quranWirdGoal.ts`, `QuranWirdScreen.tsx`, `App.tsx`, i18n, tests
- **Context:** DEC-090 made the chrome permanent at the owner's instruction, and left three things wrong. The header and footer spanned the full display, so on a 2000 px screen Previous sat in the far left corner and Next in the far right, a thousand pixels from the page they turn. A page drag transformed the whole viewer, chrome included, so the toolbars slid off with the paper. And permanent chrome, having been asked for, turned out not to be what reading wants.
- **Decision:** The chrome is part of the page, not the window: both rows are held to the page's own derived measure, so they sit under the paper at every width. A page turn drags **only** the paper. The controls step aside after 4.5 s and return on a tap anywhere on the paper or on the next page turn; the reserved band keeps its height either way, so hiding never resizes the reading canvas. A slim status line stays behind carrying the page number and today's wird. The wird bar reads against the goal chosen on the overview, via one shared `effectiveDailyGoal` used by both screens.
- **Why:** Controls that belong to a page should be measured against that page — spreading them to the screen edges made them read as application chrome that happened to be nearby. Hiding them is right for reading, but hiding _orientation_ is not, which is why the status line stays: "where am I" and "how is the wird going" are the two questions a reader asks mid-page, and neither is worth a tap.
- **Consequences:** DEC-090's permanent chrome is superseded; the auto-hide returns, but with a tap target that is the whole page rather than one small button, and with orientation preserved. Hidden controls use `visibility`, which removes them from the tab order — so **anyone driving by keyboard holds the controls open until they touch the page again**, or they would be stranded with no way to tab back. The reader now takes `quranWirdPlan`.
- **Tests/evidence required:** measured button placement at 320/390/1280/2000 px, proof that a drag moves the paper and not the header, zero focusable controls while hidden, keyboard-driven reading keeping the controls up past the idle window, wird progress against a chosen plan and its absence without one, and full local gates.

## DEC-092 — one page-turn rule for the whole app, and nothing dropped from a page

- **Date:** 2026-08-23
- **Status:** Approved
- **Owner:** User ("continue any missing items")
- **Related scope:** `MushafPageViewer.tsx`, `MushafImmersiveReader.tsx`, `content/qcfMushaf.ts`, `main.tsx`, tests
- **Context:** The review of 2026-08-23 left seven items open. Two were defects rather than polish. Nineteen surahs begin on the second line of their page, leaving one slot where both the heading and the basmalah belong; the inference put the basmalah there and dropped the surah name, and on At-Tawbah's page — which takes no basmalah — left the slot blank. Separately, the immersive reader still inverted the arrow keys under RTL while the Mushaf reader, since DEC-089, does not, so the same key turned the page two different ways depending on which reader you were in.
- **Decision:** When a surah opens with a single slot to spare, that slot carries a combined band with the surah name and the basmalah beneath it — nothing on a Qur'an page is dropped for want of room. The immersive reader adopts DEC-089's rule: `ArrowRight` advances and `ArrowLeft` goes back in both directions, and its footer is laid out left to right so Previous sits on the left and Next on the right, with physical rather than logical arrows.
- **Also decided:** QCF lines carry no inter-word gap — the glyph advances already hold the spacing the page was cut with, and adding our own widened it; the Unicode fallback keeps its gap because it has no such spacing built in. Ayah markers in the fallback are set in the page's own ink rather than the accent colour. A word popover is passed only to the line that holds it, instead of re-rendering all fifteen. The two caches DEC-089 orphaned are deleted at startup: Workbox tidies only its own precache, so every browser from before that release still carried page data we now ship and fonts we now store ourselves.
- **Consequences:** DEC-086's immersive-reader arrow convention is superseded. The 19 affected pages gain a heading they were missing; no Qur'anic text changes.
- **Tests/evidence required:** unit coverage for both opening-band cases including At-Tawbah, the immersive spec asserting the forward key advances under RTL, and full local gates.
- **Left open deliberately:** the two-page desktop spread. It changes the page model rather than its styling — one set of chrome across two canvases, navigation stepping by two, the fitter measuring two pages — and is worth its own change rather than being appended to this one.

## DEC-093 — ghareeb glosses for the whole Qur'an, and a quieter page

- **Date:** 2026-08-23
- **Status:** Approved
- **Owner:** User (Mushaf review: heading too heavy, glosses incomplete, line spacing tight, index unusable on a phone, duplicated page control, switch and menu out of keeping)
- **Related scope:** `scripts/generate-quran-word-meanings.mjs`, `content/quranWordMeanings.ts`, `public/data/word-meanings/*`, `MushafPageViewer.tsx`, `KhatmahReaderScreen.tsx`, `MushafNavigationModal.tsx`, i18n
- **Context:** Difficult-word help covered 8 surahs — 176 verses, 2.8% of the Qur'an — because the generator downloaded a vetted 114-surah source and then kept seven of them. The switch was therefore offered on every page of the Mushaf while doing nothing on 97% of them. Separately the surah heading was a filled, bordered gold box heavier than the Qur'anic text beside it; lines were tight; the index sheet was a short bottom sheet whose search field scrolled away with its own results on a phone; the footer's page button opened the same index as the header's surah name; and the options menu arrived in the app's popover colours on top of a parchment page.
- **Decision:** Ship the ghareeb glosses for all 114 surahs — 5,085 verses, 11,365 glosses — from the source the app already cites. They are **not** bundled: 1.03 MB to serve one page at a time would be paid by every visitor, so the Mushaf fetches a surah at a time and settles them with the page, while the azkar reader keeps its bundled subset for its synchronous offline path. Reviewed glosses win over sourced ones where both exist. The surah heading loses its box and its fill: hairline rules, a small ornament, and the name at 0.6em. Leading increases (slot ink allowance 0.94 → 0.88). The index is a full-height sheet on a phone with a sticky search row. The footer's page control becomes a readout, since the header already opens the index. The options menu wears the page's own surface. One progressbar carries wird progress — the hairline along the bottom edge — with the footer showing it as text.
- **Why:** A reading aid that is present but empty on 97% of pages is worse than absent, because the reader learns it does nothing. The heading was competing with the text it announces. Two controls opening one panel is two places to learn and one to forget.
- **Consequences:** `public/data/word-meanings/` adds ~1.03 MB to `dist`, taking it to 7.13 MB against the 8 MB budget — meaningfully less headroom, and worth watching before the next asset lands. DEC-092's gold heading band is superseded.
- **Also fixed:** the generator silently deleted Al-Baqarah's reviewed glosses on every run — they shipped in its output but were absent from its list, and their wording and orthography are hand-authored, not the source's. It now names everything it ships and carries reviewed surahs across untouched, so it can be re-run safely.
- **Tests/evidence required:** i18n key integrity for the new clear-search label, unit coverage unchanged, e2e gloss count relaxed from exactly three to at least three, and full local gates.
- **Left open:** the page-turn direction, which has now been specified two opposite ways; and the two-page desktop spread from DEC-092.

## DEC-094 — the Mushaf turns the way the pages are bound

- **Date:** 2026-08-23
- **Status:** Approved
- **Owner:** User ("the right button or the arrow indicating right should move back (matching the correct swipe on mobile) and left button should have next text instead of before and should move users forward")
- **Related scope:** `KhatmahReaderScreen.tsx`, `MushafImmersiveReader.tsx`, both readers' specs
- **Context:** Page-turn direction was specified three times and implemented two opposite ways. DEC-086 shipped the paper convention. DEC-089 inverted it to right = forward after "the navigation works the opposite way I expect", and DEC-092 spread that inversion to the immersive reader for consistency. The owner then reported the arrows as switched again, with the reasoning that a right-pointing control should move rightward — which in a right-to-left book is backwards.
- **Decision:** The Mushaf follows the paper. **Moving right moves back towards page one; moving left moves forward.** The footer puts التالي on the left with a left chevron and السابق on the right with a right chevron; `ArrowRight` goes back and `ArrowLeft` goes forward. Both readers follow the same rule, and it does not vary by interface language: the book is bound right-to-left whatever the UI is set to.
- **Why:** This is the only mapping where the buttons, the arrow keys and the swipe all agree. Dragging the paper rightwards already brought the earlier page back — the gesture was right the whole time, and the arrows were arguing with it. Anchoring to the physical object rather than to a media-player metaphor also gives a reason that will still hold next time someone asks.
- **Consequences:** DEC-089 and DEC-092's inverted mapping are superseded; DEC-086's original convention is restored and now stated with its reasoning. Asked before implementing this time, after two flips: the owner chose the paper convention explicitly.
- **Tests/evidence required:** unit coverage of both arrow keys and both footer controls in Arabic, both readers' specs asserting the direction, and full local gates.

## DEC-095 — the page reads itself; the chrome gets out of the way

- **Date:** 2026-08-23
- **Status:** Approved
- **Owner:** User (Mushaf review: record button unnecessary, page number tangled with progress, heading still heavy, switch label flat, options menu off-system, soft dark not soft, bar contents mispositioned, menu should split, plus "search online for Quran best practices and apply them")
- **Related scope:** `MushafPageViewer.tsx`, `KhatmahReaderScreen.tsx`, i18n, both readers' tests
- **Research applied:** dark-mode guidance converges on avoiding pure black for long reading — near-white on near-black causes halation, and 4.5:1 is the AA floor rather than a target. The night themes were running 17.6:1 (soft dark) and 16.2:1 (parchment at night), roughly four times the floor.
- **Decision:**
  - **Pages count themselves.** The record button is gone; a page is credited after a four-second dwell, which separates reading it from flicking past it. Asking for a tap to log work already done put a receipt in the reader's way while their hands were on the swipe.
  - **Finishing the wird says so.** The progress bar turns to the success colour and a `role="status"` notice appears once per day. It is a notice, not a dialog — reading past the goal is a good thing to do and nothing should need dismissing first.
  - **Location and effort are separate.** The page number sits alone in the footer; wird progress lives on the bar above it and, when the chrome steps aside, at the opposite end of the status line. Running them together read as one number.
  - **The heading gets quieter still**: 0.52em, semibold rather than bold, wider tracking, and a double rule either side — the printed ornament, carried at one line height.
  - **The basmalah is set deliberately** in the Mushaf face rather than falling through the stack from a page font that has no glyph for it.
  - **Night themes soften** to about 12:1 — parchment-at-night `#191d26` on `#e6e1d6`, soft dark `#1a1d23` on `#ded8cc`, warm rather than blue. OLED keeps pure black deliberately: it is the high-contrast option and is labelled as such.
  - **The bar splits by kind.** Saving your place is a frequent, reversible, single act, so it is a control on the bar rather than two taps inside a menu; what remains behind the menu is one kind of thing — how the page looks. The switch reads **معاني الكلمات / Word meanings**, an invitation rather than a warning about difficulty.
- **Why the bars carry what they carry:** the top names _what_ you are reading (surah and juz) because that is stable across many pages and is what you look up when you return; the bottom carries _where_ you are (page) and _how far_ you have come (wird), which change with every turn. Identity above, position below — so the eye learns one place for each question.
- **Performance:** glosses no longer block a page turn unless the switch is on. Awaiting them unconditionally put a 73 kB fetch in front of every page of Al-Baqarah to pay for a feature that was switched off; with the switch off they warm in the background.
- **Consequences:** `mushaf.recordPage`, `mushaf.pageRecorded` and `mushaf.difficultWords` fall out of use; the last is removed. DEC-093's heading sizing and DEC-088's manual recording are superseded.
- **Tests/evidence required:** auto-record verified against persisted state, completion notice rendered, measured theme contrast, unit and e2e updated for the renamed switch, full local gates.
- **Noted, not taken:** a dedicated surah-name font exists (QUL "Surah name font v2", ligatures `surah001`–`surah114`). It would give authentic calligraphy for headings but adds a third-party font fetch; deferred against the same request's performance ask.

## DEC-096 — two facing pages on a screen with room for them

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User ("implement any missing recommendation or missing items from before")
- **Related scope:** `MushafPageViewer.tsx`, `KhatmahReaderScreen.tsx`, i18n, unit tests
- **Context:** The last item left open across DEC-092, DEC-093 and DEC-095. A single page on a 1440px display leaves most of the screen empty, because the measure is derived from the page's own proportion and cannot honestly be widened.
- **Decision:** On a screen with room — at least 1024px wide and at least 1.4 times as wide as it is tall — the reader shows the two facing pages of a spread. Below that it stays single, because a narrower pair would read worse than one page does now. The page canvas is now its own component, so each page keeps its own fitter, its own derived measure and its own open gloss; nothing about a page is shared with its neighbour. Turns step by two when a spread is showing.
- **The pairing:** the Mushaf opens with page 1 on the right, so pairs run (1,2), (3,4)… — the odd page is always the right-hand one, and the reader moves leftwards. The pair is derived from the current page's **parity**, not from assuming the current page is the right-hand one. That assumption was the first implementation and it rendered page 50 twice.
- **Why the threshold is a ratio, not a width:** a Mushaf page is about two thirds as wide as it is tall, so two of them plus a gutter need roughly 1.4× the height in width. A short, wide window and a tall, wide window are different problems, and only the width test would have got the second one wrong.
- **Consequences:** the `article` names both pages when it holds both, so assistive technology announces the spread rather than one arbitrary half. Specs that drive the reader at desktop size and assert a single page must set a narrow viewport, as `khatmah-reader.spec.ts` already does.
- **Tests/evidence required:** unit coverage that arriving on either half yields the same pair with the odd page first, and that a narrow screen stays single; full local gates; a desktop screenshot.
- **Still not taken:** the QUL surah-name font. Self-hosting it would answer the runtime-dependency objection, but redistributing a third-party font is a licensing decision rather than an engineering one, so it stays with the owner.

## DEC-097 — mobile feedback stays legible and inside its owning surface

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User (attached mobile issue report)
- **Related scope:** Quran Wird overview/reader, Home Wird disclosure, Arabic typography roles, Home completion motion
- **Context:** Device screenshots exposed four shared-root defects: dark Mushaf chrome inherited black ink from a light app theme; the daily completion notice stayed over the page until dismissed; the open reading-plan divider crowded its Arabic summary; and the Palm explanation was absolutely positioned from its icon and could leave the card. The same review confirmed the legacy `font-arabic` alias mixed UI and devotional families.
- **Decision:** Mushaf chrome now owns contrast per page theme; the completion status is opaque, wrapping, clear of the footer, and auto-dismissed after four seconds; the plan summary reserves vertical separation; and the Palm explanation is an in-flow full-width disclosure with shorter bilingual copy. Arabic UI uses `arabic-ui`, while devotional text uses `zikr-text`. The Home completion card exits icon, title, support copy, then contracts its grid row within the existing 500 ms emphasis window. Desktop/tablet Mushaf footer shows the existing arrow-key behavior as a secondary hint.
- **Preserved:** The 1 px facing-page seam is already below the requested 64 px maximum; the fifteen derived page slots already use available height responsively; page turns already use a 150 ms opacity transition with reduced-motion support; and the concise anchored difficult-word popover already provides word, meaning, pointer, theme tokens, keyboard access, and collision handling. These were verified rather than rebuilt.
- **Tests/evidence required:** focused unit coverage for disclosure flow, typography roles, notice lifecycle/chrome contrast, completion exit hooks, focused mobile browser coverage, then the full repository release gates.

## DEC-098 — one theme vocabulary and measured Mushaf comfort

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User (approved the recommended treatment for the remaining seven items)
- **Related scope:** Category list, Palm disclosure, Home completion, standalone Mushaf, word meanings, theme persistence, tests
- **Decision:** Number badges use an opaque primary surface and contrasting numeral. The Palm disclosure stays in flow with shorter professional bilingual copy. Home completion enters surface, copy, then check and exits in reverse before its row contracts. Facing-page content aligns toward the spine with a maximum 64 px gutter; tablet and desktop reduce ink allowance slightly to add leading without removing any of the fifteen page lines or covering the footer. The standalone Mushaf follows the app's Midnight, Dark, or Light theme by default, with OLED retained only as an explicit high-contrast override; legacy parchment and white preferences migrate to follow-app and Light respectively. Difficult-word help reuses the shared anchored popover and adds the concise-meaning label, ayah, and authentic King Fahd source, without audio or unsupported root derivation.
- **Why:** These changes solve the reported contrast, clipping, dead-space, reading-comfort, and visual-consistency defects at shared boundaries. Static Arabic DOM and compositor-friendly transforms preserve reading order, reduced motion, and offline page layout.
- **Tests/evidence required:** preference migration, app-theme resolution, semantic dark chrome, sourced popover anatomy, capped spread hooks, symmetric completion hooks, focused mobile/desktop browser screenshots, and the full release gates.

## DEC-099 — Quran progress is event-based and plan ranges are explicit

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User (requested completion and correction of the consolidated audit plan)
- **Related scope:** Quran progress persistence, Home resume card, Wird overview, Mushaf reader, state merge and normalization
- **Decision:** One devotional-day key is threaded through Quran and azkar progress; the product boundary remains the fixed local-midnight rule in DEC-083, while components continue to accept the configured boundary input for compatibility and seam testing. A forward page turn records the pages that were actually visible, including both pages of a spread, as one undoable reading event. Loading a page never completes it. Current location, the one intentional reading bookmark, completed pages, whole-page bookmarks, and verse bookmarks remain separate state. Adaptive plans persist an inclusive start page and target page, calculate against a supplied day key rather than the system clock, snapshot each day's displayed goal, and expose expiry as an action state rather than completed progress.
- **Consequences:** Home can distinguish a first reading from a real continuation; the overview shows exact page, surah, juz, daily progress, Khatmah orientation, quantitative Saturday-to-Friday history, and whole-event Undo. State normalization rejects malformed settings and merges same-day pages without losing concurrent progress.
- **Tests/evidence required:** 03:00-boundary seam coverage at 01:30, inclusive range arithmetic, explicit expiry, spread-aware recording and Undo, persisted/merged state coverage, and the full release gates.

## DEC-100 — canonical Mushaf geometry and study actions have separate interaction layers

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User (requested the remaining reader accessibility and ayah-study work without empty placeholders)
- **Related scope:** Mushaf page viewer, Comfort mode, navigation index, ayah actions, directionality, accessibility
- **Decision:** The 15-line page is a facsimile and its geometry is data, not styling. Page mode may adjust the ink-to-slot allowance but must not reflow or alter the fifteen-line geometry. Larger text belongs in a separate Comfort mode that reflows canonical Unicode Quran text. In QCF mode, visible glyphs are PUA code points and semantic Uthmani text is carried separately, so selection-copy is broken by construction; tap or long-press opens an ayah sheet whose copy/share actions reconstruct canonical reviewed text across page boundaries. Ayah bookmarks persist verse key plus authoritative page and navigate back with temporary highlighting. Translation, Tafsir, and Quran-wide search remain deferred until reviewed local data and an offline index exist; no coming-soon controls are shown.
- **Direction rule:** The article remains RTL because Quran reading order is RTL. Application chrome inherits the current UI direction. The page-turn group alone uses an isolated physical LTR layout: forward/ArrowLeft stays on the physical left and back/ArrowRight on the physical right in both Arabic and English. DOM and keyboard order stay stable and are never swapped by language.
- **Accessibility:** Index navigation uses the APG tab pattern; each visible Mushaf page has its own named structure; page, surah, and juz changes are announced; page keys, Home, End, and Escape are scoped away from interactive controls and modal surfaces; ordinary actions retain 44 px targets and visible 3 px focus.
- **Tests/evidence required:** Arabic and English direction-seam tests, tab semantics and keyboard behavior, canonical cross-page copy, ayah bookmark navigation, Comfort-mode controls, page-level structure, focused browser screenshots, and the full release gates.

## DEC-101 — optional navigation motion must never weaken navigation or dialog semantics

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User (requested a full post-deployment scan and implementation of verified improvements)
- **Related scope:** shared View Transitions utility, responsive dialog/sheet primitive, reduced-motion and accessibility contracts
- **Context:** Production navigation completed successfully but an optional View Transition could reject its `ready` promise when a newer transition won or the browser timed out the animation. Because the promise was ignored, the expected animation skip leaked as an unhandled console error. The same scan found that every shared modal and drawer repeated its accessible title as a hidden description, making assistive technology announce the title twice. The motion helper also assumed `matchMedia` existed even though the application explicitly supports embedded browsers where it may not.
- **Decision:** Treat the View Transitions API strictly as progressive enhancement: guard `matchMedia`, keep the destination update synchronous, and consume only the animation-level `ready` rejection. Do not consume `updateCallbackDone` or `finished`, so callback failures remain observable. Shared dialogs and sheets expose one hidden title and use only a caller-supplied `aria-describedby` relationship when meaningful description copy exists; they never invent a description by repeating the title.
- **Consequences:** A browser may skip decorative navigation motion without producing an unhandled rejection or blocking the destination. Reduced-motion and older embedded-browser paths remain safe. Dialog announcements become concise while existing Ayah, word-meaning, and reference descriptions remain connected.
- **Tests/evidence required:** unit coverage for reduced motion, missing `matchMedia`, rejected transition readiness, accessible dialog names, and caller-owned descriptions; focused Quran/accessibility/PWA/offline browser coverage; full release gates and production verification.

## DEC-102 — the canonical Mushaf stays visible, contextual, and physically predictable

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User (reference screenshots plus explicit requests for compact ornament, smaller basmalah, desktop-only facing pages, permanent controls, right-forward gestures, removal of the old reader, a quieter settings menu, and faster spread turns)
- **Related scope:** `KhatmahReaderScreen.tsx`, `MushafPageViewer.tsx`, `MushafImmersiveReader.tsx`, Mushaf preferences, responsive layout, tests
- **Decision:** The standalone reader always renders the canonical 15-line facsimile. The reflow/Comfort preference and keep-controls-visible preference are retired and dropped during normalization. Header and footer controls stay visible. The settings menu exposes theme and, only where two pages physically fit, desktop layout through nested submenus; page bookmark remains one action row. Facing pages can never be forced below the 1024px and 1.4 aspect-ratio fit gates. Their center gutter is 24–48px. Swipe right, `ArrowRight`, and the right-hand Next button advance; swipe left, `ArrowLeft`, and the left-hand Previous button go back in Arabic and English. Both halves of a desktop spread load concurrently and replace the prior spread together. Surah openings use a compact symmetric in-code arabesque and a smaller basmalah in the dedicated Mushaf face.
- **Why:** The canonical page is the product; keeping an alternate numbered reflow view in the same menu made navigation appear to return to an obsolete reader and encouraged geometry changes the facsimile contract forbids. Permanent orientation and semantic direction reduce relearning. Nested, contextual settings remove choices that cannot affect the current viewport. Concurrent spread settlement removes the visible single-page intermediate state that made local desktop turns feel sluggish.
- **Consequences:** DEC-091's auto-hide behavior, DEC-094/DEC-100's paper-bound direction mapping, and DEC-100's standalone Comfort mode are superseded. Existing stored values are safely ignored rather than migrated into new behavior. The long-surah immersive reader keeps its separate fit/comfort presentation but adopts the same physical key and button direction.
- **Tests/evidence required:** ornament and basmalah typography checks, permanent chrome after the old idle window, mobile forced-spread refusal, desktop-only layout menu, concurrent facing-page load, Arabic/English button-key-swipe parity, focused mobile/desktop screenshots, full local gates, and production verification.

## DEC-103 — Surah openings use a fixed curved frame and fitter-independent Bismillah

- **Date:** 2026-08-24
- **Status:** Approved
- **Owner:** User (option 1 or 3 reference, explicit request for consistent Bismillah sizing, in-code ornament, real Arabic text, and unchanged fifteen-line geometry)
- **Context:** DEC-102 made the Surah heading compact, but the first implementation reduced the reference to a plain rule-and-flourish band. Its `em`-based Bismillah also inherited each page's fitted Quran size, so two Surah openings at the same viewport could render the same phrase at different sizes. Nineteen Surahs still require the heading and Bismillah to share one canonical line slot, so adding arbitrary padding or height would corrupt page geometry.
- **Decision:** Use the reference's modern-curved option: one reusable, non-interactive inline SVG outline with two small mirrored rosettes, semantic accent colour, and a real Arabic `h2`. It receives the existing line slot and cannot create another one. Both ordinary and combined openings render their existing reviewed Bismillah strings through one component whose pixel-and-container clamp is independent of the per-page line fitter. A combined opening divides its one canonical slot internally between the compact heading and the same-size Bismillah. At-Tawbah remains the no-Bismillah exception. No image asset, filter, dependency, Quran text, line inference, slot count, or page-fit constant changes.
- **Consequences:** This supersedes DEC-102's visual wording for the Surah ornament while preserving its compactness and all canonical pagination contracts. At the same viewport, every Bismillah has the same computed size; only the heading tightens inside a shared slot. Theme differences come entirely from semantic tokens.
- **Tests/evidence required:** unit checks for shared typography, semantic heading and decorative SVG; a 320×568 browser regression across ordinary, combined, and At-Tawbah openings; fifteen-slot, clipping and overflow assertions; long-name, all-theme and desktop-spread visual review; full release gates and production verification.

## DEC-104 — reading choices are visible, calendar-aware, and optional

- **Date:** 2026-08-26
- **Status:** Approved
- **Owner:** User (explicit request for simpler Hijri/Gregorian choices, free reading, RTL repair, and accessible selection colour)
- **Related scope:** Quran Wird overview, Mushaf progress recording, Home Quran card, persistence, i18n, tests
- **Decision:** Replace the plan-type dropdown with four native radio-card choices: pages per day, finish by the end of the current Hijri month, finish by the end of the current Gregorian month, and read freely. Month plans use the inclusive days remaining to the selected calendar's real month boundary and calculate the adaptive daily target from the reader's current page. Free reading continues to persist the current Mushaf position but does not record Wird history, daily goals, completion, or progress summaries. Existing legacy 30-day/custom plans remain readable and map to the Hijri-month choice when edited.
- **Accessibility:** The fieldset and native radio inputs provide a named single-choice group, keyboard operation, and a visible selected indicator. Arabic content inherits RTL layout and also declares right text alignment. Selected cards use semantic foreground/background/border tokens and do not rely on colour alone.
- **Consequences:** The Quran Wird plan editor no longer uses the shared Select primitive; this task-specific exception supersedes the corresponding Quran sentence in the earlier menu-unification guidance. No dependency, Quran text, pagination, or Mushaf geometry changes.
- **Tests/evidence required:** normalization and calendar arithmetic tests; free-mode no-record coverage; RTL radio alignment; focused mobile/tablet/desktop browser coverage; full release gates and production verification.

## DEC-105 — Mushaf chrome is one control system and month plans report one outcome

- **Date:** 2026-08-26
- **Status:** Approved
- **Owner:** User (screenshots and explicit request for cohesive bars, labelled desktop Settings, repaired Word meanings, a performant page transition, and clearer month progress)
- **Related scope:** standalone Mushaf chrome, complete chapter meanings, page-turn motion, Quran Wird overview, i18n, tests
- **Decision:** Top and bottom Mushaf actions share a compact 44px control height, padding, radius, semantic borders/surfaces, and focus treatment inside the existing 56px bars. Settings remains icon-only on compact/tablet widths and adds its text label on desktop. Word meanings waits for all visible Surah chapter files before switching on; the complete sourced chapter is merged beneath any reviewed bundled phrases instead of being hidden by a partial reviewed map. A settled button/key page turn uses a 150ms, 6px directional entrance limited to opacity and transform; drag behavior stays direct and reduced motion collapses the animation. Hijri/Gregorian plans name their selected month and show one page-range progress bar; the duplicate Mushaf-position card and weekly card are omitted for month plans.
- **Why:** The controls retain their touch targets without visually filling the bars, uncached Al-Baqarah pages gain their actual study actions, the transition communicates direction without delaying ready content, and the overview answers one monthly question without three competing progress summaries.
- **Preserved:** Quran text, QCF glyphs, fifteen-line geometry, pagination, physical page-direction semantics, offline-first chapter files, daily-plan weekly history, and free-reading behavior.
- **Tests/evidence required:** partial-plus-complete meaning merge, async switch readiness, 44px chrome geometry, desktop/mobile Settings label visibility, forward transition hook, calendar-boundary arithmetic, named month progress, focused mobile/tablet/desktop browser coverage, full local gates, and production verification.

## DEC-106 — word meanings stay compact without hiding provenance or shrinking actions

- **Date:** 2026-08-26
- **Status:** Approved
- **Owner:** User (requested review and best-practice completion of the redesigned meaning card)
- **Related scope:** Quran word-meaning trigger, anchored meaning card, complete meaning sheet, responsive layout, accessibility
- **Decision:** Keep the redesigned anchored card compact, but stack its meaning and metadata regions on narrow screens and use the split layout only where it fits. Show the complete source attribution instead of truncating it. The card is a named non-modal dialog when it contains the “all meanings” action and remains a tooltip when it is informational only. Every action retains a 44px target and a visible 3px focus indicator.
- **Preserved:** Reviewed meaning text, source attribution, word matching, Quran text, Mushaf geometry, and the existing path to the complete meaning sheet.
- **Tests/evidence required:** semantic-role and accessible-name coverage, source visibility, 44px action geometry, automatic accessibility scan, narrow/mobile visual review, full local gates, and production verification.

## DEC-107 — sharing follows semantic themes and the last third foregrounds dua

- **Date:** 2026-08-27
- **Status:** Approved
- **Owner:** User (explicit request for accessible themed RTL sharing, consistent Mushaf openings, and a last-third dua card)
- **Related scope:** progress share dialog, generated zikr share image, Home time-aware recommendation, Mushaf Surah openings
- **Decision:** The progress share surface uses the active semantic theme, logical RTL placement, a labelled definition list, hidden decorative emoji, and existing dialog focus/status behavior. Generated Arabic zikr images right-align their devotional content while retaining the selected app palette and localized supporting sections. From the calculated start of the final third between Maghrib and the following Fajr, Home replaces the sleep-routine recommendation with the reviewed comprehensive-dua route, keeping the same card, CTA, and progress anatomy while removing routine-length choices that do not apply. The Surah frame stays unchanged because it already preserves the real Arabic heading inside one canonical slot; the fitter-independent Bismillah receives a larger shared clamp, and every page retains the same base Quran size and fifteen-slot geometry.
- **Why:** Logical alignment and semantic labels make sharing understandable without depending on color or visual order. Prayer-derived timing avoids fixed clock assumptions. Reusing the reviewed dua collection and existing in-code ornament preserves offline behavior, source review, theme compatibility, and performance without a new graphics dependency.
- **Tests/evidence required:** Arabic dialog semantics, share status recovery, Arabic share-image direction, final-third boundary and Home rendering, existing Mushaf opening/slot tests, full local gates, and production verification.

## DEC-108 — reader references show the narration and its citation without editorial duplication

- **Date:** 2026-08-27
- **Status:** Approved
- **Owner:** User (explicit request to remove duplicate handles, merge benefit and evidence, keep hadith and sources, and remove Arabic-view English leakage)
- **Related scope:** Reader reference trigger, responsive reference sheet/dialog, localized source rendering, accessibility and responsive tests
- **Decision:** Rename the reader action from Benefit to Reference because the surface now contains evidence rather than editorial benefit copy. On compact layouts, retain Vaul's single swipe handle and remove the component's duplicate handle. Remove the repeated zikr identity, editorial benefit, preferred timing, Surah translation, and separate authenticity note from this surface. Render only the Arabic hadith, its one copy action, and the language-localized source citation. Let the drawer size to its content up to the existing safe viewport cap instead of forcing an 82dvh height.
- **Preserved:** Reviewed zikr, hadith, source and authenticity data remain unchanged; source labels including Bukhari, Muslim and other collections remain available through the existing localized citation boundary. The shared dialog/drawer focus trap, Escape dismissal, focus restoration, semantic headings, 44px targets and theme tokens remain intact.
- **Tests/evidence required:** single-handle mobile visual review, compact desktop review, Arabic no-English assertion, two-section hierarchy, copy/close behavior, short-screen fit, automated accessibility scan, full local gates, and production verification.

## DEC-109 — landscape Mushaf tools stand beside the paper, and each page names itself

- **Date:** 2026-09-01
- **Status:** Approved
- **Owner:** User (annotated desktop/tablet/mobile UI proposal: a fixed vertical toolbar, a focus mode, a phone overflow menu, a toolbar-side choice, and a reading type size)
- **Related scope:** `MushafToolRail.tsx` (new), `MushafQuickMenu.tsx` (new), `MushafPageViewer.tsx`, `MushafSettingsSheet.tsx`, `MushafNavigationModal.tsx`, `KhatmahReaderScreen.tsx`, `surahInfo.ts`, Mushaf preferences, `layout.css`, i18n, unit and Playwright tests
- **Decision:**
  - **Where the screen is landscape, at least 768px wide, and at least 520px tall, the tools stand in a vertical rail beside the paper and the two horizontal chrome bars are not rendered at all.** The rail is 72px on desktop and 60px below 1200px, carries every control the bars carried under the same accessible names, and keeps the page-turn pair inside a named `navigation` landmark. Portrait screens keep the bars, because there it is width that is short; so does a phone held sideways, which would need the rail most and can hold it least — a toolbar you have to scroll to reach is worse than one that fits.
  - **The reader chooses which edge the rail is pinned to** (`mushafToolbarSide`, default right). The choice is offered only where a rail is actually shown, and the rail's back arrow points away from the reading surface accordingly.
  - **Focus mode is an action, not a stored preference.** It hides the rail or the bars entirely, leaves a hairline handle, and is undone by the handle, by `Escape`, or by a tap on the paper that is not a swipe and not on a word or ayah marker. `Escape` gives the tools back before it gives up the reader. Nothing hides on a timer: DEC-090 removed an automatic hide window and this does not reintroduce one.
  - **A phone's secondary actions live one tap behind an overflow button** — index, saved bookmarks, page bookmark, reading place, word meanings, focus mode, and settings — instead of competing for the header. The Settings control keeps its place in the bar from 640px up.
  - **Reading type size is a three-step choice** (`mushafTextScale`, default medium) that scales the ink allowance inside the fifteen slots by 0.9/1.0/1.08 and is clamped at 0.94. It cannot add, remove, or re-break a line: pagination and line breaks are page data.
  - **Each page carries its own surah cartouche, juz, and folio number** in bands outside the fifteen slots — but only where that is not a second copy of what the chrome already says. A spread, a rail layout, and focus mode print the identity; a phone or portrait tablet with a header naming the same surah does not. Every page gains a hairline manuscript frame in either case, drawn at the width of the page's own measure rather than the full canvas, so it reads as paper rather than as a box around a column.
  - **Each half of a spread owns its own measure.** The line fitter wrote `--mushaf-measure` and `--mushaf-fit` to the shared parent of both canvases, so whichever page settled last sized both of them; it now writes to its own canvas.
  - **The reading settings do not hide the page they change.** Theme, type size, and layout all act on what is behind the sheet, so this one surface drops the scrim's backdrop filter; every other modal keeps it. Where a rail is showing there is width to spare, so the settings become a full-height panel docked to the rail's own edge and held back by the rail's width, leaving the rail visible and a whole page of the spread uncovered. It is a Radix modal like every other dialog — focus containment, `Escape`, and focus restore are unchanged (DEC-025) — with a lighter scrim. Elsewhere it stays a drawer on compact and a centred sheet on medium.
  - **Choosing a theme leaves the settings open.** It used to close them, which made the one control whose entire point is comparison the only one you could not try twice, and which — once the settings were docked beside the page — also took away the view of what the choice had just done.
  - **The raw CSS budget rises from 160 kB to 164 kB**, on an explicit user decision, to fund the docked panel (422 bytes). The 160 kB ceiling had drifted to roughly 1 kB of headroom: it had stopped separating "this feature costs a little CSS" from "the purge broke again" (DEC-064, a 15.7 kB regression), and was failing the first while existing to catch the second. The gzip ceiling is unchanged, because that is the number that reflects what ships over the wire, and it still holds 1.4 kB.
- **Why:** On a landscape screen height is the scarce dimension and width is not, so 112px of horizontal chrome was the most expensive furniture in the reader. Standing it on end returns that height to the page without hiding anything. The per-page identity is what a bound Mushaf does and what makes a spread legible — the chrome can only ever name one of two pages.
- **Adopted after review:** the proposal's docked settings panel, which was initially deferred for bundle-budget reasons and then funded by the raise above.
- **Not adopted from the proposal, and why:** verse-number and waqf-mark toggles would edit rendered Qur'anic text and remove the ayah markers' interaction affordance (AGENTS §8); an automatic hide-on-idle toolbar and its "tool lock" companion reintroduce the behaviour DEC-090 removed, and focus mode covers the same intent explicitly and reversibly; a configurable page-turn direction reopens DEC-094, which fixed the turn to the physical binding in both interface languages.
- **Preserved:** Qur'an text, QCF glyphs, the fifteen-line geometry, pagination, the physical page-turn contract, offline-first chapter files, wird recording, both fit gates for facing pages, 44px targets, and 3px focus indicators.
- **Tests/evidence required:** rail-versus-bars chrome selection by viewport, rail side, focus-mode enter/exit and `Escape` precedence, phone overflow menu and its bookmark tab entry, per-page identity in a spread and its absence on a phone, ink-allowance clamp, per-canvas measure (the assertion fails against the previous shared-parent write), an axe sweep over the rail, full local gates, and desktop/tablet/mobile browser review.

## DEC-110 — the reader tells the truth about what it can do on a phone

- **Date:** 2026-09-01
- **Status:** Approved
- **Owner:** User (asked what tablet and mobile still needed, then approved implementing it with desktop-consistent page numbering, a bookmark icon for the reading place, and a spacing pass)
- **Related scope:** `KhatmahReaderScreen.tsx`, `MushafPageViewer.tsx`, `MushafSettingsSheet.tsx`, `MushafQuickMenu.tsx`, `MushafToolRail.tsx`, `icons.ts`, `layout.css`, i18n, unit and Playwright tests
- **Decision:**
  - **A viewport too short for fifteen legible lines scrolls the paper instead of crushing it.** At 844×390 the fitter could only honour the fifteen-line page by rendering 9.3px type in a 147px column on an 844px canvas. The paper now keeps a 32rem floor and the reading area scrolls over it: same fifteen slots, same line breaks, 18.2px type. Nothing above the floor changes.
  - **The reading type size is disabled, with a reason, where it cannot act.** A page whose reading area is narrower than `PAPER_ASPECT` is width-bound — the line already runs margin to margin, and the words on a line are page data, so "larger" could only mean fewer words per line. On a phone all three steps had been producing an identical measure and identical 22.4px type. The control now says so rather than pretending.
  - **One overflow button carries the secondary actions wherever the bars do.** It had been `sm:hidden`, so the whole 768–1024 portrait band lost it and reached focus mode two taps and a scroll deep inside Settings. The bar's separate Settings control is removed with it: two controls opening the same sheet is clutter, not a shortcut.
  - **The page number reads the same everywhere.** The footer adopts the rail's anatomy — numeral, then unit, with "page X of 604" in the accessible name.
  - **The reading place is a bookmark, not a map pin.** Page bookmarks keep their own identity through the add and check variants.
  - **The page turn carries the bar's weight.** It had been the lightest control in the footer while the two study toggles wore bordered pills; the chip treatment moves to Previous and Next, and the toggles sit back until they are on.
- **Why:** Each of these was the interface claiming something it did not do — a control that changed nothing, a menu that was not there, a page rendered at a size no one can read.
- **Consequences:** DEC-097's static arrow-key hint loses its footer, which the rail replaced. The hint moves onto the Previous and Next tooltips, where a pointer user meets it on the control it describes and the accessible name stays the plain action.
- **Preserved:** Qur'an text, QCF glyphs, the fifteen-line geometry, pagination, the physical page-turn contract, 44px targets, and 3px focus indicators.
- **Tests/evidence required:** short-viewport slot count, type floor and scroll geometry; type-size disabled-with-reason on a phone and enabled on a portrait tablet; overflow reachable and the duplicate Settings control gone; footer readout content; full local gates and browser review at phone, phone-landscape, tablet-portrait, and desktop.

## DEC-111 — the reader's gestures, its keys, and its opening pair

- **Date:** 2026-09-01
- **Status:** Approved
- **Owner:** User (reported the rail's page-turn icons and its repeated page number, a swipe that no longer turned pages in focus mode, a completion notice that returned on every visit, keyboard use on desktop, redundant options, and inconsistent type on the opening pages)
- **Related scope:** `KhatmahReaderScreen.tsx`, `MushafPageViewer.tsx`, `MushafToolRail.tsx`, `MushafSettingsSheet.tsx`, `types.ts`, `state.ts`, `App.tsx`, `layout.css`, i18n, unit and Playwright tests
- **Decision:**
  - **The paper declares `touch-action: pan-y`.** Making it scrollable (DEC-110) let it compute `auto`, claim both axes, and swallow every horizontal swipe before the page-turn handler saw it. Vertical panning is the browser's; horizontal is the page turn's.
  - **A cancelled pointer aborts rather than commits.** The browser cancels the gesture when it takes over for scrolling, and the handler was reading that as a completed swipe.
  - **Leaving focus mode requires a real tap** — under 400ms and under 8px of travel — so a slow or imprecise swipe turns the page instead of dismissing the mode.
  - **The wird completion notice is announced once a day, not once a visit.** The day it was shown is persisted as `quranWirdCompletionAnnounced`; it had lived in component state, and every return to the Mushaf was a fresh mount that congratulated the reader again.
  - **The rail's page turn uses right and left chevrons.** Up and down gave one action two directional languages and contradicted the key hint in the tooltip beside them. The turn is horizontal wherever it is triggered.
  - **The rail no longer prints a page number.** Every page carries its own folio inside its frame, so the rail repeated it — and beside a spread it named only one of the two. The count stays in the accessible name.
  - **The rail is a `group`, not a `toolbar`.** `toolbar` promises roving arrow-key focus, and in this reader the arrow keys turn the page. It asks for nothing it does not implement.
  - **The settings sheet holds settings.** Focus mode had three homes and page bookmarking two; the actions move to the rail and the quick menu, and the sheet keeps type size, theme, layout, and toolbar side.
  - **The reader takes focus on arrival** so the page keys work without clicking the paper first, `F` toggles focus mode, and the desktop panel lists the keys — the home DEC-097's footer hint lost when the rail replaced it.
  - **The two opening pages are set as a matched pair.** They do not share the fifteen-line grid, so each was sized to its own slot height: Al-Fatihah's seven lines made a shorter slot than Al-Baqarah's six, which set one at 29px beside the other at 37px and pinned Al-Fatihah against the fitter's lower clamp so three of its lines were squeezed as well. The pair now takes one size from the CSS clamp, and only a genuinely overlong line is corrected — measured at 38px on both, with no corrective scaling on either.
- **Preserved:** Qur'an text, QCF glyphs, the fifteen-line geometry, pagination, the physical page-turn contract, 44px targets, and 3px focus indicators.
- **Tests/evidence required:** paper touch-action; swipe turning a page inside focus mode without leaving it; completion announced once and quiet on a later visit that day; rail role, icons, and absent numeral; settings sheet free of actions; opening-pair type equality and absence of per-line squeezing; full local gates.

## DEC-112 — one place the reader is, and pages they chose to mark

- **Date:** 2026-09-01
- **Status:** Approved
- **Owner:** User (asked which options were redundant, then authorised removing one and discarding its stored data)
- **Related scope:** `types.ts`, `state.ts`, `App.tsx`, `KhatmahReaderScreen.tsx`, `MushafToolRail.tsx`, `MushafQuickMenu.tsx`, `HomeScreen` inputs, i18n, tests
- **Decision:** **`quranReadingBookmark` is removed, and any stored value is discarded on load.**
  The Mushaf carried four ways to mark a place: the automatic position, a manual
  "reading place", page bookmarks, and verse bookmarks. The manual place was not
  merely a fourth — it silently and permanently overrode the automatic one for
  Continue reading (`quranReadingBookmark ?? quranReadingPosition`). Measured: pin
  page 3, read on to page 200, and Continue reading still opens page 3. Nothing in
  the interface said the pin was still in force, and nothing expired it.
  Three concepts remain, each meaning one thing: **where the reader is**, kept
  automatically and always current; **pages they marked**, kept by hand; and
  **verses they saved**, kept by hand at finer grain.
- **Why the data goes rather than migrates:** the stored value's only meaning was
  "override Continue reading", which no longer exists. Migrating it into page
  bookmarks would silently invent a bookmark the reader never made; keeping it
  would preserve a field nothing reads.
- **Consequences:** the "set as reading place" control leaves the rail, the footer,
  and the quick menu, and `mushaf.savePlace` / `mushaf.railSavePlace` are removed.
  The footer control becomes the page bookmark it now is, the rail sheds a slot,
  and the plain bookmark icon means exactly one thing again. Continue reading now
  always opens the last page actually read — for readers who had a stale pin, that
  is the fix arriving, not a loss.
- **Preserved:** page bookmarks, verse bookmarks, the automatic reading position,
  wird history, and every other stored field.
- **Tests/evidence required:** a stored `quranReadingBookmark` is absent after
  normalisation; the footer control toggles the page bookmark; full local gates.

## DEC-113 — one definition of what counting feels like

- **Decision:** the tap-to-count gesture is defined once, in
  `src/app/components/countingSurface.tsx`, and the three screens that count
  dhikr — the reader, the Masbaha, and Friday's salawat — take it from there.
- **What was wrong:** the three had each grown a copy and the copies had drifted.
  The Masbaha and the salawat pressed to 0.97 over 150 ms; the reader pressed to
  0.985 over 300 ms. Half the travel over twice the duration reads as no press at
  all, so the one surface the whole app is built around — the one people tap
  hundreds of times a session — was the one that felt dead under the thumb. The
  reader's press had been folded into the same 300 ms transition as its content
  entrance, which is why it was slow: a screen-entrance duration had become a
  press duration.
- **The values:** scale 0.97 over 150 ms on `cubic-bezier(0.4, 0, 0.2, 1)`,
  matching the press-feedback role in the motion contract; a 150 px ripple over
  600 ms from the point of contact, capped at four concurrent so a fast count
  cannot pile up nodes.
- **Why a hook and not a copied constant:** a shared constant would have kept the
  numbers together and let the wiring drift instead. The pointer handling is the
  part that was subtly different per screen — which pointer events release the
  press, and which descendants own their own tap.
- **Opting out is central:** a tap on a button, link, field, dialog, menu or
  switch is that control's, not a count. The selector lives in the module, so a
  new control anywhere is excluded everywhere rather than each screen maintaining
  a list it will forget to update. `data-prevent-count="true"` is the escape hatch
  for anything the roles miss.
- **A target is a goal, not a ceiling:** the salawat screen stopped counting at
  its target. A chosen number of salawat is something to reach, not a limit the
  app enforces — it now counts past, and the completion haptic fires on reaching
  the target rather than on every tap beyond it. The reader is different and stays
  different: a zikr's repetition count is prescribed, so the reader stops and
  advances. The Masbaha keeps its lap dialog, which is the right model for a
  target the user chose with an explicit affordance to continue.
- **Tests/evidence required:** a guard test asserts that no counting screen
  re-declares a press of its own (no local `scale(0.9…)` or `transform 150ms`),
  which is what would let them drift again.

## DEC-114 — reading the after-prayer adhkar ticks the tracker; ticking the box does not claim the reading

- **Decision:** completing an after-prayer collection marks that prayer's adhkar
  as done in the prayer tracker. The reverse does not hold.
- **What was wrong:** the two surfaces kept separate records of the same fact.
  Seeding a completed Fajr after-prayer read left the Fajr card's adhkar checkbox
  `false`, so the app showed the work as both done and not done, and the tracker
  under-reported someone who had actually read.
- **Why one direction only:** finishing the collection is evidence the reading
  happened — the app watched it happen. Ticking a checkbox is a self-report about
  one's own day; treating it as a claim that the collection was read would write a
  completion the user never performed and would corrupt wird history.
- **Consequences:** `useSessionHandlers` gained `onAfterPrayerCompleted`, called at
  both completion write sites, and `App` routes it to the tracker.

## DEC-115 — every field carries a visible title

- **Decision:** form inputs use `FormField` (`src/app/components/FormField.tsx`),
  which pairs a visible label with the control and generates the association.
- **What was wrong:** three labelling patterns coexisted. Two were fine — a
  wrapping `<label>`, and an explicit `<label htmlFor>`. The third, on the manual
  location fields, used the placeholder as the label with an `aria-label` behind
  it. That names the field for a screen reader and leaves it unnamed on screen for
  everyone else, and the placeholder vanishes at the exact moment it is wanted:
  when you are checking what you typed. Nothing on screen then said which of two
  adjacent number fields was latitude.
- **Why a component and not a lint rule:** the control styling was duplicated at
  twenty-one call sites, so height, radius, border, focus ring and disabled
  treatment had no single place to change and had begun to drift. A rule would
  have caught the missing labels and left the duplication.
- **Scope:** the manual-location block adopts it now. The wrapping-label and
  `htmlFor` sites elsewhere are already correct and are not churned; new fields
  use `FormField`.
- **Tests/evidence required:** the label is a real `<label>` element, two fields
  get distinct ids, a hint is tied with `aria-describedby`, and no
  manual-location field is named only by an `aria-label`.

## DEC-116 — a press has two halves, and they are not symmetrical

- **Decision:** pressing down runs at `--motion-duration-press` (90ms, standard
  ease); coming back up runs at `--motion-duration-release` (420ms) through
  `cubic-bezier(0.34, 1.56, 0.64, 1)`, which overshoots 1 before settling.
- **What was wrong:** the global press rule in `surfaces.css` already scaled
  every control on `:active`, and the base rule already transitioned `transform`
  — but both halves ran at the same 90ms on the same curve. A press that returns
  exactly as it left reads as an image resizing, not as a surface giving way.
  That symmetry, not the absence of a press, is why the app felt inert.
- **Where the transition lives:** a transition describes the change _into_ the
  state it is declared on. The release therefore belongs on the base selector
  and the press on `:active` — which is also why the effect cannot be expressed
  as one declaration.
- **Why not a new class:** 107 elements rely on `transition-colors`, and these
  rules sit outside `@layer` specifically so they beat Tailwind utilities. A
  fresh `transition` on a new selector would have replaced those hover
  transitions wholesale. Extending the rule that already owned `transform` for
  these elements changes one property and clobbers nothing.
- **One depth:** `--motion-scale-pressed` moves to 0.97 and is the only source.
  Thirteen components hardcoded `active:scale-[0.98]` or `[0.99]` beside it, and
  **every one was dead code** — the global rule carries `!important` and won
  regardless. They are removed rather than reconciled.
- **Tests/evidence required:** the release outlasts the press by more than 2x,
  the release curve overshoots, and the counter's CSS reads the token rather
  than a number of its own.

## DEC-117 — one counter, one size, everywhere

- **Decision:** `.adaptive-counter-surface` is 220x76 on every screen and at
  every viewport.
- **What was wrong:** there were four sizes — 220x76 in the reader, 288x88 on
  the Masbaha and salawat, 320x104 / 288x96 at 48rem, 448x144 at 64rem — plus a
  number that grew to 3rem on the Masbaha alone. The same control read as a
  different component depending on where you met it.
- **Why it does not step with the viewport either:** the first attempt unified
  across screens but kept a breakpoint step, and the reader's existing contract
  test caught it. That test pins the shape across phone, tablet and desktop and
  is right to: a counter that resizes as the window does is the same
  inconsistency measured on the other axis. The surface is a readout, not the
  tap target — every one of these screens counts on a tap anywhere — so it has
  no reason to grow.
- **Removed:** `PulseRings`, which was exported and styled at four breakpoints
  and rendered by nothing, and the `salawat-counter-surface` hook that no longer
  carried any rule.

## DEC-118 — Friday progress belongs to the account

- **Decision:** the current Friday cycle rides on `AppStateSnapshot` as
  `fridayProgress`, and sign-in **merges** rather than replaces.
- **What was wrong:** four `localStorage` key families were read and written
  from six files, three of them reaching into storage inline. That is _why_ it
  never synced — there was no single value to hand the account. Reading Al-Kahf
  and 200 salawat on a phone left no trace on a tablet an hour later, while
  every other routine followed the account across.
- **The merge rule:** a deed done on either device was still done. Sets union,
  the Kahf flag ORs, the count takes the higher, and the target follows whichever
  side counted further. A merge can only ever move progress forward, and it is
  order-independent, so which device syncs first cannot change the result.
  Different cycles are never blended — last Friday's deeds are not this
  Friday's.
- **Only the current cycle:** older cycles are pruned locally and mean nothing
  once the day has passed, so syncing them would be payload for nothing.
- **One notifier:** every write announces itself, and `App` holds a single
  subscription. The alternative was five write sites each remembering to push
  state — the kind of obligation that gets forgotten when a sixth is added.

## DEC-119 — a surface that owns a gesture says which axis it owns

- **Decision:** the reader screen declares `touch-action: pan-y`.
- **What was wrong:** the reader binds its swipe to the whole screen, and that
  element declared no `touch-action`, so it computed `auto`. The browser claimed
  the horizontal drag as a scroll or a back-navigation gesture and slid the view
  under the finger; the page turn then fired on `touchend`, after the reader had
  already watched the entire screen move. The text's own transition was correct
  and scoped the whole time — nothing in the code was moving the screen.
- **Same defect, second surface:** `.mushaf-paper` was given `pan-y` for exactly
  this reason (DEC-111). Al-Kahf opens in the reader, not the Mushaf, so it
  never got the fix.

## DEC-120 — a field says what is wrong with itself

- **Decision:** `FormField` takes an `error`, which marks the control
  `aria-invalid` and ties the message to it with `aria-describedby`. Number
  inputs blur on wheel.
- **Why the error moves onto the field:** invalid coordinates set a message in a
  status line under the form. That tells a sighted user something failed while
  leaving a screen-reader user no way to find _which_ field to fix.
- **The wheel:** a wheel over a focused number input changes its value. Not one
  of the app's number inputs guarded against it, so scrolling the notification
  settings with the pointer over latitude silently moved the user's location
  with nothing on screen saying so. Blurring keeps the scroll and leaves the
  value alone.
- **Label position:** labels sit above their control. The reminder-time rows put
  the label beside the input — the one arrangement that breaks when a label
  wraps or a translation runs long.
- **Tests/evidence required:** a wheel over a number field drops focus, a text
  field is untouched, no raw number input in the app lacks the guard, and an
  errored field is both `aria-invalid` and described by its message.

## DEC-121 — every field carries a title the eye can read, not only a name a reader can hear

- **Decision:** each text-entry control has a visible `<label>` above it, styled
  from one `FIELD_LABEL_CLASS`.
- **What the earlier pass missed:** DEC-115 checked _accessible names_ and found
  none missing, so forms were reported clean. Four fields — the sign-in email,
  the display name, the surah search and the city search — carried an
  `aria-label` behind a placeholder. That passes an accessible-name audit and
  still leaves the field unnamed on screen, and unnamed entirely once there is a
  value to check. A heading above a form says what the screen is for; it is not
  the field's name.
- **One style:** the labels that did exist used three
  (`text-[0.75rem] font-semibold text-muted-foreground` on the search screens,
  `text-sm font-bold text-foreground` on the page-jump dialog, and FormField's).
  A label is the same thing wherever it appears.
- **Tests/evidence required:** every `<input>` in the form-bearing screens is
  bound by `htmlFor` (literal or expression id), a wrapping `<label>`, or
  `aria-labelledby`; and those screens all take the shared label class.

## DEC-122 — the reader chooses the zikr face, from the families already shipped

- **Decision:** `--font-zikr` carries the devotional face, overridden by
  `:root[data-zikr-font]`, with three choices: `humanist` (IBM Plex Sans Arabic,
  the existing default), `clear` (Noto Sans Arabic) and `naskh` (Amiri Quran).
- **Why only these three:** all three are already installed and precached. An
  Arabic face is a large asset and the service worker precaches everything, so a
  fourth family would cost every reader bytes on first load to serve a
  preference most will never change. Three real choices at zero cost beat four
  at a cost paid by everyone.
- **The default carries no attribute:** `humanist` is what the token already
  resolves to, so choosing it removes the attribute rather than writing one. A
  reader who never opens the setting is on exactly the same code path as before.
- **Only the zikr moves:** the UI face and the Mushaf face are separate tokens
  and no override touches them. The picker previews each face in itself, because
  naming three families without showing them asks the reader to choose from
  memory of what a name looks like.
- **Two defects this shipped with, found only in a browser:**
  - The reader writes the face as an **inline style**, which outranks every
    stylesheet rule. While that inline value named the fixed token, the setting
    updated `--font-zikr` correctly and the text never moved. Every unit test
    passed; the feature was inert.
  - `state.ts` **whitelists** settings keys, so `zikrFont` was dropped on save.
    The picker worked, the root updated, and the choice vanished on reload.
    Both are the same lesson: a setting is not implemented until the value has
    been followed from the control to the pixel and back through a reload.
- **Tests/evidence required:** the default writes no attribute and switching
  back clears it; no consumer still names `--font-reading-arabic` except the
  default itself; an unknown stored value falls back; the choice survives
  `normalizeAppState` and an account merge.

## DEC-123 — a surah's meaning is shown, like every other zikr's

- **Decision:** the reader's translation section renders whenever the reader has
  asked for it, with no exception for surahs.
- **What was wrong:** the condition was `showTranslation && !z.surahNameArabic`,
  so Al-Kahf, As-Sajdah, Al-Mulk and the short surahs never showed a translation
  — while the _transliteration_ of the same verses rendered immediately below
  it. A non-Arabic reader who turned both preferences on got the pronunciation
  of a surah and never its meaning. The translations were present, complete and
  already in the bundle: 18,336 characters for Al-Kahf, 3,996 for As-Sajdah,
  3,601 for Al-Mulk.
- **Why it is safe to remove:** the guard arrived in an unrelated commit
  (garden-view work), no decision records it, and DEC-108 states the opposite —
  that translation and transliteration belong in the reader under the reading
  preferences, which is why they were removed from the reference sheet.
- **On length:** each translation runs about 1.2x its Arabic, so the section is
  proportionate to what is already on screen rather than a wall of text, and the
  transliteration of the same length was already rendering without complaint.
- **A correction to the investigation:** a first pass audited `azkar.ts`
  statically and reported these translations as one-line stubs ending in "...".
  That was wrong — `applyContentReview` replaces them at runtime with the full
  text. The source draft is not what ships, and the finding only became sound
  once the runtime objects were measured.
- **Tests/evidence required:** with both preferences on, a sleep surah and
  Al-Kahf each render both the translation and the pronunciation section.

## DEC-124 — a constant press scale is not a constant press

- **Decision:** compact controls press to `--motion-scale-pressed-compact`
  (0.92) rather than the app-wide 0.97.
- **Why:** 0.97 moves the 220px counter 6.6px and a 44px icon button 1.32px —
  0.66px per edge, which is sub-pixel on a 1x display. That is not a faint press
  but no press at all, on the smallest and most numerous controls in the app.
  0.92 lands a 44px button near 3.5px of travel: visible, and not cartoonish on
  a small circle. Uniformity means uniform perceived movement, not one number.
- **Where the rule lives, and why not beside the component:** the obvious home
  is `.ui-icon-button` in `tailwind-bridge.css`, but that file is inside
  `@layer components`, and for `!important` declarations layered styles beat
  unlayered ones — the reverse of the normal order. Resting a visible behaviour
  on that inversion is a trap for the next reader. The override sits beside the
  global press rule in `surfaces.css`, same file and same layer, carrying one
  more specificity point.
- **Tests/evidence required:** the compact scale is deeper than the base, a 44px
  control clears 1.5px of travel per edge, and the override keeps the selector
  that out-specifies the global rule.

## DEC-125 — every Mushaf page is framed, not just the illuminated opening

- **Decision:** the page rule is two strokes in the Mushaf's gold — an outer
  1.5px at 0.85 opacity and an inner 1px at 0.45, separated by
  `clamp(3px, 0.9cqi, 7px)` — with `clamp(0.75rem, 2.6cqi, 1.6rem)` of inline
  padding and block padding to match.
- **What was wrong:** pages 1-2 render through `MushafOpeningFrameArt`, the
  illuminated frame a printed Mushaf gives its opening. Every other page — all
  of Al-Kahf, As-Sajdah and Al-Mulk among them — got a single hairline at 20%
  opacity with barely a third of a rem of padding. The two surfaces did not look
  like the same book, and the plain one read as a faint box around crowded type
  rather than as the frame of a page.
- **Why gold, next to a decision that says ink:** ayah medallions are
  deliberately drawn in the page's own ink, because a coloured medallion every
  few words pulls the eye out of the line. A frame is the other case: it sits at
  the edge, cannot interrupt a line, and print sets the _jadwal_ in gold with the
  text in black. The value is `#d4b47c`, which the opening
  panel also draws in (DEC-142), so the plain pages and the opening share one
  accent. Light themes take a deeper `#a97f36` to hold against paper.
- **Why the padding is safe:** the frame's `max-width` is
  `--mushaf-measure + 2 * --mushaf-frame-pad`, so widening the padding moves the
  rule outward rather than squeezing the measure. DEC-089's fifteen-line
  geometry is page data and does not shift; the short-viewport geometry spec was
  run three times in isolation to confirm it.
- **Also fixed:** the immersive Mushaf inside the reader took neither
  `textScale` nor `reduceMotion`, so opening a surah discarded the reader's
  Mushaf text size and their reduced-motion preference. Both are threaded from
  `App` now.
- **Tests/evidence required:** two rules exist with the outer heavier and more
  opaque than the inner; the token matches the gold in the opening SVG; the
  frame's max-width still grows with its padding; and the immersive view
  forwards both settings.

## DEC-126 — one clock per collection

- **Decision:** `friday_kahf` is excluded from the daily reset through
  `CYCLE_GOVERNED_CATEGORY_IDS`; the Friday cycle that owns it resets it.
- **What was wrong:** three mechanisms reset it on two clocks —
  `ensureCurrentFridayWeek` on the Friday cycle, `resetStaleCompletedCollections`
  on the daily boundary, and `pruneStaleFridayProgress` on the cycle keys. Read
  Al-Kahf on Friday and Saturday's boundary cleared `completed.friday_kahf`
  while `FRIDAY_KAHF_WEEK_KEY` still held Friday's cycle: the app said the Kahf
  was unread while the Friday progress said it had been opened. One act, two
  answers.

## DEC-127 — a short surah is Qur'an, and looks it

- **Decision:** surahs read inside the azkar reader carry `QuranSurahHeader` —
  name, revelation place, verse count — inside the Mushaf's two-stroke rule at
  passage scale.
- **What was wrong:** Al-Ikhlas, Al-Falaq, An-Nas and Al-Kafirun rendered as a
  Basmalah line above a paragraph of Arabic, indistinguishable from a dua.
  `QuranSurahHeader` had been written for exactly this and was imported nowhere.
- **Not applied to multi-page surahs:** they open the Mushaf view, which has the
  real page frame. Two different frames for one surah would be worse than none.

## DEC-128 — one reviewed narration a day, from the corpus already shipped

- **Decision:** Home shows a daily narration chosen deterministically by
  `hash(dayKey) % pool.length` from the azkar that carry a `hadithText`, an
  `authenticityNote` and a `benefit` — 146 of them.
- **Why nothing new is authored:** every zikr already carries reviewed evidence
  that was only reachable by opening the zikr and then its reference sheet. The
  card surfaces existing reviewed content rather than introducing text that
  would need reviewing on its own terms.
- **Why deterministic:** random selection would show a different narration on a
  phone and a tablet on the same day, could repeat one twice in a week while
  skipping others, and would need storage and sync to avoid it. The hash walks
  the whole pool, needs nothing stored, and is testable.
- **A grading is not optional:** `getDailyEvidence` returns nothing for an entry
  without one. A card showing a narration with no attribution would be the only
  place in the app making a claim it could not support.
- **Known gap:** 0 of 146 authenticity notes and 122 of 146 benefits are English
  only, so an Arabic reader sees Arabic narration under an English attribution.
  Translating those is a reviewer's task; the card is honest about what exists.

## DEC-129 — a zikr said once gets a phrase, not a score

- **Decision:** when `repetitionCount` is 1 the counter renders as an action bar
  carrying the instruction, not a tally.
- **Why:** "٠ / ١" is a counter that can only ever reach one — a completion
  button drawn as a score, in the tallest control on the screen, on exactly the
  readings (the long surahs) that need the room for their text. Measured on a
  1440x900 desktop before the change: chrome 34.6% of the viewport, the zikr
  text itself 26.3%.
- **Also:** the instruction line beneath the counter repeated what the bar now
  says, and the keyboard-shortcut row was shown on phones that have no keys to
  press. Together about 90px returned to the reading.
- **The tally stays** where the count is real; `data-counter-variant` says which
  face is showing.
- **A test that could not fail:** `offline-core` asserted the counter contained
  "1" after a click, but the unclicked counter read "0 / 1" in English, which
  contains "1" — it passed regardless of whether the count registered. It now
  asserts the accessible name reaches "Completed 1 / 1".

## DEC-130 — the attributions speak Arabic

- **Decision:** `attributionArabic.ts` holds Arabic renderings of the gradings,
  benefits and source references the content carries in English, resolved by the
  reader's language with the English as fallback.
- **What was wrong:** the app is Arabic-first, but all 146 authenticity notes,
  122 of the benefits and 142 of the source references existed only in English.
  The daily narration card made it visible: Arabic hadith under an English
  citation, on the one surface whose whole purpose is to present evidence.
- **These are translations, not new claims.** No grading is added, softened or
  strengthened. The English stays authoritative, and a wrong rendering can be
  corrected here without touching reviewed content.
- **Keyed by the English string, not by zikr id,** because one attribution
  serves many azkar — 37 distinct gradings cover all 146 — so one wording lives
  in one place. The file was generated by zipping two lists so that no English
  key was ever retyped by hand.
- **Source references are transformed, not translated.** A citation is a
  locator: collection names map to canonical Arabic (with the genitive the
  construct needs — `Sunan Abu Dawud` is سنن أبي داود, not أبو) and the numbers
  are converted to Arabic-Indic digits programmatically. No number was retyped,
  which is the one error that would send a reader to the wrong hadith. A
  trailing letter on a number is Sunnah.com's own sub-reference and stays.
- **Tests/evidence required:** every grading, benefit and source reference the
  content uses has a rendering; each rendering is in Arabic script; no English
  word of two letters or more survives in a citation; the Arabic-Indic digits of
  each citation match the English digits in the same order; a disputed grading
  keeps both verdicts; and the English card stays English.

## DEC-131 — a surah opens in the Mushaf, with the Mushaf's own tools

- **Decision:** a multi-page surah (Al-Kahf, As-Sajdah, Al-Mulk) opens as Mushaf
  pages by default and carries `MushafToolRail` — the same nine controls, in the
  same order, as the Mushaf itself.
- **What was wrong:** the surah view was a plainer imitation of the Mushaf
  reached through a menu item most readers never found. It had two horizontal
  bars instead of the rail, no spread, no page furniture, and no bookmark, focus,
  fullscreen, index or settings.
- **Why the furniture had vanished:** `showPageIdentity` is
  `Boolean(facingPage) || useRail || !headerContent`, and this view passed
  `headerContent`. Supplying the rail turns the cartouche, juz label and folio
  back on as a consequence rather than as a special case.
- **The span is the only difference.** The spread never reaches past the surah:
  Al-Mulk begins on 562, whose bound pair is (561, 562), so it opens as a single
  page rather than showing a page of the surah before it. The index offers that
  surah's pages and the bookmarks inside them; the surah and juz tabs are hidden
  because from inside a surah they only lead out of it.
- **The settings are the Mushaf's, not a second set.** Theme, layout, text size
  and toolbar side are the same preferences, so changing one here changes it
  there.
- **One shell, not two:** `fitsTwoPages`, `fitsToolRail`, `measureShell` and
  `spreadStart` move to `mushafShell.ts`. Two copies were two Mushafs that could
  disagree about when a spread fits, which is how these views drifted apart.
- **Two defects this introduced and fixed:**
  - The view is no longer torn down between azkar, so the previous surah's
    resolved page carried into the next: As-Sajdah's page 415 rendered on top of
    Al-Mulk's 562, both fully visible. Each surah now gets its own instance.
  - The scoped index constrained its input and its handler but not its label,
    which still read "(١-٦٠٤)" — inviting a page number the field would refuse.
- **Tests/evidence required:** a multi-page surah opens in the Mushaf view
  unasked; all eight rail controls plus the index are present; the settings
  sheet is absent before the control is pressed and present after; and the index
  is bounded by the surah with the surah and juz tabs gone.

## DEC-132 — the surah reader is a mode of the reader, not a modal over it

- **Supersedes:** DEC-102's clause that "the long-surah immersive reader keeps
  its separate fit/comfort presentation". The owner asked for the opposite: the
  same design, layout, buttons, behaviour and functionality as the Mushaf,
  differing only in the span of the surah. Recording it here so two approved
  decisions do not stand in contradiction.
- **Decision:** the Mushaf view is rendered as the reader's body while a
  multi-page surah is being read as pages. It is no longer a Radix dialog, no
  longer `fixed inset-0`, and the reader no longer renders its own header,
  counter and text underneath it.
- **What was wrong:** it was a modal covering a screen that was still there. So
  it had a header and footer duplicating the reader's, leaving it read as a
  dismissal rather than a switch, and its state died with it — closing on page
  four of Al-Kahf and reopening put the reader back on page one. Position now
  lives in the reader, which outlives the view.
- **Focus is deliberately no longer trapped.** A modal must hold focus; a mode
  must not. Trapping a keyboard user inside a region of the page, away from the
  app's own navigation, would be a defect rather than a feature. The spec now
  asserts every enabled rail control is reachable in tab order instead — and
  that Previous is _not_, because a surah opens on its first page where that
  control is disabled and therefore unfocusable.
- **Escape moved with it.** Radix owned that key while this was a dialog; the
  view now handles it beside the page keys.
- **Known consequences, both deliberate:**
  - For Al-Kahf, As-Sajdah and Al-Mulk the translation restored in DEC-123 is
    now one step behind the Mushaf rather than on screen. A Mushaf page carries
    no translation; that is what the facsimile is. The zikr view still has it.
  - The app's navigation is now visible beside the Mushaf, where the dialog used
    to cover it. The Mushaf's own route hides it, so this remains a difference
    from full parity; hiding it would mean lifting the open state to `App`.
- **Tests/evidence required:** the view is not a dialog and carries no overlay
  positioning; the reader's body is not rendered beneath it; page position
  survives leaving and returning; and the reader-body specs step back to it
  rather than asserting against the Mushaf.

## DEC-133 — reaching the end of a surah is the completion

- **Decision:** finishing a multi-page surah records the reading and advances to
  the next zikr in one act. The completion appears when the last page is
  reached, in whichever chrome the screen fits.
- **What was wrong:** two things tracked one act. The Mushaf completed and
  closed, leaving the reader looking at a counter for the surah they had just
  finished — a second thing to press for something already done. And the
  completion lived in the bars footer only, so on a screen wide enough for the
  rail there was no way to finish a surah from the Mushaf at all: going back to
  the counter was not redundant there, it was the only route.
- **One completion, one advance:** the same sequence a counted zikr uses, so a
  surah behaves like every other item in its group.
- **The page turn animates the paper, not the chrome.** `MushafPageViewer` sat
  inside `AnimatePresence`, and that component contains the rail — so every turn
  mounted a second copy of the whole toolbar and slid it with the page. Two
  rails stood on screen mid-turn. The viewer now renders once and animates its
  own paper from `pageTransitionDirection`, as the Mushaf does; framer-motion
  leaves this view entirely.
- **Focus mode has a way out.** The rail could enter it, and focus mode hides
  the rail — including the control that turned it on. Escape closed the whole
  surah instead, and on a phone there was no exit at all. The Mushaf's handle
  now sits at the bottom, and Escape gives the tools back before it gives up the
  surah, as DEC-102 established for the Mushaf itself.
- **The drag belongs to the paper.** It briefly wrapped the whole viewer, so a
  swipe slid the header, the footer and the rail with the page — most visible on
  a phone, where the bars sit at the screen edges. `MushafPageViewer` takes a
  `paperStyle` for this; its own contract already said a page turn drags the
  paper, "never the chrome around it".
- **Tests/evidence required:** no completion before the last page; completion
  records and advances exactly once; one set of tools survives a turn; focus
  mode can be left by handle and by Escape without leaving the surah; and the
  drag reaches the paper rather than a wrapper.

## DEC-134 — the Mushaf gets the whole surface

- **Decision:** while a surah is showing as Mushaf pages, the app's navigation
  is hidden at every tier — tab bar, rail and sidebar alike. Leaving the Mushaf
  restores it immediately.
- **What was wrong:** DEC-132 turned this view from a modal into the reader's
  body. As a modal it covered the shell, so the navigation beside it was never
  visible; as a body it sat next to the tab bar on tablets and the rail on
  desktop. The Mushaf's own route has never carried app navigation, so the same
  surah looked like two different places depending on how it was opened.
- **How:** `ReaderScreen` announces the Mushaf through `onMushafModeChange`, and
  `App` gates `showBottomNav` on it. Gating there rather than adding a case to
  the view whitelist means the rail and sidebar are covered by the same
  condition, and `app-shell--navigation-hidden` reclaims the space instead of
  leaving a gap. The callback clears on unmount, so no exit route can strand a
  reader without navigation.
- **Not changed:** the page frame (DEC-131). The paper has no background of its
  own — it is transparent against the shell — so the rule is the only thing
  marking where a page begins and ends, and on a two-page spread the only thing
  dividing them. Removing it would need the paper to become a surface first.
- **Tests/evidence required:** the app's navigation landmark is present in the
  reader for a non-surah zikr, absent while the Mushaf shows, and back once the
  surah is left. Counted by label, since the Mushaf carries a page-navigation
  landmark of its own.

## DEC-135 — the page is paper, not a rectangle drawn on the shell

- **Decision:** the Mushaf page carries a ground of its own, `--mushaf-paper`,
  lifted from each theme's background and matched to the outer rule's radius,
  with a soft cast beneath it.
- **What was wrong:** the page was transparent. `.mushaf-page-frame` painted no
  background, so the "page" was the app shell with a gold rectangle drawn on it.
  That made the rule load-bearing: it was the only thing marking where a page
  began and ended, and on a spread the only thing dividing two facing pages.
  DEC-131 added a second stroke to make that boundary clearer, which treated the
  symptom — the page had no surface for a frame to sit on.
- **Why it matters beyond looks:** it decides whether the frame is a choice. A
  printed Mushaf's paper differs from whatever it rests on, and the rule is
  ornament on top of that. Until the paper existed, removing the rule was not
  available: it would have left the Qur'an text floating on chrome.
- **Contrast:** each theme lifts by roughly a card's worth, so reading contrast
  is unharmed — in light it improves, since `#fffdf8` paper is brighter than the
  `#f8f5f0` ground it replaced (text 17.64:1). `high-contrast` and `theme-oled`
  take no lift: they keep pure black (`#000000` / `#02050d`) without shadow,
  preserving true black reading surface and battery economy while isolating the
  paper ground from the ambient app theme.
- **Still open:** the frame treatment on top of the paper — two strokes as
  today, a single hairline, or none. That is now a design preference rather than
  a structural need.
- **Tests/evidence required:** the page's background differs from the shell's in
  every theme, reading contrast holds, and OLED stays pure black regardless of
  app theme.

## DEC-136 — spreads keep odd pages on the right, and the paper stays unoccluded

- **Decision:** two-page spreads in the immersive reader strictly map `rightNumber = spreadStart(currentPage)` and `leftNumber = rightNumber + 1`, ensuring the right-hand page is always the odd page and the left-hand page is the even page. Completion actions live in the tool rail on desktop and the footer navigation on mobile, never floating over the sacred reading paper. `DailyEvidenceCard` removes artificial stretching and its unneeded open button.
- **What was wrong:**
  1. On wide screens, reaching the last page of Surah Al-Kahf (page 304) computed candidate 303, but passed page 304 to the right slot and 303 to the left slot, inverting the book's reading order backwards.
  2. A floating button ("أتممت القراءة") rendered at `bottom-0 inset-x-0` directly on top of line 15 of Page 304, covering Ayah 110 (`رَبِّهِۦٓ أَحَدَۢا ﴿١١٠﴾`) and making the surah appear truncated.
  3. `DailyEvidenceCard` on Home stretched to `h-full` and pushed its footer down via `mt-auto`, creating an awkward empty white gap, and displayed an unused "Open the zikr" button.
- **Resolution:**
  - `MushafImmersiveReader` resolves `rightNumber` and `leftNumber` so the spread orientation is fixed and immutable.
  - The completion button is integrated into `MushafToolRail` (`mushaf-immersive-return`) when reaching the end of the surah on desktop, and into the standard footer bar on mobile. The reading paper canvas is 100% unobstructed.
  - `DailyEvidenceCard` flows naturally without `h-full` or `mt-auto`, and the open button is eliminated.
- **Tests/evidence required:** Unit tests assert `mushaf-immersive-return` renders on the rail rather than over the canvas, spreads maintain correct orientation, and `DailyEvidenceCard` renders compactly without an open button.

## DEC-137 — the Mushaf offers the surah's recitation, and the audio chunk stops loading itself

- **Decision:** the Mushaf's rail carries a listen control that starts, pauses
  and resumes the surah's recitation, driven by the app's one audio controller.
  Space does the same from the keyboard. The audio subsystem is no longer part
  of the initial route.
- **What the reader gets:** Al-Kahf plays from the page it is read on, with the
  existing floating player supplying transport, progress and seek. The rail
  states what the recitation is doing, so it and the player cannot disagree.
- **What is not there, and why:** As-Sajdah and Al-Mulk show the control
  disabled and named "audio unavailable". `APPROVED_AUDIO_ASSIGNMENTS` carries
  one Quran asset, `quran-018` (Al-Kahf); the manifest's entries are reviewed
  recordings with hashes, durations and verified transcripts. There is no
  approved recitation for the other two surahs, and inventing manifest entries
  would claim a reviewed asset that does not exist. A disabled control is the
  honest report; adding the audio is a content task, not a code one.
- **No second player.** The reader holds no playback state. `SurahAudioControl`
  is the reading surface's view of the one controller — whether a recitation
  exists, its status, and a single toggle — so the Mushaf can offer listening
  without owning playback.
- **Why the page-progress bar was left alone:** it reports which page of the
  surah is open (`aria-valuenow` of `pageCount`). Driving audio position
  through it would give one bar two meanings that disagree whenever a reader
  pages ahead of the recitation.
- **The chunk that loaded itself:** `AudioProvider` wrapped `AppContent`, so
  ~480KB of mostly manifest data sat in the initial route and first paint
  waited on it. The provider is now a sibling that reports its controller
  through a callback rather than an ancestor supplying Context, so the app
  renders immediately and is never remounted when the chunk lands. Two build
  causes went with it: Vite preloaded the chunk it could see from the entry,
  and `manualChunks`' `{name: [files]}` form pulled shared React/Radix code
  into the audio chunk, which made unrelated chunks import from it.
- **Tests/evidence required:** the control reaches the one controller rather
  than starting playback itself; it reports playing state; it is disabled and
  named "audio unavailable" with no reviewed recitation; Space toggles, does
  nothing when there is no recitation, and defers to a focused control instead
  of firing twice. The bundle budget passes without its limits being moved.

## DEC-138 — the recitation reaches the phone, the keys get a control, and the rail is banded

- **Decision:** the Mushaf's listen control exists on both layouts, the keyboard
  shortcuts get a control of their own on the rail, and the rail's tools are
  banded by the question they answer rather than listed flat.
- **The phone had no way to listen.** DEC-137 put the control on the rail, and
  `fitsToolRail` renders no rail on a portrait screen — so the surface where
  listening to a surah is most of the point had no control at all. The page
  header now carries it beside the word-meanings toggle. At 320px the header's
  existing rules absorb it: the page indicator yields to the footer's compact
  one, and nothing overflows.
- **The keys were filed where nobody looks.** They printed at the foot of the
  reading settings, past everything else in them. A `HelpCircle` control on the
  rail now opens them on their own. `ResponsiveSheet` supplies focus
  containment, focus restore and Escape — and consumes that Escape, so
  dismissing the list never also gives up the surah. Rail-only: a phone has no
  keys for the list to describe.
- **One definition of the keys.** `MUSHAF_SHORTCUTS` backs both the settings
  panel and the new sheet. Two copies drift, and a printed shortcut that is
  wrong is worse than none.
- **Banded, not folded away.** Ten controls in one column had "bookmark this
  page" sitting between "listen" and "word meanings" with nothing saying they
  answer different questions. They are now four bands — recitation, reading
  tools, display, settings and help — each a labelled `role="group"` behind a
  rule, since a 60px rail cannot print four headings. An empty band renders
  nothing, which is how the Khatmah reader (no `surahAudio`, no
  `onOpenShortcuts`) keeps the rail it had.
- **Why not an overflow menu**, which the brief suggested: the rail runs the
  full height of a landscape screen and is nowhere near short of room. Folding
  half of it behind a further press would spend a click to save space that is
  not scarce. Grouping buys the hierarchy; hiding would only buy height.
- **The listener stopped churning.** `surahAudio` is rebuilt by the screen above
  on every render, and playback re-renders several times a second. In the key
  effect's dependencies that tore the window listener down and rebuilt it on
  every tick; it is read through a ref instead.
- **Tests/evidence required:** the phone carries the control where no rail is
  rendered, and it drives the same controller; the shortcuts sheet opens from
  the rail, names itself, lists every key in `MUSHAF_SHORTCUTS`, and dismisses
  without closing the surah; the bands are named and ordered, an empty band is
  dropped, and every control stays one press away. WCAG A/AA on the Mushaf, and
  the Khatmah reader's rail, both unchanged.

## DEC-139 — the count and the place in a surah are kept, and the guidance line stops moving the counter

- **Decision:** an incomplete tally survives moving between azkar, a multi-page
  surah reopens on the page it was left, and the counter's guidance line is
  always on screen so the counter itself never changes position.
- **The tally that was thrown away.** Counting is per-zikr state, but moving to
  the next or previous zikr does not leave the reader — the screen stays
  mounted and only the index changes — and the effect that switched zikr zeroed
  the count. Saying thirty of a hundred istighfars, glancing at the next zikr
  and coming back lost all thirty, with no way to recover them. Incomplete
  counts are now held against the zikr's id for the life of the reading
  session; completing or resetting one drops its entry, so only work in
  progress is remembered. Deliberately not persisted: a tally is a session's
  work, and restoring a half-finished count from yesterday would assert
  something about a reader's day that the app does not know.
- **The place in a surah, which every other Mushaf preference already kept.**
  Theme, layout, text scale and bookmarks all survived a restart while the page
  being read did not: Al-Kahf is twelve pages and roughly half an hour of
  recitation, so closing the app on page seven meant reading it again on
  Friday. `surahReadingPages` stores the Mushaf page per zikr id through the
  existing normalization and merge boundaries, and the reader restores it when
  the Mushaf opens. Merged newest-wins rather than unioned: two devices cannot
  both be right about where reading stopped, and the incoming snapshot is the
  one that just reported it. Completing the surah resets it to the first page,
  because a finished reading has no place to resume from.
- **The line that moved the counter.** The guidance line under the counter was
  rendered only when the repetition count was more than one, which also removed
  its height — so the counter sat at a different place on the screen for a zikr
  said once than for one said a hundred times, and the control people aim at
  moved under their thumb between azkar. It is now always rendered. A counter
  whose total can only ever be one carries the short action "Tap when finished"
  on its own face rather than printing the same sentence twice.
- **Tests/evidence required:** a partial tally is restored after moving away and
  back and is dropped after a reset; a surah opens on its remembered page and
  reports the page being read; completing it stores the first page again;
  `surahReadingPages` drops impossible pages and takes the newer place on
  merge. Verified in the browser at 375px: counter top identical for a
  single-action and a tallying zikr.
- **Files/contracts to update:** `docs/DESIGN_SYSTEM.md` reader contract.

## DEC-140 — the player is shaped for reading along, and the audio chunk finally stops loading itself

- **Decision:** the floating player is composed around what is playing rather
  than around its controls, its real options sit on the surface, and it opens
  compact over a reading surface on a phone. The azkar corpus becomes its own
  chunk so the audio chunk leaves the initial route.
- **What the player shows.** Expanded, it reads down the middle — cue, title,
  reciter, position chip, timeline, transport — with stop in the corner and a
  centred grabber for collapsing, which is the action someone reaches for
  mid-recitation. Transport is five slots around a circular gold primary and
  every secondary control names itself under its icon; the visible label is
  contained in the accessible name, so "Rewind" and "Rewind 10 seconds" cannot
  disagree. Replay, repeat, speed and reciter moved out of a collapsed
  disclosure onto one pill row, and the attribution is permanently visible
  because it is an attribution, not a setting.
- **Only controls the controller can perform.** The approved design showed a
  volume slider, a sleep timer and an ayah counter. `AudioController` has no
  volume and no timer, and Al-Kahf ships as one 33-minute segment, so all three
  would have been decoration. The position chip states the track within a queue
  or the prescribed repetition and is absent when there is nothing true to say;
  it becomes an ayah counter for free once the recitation is segmented.
- **Compact over the Mushaf.** The expanded card took a large share of a 375px
  screen, hiding the pages on the one flow it exists for. It opens compact
  there and folds itself away if the Mushaf opens during playback, but never
  re-expands itself: a reader who expanded it is left alone.
- **The chunk DEC-137 thought it had unloaded.** That entry moved the provider
  out of the tree and stopped Vite preloading the chunk, and the audio chunk was
  still a static import of the entry: Rollup had folded `content/azkar.ts` into
  it, and `state.ts` — which the entry loads to read the stored appearance —
  imports the corpus to validate saved ids. Every visitor fetched the audio
  manifest before the first screen while both deferral mechanisms worked
  perfectly. Naming the corpus as its own chunk separates what the entry truly
  needs from what it does not and takes the initial route from 249.6 kB gzip,
  0.4 kB under its ceiling, to 195.9 kB. `check-bundle-budget.mjs` now fails
  outright if the audio chunk reappears in the initial route, because under the
  gzip ceiling alone it cost 121 kB quietly.
- **Tests/evidence required:** the options row exposes speed cycling, the repeat
  toggle and replay without a disclosure, and the repetition chip reads; the
  bundle budget fails on the previous chunking and passes on this one, with no
  limit moved. Verified in the built bundle: the app loads, the reader works,
  the recitation plays, and the audio chunk is fetched after first paint.
- **Supersedes:** completes DEC-137's "the audio subsystem is no longer part of
  the initial route", which was true of the provider but not of the chunk.

## DEC-141 — the surah page is the page: two bars, one glyph per action, and no sheet on a phone

- **Decision:** the Mushaf's bars split the work — the header names the reading
  and offers the way out, the footer turns pages and carries the tools — word
  meanings gets an icon of its own, and below the tablet tier the page is read
  directly on the app's ground rather than on a drawn sheet.
- **Six things beside a title.** The header carried the surah, the Mushaf page
  number, the place in the surah, listen, word meanings and close. On a 375px
  screen that is four 44px targets and two pieces of metadata competing with
  the one thing the screen is for, and two of them — the page number and the
  juz — are printed on the page itself, in the furniture a bound Mushaf uses.
  The header is now the title and close; the footer took listen, word meanings
  and the place in the surah, alongside the Previous and Next it already had.
- **The header named the wrong surah.** `surahName` is derived from the first
  ayah printed on the page, so page 293 — which opens with the tail of Al-Isra
  — put "Surah Al-Isra" above a screen opened to read Al-Kahf. Harmless in a
  crowded strip, wrong once the title is the header. The header names the
  reading; the page names itself.
- **The place is the navigation.** Rather than a label beside a button, the
  footer carries one control that shows page _n_ of _m_ within the surah and
  opens the jump index on press. Its accessible name contains what is written
  on it, so speech input and screen reader agree with the screen. The index
  stays scoped to the surah's own page range: this is a reading of Al-Kahf,
  not a way into the whole Mushaf.
- **One glyph, one action.** Word meanings and the zikr benefit sheet both drew
  `BookOpen`, so the two controls a reader meets most often in the same screen
  were indistinguishable until opened. Word meanings is `Translate`; the
  benefit keeps `BookOpen`. The rail's version also stopped swapping itself for
  a checkmark when active — a third glyph for a two-state control.
- **No sheet where there is no desk.** The paper ground, radius and shadow of
  DEC-135 assume shell either side of the page to be a sheet against. At 375px
  the page is the whole viewport, so they drew a panel of nearly the background
  colour with a rounded edge against nothing and a shadow with nothing to cast
  onto. Below 640px the ground, radius and shadow are dropped and the frame's
  padding floor falls from 20px to 8px — with the clamp's middle term still
  giving ~17px on a real phone. The type gained about 10% of its measure.
  High contrast had already dropped the lift for its own reasons; this makes
  that the rule below the breakpoint rather than the exception.
- **The strip of shell above the paper.** The reader kept the screen's own 8px
  top inset while the Mushaf was its body, so a surface documented as "no
  screen padding above or below it" had a band of shell above it. It is now
  edge-to-edge, and the safe-area insets moved onto the chrome bars where the
  standalone Mushaf already puts them.
- **The surface that moved under the thumb.** `overscroll-behavior: contain`
  stops a gesture reaching the document but still lets the box bounce, and on a
  phone the paper usually has nothing to scroll — so a page-turn drag a few
  degrees off horizontal moved the reading surface and dropped it back. Both
  the paper and the swipe surface use `none`. Nothing above them scrolls, so
  there is no chaining to preserve.
- **Tests/evidence required:** the header holds the reading's name and one
  control and repeats neither the page number nor the juz; the footer holds
  turning, word meanings, listen and the place; the place opens the index and
  its name contains what is on it; the screen runs edge to edge in Mushaf mode;
  the frame paints no ground below 640px and keeps it above. Verified at 375px
  and 768px in Arabic midnight, and on the standalone Mushaf, which shares the
  page frame.
- **Supersedes:** DEC-135 for viewports below 640px only; the paper ground
  stands from the tablet tier up.

## DEC-142 — the illuminated opening is drawn, not stretched

- **Decision:** the panel around Al-Fatihah and the start of Al-Baqarah is built
  from CSS rules and four square leaves, painted in the Mushaf's own tokens, and
  keeps the proportions of a page rather than of the viewport.
- **One drawing, every shape.** It was a 1200×1800 SVG fetched at runtime and
  stretched with `preserveAspectRatio="none"`. At 375×700 that squeezed the art
  by a fifth: the corner leaves flattened into smears, and the vertical rules
  drew visibly thinner than the horizontal ones — on the two pages in the book
  that are supposed to be the most carefully made. The rules are boxes now, so
  a rule is the same weight on a 320px phone and a 1600px desk, and the leaves
  are the only drawn art, each square and sized against the panel's shorter
  side.
- **It was painted in interface colours.** The gilt came from `--accent` and the
  second rule from `--secondary`. Those are interface tokens: the gilt rendered
  as the interface yellow rather than the manuscript gold, and in the
  colour-blind themes as blue or violet. The field came from `--card` and the
  outer ground from `--background`, so the one page in the book that paints its
  own field painted it a different colour from every other page's paper. All
  four are Mushaf tokens now — `--mushaf-rule-ink` on `--mushaf-paper`.
- **Page-shaped, not viewport-shaped.** Filling the canvas made the panel a
  900×445 letterbox on a landscape screen, with Al-Fatihah's short lines
  floating in the middle of a field twice as wide as they were. The opening
  holds `aspect-ratio: 2 / 3` and centres itself in what is left; `max-width`
  gives it the whole screen on a phone, where the canvas is already taller than
  it is wide, so nothing is lost there. It is also its own size container, so
  the inset, the leaves and the type all measure the panel rather than the page
  around it.
- **The type was placed by guess.** The verse block sat at a hard-coded 4%/6%
  inset while the drawing's inner rule sat at 5.1%/7.7%, so on a narrow page the
  text crossed the gilt. Both now measure from one `--mushaf-opening-inset`.
- **No runtime fetch.** The art was `fetch`ed and injected with
  `dangerouslySetInnerHTML`, which meant the opening could appear unframed while
  the request was in flight, and put a duplicate `clipPath` id on the page in a
  spread. `public/images/mushaf-fatiha-frame.svg` is deleted with it.
- **Tests/evidence required:** the opening declares the Mushaf tokens and none
  of `--accent`, `--secondary` or `--card`; it keeps `aspect-ratio: 2 / 3` and
  sizes its leaves in container units; the component neither fetches nor injects
  markup and renders one leaf per physical corner. Measured at 320×640, 375×812,
  768×1024 and 1280×800 (a spread): the leaves stay square, the panel centres,
  and the widest line never exceeds the text box.
- **Supersedes:** the opening-frame half of DEC-133's illumination work; the
  gold itself is unchanged.

## DEC-143 — a prayer is one surface, and the clock never gates worship

- **Decision:** tapping a prayer opens the prayer itself rather than its
  adhkar: one screen carrying what it is and when, why it is worth walking to,
  where it was prayed, its rawātib, and the adhkar that follow it. What it
  offers follows the reader's own record first and the hour only where there is
  no record.
- **Four things, one of which had a home.** Tapping a prayer used to jump
  straight into the after-prayer collection. Everything else about a prayer —
  where it was prayed, its confirmed rawātib, the narration about praying it in
  congregation — lived in a checkbox row on Home or behind a dialog that opened
  on a tick. They are one moment in a reader's day and they are now one screen,
  reachable at `#/prayer/<name>` so it survives a reload.
- **Where, not whether.** `mosque: boolean` could not tell praying at home from
  not having recorded anything: `false` meant both, which is why nothing in the
  app could distinguish a missed prayer from one whose time had not come. The
  screen writes `location: "mosque" | "home"`, and writes the old boolean
  alongside it so a client that only knows that field still reads the record
  correctly. Absent means unrecorded. `false` is never read as "at home".
- **The clock does not gate an act of worship.** The approved design locked the
  after-prayer adhkar behind a padlock until "after the prayer". The app cannot
  know when someone prayed — Isha at eleven, at the masjid at the adhan, or made
  up the next morning — and prayer times are computed while iqamah is guesswork.
  A timer would therefore stand between a reader and an act of worship on a
  predictable schedule. The gate is the reader's own record instead: mark where
  you prayed and the adhkar open. Nothing is ever unreachable — the collection
  stays exactly where it has always been in the Azkar library, and this screen
  is a shortcut to it, never the only door.
- **The narration arrives before the deed.** It is shown while the prayer is
  approaching, in, or just recorded, and not once its window has gone: before
  the prayer those words can still change what someone does, and afterwards
  they can only congratulate — which is what the dialog they replace did, every
  single time, until it was a thing to dismiss.
- **The rawātib name what is due now.** The rak'ahs before the fard while it is
  still ahead, the ones after it once it is in — the two before Fajr and the
  four before Dhuhr are the whole reason the approach window exists, and they
  are useless once the prayer is prayed. Asr has no confirmed rawātib, so its
  card does not render rather than rendering empty. The unconfirmed rak'ahs are
  deliberately absent: they are a different ruling and would read as the same
  one on the same line. `prayerSunnah.ts` is DRAFTED FOR REVIEW, like the
  virtues it sits beside.
- **Twenty minutes, capped at half the gap.** The brief asked for fifteen. The
  rak'ahs this window exists to offer take longer than that to prepare, walk and
  pray, so it is twenty — and capped at half the gap from the previous prayer,
  so Maghrib never starts leading while Asr is still the prayer someone is
  standing in.
- **Five skies, drawn.** Each prayer carries its own scene rather than one
  shared image: Fajr's warming horizon under a still-dark sky, Dhuhr's high sun,
  Asr's amber afternoon, Maghrib's disc on the skyline, Isha's crescent. They
  are vector, not photography — five responsive asset sets would be five more
  entries in the precache for decoration, a drawn sky holds its hue in every
  theme, and there is no request to wait for, so the scene is in the card's
  first paint. `AzkarHeroBackground` still owns the photography on Home.
- **A phase model, not a clock read in a component.** `getPrayerMoment` is a
  pure function of `(now, times, records)`, so every state can be held to a
  fixed timestamp in a test — this repo has been bitten before by time-driven
  behaviour that only fails between midnight and 4am.
- **Tests/evidence required:** the phases at fixed times, including a prayer
  recorded after its window; the rawātib focus per phase and none for Asr; the
  virtue present while live and gone once passed; the location choice writing
  both fields and clearing; the adhkar gated on the record and opening from it;
  `mosque: true` read as a mosque record and `mosque: false` never read as
  home. Measured at 375×812 and 1024×900: no horizontal overflow, the hero at
  its full height, and the prayer, the narration and the three cards laid out
  as the approved design has them.

## DEC-144 — the update notice updates the app

- **Decision:** the app knows which release it is running, not only which is
  deployed; a newer deployed release is offered as an update with an action
  that applies it, and applying works whether or not the service worker has
  noticed the new build yet.
- **It told readers they had an update they had not received.** The release
  notes are fetched from the network, while the app itself is served from the
  service-worker precache — and that worker deliberately waits for the reader
  before it takes over. The recap compared the deployed stamp against the last
  one dismissed, so a reader still running last week's bundle was shown "the app
  has been updated", given notes for features they did not have, and offered a
  Close button as the only way out. Refreshing could not help them: a hard
  refresh bypasses the HTTP cache and not the worker, so it faithfully reloads
  the old app.
- **The build now carries its own stamp.** `vite.config.ts` defines
  `__APP_RELEASE__` from `public/release-notes.json`, and `releaseStamp.ts`
  exposes it. A deployed release equal to it is a recap of what the reader just
  received; a different one is an update waiting, which raises the update prompt
  — notes and an apply action — instead of a congratulation. An empty stamp (a
  unit test, where the define is not applied) suppresses both rather than
  guessing.
- **Apply now applies from a cold prompt.** `updateServiceWorker(true)` skips a
  _waiting_ worker and reloads when the new one takes over, but resolves having
  done nothing when none is waiting — which is the common case now that the
  prompt can be raised by the notes rather than by the worker. The handler asks
  the registration to look first, hands over if something is waiting, and
  otherwise reloads.
- **What is deliberately unchanged:** the worker still waits rather than taking
  over mid-session. Reading and counting are not interrupted by a deploy; the
  reader still chooses the moment. The change is that choosing it now works.
- **Tests/evidence required:** a deployed release different from the build's
  stamp raises the update prompt and not the recap; equal stamps recap once and
  then stop; a first run records the stamp silently; apply reloads when nothing
  is waiting.

## DEC-145 — a sunnah names its rank and the narration it rests on

- **Decision:** the voluntary rak'ahs are carried in two ranks rather than one
  list, and every entry carries the narration it rests on, reachable from an
  information control on the card without recording anything.
- **Leaving them out said less than naming them.** DEC-143 carried only the
  confirmed twelve, so Asr — the one prayer with a narration of its own about
  the rak'ahs before it — showed nothing at all. It now carries them as
  `optional`: encouraged, outside the twelve, and labelled `سنة مستحبة` on the
  card rather than `صلاة الرواتب`, because a layout that cannot tell the two
  apart tells the reader something untrue. The two before Maghrib join it.
- **The evidence is the point, not decoration.** Each entry holds its narration,
  its collection and number, and — only where it sits outside Bukhari and Muslim
  — its grading, which is exactly where a reader needs to be told. The
  information control opens them in the shared `Modal`, above the input that
  covers the card, so reading why never records a prayer nobody has prayed.
- **The confirmed set is held to its own claim.** `CONFIRMED_RAKAH_TOTAL` is
  derived from the table and asserted to be twelve, so an edit that breaks the
  sum breaks the suite rather than quietly contradicting the narration it cites.
- **Reviewed and accepted.** The product owner read and approved the counts,
  narrations, references and gradings in `prayerSunnah.ts` on 2026-09-05, and
  the file records that rather than a bare marker: a later reviewer can see what
  was accepted and by whom. It is a product sign-off, not a scholarly one, and
  `prayerVirtues.ts` beside it is still awaiting its own.
- **Tests/evidence required:** Asr offers the four before it and nothing after;
  the card names the rank; the sheet shows the narration, the reference, the
  grading where there is one and the note that it is outside the twelve; a
  narration from Muslim shows no grading line; the confirmed rak'ahs total
  twelve.

## DEC-146 — the prayer page is laid out for a desk, and the card that opens it says so

- **Decision:** the prayer screen keeps to the shared content measure with rows
  sized to their content, its scene is composed from parts that cannot distort,
  and the Home card that opens it carries a chevron and one recorded state
  rather than two that disagree.
- **A page stretched to the glass.** On a 2000px screen the prayer surface had
  no measure, so the hero, the narration and the cards were pulled the full
  width of the display; and because the grid's rows could stretch, three bands
  of content were spread down a 900px viewport with 150px of empty card between
  them. It now sits inside `.page-content-center`, with `auto-rows-min` and
  `content-start`, which is the difference between a page and a poster.
- **A picture has an aspect ratio; this box does not.** The scene was one
  400×200 drawing scaled to cover a hero that is 343×150 on a phone and 700×217
  on a desk. Covering means the larger scale wins, so at desktop width the
  skyline was blown up two and a half times and the domes filled the card as
  brown smears with no sky above them. Each part is now placed in the thing it
  cannot distort in: the sky is a CSS gradient, the sun or crescent is a
  fixed-size element at a percentage, the stars are dots, and the skyline is the
  only SVG — fitted to the card's width and anchored to its bottom edge, so the
  city always spans the card at its own proportion. Fitting rather than covering
  is the whole rule: `slice` on a band shows a fragment of it, which is how one
  dome came to be the entire drawing.
- **The light keeps out of the type's way.** Every scene puts its sun or
  crescent in the trailing band of the card, because the prayer and its time are
  set against the leading edge and a crescent behind a numeral is decoration
  fighting the one thing the card exists to say. The hour is carried by how high
  the light sits instead.
- **The card is a door and now looks like one.** Tapping a prayer on Home opens
  the prayer screen, but the identity block was a button that looked like static
  text, so nothing separated "tap to open" from "tap to tick" on a card that now
  has both. A chevron sits in its corner — on the time's line it took enough
  width to wrap "12:54 PM" and drop that card out of step with the other four.
  Its accessible name also said "open the adhkar", which stopped being true the
  moment the prayer screen took that place.
- **One recorded state, not two models.** Home rendered `mosque: boolean` while
  the prayer screen writes `location`, so a prayer recorded at home showed on
  Home as an empty box — the two surfaces disagreeing about the same fact, and
  the empty box reading as "not recorded", which is the ambiguity the place
  model exists to end. The row now reads "Prayed", ticks for either answer, and
  names the place underneath. Ticking it on Home still means the mosque, because
  that is the only answer a single box can give.
- **Tests/evidence required:** the card names the prayer it opens and calls
  `onOpen`; a home record ticks as prayed and names the place; a legacy
  `mosque: true` record still reads as the mosque; an unrecorded prayer stays
  unticked and unnamed. Looked at, not only measured: the redesigned page at
  800×450 and the Home row at the same size, with all five cards at one height.

## DEC-147 — the stylesheet stops paying for braces, and the budget starts measuring growth

- **Decision:** Tailwind's `color-mix` guards are unwrapped at build time, and
  the bundle budget gains a baseline it measures growth against. The ceilings
  are unchanged and were not raised.
- **A fifth of the stylesheet was wrapper syntax.** Tailwind v4 emits every
  colour carrying an opacity modifier twice: a plain fallback, then the same
  selector inside `@supports (color: color-mix(in lab, red, red))` with the
  mixed value. This bundle had 207 of those guards — 9,315 bytes of braces
  around 19,894 bytes of declarations. A build-time transform unwraps them:
  158,490 bytes where there were 167,922, and gzip 27,506 where there were
  27,980.
- **Why that is safe without choosing a support matrix.** A browser that cannot
  parse `color-mix` drops that one declaration and keeps the fallback emitted
  above it — which is exactly what the guard achieved. A browser that can
  applies the later rule, as it did inside the guard. The cascade outcome is
  identical either way. The transform matches braces rather than assuming top
  level, so a guard nested inside another at-rule keeps its contents there.
- **What was investigated and rejected:** narrowing `browserslist`. Tailwind
  4.1 emits these guards unconditionally rather than from browser targets, and
  the repository declares no `browserslist` at all — so there was nothing to
  tune and tuning it would have changed nothing. Worth recording because the
  19% figure invites exactly that assumption. (For the record, the app's own
  hand-written CSS already uses `color-mix` in eleven files, container query
  units in three and `dvh` in nine, so its real floor is around Safari 16.4 —
  the guards were protecting browsers this app never supported.)
- **A ceiling answers one question and everything else by accident.** The CSS
  cap exists to catch a purge regression, and it did that job once. It had also
  drifted to 14 bytes of headroom, where a 200-byte layout fix and a 15 kB
  regression failed identically and the only response available to either was
  to argue about the ceiling. `scripts/bundle-baseline.json` now records the
  stylesheet's raw and gzip size and the initial route's gzip size; growth
  beyond 2% (or 512 bytes, whichever is larger) fails, and a deliberate
  increase is accepted by updating that file in the same change — which puts
  the number in the diff for a reviewer to question. The ceilings remain as
  backstops for the catastrophic case.
- **The guard also protects the transform.** If a future Tailwind changes the
  guard's shape, the unwrap silently stops matching — and the baseline check
  fails on the 9 kB that comes back, which is how a silent no-op gets found.
- **Tests/evidence required:** the built stylesheet contains no remaining
  `color-mix` guards, keeps its 193 `color-mix` declarations, and balances its
  braces; the delta guard fails a 5% regression with an actionable message and
  passes at baseline; the full e2e suite passes against a production build,
  which is what actually exercises the transformed CSS.

## DEC-148 — the interface has a type scale, and the stylesheet stops carrying what nothing uses

- **Decision:** interface font sizes come from a named scale, enforced by a
  check; hand-written CSS that nothing references is deleted, and a report
  exists so the next round does not need archaeology.
- **Twenty-five sizes is not a scale.** The app wrote every font size as an
  arbitrary value: a one-pixel ramp from 9px to 18px, 624 uses across 68 files,
  one rule of generated CSS for each, and no way for a reviewer to tell a
  considered size from a typo. Seven of those values were already exactly
  Tailwind's steps; six more are the in-between sizes the app genuinely uses and
  are now named — `micro`, `label`, `subtitle`, `title`, `headline`, `display`.
  599 utilities were rewritten and **no pixels moved**, except two interface
  values a pixel off a step which were snapped to it.
- **What stays arbitrary, and why.** Brand and celebration lettering
  (`OnboardingBrand`, the completion cards) sizes its own artwork rather than
  interface text, and `text-[color:…]`, `text-[length:…]` and the display-title
  `clamp()` are not sizes on this scale at all. `check-type-scale.mjs` counts
  what remains — eight — rather than keeping a list of blessed files, so
  removing one and lowering the number is welcome and adding one is a
  conversation. The guard runs in `pnpm check`.
- **The scale costs bytes and is worth them.** Naming a size does not remove its
  rule, and referencing a token is longer than a literal: the stylesheet grew 86
  bytes. This was never a size change — it is the change that stops the size
  problem regenerating, because the next feature reaches for a step instead of
  minting a twenty-sixth value.
- **Dead CSS, found statically.** Runtime coverage marks a rule unused when its
  screen was not visited, and the screens most likely to be missed are the ones
  whose CSS is most likely to have rotted. A class that appears in no source
  file is dead whatever the run did. Fourteen candidates, of which one was a
  false positive worth recording: `www.w3.org` inside an inline SVG data-URI
  reads as a class selector unless `url()` payloads are stripped first. Twelve
  were removed — among them a "Responsive Typography" block of three classes
  that was an earlier attempt at exactly the scale this change finally landed —
  along with the keyframes they orphaned. `.ui-surface` stays: it is declared in
  `@layer components` as part of the stylesheet's API.
- **A report, not a gate.** `pnpm report:unused-css` prints and exits zero,
  because deciding whether an unreferenced class is dead or an intentional API
  needs a person.
- **Where the sequence landed.** 167,922 bytes at the start of the day against a
  167,936 ceiling — fourteen bytes of room. After unwrapping Tailwind's
  `color-mix` guards (DEC-147), naming the scale and deleting what nothing uses:
  **157,293 bytes and 27,274 gzip**, 10,643 bytes of headroom, with the ceiling
  never moved.
- **Tests/evidence required:** the full e2e suite against a production build
  after the 599-utility rewrite (338 passed, including the geometry and overlay
  specs that would catch a shifted size); the type-scale guard failing on a new
  arbitrary size and passing at eight; the unused-CSS report finding only the
  deliberate `@layer components` class; brace balance verified per stylesheet
  after each deletion.

## DEC-149 — a class the app never sets is not the same as a class nothing uses

- **Decision:** the unused-CSS report separates what no code references from
  what only tests reference; the reduced-transparency rule DEC-148 deleted comes
  back and is wired to the OS preference; a touch-target assertion stops being
  decided by the emulated device scale factor.
- **Correcting DEC-148's evidence.** That entry claims the full e2e suite passed
  at 338. It did not: the run finished 337 passed, 2 failed, and the exit code
  read as zero because the command was piped through `tail`, which reports its
  own status. Both failures came from that change. The entry stands as written;
  this is the correction.
- **What the deletion cost.** `.reduce-transparency .app-shell::after` hid the
  shell's noise texture. No app code sets that class — no setting, no media
  query, nothing — so a scan of `src/` called it dead, correctly as far as it
  looked. An e2e test set the class by hand and asserted the texture went, and
  deleting the rule turned that test red. The class was not dead code; it was a
  half-built setting whose CSS shipped ahead of the control that turns it on.
- **The report now says which.** Tests are scanned separately from the app, and
  a class only tests mention is reported under its own heading rather than
  alongside genuinely unreferenced ones. Two scanning bugs surfaced with it: the
  `e2e/**/*.ts` pathspec matched nothing, because git's `*` already spans `/` so
  a `**/` segment demands a subdirectory that e2e does not have; and class names
  written in comments counted as uses, which is how a rule named in the prose
  above itself reads as one two rules compose with.
- **The hook now has something behind it.** `prefers-reduced-transparency:
reduce` hides the texture for a reader who has already answered this
  system-wide, so the behaviour is real rather than waiting on a settings
  toggle that does not exist yet. The class stays as that toggle's hook, and the
  report names it as unwired rather than as dead.
- **A touch target measured in the wrong pixels.** `every menu presents the same
surface and 44px items` failed at 43.99998474121094 against a floor of 44 —
  one part in 65,536 short. The item's `min-h-11` is exactly 44px and its
  `offsetHeight` says so; the shortfall is in the composited box, which the
  Pixel 7 profile's 2.625 device scale factor returns fractionally under.
  Nothing about the layout changed: shifting the menu by a fraction of a pixel,
  which the type scale did, moved it from one side of that rounding to the
  other. The assertion now reads `offsetHeight`. Six other touch-target
  assertions measure the same fragile way and pass comfortably; they were left
  alone rather than rewritten while green.
- **The rename that changed a colour.** A third failure surfaced only on the
  full run: a primary button on two settings screens drawing cream on gold at
  2.09:1, well under the 4.5:1 the suite enforces. `cn()` merges classes with
  tailwind-merge, and `text-…` names both a size and a colour — it tells them
  apart by recognising the value. It knows `text-sm`, and it can parse the
  length in `text-[0.8125rem]`, but `text-label` is neither, so it read the name
  as a colour and dropped the `text-primary-foreground` it believed was being
  overridden. DEC-148 claimed the rewrite moved no pixels. It moved no sizes;
  what it moved was a colour, on eleven call sites where a scale name reaches a
  component whose variant sets a foreground — the two settings buttons axe
  caught, seven reader menu items, and both buttons of the update notice.
- **Registering the scale is the fix, not renaming around it.** `cn()` now
  extends tailwind-merge with the six names in the `font-size` group, so the
  scale is safe to pass anywhere, and a unit test holds each name to keeping its
  colour while overriding its size. A scale that is invisible to the merger is
  not a scale — it is six words that silently delete colours, and the next token
  added to `@theme` has to be added here too.
- **What that says about the evidence.** Nothing in `pnpm check` catches this:
  the class list still looks plausible, the sizes are right, and only rendering
  the button and measuring its contrast shows the defect. The full e2e suite
  found it because axe runs over real screens — which is the argument for
  running it before a push rather than after.
- **Tests/evidence required:** all three specs failing before and passing after,
  run against a production build; each failure reproduced on the pre-DEC-147
  tree, which is what established which were mine; the unused-CSS report showing
  `.reduce-transparency` under the test-only heading; an axe pass over all four
  settings destinations reporting no violations; the `cn` unit test failing
  without the tailwind-merge extension; the full suite green with its own exit
  code read directly rather than through a pipe.

## DEC-150 — the reduce transparency setting ships, and the merger learns the rest of the theme

- **Decision:** Reduce transparency becomes a real accessibility setting, doing
  what the OS setting does rather than only hiding a texture; the named shadows
  are registered with tailwind-merge alongside the type scale.
- **Finishing what DEC-149 found.** The CSS and the product docs had described
  this setting for some time and nothing turned it on. It is now wired end to
  end — persisted, hydrated, synced, and applied as a class on the root the way
  reduce motion is — and it sits with contrast and bold text rather than with
  motion, because it is a legibility setting and someone who turned those on is
  looking for this one.
- **The blur is the part that matters.** Hiding the grain would have been a
  setting that undersold its own name. Reduced transparency on the platforms
  that offer it makes blurred materials solid, so this does: `backdrop-filter`
  off everywhere, `.hero-glass` opaque against the photograph it floats over,
  and the grain over glass panels gone. That is the settings panels, the reader
  chrome, the floating player and the sheets.
- **A rule that read correctly and did nothing.** Writing
  `-webkit-backdrop-filter` beside the standard property let the minifier
  collapse the pair down to the alias alone, which left Tailwind's own
  `backdrop-filter` unopposed: the source looked right, the build shipped
  `*{-webkit-backdrop-filter:none!important}`, and one panel kept its blur.
  Author the standard property only and let Lightning CSS add whatever prefix
  the targets need.
- **The test environment already had the preference on.** Headless Chromium
  reports `prefers-reduced-transparency: reduce` by default, so the media query
  is satisfied in every run and a naive test would have passed while the class
  did nothing whatsoever. The spec forces the preference back to
  `no-preference` over CDP, which is what a real browser reports, so what it
  measures is the setting itself. It was confirmed to fail with the minifier bug
  reintroduced.
- **The same ambiguity, found before it bit.** `shadow-…` splits into a size and
  a colour exactly as `text-…` does, so `shadow-raised` read as a colour sits
  beside a component's `shadow-lg` instead of replacing it, and `shadow-none`
  cannot remove a named shadow at all. No call site depends on that today —
  which is the moment to register the names rather than after one does. The
  guard now reads both `@theme` blocks, so a token added to either and
  forgotten fails the suite.
- **Cost:** 758 bytes raw and 61 gzip, to 158,174 and 27,355, leaving 9,762
  bytes under a ceiling that has still not moved. Baseline updated in the same
  change so the increase is reviewed rather than absorbed.
- **Tests/evidence required:** the e2e spec measuring blur before and after the
  class with the OS preference forced off, and failing when the alias is written
  back; a panel test toggling the row; a theme test asserting the class is added
  and cleared; the guard failing when a token is unregistered; `pnpm check`
  green across all ten stages and the full suite green.

## DEC-151 — the prayer at hand is on Home, and the update button applies the update

- **Decision:** while a prayer is live, Home carries the whole prayer card
  rather than a link to it; the card and the prayer screen are one component;
  and the service-worker handover no longer ends in a button that does nothing.
- **Contextual, and the owner chose it.** Offered always-on, contextual, or
  replacing the tracker cards, the answer was contextual: recording a prayer
  that is happening now should cost no navigation, but a prayer nine hours away
  has nothing to record and should not hold a third of Home. Reference designs
  supplied by the owner led with the prayer because they come from a
  prayer-first app; this one opens on the azkar routine, and stacking two
  full-bleed heroes is what made the desk layout poor once already.
- **The phase cannot bound it.** `now` runs until the next adhan, so Fajr is
  `now` for the seven hours until Dhuhr and a card keyed on the phase alone
  would sit on Home all day — the always-on option, arrived at by accident.
  `getLeadingPrayerMoment` bounds it to ninety minutes after the adhan, which
  covers the prayer, its adhkar and the rawatib.
- **An unrecorded prayer outranks the next one approaching.** In the twenty
  minutes before Isha, Maghrib is still in and Isha is already approaching.
  The unanswered one leads, because burying it under the next prayer's
  countdown is how a prayer goes unrecorded; once recorded, the prayer ahead
  takes over. That is a product question, so it is answered once in the pure
  module with tests, not in each screen that asks.
- **One component, so the two cannot drift.** `PrayerMomentPanel` is the body
  of the prayer screen and what Home renders; the screen keeps only the day
  strip, because Home already has the tracker cards.
- **What the suite caught that review did not.** Two regressions, both from
  this change. The card overflowed the 320px content boundary — decorative
  paint, `aria-hidden` and clipped by its own frame, so the guard now exempts
  what is both hidden from assistive tech and clipped, an exemption confirmed
  to cover twelve elements, all of them decorative. And the hero drew white
  text at **1.08:1** in light mode: the scene is an absolutely positioned
  sibling at `-z-10`, so nothing in the ancestor chain described what that text
  sat on, and one failed paint would have left it invisible. It now carries
  `bg-on-media-surface`, as the Home hero does under its photograph. The same
  defect was latent on the prayer screen, which the contrast checklist does not
  cover.
- **A comment that described behaviour the code did not have.** The action row
  said "auto-fit rather than three fixed columns … a fixed third column left a
  card-shaped hole" while the class said two fixed columns, and it left exactly
  that hole. It is auto-fit now.
- **The update button was dead, and this is the second bug in those lines.**
  `updateServiceWorker(true)` messages a _waiting_ worker; a worker still
  installing has none, so the call did nothing and the function returned before
  the reload. Precaching 4 MB makes that the common path, not the rare one. It
  now waits out the install and reloads on every path that does not hand over,
  because a button reporting success while changing nothing is worse than one
  that reloads to the same place. Moved out of `main.tsx` into a module a test
  can reach, and the test was confirmed to fail against the old code.
- **The notice had no measure.** Fixed to the bottom of the viewport with
  `mx-4` alone, it stretched the full width of a desk screen: notes against one
  edge, buttons against the other, a metre of empty card between the question
  and the button answering it.
- **Tests/evidence required:** five unit tests for which prayer leads; five for
  the update handover, verified to fail against the previous code; three e2e
  for the card in window, out of window, and recording without leaving Home;
  the contrast analyser passing on Home in all five themes; screenshots at
  390/820/1440 reviewed against the supplied references; `pnpm check` green and
  the full suite green.

## DEC-152 — the app stops sending coordinates, and erase means erase

- **Decision:** the prayer-times network path is removed rather than disclosed;
  clearing local data clears the downloaded mushaf as well as storage and audio;
  the streak and the palm are counted by the daily path, with history keeping
  the rules it was lived under.
- **Path B, as chosen.** Prayer times were fetched from `api.aladhan.com` with
  untruncated coordinates, on location grant and on uncached Home and Progress
  mounts, while `public/privacy.html` read as a promise that coordinates never
  leave the device. Disclosing it would have meant maintaining that disclosure
  forever; removing it makes the existing claim true. `calculateOfflinePrayerTimes`
  was already the fallback and was hardened for high latitudes in `81996a3`.
- **What the API was actually being asked for.** Both settings call sites wanted
  one thing from the response: the time zone in its metadata. The device already
  knows it — `detectUserCoordinates` reads it from `Intl.DateTimeFormat` — so
  the request bought nothing and cost the reader's coordinates.
- **The cache is cleared, not expired.** It held prayer times keyed by where
  someone was, for a service the app no longer uses, so it is removed on startup
  rather than left to age out. The prefixes were read from the keys the old code
  actually wrote: a first attempt guessed a plausible name, would have matched
  nothing, and would have reported success.
- **Erase reached a third of what it claimed.** `clearStoredAppData` empties
  localStorage, and audio was removed alongside it, but the downloaded mushaf —
  page images and QCF fonts, hundreds of megabytes — stayed. Removals now run
  under `Promise.allSettled`, so a browser that blocks one Cache API bucket
  cannot stop the others.
- **The palm changes meaning, and history does not.** `getGardenSummary` takes a
  verdict function instead of importing the daily path, because the daily path
  already imports `MAIN_CATEGORY_IDS` from progress.ts and a cycle between them
  would be worse than a parameter. Days before the reader's start marker keep
  the legacy rules, which is the whole migration: those days have no Qur'an or
  prayer record to judge, and re-judging them would delete palms people earned.
- **Home and Progress judge identically.** The verdict was wired into Home
  first, which would have shipped two screens disagreeing about the same day —
  worse than either rule alone.
- **Narrations, in reviewable batches.** Four of the six content files now read
  in English; `azkar.ts` and `comprehensiveDuas.ts` hold the remaining 192.
  Those are not being translated in one pass: 192 renderings of hadith in a
  single diff is not something a reviewer can meaningfully check, and the
  fallback means every untranslated entry still shows its Arabic.
- **Tests/evidence required:** the cache-clearing test written against the real
  key prefixes; erase covered for the mushaf and for one bucket failing while
  others succeed; the garden proven to keep pre-migration palms, to grant a V2
  palm when the whole path is walked, and to behave exactly as before when no
  verdict is supplied; `pnpm check` green and the full suite green.

## DEC-153 — the English app reads in English, and the narrations that could not be read were repaired

- **Decision:** every narration in the app now carries `hadithTextEnglish` —
  211 of 211, `azkar.ts` and `comprehensiveDuas.ts` included, which closes the
  work begun in DEC-152; five entries whose stored Arabic was corrupt were
  repaired against their cited sources rather than left permanently
  untranslatable; the recorded `initialRouteGzip` baseline is raised to hold the
  added text.
- **Why three could not simply be translated.** They were found by translating
  the rest: `e-hm-86` held the ‘Uthman narration with a stretch of a different
  report spliced into its middle and its own middle clause missing; `misc-ref-8`
  opened with a partial run of Sayyid al-Istighfar and then repeated it in full,
  and stuttered on "whoever says it"; `ne-ref-3` had lost the "as for the one
  who said…" pairing that the report turns on. Each renders — a reader sees
  Arabic that does not parse, and has seen it all along. Translating around a
  defect would have hidden it; skipping them would have left three permanent
  gaps in a file that is otherwise complete.
- **The repairs invent nothing.** `e-hm-86` is the evening twin of `m-hm-86`,
  whose text was already clean and already translated, so its Arabic and English
  were copied across rather than re-edited by hand — the twins now agree, which
  they always should have. `misc-ref-8` was restored to Bukhari 6306 and
  `ne-ref-3` to Bukhari 846, both already cited by the entries themselves.
- **One narration was never in the id-keyed pass.** The after-prayer suras are
  built by `createAfterPrayerSurah`, so no `id: "…"` literal precedes their
  shared `hadithText` and the translation tooling could not see it. It is
  translated in the factory.
- **Two words in the duas were repaired as well.** `friday-dua-19` read
  "أتأهد" for "أتشهد" and `friday-dua-34` "رهاربًا" for "رَهَّابًا". Both are
  single-word slips rather than spliced reports, and both were found the same
  way: a word that cannot be translated is a word that does not exist.
- **The budget was raised once, for the azkar corpus only.** English narrations
  there are content the initial route carries: `azkar.ts` is a static import of
  the entry because `state.ts` needs it at startup, so `initialRouteGzip` grew
  6.2% (201,399 → 213,792) and the recorded baseline moves with it. The 250 kB
  ceiling is untouched and still holds ~36 kB. The 48 dua narrations cost the
  initial route nothing — `comprehensiveDuas.ts` is already fetched lazily — so
  the budget passed unchanged after them. The structural answer, if this grows
  again, is that narration text belongs in a chunk the reader fetches when a
  reference sheet is opened; that split is not needed yet and was not made.
- **Two tests said an English reader still sees Arabic.** Both were correct until
  this change and are now wrong. The language test asserted exactly one
  `lang="ar"` element in the sheet — the narration — and now asserts none, with
  the hadith carrying `lang="en"`. The short-screen test asserted the narration
  fits a 560px screen without scrolling, which held only because the Arabic is
  shorter; it now asserts the sheet stays inside the viewport and that the
  scroll area reaches the end of the text, which is what "usable on a short
  screen" actually means and holds either way.
- **Tests/evidence required:** `pnpm report:english-coverage` at 211/211;
  `pnpm check` green including the raised baseline; the full Playwright suite
  green with the two rewritten assertions.

## DEC-154 — the Home card reads in English too, and the tab says the app's name

- **Decision:** the reminder card on Home renders the narration in the reader's
  language rather than always in Arabic, and the document title uses the app's
  localised name instead of the hardcoded "Azkar".
- **The English work stopped one screen short.** DEC-153 gave all 211 narrations
  an English rendering and wired it into the reference sheet. `shapeEvidence`
  was never touched, so it went on returning `hadithText` — the Arabic —
  whatever the language, and the card rendered it with a hardcoded `lang="ar"`,
  `dir="rtl"` and the Arabic face. An English reader met an Arabic paragraph
  under an English heading on the app's first screen: exactly the defect that
  had just been fixed next door, in the one place it is most visible.
- **A test named for it did not check it.** "leaves the English card in English"
  asserted the grading was not Arabic and said nothing about the narration,
  which is how this survived. It now checks the narration across five days, and
  a second test holds the Arabic side.
- **One test had to be inverted, not deleted.** "prefers Arabic where the corpus
  has it" asserted the narration was byte-identical in both languages — true
  only while the Arabic was all there was. What it was really protecting is that
  the choice of narration does not depend on the reader's language; that is kept
  and asserted, and the renderings are now expected to differ.
- **The rename missed the browser tab.** `useScreenFocus` built the title as
  "screen - Azkar", so every tab, bookmark and history entry still carried the
  old name after DEC-151 renamed the app. It reads the name from the reader's
  language now. The language comes from the root element's lang attribute, which
  the app already sets: this hook is reached through ScreenContainer, which is
  generic and has no language of its own, and threading one through every screen
  for a single string would be the worse trade.
- **The verse generator formats its own output.** Generated TypeScript that is
  not Prettier-shaped fails the format stage of the gate, which is a trap for
  whoever regenerates it next. It runs Prettier before writing.
- **Tests/evidence required:** `pnpm check` green; the narration verified in the
  browser as lang="en" with the Arabic face dropped, and the Arabic app verified
  unchanged; the title checked in both languages.

## DEC-155 — the reminder gains a reviewed source library, loaded after first paint

- **Decision:** the contextual reminder draws on a curated library of 41
  sources — 18 Qur'an passages and 23 Sahih narrations — in addition to the
  azkar corpus, selected by the moment of the day rather than only by the
  collection the hour belongs to.
- **This reverses a decision made in DEC-152, deliberately.** That module argued
  against a second content library: a parallel module would mean a second pool
  to review and a second card on Home. The user has since reviewed and signed
  off the 41 sources, so the premise no longer holds. What the original
  reasoning protected is kept — the library is an additional pool feeding the
  same card, never a second card — and the module comment was rewritten rather
  than left contradicting the code.
- **Qur'anic Arabic is generated, never typed.** A new script fetches the 18
  verse ranges from the same service and the same editions the app already uses
  for its Qur'an text, and writes them to a generated file that the curation
  imports by id. The fetched Ayat al-Kursi is byte-identical to the copy the app
  already ships, which is how the pipeline was verified rather than trusted. The
  generator formats its own output, because generated code that is not
  Prettier-shaped fails the gate for whoever regenerates it next.
- **Four narrations are delegated, not copied.** H08, H16, H17 and H18 already
  exist as reviewed azkar, so they carry a zikr id and resolve through the
  corpus. A second copy would be a second thing to correct.
- **The library is never in the first chunk.** It is passed into the selection
  function rather than imported by it, and Home fetches it with a dynamic import
  after first paint, showing the corpus-derived reminder until it resolves. The
  bundle budget confirms the initial route is unchanged — this is the growth
  DEC-153 had to re-baseline, and it does not repeat.
- **The library only wins where it is at least as specific.** Both pools return
  the context they matched, and the library replaces the corpus answer only when
  its context ranks no lower in the ordered list. Otherwise a Friday source would
  displace the Asr one the reader is actually in the window for.
- **Two curation gaps were found by wiring it up.** Q02 is listed in no pool by
  the source spec and was placed in the general pool, matching its stated
  context of any obligatory prayer. H09 was curated for the forenoon alone, and
  the forenoon is not derived — sunrise is computed inside the prayer maths and
  never reported, and guessing it from the leading prayer would be a second
  clock disagreeing with the first. H09 was given the morning context so it is
  reachable, and a test now fails if any source is reachable only through an
  underived context.
- **Tests/evidence required:** 15 tests covering the shape of the library, the
  ordering rules, stability within a day, and the language of each kind of
  source; `pnpm check` green with the bundle budget unchanged; the card verified
  in the browser selecting a Qur'an source for the morning context.

## DEC-156 — a Content-Security-Policy, injected at build time

- **Decision:** the app ships a CSP as a meta tag injected into `index.html`
  during the build, not written into the source file; the audit checklist is
  reconciled with what has actually shipped, and `docs/PRAYER_TIMES.md` no
  longer documents a network path that was removed in DEC-152.
- **Build-time, because the dev server serves the same file.** Vite's React
  Refresh preamble is an inline script, so a static tag restricting scripts to
  the app's own origin would have broken `pnpm dev` for everyone while
  protecting nothing that runs there. A small plugin with `apply: "build"` injects it instead, so
  the policy covers exactly the artefact that reaches a browser.
- **The hosts were read from the source, not copied from the audit.** The note
  proposed allowing `api.aladhan.com`, which no longer exists, and named none of
  the hosts the app does contact. The QCF page fonts are fetched and then
  injected as `@font-face`, so they need `connect-src` and `font-src` both. The
  audio CDN appears in no source file — it arrives through
  `VITE_AUDIO_BASE_URL` — so the plugin reads that variable and allows its
  origin only when one is configured. A grep for the host found nothing and
  nearly cost the audio path; the build output is what revealed it.
- **`frame-ancestors` is deliberately absent.** It is ignored when delivered in
  a meta tag and only warns, so it would add console noise for no protection.
  Clickjacking cover needs a real header, which GitHub Pages cannot send.
- **The service worker was verified, not assumed.** `offline-core.spec.ts` waits
  on `serviceWorker.ready` and asserts a live controller, and it passes with the
  policy in place. Registration fails inside the in-app browser used for manual
  checks, which disables service workers — an artefact of that environment, and
  the reason the e2e result rather than the manual one is the evidence here.
- **The checklist was wrong, which mattered more than any single item.** It read
  72 open and 0 done while about a dozen items had shipped, so it would have led
  us to re-do finished work — including re-adding an Aladhan disclosure for a
  call that no longer exists. It now carries a reconciliation block, ten ticked
  boxes, and the two findings that came out of checking it: `authenticAzkar.ts`
  is in use and must not be deleted, and `AladhanPrayerData` was dead and is
  removed here.
- **Tests/evidence required:** `pnpm check` green; the full Playwright suite
  green with the policy in place, including the offline and PWA-update specs;
  no CSP violation in the console against the built output.

## DEC-157 — the update button now lands the reader on the new build

- **Decision:** `applyServiceWorkerUpdate` reloads after handing over to a
  waiting worker, instead of trusting the updater to do it; an end-to-end test
  publishes one build over another and drives the real button.
- **The bug, finally observed rather than reasoned about.** Pressing update
  handed over correctly — the new worker activated and took control — and the
  page then stayed exactly where it was. The new worker had already dropped the
  old precache, so the document still on screen could no longer fetch its own
  lazily-loaded chunks: publishing had deleted them, and they came back 404.
  The reader was left on a half-broken page with "Applying the update…" and both
  buttons disabled, indefinitely. Nothing threw, so the fifteen-second timeout
  never fired — it only ever guarded a rejection.
- **The old test asserted the mistake.** "hands over to a worker that is already
  waiting" required that reload was _not_ called, reasoning that the updater
  reloads on `controllerchange` and a second reload would race it. The first
  half is what the documentation says; the second is what made the failure
  invisible. It now asserts the reload happens, with the reason kept.
- **Waiting first, then reloading unconditionally.** `awaitHandover` bounds the
  wait so the reload lands on the new worker rather than racing it, but the
  reload does not depend on the result. A first attempt made it conditional on
  the handover _failing_, which fixed nothing, because the handover succeeds.
- **Three wrong diagnoses preceded this**, all plausible and all disproved
  against the live site: the ten-minute `max-age` on `sw.js` (the main script
  bypasses the HTTP cache), stale release notes (already `no-store` and not
  precached), and deploys not running. The difference was a reproduction.
- **The harness had to be corrected too.** Its first version served
  `index.html` for any missing path, so a client asking for a deleted chunk got
  HTML with a 200 and refused it on MIME grounds — a failure the app would never
  see on a real host. It 404s now, and the assertion about missing chunks is
  scoped to the settled page: some 404s during a changeover are inherent to
  publishing over a running client, and no update mechanism can do more than
  shorten that window.
- **Tests/evidence required:** the end-to-end spec red before the change and
  green after; twelve unit tests including both handover outcomes; `pnpm check`
  green; the full suite green.

## DEC-158 — the legal pages are published, not drafted

- **Decision:** `privacy.html`, `terms.html` and `account-deletion.html` carry
  the owner's actual details — Ahmed Mahdy as controller, amahdy59@yahoo.com as
  the contact, and the law of the Arab Republic of Egypt as governing — the
  draft banners are gone, and a locked-out user now has a deletion route.
- **This was blocked on three values, and only on them.** Every visitor was
  served bracketed placeholders under a banner announcing the page was
  unfinished, which fails GDPR Art. 13(1)(a)–(b) and would be refused by store
  review. The values had in fact been answered inline in the audit checklist
  months earlier for two of the three; the jurisdiction had not, and nothing
  could ship without it.
- **The in-app notice was addressed to the wrong person.** `legal.reviewNotice`
  told whoever was building the app to publish counsel-reviewed documents before
  enabling sign-in, and every reader was shown it instead. It is removed from
  both bundles and from `LegalPanel`, and its caution is recorded here, where
  the person it is for will read it: **these pages are owner-supplied and have
  not been reviewed by a lawyer.** Sign-in is still disabled, and whether to
  have them reviewed before enabling it is the owner's call, not this file's.
- **Deletion now works for someone who cannot sign in.** The page described only
  the in-app route, which needs an account you can still reach — so a locked-out
  user had no route at all, and a working address is the minimum store policy
  accepts. It names the address, the expectation of a reply within 30 days, and
  keeps the in-app route as the first option.
- **The old name went too.** All three pages still said "Azkar" in their titles,
  headings and body text, which the rename never reached.
- **Tests/evidence required:** a spec that fetches all three pages and fails on
  any bracketed placeholder, on the draft-banner string, on a missing contact
  address, on a missing controller or governing law, and on the absence of the
  signed-out deletion route — the audit's stated acceptance criteria, as a test
  rather than a checklist item.

## DEC-159 — the prayer's three steps are one card, not three

- **Decision:** the location, adhkar and rawatib controls become one numbered
  card — "your journey after the prayer" — with hairline dividers and a single
  primary action, replacing three separately bordered cards laid side by side.
- **The complaint was accurate.** The panel rendered a scene card, a virtue
  card, and three bordered action cards inside a grid: boxes inside a box inside
  a box, reading as unrelated things rather than as one sequence with an order.
  The reference design numbers the steps and separates them with hairlines on a
  single surface, which is what this now does.
- **Every control and every test id survived the rearrangement**, which is the
  claim worth checking rather than taking on trust: twelve specs across
  home-prayer-moment, prayer-tracking and the new-surface axe sweeps pass
  unchanged, including the geometry test that each control owns its own centre.
- **Lint proved the old machinery was really gone.** `ActionCard`,
  `ACTION_CARD`, `CardIcon` and the `Clock` import all became unreachable and
  are deleted. A restructure that leaves the thing it replaced behind is a
  restructure that did not happen.
- **The rearrangement dropped a 44px target and the suite caught it.** Wrapping
  the checkbox around the 24px checkmark instead of the whole row left a 24×24
  input where the product standard is 44. The old card had the input cover its
  entire surface; the arrangement changed and that detail did not come with it.
  The row is the target again.
- **What is not done yet:** the prayer card still paints its own
  `PrayerSceneArt`, so the page photograph and the card illustration are two
  images competing for the same focal point. Making it a glass panel over the
  hero — as the reminder card now is — is the remaining half of this direction.
- **Tests/evidence required:** `pnpm check` green; the prayer-component specs
  green before and after; the 44px sweep green on all three device projects;
  the card verified in Arabic against the reference.

## DEC-160 — the prayer is recorded as congregational or not, and the reminder sits on the photograph

- **Decision:** "prayed at home" is removed; the first step of the journey asks
  once whether the prayer was in congregation. The adhkar are no longer gated
  on that answer. The prayer card renders as glass on the Home hero rather than
  painting its own sky. The times strip added a day earlier is removed again.
- **The second place bought nothing.** Recording "at home" changed no outcome
  anywhere in the app: the palm counts congregation, and the day's path counts
  congregation. It was a decision asked of the reader for the app's benefit
  rather than theirs, and the owner asked for it to go.
- **Removing it forced a second decision, and this is the one to check.** The
  adhkar were unlocked by "where did you pray". With a single congregational
  answer that lock would have held shut for everyone who prayed alone — the
  people most likely to be reading adhkar on their own. They are ungated.
  Reading them was never something to earn, and the Azkar library has always
  offered the collection regardless; the gate only made Home disagree with it.
- **Legacy records still parse.** `location` keeps its `"mosque" | "home" |
null` shape, so a record written before this change still loads and still
  reads as recorded. Nothing writes `"home"` any more.
- **The card stops competing with the hero.** On Home it drops `PrayerSceneArt`
  and takes `hero-glass`: the page photograph is the ground, rather than a
  photograph and an illustration behind the same text. Its text moves to the
  `on-media` tokens with it, declared once as `titleText`/`bodyText`/`hairline`
  rather than threaded through twenty class strings — a single missed one is a
  contrast failure, not a cosmetic slip.
- **The times strip was mine and it was wrong.** It put the same five prayers
  on Home twice: the tracker section directly below already lists them with
  their state and their controls. The reference design carries a strip because
  it has no tracker; this app has one. Removed and the component deleted rather
  than left orphaned.
- **Four tests encoded the old behaviour and were rewritten, not deleted** —
  including one named "records where the prayer was prayed rather than only
  whether it was at the mosque", which now asserts the opposite with the reason
  attached.
- **Tests/evidence required:** `pnpm check` green; the full Playwright suite
  green (361); the prayer specs green after the rewrite; lint confirming
  `Building`, `Home`, `Lock` and `chipIdle` became unreachable, which is the
  evidence the option is genuinely gone rather than merely hidden.

## DEC-161 — stable prayer navigation above a time-bounded contextual card

- **Decision:** restore the five-prayer summary as the stable first layer of
  Home, keep the current-prayer journey directly beneath it only while timely,
  and render that journey as one glass card over the page photograph.
- **This supersedes DEC-160 only where it removed the times strip.** The user
  explicitly requires the five prayer items to remain available. The restored
  component is the existing summary anatomy—time, state, and navigation—not a
  duplicate set of tracking controls.
- **The contextual window is deliberate:** it begins in the existing
  twenty-minute approach, closes thirty minutes after the adhan when
  unrecorded, and closes five minutes after a congregational record. The short
  confirmation grace prevents the card vanishing under the reader's pointer;
  the hard thirty-minute ceiling prevents stale prayer UI occupying the group
  zikr routine's space.
- **Glass has one owner.** Home's prayer wrapper carries `hero-glass`; the
  prayer scene, virtue, journey, and final action are sections separated by
  hairlines. Nested glass surfaces are prohibited. Reduced transparency keeps
  the existing opaque fallback.
- **Focus follows the visible control.** The transparent native checkbox still
  owns the full row-sized hit target, but keyboard focus is painted on its
  circular indicator. Pointer selection must not draw a rectangle around the
  invisible input. In RTL, the copy stays at logical start and the check stays
  at logical end.
- **The time-of-day photograph is protected.** It sits at `z-0` inside an
  isolated Home stacking context, with application content above it. A negative
  layer behind Home's opaque root is not permitted because it silently hides
  the image while leaving the image element technically loaded.
- **Tests/evidence required:** pure timing boundaries; Home DOM order; one
  glass owner; focus geometry; Arabic trailing check placement; image stacking;
  reduced-transparency, forced-colors, contrast, responsive, and full release
  gates.

## DEC-162 — Home owns its photograph, uses equal desktop cards, and has one glass language

- **Decision:** contain the photograph inside Home's main-content surface, use two equal fluid columns for the contextual desktop row, and apply the shared functional-glass contract to every top-level Home card.
- **The hidden sidebar was a stacking defect, not a navigation-state defect.** `TimeOfDayBackground` was fixed to the browser viewport and Home's main layer paints after the navigation sibling. The photograph could therefore cover the rail/sidebar even though the correct navigation component was mounted. The scene is now absolute to the isolated Home surface and browser coverage verifies that its bounds equal `.app-main` without intersecting `.app-sidebar`.
- **Fifty percent means half of usable row space.** At 1024px and above the grid has two `minmax(0, 1fr)` tracks, so each card receives `(row width - one gap) / 2`. This is more robust than literal `50%` widths, whose two halves plus a gap overflow their container. A lone primary card spans both tracks and Today's Wird keeps both tracks.
- **The prayer row no longer brings desktop carousel mechanics with it.** Below 1024px it remains a snap carousel: one card plus a meaningful next-card preview on phone, and roughly two cards on tablet. At and above 1024px it becomes five equal `minmax(0, 1fr)` columns with no fixed minimum and no horizontal overflow.
- **Glass is a material contract, not a one-off colour.** Prayer, routine, evidence, Wird, Masbaha, Quran, Saved, Benefits and Friday top-level Home surfaces all use `hero-glass`. Components whose anatomy uses theme tokens also use `home-glass-surface`, remapping foreground, muted copy, borders and nested controls to the measured on-media palette. The existing reduced-transparency fallback remains authoritative.
- **The dashboard can use the desktop it is given.** Home's header, prayer strip and card composition now share the 90rem dashboard measure instead of a private 64rem cap. Page gutters and the navigation column still bound that measure at every viewport.
- **Tests/evidence required:** exact 1885×982 sidebar/scene geometry, 50/50 contextual width, five-column overflow protection, RTL ordering, all top-level glass owners, reduced transparency and the complete release gates; screenshots at 1885×982, 834×900 and 390×844.

### DEC-015 - Target Sizes in Dense UI Contexts

- **Date:** 2026-09-07
- **Status:** Approved
- **Owner:** USER
- **Related phase:** UI Polish / Layout Fixes
- **Context:** The standard accessibility baseline requires a minimum 44x44px target size for all interactive elements. However, in highly dense reading environments (like the Mushaf view and tightly packed mobile utility screens), strictly enforcing 44px makes the interface visually unappealing and structurally cramped.
- **Options considered:**
  1. Enforce 44px universally, even if it requires excessive scrolling and disrupts the visual rhythm of continuous Arabic text.
  2. Document explicit exceptions for dense text views where inline interactions require tighter sizing to maintain the reading experience.
- **Decision:** Use option 2. Establish a documented exception to the 44px rule for inline controls, Mushaf reading view elements, and extremely constrained mobile contexts where a larger target would break layout or visual harmony.
- **Why:** To balance WCAG target sizing guidelines with the need for a comfortable, uninterrupted devotional reading experience, particularly on small mobile screens.
- **Consequences:** The agent may use targets smaller than 44px in the Mushaf view and dense text areas without violating the baseline contract, provided they remain keyboard-navigable and use standard focus rings.
- **Files/contracts to update:** AGENTS.md (Already covers "documented inline-text exception").
- **Tests/evidence required:** Verify that smaller targets remain usable via keyboard navigation and do not introduce severe WCAG overlap violations in automated tests.

## DEC-163 — Quran reading is text-first, immediately actionable, and warmed ahead

- **Decision:** remove ornamental outlines from the two Mushaf opening pages and
  short-surah passages, preserve the canonical Quran data and page mapping, and
  make the reading rhythm carry their identity instead. Opening-page text uses
  equal grid tracks; short surahs retain their Surah header and canonical
  Uthmani passage without a surrounding card.
- **This supersedes DEC-127 only for the two-stroke passage rule.** The Quran
  identity, Surah name, revelation place, verse count and canonical content
  remain. Word meanings start off and stay an explicit reader choice.
- **Kahf audio stays reviewed and user initiated.** A known approved assignment
  keeps its listen action enabled while the lazy audio controller loads. A
  press during that interval is queued and starts once the controller is ready;
  loading the module alone never autoplays.
- **Performance is anticipatory rather than cosmetic.** The standalone Mushaf
  immediately warms the nearest forward and backward page and QCF font unless
  Save Data is enabled, then fills farther look-ahead after the visible page
  settles. The page-turn animation follows the documented 150ms/6px transform
  instead of 180ms/22px. The non-CORS `quran.com` font fallback is removed;
  every browser request now uses the verified CORS-enabled Quran Foundation
  host instead of attempting a second request that the browser must reject.
- **Ayah actions stay together.** The Arabic ayah and action rows align to
  logical start. Each icon sits beside its label rather than at the opposite
  edge of a full-width row, preserving the same DOM and keyboard order in RTL
  and LTR.
- **Tests/evidence required:** delayed-controller playback regression; canonical
  short-surah and meanings-default regression; opening-page border, spacing and
  transition contract; RTL ayah-sheet alignment; built mobile screenshots and
  full release gates.

## DEC-164 — the prayer dashboard is one responsive surface with honest reminders

- **Decision:** Home keeps all five calculated prayers in one responsive strip at every width, with the current prayer visually dominant and the time-bounded prayer journey directly below it. Mobile, tablet and desktop share the same semantic order and component; only spacing and type scale adapt. The header-to-strip gap is one compact spacing step.
- **Home visual control:** the existing Reduce transparency preference now means no Home photograph and no translucent Home surfaces. When enabled, the image is not mounted and every Home card uses opaque theme tokens. When disabled, the intentionally selected glass material remains, with on-media contrast and reduced-transparency fallbacks.
- **Reminder model:** users may opt into a notification 10 or 15 minutes before each of the five prayers. Times derive from the same private on-device calculation and saved adjustments as Home. The scheduler sets one timeout for the next exact due instant and reconciles on focus/visibility instead of polling.
- **Platform boundary:** service-worker notification display improves installed-PWA behavior while the app is running or backgrounded. The product does not claim dependable fully closed delivery without a server-backed Push API subscription and scheduler; Settings and Help disclose that boundary.
- **Accessibility:** the strip retains buttons, accessible prayer names, `aria-current`, visible keyboard focus, RTL logical order and non-colour status text. Reminder controls use switch/select semantics and stay disabled until opt-in. Automated checks support but do not prove WCAG 2.2 AA.
- **Tests/evidence required:** unit timing, persistence and corruption repair; permission-gated control tests; 320/390/834/1440 overflow and RTL checks; normal/solid Home screenshots; full local gates, green Quality/Pages workflows and exact production-SHA smoke verification.

## DEC-165 — approved recitation recovers in place and prayer summaries open prayer detail

- **Decision:** an explicitly approved audio assignment remains an enabled action even if the lazy audio controller failed to load once. Pressing Play retries that controller and preserves user initiation; no retry autoplays without the press.
- **Prayer navigation:** every item in Home's stable five-prayer strip opens the selected prayer's focused screen, which contains its time, virtue, congregation record, rawatib, and after-prayer adhkar. The strip no longer bypasses those properties by opening adhkar directly.
- **Visual state:** available Al-Kahf Play controls use the primary selected-action treatment before playback, and switch to the filled primary state while playing. Unassigned recitations remain disabled and honestly labelled unavailable.
- **Tests/evidence required:** failed-first-load audio retry, delayed-controller playback, selected-prayer route/content, focused browser coverage, full release gates, and production playback verification.

## DEC-166 — Home prayer summaries disclose one responsive prayer surface

- **Decision:** supersede DEC-165's Home navigation detail only. Selecting any of the stable five prayer summaries keeps the reader on Home and expands the existing shared prayer panel immediately below the strip. Focused prayer routes remain available from Progress and direct links.
- **Selection and timing:** the live time-bounded prayer is expanded by default. An explicit prayer selection takes precedence and remains under user control. Existing thirty-minute and post-recording grace rules continue to govern only the automatic prayer moment; prayer calculations and stored tracking data do not change.
- **Notch geometry:** the visual connector belongs to the selected grid card and is centred locally. It therefore follows the actual responsive track width, gap, padding and RTL placement without viewport percentage calculations.
- **Accessibility:** each native prayer button exposes `aria-expanded` and identifies the shared detail region with `aria-controls`. Selection has text and structural state in addition to colour, keyboard focus remains on the real button, and the decorative notch is hidden from assistive technology.
- **Installed update recovery:** service-worker registration performs an immediate update check on startup as well as the existing visibility, online and hourly checks. A waiting update still requires the reader's explicit refresh action and never takes over a reading session automatically.
- **Tests/evidence required:** in-place selection, shared prayer content, exact notch/card centre alignment in LTR and RTL, audio retry and deployed-origin playback, full release gates, green Pages workflows and exact production-SHA verification.

## DEC-167 — closed-app push begins with a reproducible account security baseline

- **Decision:** Phase 25 is split. Phase 25A first makes the existing optional Supabase account boundary reproducible and least-privileged; subscriptions, VAPID material, scheduled delivery and production enablement belong to later Phase 25 slices.
- **Why this is upstream:** the prior audit proved that migration replay did not create the four base account tables or their RLS policies. Adding push subscriptions to that history would make a fresh project unsafe even if the new table were correct.
- **Migration authority:** ordered files under `supabase/migrations/` are the only deployment source of truth. `schema.sql` is a generated current-state review snapshot, never a second path to apply alongside migrations. A fresh replay creates the base tables, enables RLS, adds owner policies, and revokes implicit Data API privileges before granting only the operations the browser uses. A final hardening migration applies the same grants to existing projects.
- **Client boundary:** full erasure attempts remote sign-out and always sweeps the local Supabase token. Account sign-out clears only private search and legacy coordinate-cache keys, preserving device preferences and downloaded content. Saved-zikr additions ignore primary-key conflicts and therefore do not require update permission.
- **Not enabled yet:** production provider flags remain off. Phase 25B must resolve the legal/identity and subscription lifecycle contract before a server scheduler is connected; no VAPID private key may enter browser code or Git.
- **Tests/evidence required:** focused persistence/auth/schema regressions, full local gates, migration replay or an explicit environment limitation, and RLS isolation against the connected project before account or push enablement.

## DEC-168 — Home is a daily dashboard and prayer detail is one card

- **Decision:** keep the date and streak as separate persistent interface elements. Home contains the current prayer/routine, active continuations, and genuinely time-bound Friday content; Saved, Benefits, first-time Quran access, and the Masbaha belong to the existing Azkar library rather than new navigation destinations.
- **Prayer composition:** the expanded prayer is one outer surface. Its smaller time block, reviewed benefit, and completion journey use internal sections and hairlines; the Open Azkar action is text-only. A triangular notch visually joins the card to its selected prayer summary.
- **User control and truthfulness:** the automatically expanded prayer can be dismissed. A prayer may be previewed during the approach window, but recording controls remain disabled until the prayer is recordable. The focused prayer route retains its prayer-specific drawn sky.
- **Navigation:** retain the existing four labeled destinations. Secondary content moves within the Azkar library, so no extra tab, hidden label, or ambiguous icon-only destination is introduced.
- **Tests/evidence required:** one-card containment, dismiss/reopen behavior, early-recording guard, Library destination coverage, responsive LTR/RTL notch alignment, full local gates, and production verification.

## DEC-169 — before-sleep audio uses exact owner-approved assignments

- **Decision:** publish the eleven owner-supplied revised MP3 files that exactly match complete before-sleep entries, credit the reciter as Abdullah Muhammad, and map each recording only to its matching `Zikr.id`. Keep the two supplied recordings with no exact before-sleep match outside the production manifest, and leave the seven before-sleep entries without supplied recordings unassigned.
- **Storage:** preserve the approved bytes under `azkar/before_sleep/abdullah-muhammad/v1/` in the existing `azkar-audio` Cloudflare R2 bucket. A changed recording requires a new immutable version.
- **Integrity:** manifest metadata records exact byte size, duration, SHA-256, transcript fingerprint, source, and review state. Public downloads must byte-match the reviewed local files; range probes must return `206` with `audio/mpeg` and the correct total size.
- **User experience:** an audio action appears only where an approved exact assignment resolves. Reading, counting, and completion remain available for unassigned entries.
- **Tests/evidence required:** exact before-sleep assignment regression, manifest validation, generated coverage report, full release gates, green Pages workflows, and production-origin playback verification.

## DEC-170 — As-Sajdah belongs to both before-sleep routine modes with verified audio

- **Decision:** include the existing reviewed `s-hm-110a` Surah As-Sajdah entry in both the shorter and complete before-sleep routines and assign the owner-supplied Abdullah Muhammad recitation to that exact entry.
- **Content integrity:** reuse the canonical 30-ayah entry, attribution, translation, and reviewed pages 415–417 without changing Qur'anic text or source claims.
- **Audio integrity:** record the exact byte size, duration, SHA-256, transcript fingerprint, source, and review state; publish it under the established immutable before-sleep audio path and require a byte-matching production object.
- **User experience:** readers who choose the shorter routine encounter As-Sajdah in the existing Qur'an-protection section. Audio source-load failures use localized recovery copy and do not claim that a valid MP3 codec is unsupported.
- **Tests/evidence required:** focused routine-mode membership, content integrity, Mushaf-page, audio-manifest, localized-error, full local, deployment, and production checks.

## DEC-171 — Home glass keeps visible depth and prayer detail uses half the wide canvas

- **Decision:** strengthen the shared Home glass material with a translucent highlight gradient, edge highlight, blur, and restrained saturation. Keep expanded prayer detail full-width on phones, then place it in one of two equal tracks from the tablet tier onward.
- **Alignment:** the detail uses the track containing the selected prayer summary: Fajr through Asr use the first logical track and Maghrib through Isha use the second. Logical grid placement mirrors with RTL without reversing DOM or prayer order.
- **Why:** a uniform black wash over the photograph's darkest region appeared opaque on large cards, while a full-dashboard prayer panel created excessive empty line length. Material depth and bounded measure solve those separate problems without nested cards or duplicated controls.
- **Accessibility and performance:** the existing opaque reduced-transparency fallback remains authoritative. The blur radius stays at 18px and `contain: paint` remains in place; the change adds no image, runtime dependency, or interaction.
- **Tests/evidence required:** computed glass material, exact half-track geometry at 834px and 1440px, RTL alignment, reduced-transparency fallback, responsive screenshots, full local gates, and production verification.

## DEC-172 — One adaptive audio player follows screen, direction, and input method

- **Decision:** keep the existing shared controller and floating player, but start playback in its compact form and adapt that form to the available app canvas. Expanded playback is a bottom sheet on phones, a bounded tablet panel, and a wider desktop panel; neither form may cover the desktop rail or sidebar.
- **Direction:** the timeline, played fill, time endpoints, transport order, and arrow-key seeking follow the interface direction. Arabic therefore progresses from right to left without reversing media time or DOM semantics.
- **Volume:** persist normalized volume and muted state beside playback rate. Fine-pointer devices reveal the vertical slider on hover or keyboard focus and use speaker activation for mute; touch devices reveal it on activation. The slider retains native semantics, vertical orientation, percentage value text, and visible focus.
- **Focus:** Play/Pause remains the dominant action. Compact desktop adds scrubbing and ten-second seeking only when space permits; expanded options retain only repeat, speed, and a genuinely available reciter choice. Redundant replay and generic recording labels are removed, while exact source attribution remains visible.
- **Tests/evidence required:** controller persistence, hover/touch/keyboard volume interaction, compact-first behavior, main-canvas geometry, RTL timeline fill and keyboard seeking, 320/834/1440 screenshots, cross-browser smoke, full local gates, and production verification.

## DEC-173 — Home glass stays transparent and audio controls remain reachable

- **Decision:** supersede DEC-171's glass opacity, blur and empty-row composition details. Home uses a 14% tonal wash with a 10px blur so its photograph remains recognizable; the opaque reduced-transparency path is unchanged. Expanded prayer detail keeps its selected half while primary context and evidence stack in the opposite half.
- **Audio interaction:** the fine-pointer volume popover includes the complete path between speaker and slider in its hover surface. Compact progress is inset within the player. Timeline and volume are native range controls with CSS-rendered tracks and thumbs, not images, and retain their native keyboard and assistive-technology behavior.
- **Continuous listening:** collections with multiple reviewed recordings expose Play All in Reader as well as the collection overview. The existing frozen playback plan remains the one authority for ordered continuous playback and partial-coverage disclosure.
- **Localization:** reviewed audio sources carry optional Arabic source and attribution labels; Arabic UI uses them while English retains the original evidence-facing labels.
- **Tests/evidence required:** computed transparent material and opaque fallback, paired tablet/desktop layout geometry, uninterrupted speaker-to-slider pointer travel and level change, compact progress containment, Reader Play All exposure, RTL timeline behavior, full local gates, green workflows, and production verification.

## DEC-174 — Quran is the fourth Home Wird tracker without adding navigation

- **Decision:** Today's Wird on Home contains four peer actions: Morning, Evening, Before Sleep, and Quran. The Quran tile derives pages read, daily goal, and completion from the existing Quran plan and history, so there is no second tracker state that could disagree with the Mushaf.
- **Responsive composition:** keep one semantic order. Phones stack four rows, tablets use two by two, and desktop uses one row of four. The former standalone Home Quran card is no longer rendered because it duplicates the same next action and progress.
- **Navigation boundary:** this change adds no bottom-navigation destination. Qibla and a broader shortcut structure require a separate approved phase because sensor permissions, no-sensor fallback, and the correct library label/placement must be agreed first.
- **Tests/evidence required:** four-item ratio and Quran progress/action unit coverage, 320/834/desktop layout and RTL order, no duplicate Home Quran card, full local gates, and production verification before release.

## DEC-175 — More preserves four primary destinations and Qibla degrades honestly

- **Decision:** supersede DEC-168 and DEC-174 only where they reserve the fourth primary destination for Settings or defer Qibla. Keep four visible destinations: Home, Azkar, Progress, and More. More contains labelled Qibla, Masbaha, and Settings cards; all three direct routes select More.
- **Qibla calculation:** calculate the initial great-circle bearing to the fixed Kaaba coordinates locally from saved or transient current coordinates. Location detection uses the existing browser geolocation boundary and sends no coordinate to a service.
- **Sensor boundary:** north-based bearing is the baseline. Live compass is an explicit progressive enhancement requested from a user activation on a secure context. It consumes only an absolute orientation or the supported WebKit compass heading and never presents relative alpha as a real compass.
- **Accessibility and resilience:** the vector dial has a numeric and cardinal text equivalent. Permission denied, unsupported hardware, timeout/no heading, and geolocation failures retain actionable fallback copy. Live sensor changes move the decorative dial without flooding the live region; reduced motion disables interpolation.
- **Tests/evidence required:** bearing and shortest-turn unit coverage, More action routing, direct route restoration, 320/834/1440 overflow and RTL checks, keyboard/focus, sensor permission and fallback checks, full local gates, and real-device compass calibration before release claims.

## DEC-176 — The Azkar Library is collections first and icons keep one meaning

- **Decision:** supersede DEC-168 only where it placed first-time Quran access and Masbaha inside the Library, and supersede the Library radio-menu presentation in earlier layout guidance. Collections and Saved are visible peer tabs below Search. Collections render first; one compact, labelled Lightbulb row for Zikr Benefits follows the collection groups. Quran remains in Today's Wird and the Mushaf flow, and Masbaha remains in More, so neither is duplicated in the Library.
- **Icon semantics:** `Lightbulb` identifies the editorial Benefits index. `BookOpen` remains reserved for the reader evidence/reference sheet established by DEC-106; it must not be described as a benefit. The Reference text is visible from the 600px tier upward and becomes a localized icon-only action on narrower phones.
- **Accessibility and responsiveness:** the shared APG tab primitive provides automatic activation, roving focus, Home/End, direction-aware arrows, and a labelled panel. Search keeps a visible label without duplicating that text as a placeholder. Every action retains a 44px target, visible focus, localized accessible name, and stable semantic order.
- **Tests/evidence required:** focused Library unit coverage, Saved routing, RTL/LTR tab keyboard behavior, responsive containment, Reader label visibility at narrow and 600px-plus tiers, full local gates, and production verification before release.

## DEC-177 — Wide navigation expands utilities and listening owns its progress

- **Responsive navigation:** supersede DEC-175 only at the large labelled-sidebar tier. Bottom and rail navigation retain Home, Azkar, Progress, and More; the large sidebar omits More and directly exposes Qibla, Masbaha, and Settings.
- **Reader language:** supersede DEC-176's reader-action naming and icon split. The action is Benefit, uses the Lightbulb, and keeps its text visible on phones as well as wider layouts. Its sheet presents the reviewed benefit first, followed by the supporting narration and source. Overflow actions are grouped by task, with text-size controls nested under Display.
- **Home composition:** an expanded half-width prayer card is always paired with the current routine reminder, then daily evidence where available. A later dashboard card is not pulled out of semantic order merely to fill the track.
- **Listening and completion:** while the shared player owns the current Reader entry, the manual counter is hidden. Natural completion of the selected audio run records that entry exactly once against the playback plan's frozen category, prayer subcategory, routine mode, and special-flow identity. Play Once completes after one full recitation; Repeat waits for its prescribed repetitions. Partial listening, pause, stop, skip, and error do not record completion. Global player shortcuts consume handled keys so Reader navigation cannot fire from the same press.
- **Qibla:** iOS orientation permission uses the standard no-argument request. Absolute-orientation events and the supported WebKit heading are accepted, with seam-aware smoothing that does not make deliberate large turns lag behind.
- **Tests/evidence required:** focused reducer/provider/session/Qibla/Reader tests; responsive navigation and Home geometry; mobile Benefit visibility and grouped menus; counter/player ownership; volume alignment; RTL/LTR keyboard behavior; real-device compass; full gates and deployed-origin audio verification.

## DEC-178 — Arabic recitation and English translation never share an implicit plan

- **Decision:** Reader presents separate, explicit Arabic-recitation and English-translation actions. The selected action freezes the playback language for the whole plan and limits the available voice set to that language.
- **Coverage:** missing English audio never falls back to Arabic, and missing Arabic audio never falls back to English. Play All uses the interface language and skips unavailable entries after the existing partial-coverage disclosure. Qur'anic audio remains Arabic recitation.
- **Canonical storage:** when several zikr instances share identical reviewed wording, one canonical English recording is wired to their shared asset. Duplicate R2 object names are retained as unreferenced storage objects rather than creating competing production identities.
- **Integrity:** approved English variants record the live R2 duration, byte size, and SHA-256. A dedicated audit downloads every wired English object and validates its MIME type, MP3 signature, size, and checksum.
- **Tests/evidence required:** language-isolated plan and Reader-action regressions, complete Cloudflare inventory reconciliation, production-origin CORS/Range evidence, full local gates, and deployed browser verification before release.

## DEC-179 — Qibla scrolls on compact screens and reuses its bearing on desktop

- **Compact containment:** Qibla owns vertical scrolling inside the app's fixed main canvas. The bottom navigation stays fixed while the location, compass action, status, privacy, and calibration guidance remain reachable at short phone heights and large text sizes.
- **Desktop relevance:** at 1024px and above with a fine pointer, retain the same locally calculated bearing and replace the normally unsupported motion-sensor action with three instructions for aligning a prayer space using a phone or physical compass. Touch-first devices retain the live-compass enhancement even at wider viewports.
- **Scope:** no second calculation, map service, external request, new dependency, persisted state, or claim of sensor accuracy is introduced.
- **Tests/evidence required:** scroll ownership and reachable lower content at 320px, fine-pointer desktop guidance, touch-device compass preservation, Arabic/English rendering, full local gates, green workflows, and production verification.

## DEC-180 — the standalone Mushaf is one full-screen page at every width

- **Decision:** supersede DEC-096 and DEC-102 only where they introduced facing-page spreads, a desktop tool rail, or Focus Mode for the standalone Mushaf. The reader always presents one canonical page with the same four corner actions. The Surah name and printed page folio are direct navigation controls.
- **Menu hierarchy:** Back, Reading options, page bookmark, and word meanings stay visible. Reading options contains saved places and reading settings; it does not repeat the visible index, bookmark, meaning, or focus actions. Navigation contains Surahs, Ajza', direct page jump, and saved places.
- **Page geometry:** the folio has a reserved band after the fifteenth line and is biased toward the lower controls. Reduced frame and control reserves give the ayah lines the remaining height without changing their count. The exit arrow is a physical outward arrow and does not mirror in RTL.
- **Why:** changing the reader's control system by viewport created multiple modes to learn and made common actions move. One stable full-screen composition preserves reading focus and makes the four most useful actions predictable.
- **Compatibility:** stored layout and toolbar-side values remain accepted by state normalization but no longer alter the standalone reader. Qur'an text, QCF data, fifteen-line geometry, progress, bookmarks, and physical page-turn direction do not change.
- **Tests/evidence required:** single-page rendering and identical corner controls at phone, tablet, landscape, and desktop widths; direct Surah and page navigation; reduced reading-options contents; keyboard, focus, RTL/LTR, full local gates, and production verification.

## DEC-181 — Progress answers the selected period before presenting reflection metaphors

- **Decision:** the Progress screen uses one compact period control and navigator, then presents the selected day, week, month, or year answer before garden stages and secondary trackers. Day routines use efficient themed rows rather than Home's photographic cards. The Oasis stage is a collapsed disclosure by default.
- **Visual hierarchy:** related metrics share one bordered definition-list surface instead of separate elevated cards. Period views use consistent two-level surfaces, restrained radius and elevation, and stable icon meanings. The completion screen keeps its result, session metrics, and actions together instead of pushing actions to the foot of tall phones.
- **Accessibility:** tabs retain the shared APG behavior; period navigation retains explicit names and disabled state. Charts retain visible numeric labels and gain programmatic progress values or text equivalents. Completion remains a polite status without turning the whole screen into a live region. Ordinary targets remain at least 44px.
- **Data boundary:** all values remain derived from existing local completion, habit, prayer, Quran, and calendar data. No remote analytics, schema change, migration, leaderboard, or fabricated metric is introduced.
- **Tests/evidence required:** progress and garden unit coverage, period keyboard behavior, chart equivalents, empty content, Arabic/English responsive evidence, completion-screen containment, full local gates, and owner review before release.

## DEC-182 — Audio keeps stable edges, bottom docking, and one persisted completion path

- **Decision:** compact and expanded audio players keep Expand/Minimize on one logical edge and Stop/Close on the other, so changing player size never swaps the actions under a reader's fingers. On reading screens both forms dock directly to the bottom safe area and use the space normally reserved for the reader counter/navigation controls.
- **Progress:** both forms expose named listening progress. The value combines frozen queue position, prescribed repetition, and current-media position; the compact metadata also exposes track or repetition position without requiring expansion.
- **Visual hierarchy:** the current title and reciter use one stable tonal surface, Play/Pause remains dominant, time seeking remains native, and speed/repeat/volume/voice remain secondary controls. No decorative color introduces a second semantic status system.
- **Completion integrity:** natural completion continues through the existing `entry-complete` event and frozen plan context. Play Once records after one complete recitation; prescribed Repeat records only after its final repetition. The same local completion set drives the Reader counter and collection progress, while pause, stop, seek, skip, failure, and partial listening never fabricate completion.
- **Tests/evidence required:** provider completion sequencing, Reader counter ownership, stable-edge geometry, named progress in both forms, bottom docking, RTL/LTR seek direction, focused browser audio coverage, full local gates, and owner review before release.

## DEC-183 — Library sections compact without hiding category pills

- **Decision:** supersede DEC-176 only for responsive placement. On phones, Collections and Saved use one rounded single-choice menu; from the small breakpoint upward they remain peer APG tabs beside the Library heading. Search retains its full-width row and visible label.
- **Filtering:** directly below Search, the fixed section selector sits beside the horizontally scrolling category pills. Category pills remain the primary mobile filtering interaction. The selected pill stays visible through color, text, and `aria-pressed`; no all-in-one category menu replaces them.
- **Why:** Collections/Saved is a low-frequency view switch and can be disclosed compactly. Category groups are frequent browsing shortcuts, benefit from recognition over recall, and should remain directly visible.
- **Accessibility and compatibility:** the desktop tabs retain APG keyboard behavior and direction-aware arrows. The mobile section menu uses radio-item semantics, keyboard navigation, Escape dismissal, focus restoration, 44px targets, visible focus, RTL/LTR, and localized copy. Existing search, result cards, and saved state remain authoritative.
- **Tests/evidence required:** focused Library unit coverage, mobile section-menu semantics, category-pill visibility, desktop/tab alignment, responsive containment, full local gates, and owner review before release.

## DEC-184 — Shared headers become glass only after their content scrolls

- **Decision:** the shared app header remains visually transparent at the top of a screen and becomes a bordered, elevated, translucent background surface only after that screen's scroll owner moves. It observes captured scroll events within the current screen so nested and surface-level scroll regions share one behavior.
- **Home boundary:** Home retains its existing image-aware utility header, composition, materials, cards, and scroll behavior. The shared treatment does not render there and does not alter its look and feel.
- **Accessibility:** the header remains in document order and sticky rather than becoming a detached overlay. Reduced-transparency settings replace the translucent material with the opaque semantic background and remove backdrop blur. Focus order, landmarks, names, and target sizes do not change.
- **Tests/evidence required:** unit coverage for the scroll threshold and reset, reduced-transparency CSS, browser coverage proving Home is unaffected and a shared header changes after scroll, full local gates, and owner review before release.

## DEC-185 — The one-page Mushaf restores a right rail where width is available

- **Decision:** supersede DEC-180 only where it removed the desktop tool rail. The standalone Mushaf remains one canonical page with no facing spread and no Focus Mode. Desktop and landscape-tablet viewports that pass the existing rail fit gate place the reading tools in the right-side rail; compact and portrait viewports retain the approved four corner controls.
- **Why:** wide landscape surfaces have spare horizontal space but limited height. Moving controls beside the paper restores the established desktop navigation, makes tools directly discoverable, and gives the fifteen canonical lines more vertical room without creating a second reading mode or obscuring sacred text.
- **Accessibility and consistency:** the rail is a labelled group rather than a false ARIA toolbar, keeps native buttons and visible focus, preserves physical outward Back and page-turn direction, and exposes bookmark, meanings, fullscreen, settings, index, and page navigation without an overflow step. Focus Mode is omitted so users do not have to learn an alternate hidden-controls state.
- **Compatibility:** Qur'an content, QCF pagination, page geometry, progress, bookmarks, stored layout values, and mobile controls do not change. The existing toolbar-side preference remains readable, while the default and approved presentation is the right rail.
- **Tests/evidence required:** one-page rendering at all widths; right rail on desktop and qualifying landscape tablet; corner controls on mobile and portrait tablet; no Focus Mode entry in the standalone rail; keyboard, focus, RTL/LTR, full local gates, deployment, and production smoke verification.

## DEC-186 — Mushaf pages are borderless and desktop spreads are an explicit responsive choice

- **Decision:** supersede DEC-180 and DEC-185 only where they prohibit facing pages or expose every desktop tool at once. Preserve one canonical page on compact and portrait surfaces. On qualifying landscape surfaces, restore the existing Automatic, Single Page, and Two Pages preference; explicit Two Pages still cannot bypass the physical-fit gate, and Automatic chooses a spread only when each page retains a comfortable measure.
- **Surface:** no Mushaf page becomes a bordered, rounded, shadowed card or paints a second background at any width. The application-level Surah cartouche is borderless; the authentic curved Surah banner inside the canonical page remains.
- **Navigation:** the standalone desktop rail keeps Back, index, page movement, bookmark, and word meanings visible, then exposes secondary actions through one More control. Mobile retains the four corner actions. Word meanings uses the same Translate glyph in both variants.
- **Opening pages:** pages 1–2 keep their reviewed text, QCF glyphs, and canonical line assignments while using a tighter centered eight-track composition that resembles their printed opening-page rhythm.
- **Viewport rule:** normal desktop reading fills the fixed app canvas without document scrolling. Only unusually short landscape windows may scroll the paper internally to avoid shrinking Qur'an text below a legible floor.
- **Tests/evidence required:** automatic-versus-explicit spread coverage, desktop-to-portrait collapse, zero desktop document scroll, stable mobile controls, accessibility scan, full local gates, and production verification.

## DEC-187 — Mobile Qibla consumes only earth-referenced headings

- **Decision:** preserve the local bearing and permission behavior from DEC-175 and DEC-177, but reject ordinary `deviceorientation` alpha values unless the event explicitly reports absolute data. Continue accepting `deviceorientationabsolute` and Safari's supported `webkitCompassHeading` path.
- **Why:** relative alpha is referenced to an arbitrary starting pose rather than magnetic north. Some Android browsers emit it alongside an absolute event, allowing a later relative reading to overwrite the real compass heading and make the Qibla dial appear wrong or unstable.
- **Fallback:** location-derived degrees from north remain available when no absolute sensor reading arrives. No map, remote request, dependency, persisted state, or accuracy claim is added.
- **Tests/evidence required:** focused coverage for iOS WebKit headings, both Android absolute-event forms, rejection of relative alpha, full local gates, and real-device verification before claiming sensor accuracy.

## DEC-188 — Progress uses one prayer-first hierarchy without scoring faith

- **Owner:** User (approved the 2026-09-21 Progress master plan)
- **Decision:** Home's daily-path sheet and every Progress period use one canonical order: prayer first, then Qur'an and established daily remembrance, then prayer-connected practices and additional contextual practices. Congregation is an attribute of a recorded prayer, not a peer habit that competes with prayer. The app distinguishes recorded from unrecorded and never equates missing data with missed worship.
- **Disclosure:** the daily Progress answer shows concise group summaries first. The five full prayer cards and their fifteen recording controls stay behind one named disclosure. The Home sheet leads with three ordered summaries, keeps the congregation intention behind a secondary disclosure, and links to full Progress. Reflection metaphors, streaks, palms, and Friday detail follow the practical daily groups.
- **Integrity:** no point value, percentage, garden level, or completion label may claim to measure faith, divine reward, or a person's standing with Allah. Existing streak, palm, Oasis, prayer, Qur'an, dhikr, and Friday records remain readable and are not migrated or re-judged. Prayer-at-its-time is not inferred because the current record does not prove timing.
- **Accessibility:** the hierarchy is semantic as well as visual; native disclosure keeps detailed controls optional, labels state numeric facts in text, target sizes remain at least 44px, and Arabic/English use the same DOM order.
- **Tests/evidence required:** daily-summary derivation, Home-sheet order and disclosure, Progress group order, period navigation, Arabic/English responsive evidence, full local gates, and production verification.

## DEC-189 — Audio transport contains at 320px and background controls tell the truth

- **Owner:** User (approved audio-player hardening on 2026-09-21)
- **Decision:** Keep the shared compact-first player and its visible transport labels, but let secondary transport targets flex from 44px to 68px so a five-control queue remains fully contained at 320px. The expanded sheet contains horizontal overflow and uses bounded vertical scrolling rather than reducing targets below the accessibility baseline.
- **Background behavior:** Media Session metadata follows the recording rather than the interface language. English narration uses its English title and narrator; Arabic dua and Qur'an retain Arabic identity. Platform playback state mirrors the controller, Stop is available where supported, artwork uses the installed app icons, and ending or stopping clears stale metadata.
- **Why:** fixed 68px Previous/Next controls extended 16px beyond both edges at 320px. English translation audio was also presented to lock screens with an Arabic title and album, which made the background interface contradict the audio.
- **Tests/evidence required:** controller coverage for metadata, playback state, artwork and Stop cleanup; a real-browser 320px queue-containment check; focused audio tests; full local gates; production verification.

## DEC-190 — Mobile compass opt-in and one bottom safe-area owner

- **Owner:** User (Qibla edit and iOS bottom-gap request on 2026-09-21)
- **Decision:** The live compass begins only after the named user action. When exposed, request absolute orientation permission from that action; keep the local north-based bearing available on denial or unsupported sensors. Supersedes the no-argument permission detail of DEC-187.
- **Safe area:** the fixed shell does not reserve bottom inset a second time. Compact navigation and full-screen reading chrome own their bottom safe-area spacing, so the navigation surface reaches the viewport edge without an empty band below it.
- **Tests/evidence required:** focused Qibla permission coverage, browser shell/nav boundary coverage, full release gates, and physical iOS verification before claiming every standalone Safari inset variant is covered.

## DEC-191 — Progress summaries lead; matrices disclose

- **Owner:** User (Progress organization and Qibla reliability request on 2026-09-21)
- **Decision:** Preserve the prayer-first order from DEC-188 while applying summary-first disclosure consistently. Week, Month, and Year show four prayer totals first and keep the five-prayer metric matrix in one native disclosure. Compact Progress omits the repeated supporting quotation so period controls and current results lead the screen.
- **Qibla compatibility:** request the standards-based absolute orientation permission first, then retry Safari's earlier no-argument method only when that call throws. A denied result remains denied and is never bypassed. The sensor still starts only from its named user action and still accepts earth-referenced headings only.
- **Accessibility:** native details/summary preserves keyboard and assistive-technology access, the disclosure target remains at least 44px, all totals remain textual, and Arabic/English retain one semantic order.
- **Tests/evidence required:** focused permission fallback and dispatched-heading coverage; collapsed/expanded prayer-matrix coverage; compact Arabic browser evidence; full release gates and physical-device compass verification.

## DEC-192 — Home Wird cards use responsive density without smaller content

- **Owner:** User (Home Wird density request on 2026-09-21)
- **Decision:** Replace the photographic Wird cards' fixed 17.5rem minimum with responsive 12rem, 13.5rem, and 14.5rem minimum heights across phone, tablet, and desktop tiers. Reduce only the flexible spacer above the copy; preserve title, description, icon, completion mark, action label, padding, and whole-card interaction sizing.
- **Why:** the fixed height made a single-column phone layout consume excessive vertical space and made wide layouts feel oversized relative to the amount of information. Responsive height keeps the image recognizable while bringing the next routine into view sooner.
- **Accessibility and compatibility:** semantic order, Arabic/English direction, visible focus, status naming, at least 44px whole-card targets, and completion data do not change. Text remains 18px/12px and may use its existing two-line description wrap without clipping or horizontal overflow.
- **Tests/evidence required:** browser checks at 320px and tablet widths for height, text size, internal overflow, and RTL/LTR order; visual review at phone and desktop widths; full release gates and production verification.

## DEC-193 — Qibla denial is recoverable, not silently bypassed

- **Owner:** User (installed Android app shows no compass prompt, an unmoving arrow, and permission denied on 2026-09-21)
- **Decision:** Keep DEC-191's absolute-first permission request and never listen after an explicit denial. Limit the legacy no-argument retry to a compatibility `TypeError`; other failures remain denied. Explain how to check the site's motion-sensor setting in the browser and label the bearing-only arrow as static. Invalid negative WebKit headings are ignored; when a valid earth-referenced heading arrives, both north marks and Qibla arrow rotate consistently.
- **Why:** the supplied installed-app screenshot shows the permission gate denying access before sensor events can arrive. Web code cannot change a reader's browser permission. The old generic denial message gave no recovery path, and a fixed compass rose could misrepresent a later valid heading.
- **Tests/evidence required:** denied/granted/legacy permission paths, invalid WebKit heading, dial transforms, Android-sized browser denial state, full local gates, and physical-device retest after the reader changes browser permission.

## DEC-194 — Cloudflare sync snapshot sanitization and privacy boundary

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 52 audit remediation)
- **Related phase:** Phase 52
- **Context:** The full application state snapshot previously passed directly to Cloudflare sync without a remote-payload filter, which could upload device-local coordinates and private profile details.
- **Decision:** Implement an authoritative `buildRemoteSyncSnapshot` boundary in `src/lib/remoteSyncSnapshot.ts` that enforces whitelist-based serialization before any Cloudflare upload. Strictly exclude precise coordinates (`latitude`, `longitude`, `cityName`) and private contact details (`email`, `phone`, `accountUserId`, `avatarUrl`), bound sessions to the newest 100 entries, and validate with recursive `assertNoForbiddenSyncFields` contract checks.
- **Why:** Guarantees compliance with `docs/ARCHITECTURE.md` that geolocation coordinates remain strictly device-local and are never uploaded to any remote service, while keeping cross-device reading and progress sync intact.
- **Consequences:** Cloudflare D1 snapshots are strictly privacy-safe and devoid of device-local geolocation or private contact identities.
- **Files/contracts to update:** `src/lib/remoteSyncSnapshot.ts`, `src/lib/remoteSyncSnapshot.test.ts`, `src/lib/cloudflareSync.ts`, `docs/ARCHITECTURE.md`.
- **Tests/evidence required:** Contract test verifying absence of all forbidden keys, coordinate exclusion, profile sanitization, session history bounding, and full quality suite.
- **Supersedes:** None

## DEC-195 — Partial zikr counter persistence across unmount and refresh

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 53 audit remediation)
- **Related phase:** Phase 53
- **Context:** Navigating away from a multi-repetition zikr (e.g. 33-count tasbih) or refreshing the browser lost the intermediate in-progress count, forcing the user to restart from 0 unless the entire count was completed.
- **Decision:** Persist in-progress counts in `partialZikrCounts: Record<string, number>` within `AppStateSnapshot`. Synchronize partial counts via `useZikrCounter` (`initialPartialCounts` and `onPartialCountChange`), clear the key upon completing or resetting the zikr, and flush all partial counts on daily routine rollover (`reconcileDailyProgress`) or explicit private data wipe (`clearPrivateAppData`).
- **Why:** Delivers calm, predictable devotional counting continuity without losing progress when switching screens, receiving notifications, or reloading the app.
- **Consequences:** In-progress counts persist across navigation, app restarts, and unmounts, while completing the item cleanly prunes the entry.
- **Files/contracts to update:** `src/app/types.ts`, `src/app/state.ts`, `src/app/hooks/useZikrCounter.ts`, `src/app/screens/ReaderScreen.tsx`, `src/app/App.tsx`, `docs/agent/phases/PHASE_53_COUNTER_CONTINUITY.md`.
- **Tests/evidence required:** Unit tests in `src/app/state.test.ts` and `src/app/hooks/useZikrCounter.test.ts`, regression checks in `ReaderScreen.surah.test.tsx`, `ReaderScreen.audio.test.tsx`, and full quality gates.
- **Supersedes:** None

## DEC-196 — Quran Wird completion consistency across screens

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 54 audit remediation)
- **Related phase:** Phase 54
- **Context:** ProgressScreen marked Quran wird complete if any page was read (`wirdHistory.length > 0`), which ignored the reader's daily target goal (e.g. 4 pages) and contradicted Home and Khatmah overview screens. In addition, DailyCompanionsCard displayed only binary completion without showing fractional page progress.
- **Decision:** Align ProgressScreen and DailyCompanionsCard with `dailyPath.quran.complete`: if a daily goal is active, completion requires achieving the goal (`progress >= goal`), while reading 1 page completes free reading. When a goal is active and incomplete, DailyCompanionsCard displays fractional progress (e.g. "1 / 4 pages" and "1/4" badge). Manual habit ticks continue to count as completed.
- **Why:** Unifies reading progress and goal expectations across all screens without confusing or prematurely celebrating unfinished daily goals.
- **Consequences:** All screens agree on when today's Quran wird is completed; readers clearly see their remaining pages on the DailyCompanionsCard.
- **Files/contracts to update:** `src/app/components/DailyCompanionsCard.tsx`, `src/app/screens/ProgressScreen.tsx`, `src/app/screens/ProgressScreen.wirdGoal.test.tsx`, `docs/agent/phases/PHASE_54_WIRD_COMPLETION_CONSISTENCY.md`.
- **Tests/evidence required:** Unit tests in `DailyCompanionsCard.test.tsx`, `ProgressScreen.wirdGoal.test.tsx`, and full quality gates.
- **Supersedes:** None

## DEC-197 — QR device sync reliability, token lifecycle, and separated controls

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 55 audit remediation)
- **Related phase:** Phase 55
- **Context:** Cloudflare sync backend restricted CORS strictly to port 5173, `PUT /v1/sync` did not return the authoritative revision, expired tokens accumulated indefinitely, orphan account rows lingered after device deletion, and QrSyncPanel merged device connection state, unlink actions, and code generation into a single card without a countdown or unlink confirmation.
- **Decision:** In `cloudflare/worker.ts`: support any localhost/127.0.0.1 port via regex, return authoritative `{ ok: true, revision: nextRevision }` from `PUT /v1/sync`, update device `last_seen_at` on every sync and pairing request, purge expired tokens automatically, and cascade-delete orphan account/snapshot records when the last device unlinks. On the client: update `revision.current` from the sync response, seed remote snapshot on new device link, and redesign `QrSyncPanel` into separate "This Device" (with active status indicator and unlink confirmation) and "Link Another Device" cards (with 5-minute countdown and expired-code refresh).
- **Why:** Eliminates sync conflict races, prevents orphaned database records, supports developer workflows on any port, and prevents accidental device unlinking.
- **Consequences:** Reliable cross-device pairing with clear visual feedback, accurate active session timestamps, and safe unlinking.
- **Files/contracts to update:** `cloudflare/worker.ts`, `src/lib/cloudflareSync.ts`, `src/app/hooks/useCloudflareDeviceSync.ts`, `src/app/screens/settings/QrSyncPanel.tsx`, `src/app/i18n/en.ts`, `src/app/i18n/ar.ts`, `docs/agent/phases/PHASE_55_QR_DEVICE_PAIRING_RELIABILITY.md`.
- **Tests/evidence required:** Unit tests in `src/app/screens/settings/QrSyncPanel.test.tsx`, i18n parity check in `src/app/i18n/parity.test.ts`, and full quality gates.
- **Supersedes:** None

## DEC-198 — Offline downloads job isolation, readiness truth, and diagnostics disclosure

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 56 audit remediation)
- **Related phase:** Phase 56
- **Context:** DownloadsPanel shared a single AbortController between Mushaf and audio downloads, allowing cancellations to collide. Mushaf offline readiness counted JSON pages alone even if corresponding QCF fonts were missing. In addition, low-level browser cache diagnostics dominated the screen above clear reassurance of bundled offline capabilities.
- **Decision:** Separate `mushafAbortRef` and `audioAbortRef` into independent controllers and disable conflicting download actions while an active job is executing. In `mushafOfflineCache.ts`, report a page as truly ready only when both page JSON and QCF font are verified in cache storage, and propagate cache removal errors without swallowing. Reorganize DownloadsPanel to highlight bundled offline content first, present heavy Mushaf and audio downloads with progress and cancel safeguards second, and tuck technical cache metrics into an expandable disclosure.
- **Why:** Delivers honest offline readiness reporting, avoids cancel race conditions between download types, and gives readers instant clarity that core content requires zero downloading.
- **Consequences:** Cancellation of Mushaf downloads does not affect audio jobs or vice-versa; offline readiness reflects genuine font and page availability.
- **Files/contracts to update:** `src/app/content/mushafOfflineCache.ts`, `src/app/screens/settings/DownloadsPanel.tsx`, `src/app/screens/settings/DownloadsPanel.test.tsx`, `docs/agent/phases/PHASE_56_OFFLINE_DOWNLOADS_ISOLATION.md`.
- **Tests/evidence required:** Unit tests in `src/app/screens/settings/DownloadsPanel.test.tsx`, `src/app/content/qcfMushaf.test.ts`, and full quality gates.
- **Supersedes:** None

## DEC-199 — Qiblah task-first redesign: direction, distance, and progressive sensor disclosure

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 57 audit remediation)
- **Related phase:** Phase 57
- **Context:** The Qiblah screen previously prioritized an interactive animated sensor dial above all else, leading to confusing states when device motion sensors (`DeviceOrientation` API) were uncalibrated, missing on desktop/laptops, or restricted by browser permissions. The core prayer goal — finding the exact bearing angle, cardinal direction, and practical alignment — was obscured behind motion sensor diagnostics.
- **Decision:** Introduce `getKaabaDistance(latitude, longitude)` in `src/app/qibla.ts` calculating great-circle distance to the Kaaba in kilometers. Redesign `QiblaScreen.tsx` with a task-first layout:
  1. Authoritative destination summary card showing exact bearing angle (e.g. 136°), cardinal direction (e.g. SE / جنوب شرق), and distance to Kaaba in kilometers.
  2. 3-step practical alignment guide for prayer preparation.
  3. Live compass sensor moved into progressive disclosure with an explicit toggle and calibration instructions, ensuring sensor absence or permission denial never blocks prayer orientation.
- **Why:** Solves the reader's primary prayer need immediately and accurately on every platform (desktop, tablet, mobile) regardless of hardware sensor availability, while retaining smooth live compass tracking where supported.
- **Consequences:** Qiblah orientation is reliable, calm, and usable offline and on desktop without requiring motion hardware.
- **Files/contracts to update:** `src/app/qibla.ts`, `src/app/qibla.test.ts`, `src/app/screens/QiblaScreen.tsx`, `src/app/screens/QiblaScreen.taskFirst.test.tsx`, `src/app/i18n/en.ts`, `src/app/i18n/ar.ts`, `docs/agent/phases/PHASE_57_QIBLAH_TASK_FIRST.md`.
- **Tests/evidence required:** Unit tests in `src/app/qibla.test.ts`, `src/app/screens/QiblaScreen.taskFirst.test.tsx`, `src/app/screens/QiblaScreen.test.tsx`, i18n parity check, and full local quality gates.
- **Supersedes:** None

## DEC-200 — Library scroll affordances, desktop spread explanations, and transition stability

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 58 audit remediation)
- **Related phase:** Phase 58
- **Context:** Mobile readers in `AzkarLibraryScreen` lacked visual affordances when category chips overflowed horizontally off-screen. In `MushafSettingsSheet`, readers had no explanation for how Automatic vs Two-Page layouts operate, and live status regions announced single page labels even during two-page spreads. Additionally, route fallbacks during lazy screen loading lacked vertical stability bounds.
- **Decision:** Add dynamic start and end gradient fades to `AzkarLibraryScreen`'s category scroll area that react to scroll position in both RTL and LTR. Add localized explanatory hints for Automatic, Single Page, and Two-Page layouts in `MushafSettingsSheet` linked via `aria-describedby`. Update `MushafPageViewer` live regions to announce bilingual two-page spread labels when facing pages are active. Give `ScreenFallback` minimum viewport height stability (`min-h-[50vh] flex-1 w-full`).
- **Why:** Elevates polish, accessibility, and visual discoverability across mobile reading and wide desktop Mushaf experiences without layout shift.
- **Consequences:** Clear mobile horizontal scrolling hints, accessible layout feedback, and seamless reader transitions.
- **Files/contracts to update:** `src/app/screens/AzkarLibraryScreen.tsx`, `src/app/screens/AzkarLibraryScreen.test.tsx`, `src/app/components/MushafSettingsSheet.tsx`, `src/app/components/MushafSettingsSheet.test.tsx`, `src/app/components/MushafPageViewer.tsx`, `src/app/components/ScreenFallback.tsx`, `src/app/i18n/en.ts`, `src/app/i18n/ar.ts`, `docs/agent/phases/PHASE_58_MUSHAF_MOBILE_POLISH.md`.
- **Tests/evidence required:** Tests in `AzkarLibraryScreen.test.tsx`, `MushafSettingsSheet.test.tsx`, `MushafPageViewer.test.tsx`, i18n parity check, and full local quality gates.
- **Supersedes:** None

## DEC-201 — One visual Kaaba direction and intent-led Mushaf warm-up

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 60 request)
- **Related phase:** Phase 60
- **Context:** The correct Qibla bearing existed, but its visual target was hidden inside a secondary mobile disclosure and absent from the desktop primary surface. The Mushaf already cached local page data and remote QCF fonts, but route, page, and font work began only after entering the reader, leaving avoidable cold-start latency.
- **Decision:** Always render one prominent Kaaba target on the north-referenced Qibla dial whenever coordinates exist. Before sensor access it visualizes the locally calculated bearing; after an explicit live-direction action it rotates relative to a valid earth-referenced phone heading and provides textual turn guidance. Keep fine-pointer desktop sensor-free. Treat the Quran Wird overview and direct Home continuation as high-intent signals: concurrently warm the existing lazy reader module, exact saved page JSON, and matching QCF font, while skipping speculative work for Data Saver and 2G-class connections.
- **Why:** This matches the successful interaction model of established Qibla tools—stable destination, separate North, explicit calibration—while preserving the app's more dependable numeric fallback. Starting only the exact likely Mushaf resources before navigation removes request sequencing from the reader's critical path without downloading the full 604-font set.
- **Consequences:** Qibla direction is visually useful immediately on phone, tablet, and desktop; supported phones enhance the same visual rather than revealing a second one. Mushaf continuation usually opens from warmed resources, with existing in-flight deduplication, offline caching, and constrained-network behavior intact.
- **Files/contracts to update:** `src/app/qibla.ts`, `src/app/screens/QiblaScreen.tsx`, `src/app/content/qcfMushaf.ts`, `src/app/App.tsx`, localization, focused unit/browser tests, architecture, design system, and Phase 60 report.
- **Tests/evidence required:** Static/live visual rotation, upright Kaaba target, permission fallback, bilingual text alternatives, overview resource warm-up before navigation, responsive screenshots, full local gates, and production smoke verification.
- **Supersedes:** The hidden-dial presentation detail of DEC-199; it preserves DEC-187, DEC-190, and DEC-191 sensor-permission and heading-integrity rules.

## DEC-202 — Separate in-prayer and year-round fasting reference collections

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner
- **Related phase:** Phase 61
- **Decision:** Add two offline, searchable Library collections: `أذكار الصلاة / In-Prayer Supplications` in the Daily group, and `الصيام ورمضان / Fasting & Ramadan` in the More group. The in-prayer collection is ordered by prayer stage and labels authentic alternatives as choices, never a single mandatory checklist; post-prayer adhkar remain in their existing category. The fasting collection remains available throughout the year for Ramadan and voluntary fasting, avoids a prescribed spoken daily intention formula, and distinguishes Fajr as the start of fasting and Maghrib as its end.
- **Why:** Readers need exact, cited Prophetic wording at the point of practice without conflating inside-prayer, post-prayer, Ramadan, or voluntary-fasting guidance.
- **Consequences:** Every item carries Arabic, English, source reference, source URL, timing, and evidence. Initial scope uses Bukhari/Muslim where available and named grades for Abu Dawud reports; future additions require the same review.

## DEC-203 — Rolling active visitors replace the lifetime total

- **Date:** 2026-09-23
- **Status:** Approved
- **Owner:** Product owner (Phase 62 request)
- **Related phase:** Phase 62
- **Context:** Home labelled the number simply as visitors, but the Worker returned every anonymous visitor hash ever stored. The requested meaning is the number of people who currently have the app open.
- **Decision:** Keep one application-shell presence heartbeat per browser visitor. Send it immediately, every 30 seconds while visible, and when the app becomes visible again. Store `last_seen_at` in D1 and return only visitor hashes refreshed in the last 90 seconds. Retain presence rows for no more than 24 hours, use the salted local random identifier without IP or user-agent data when it is available, and label the result “Visitors now” in both languages.
- **Why:** A short rolling presence window survives ordinary network delay and timer throttling while representing current use far more truthfully than a lifetime total. Shell ownership keeps readers counted after navigating away from Home.
- **Consequences:** The displayed value is an approximate current-presence count, not an exact WebSocket connection count. Closing or hiding the app can leave a visitor represented for up to 90 seconds; temporary network failure can make them age out.
- **Files/contracts to update:** `src/app/components/VisitorCount.tsx`, `src/app/App.tsx`, localization, `cloudflare/worker.ts`, D1 schema/migration, architecture documentation, and Phase 62 report.
- **Tests/evidence required:** Heartbeat/display unit coverage, SQL migration/upsert/window coverage, Worker dry-run, full local gates, and production smoke verification.
- **Supersedes:** The all-time aggregation behavior delivered in Phase 51; its anonymous identifier and offline-failure behavior remain.

## DEC-204 — Evidence-led review recommendations and comprehensive in-prayer references

- **Date:** 2026-09-24
- **Status:** Approved
- **Owner:** Product owner (explicit implementation request)
- **Related phase:** Phase 63
- **Context:** A broad review proposed architectural extraction, a global clock provider, list virtualization, expanded settings, native web capabilities, backup/restore, gentler progress language, and a more complete in-prayer collection. Current inspection showed wake lock, MediaSession actions, lazy screen loading, and visibility-aware minute clocks already existed; the largest collection held only 25 items.
- **Decision:** Add versioned, normalized local JSON restore; centralize reviewed voice, speed, and navigation-playback preferences in Audio & Recitations settings; move app-level dialogs and overlays into `AppModalHost`; add an approximate Mushaf storage breakdown; and replace the visible historical “Missed” label with “Not recorded.” Expand the in-prayer collection from 8 to 17 sourced entries, preserving stage order and explicitly treating authentic variants as alternatives. Do not add virtualization, a new dependency, or a second global time system without measured evidence.
- **Why:** This closes concrete user-control and content gaps while preserving offline reliability, accessibility, and existing day-boundary contracts. It avoids speculative complexity where current collection sizes and shared clock behavior do not demonstrate a bottleneck or correctness failure.
- **Consequences:** Backup files are portable and validated before replacement; audio preferences are discoverable; `App.tsx` loses modal lifecycle detail; the prayer reference includes additional opening, bowing/prostration, rising, sitting, pre-salam, and Witr wording with direct sources. Selective per-Surah deletion remains deferred because page/font cache units do not map safely to a simple Surah delete action.
- **Tests/evidence required:** Backup round-trip/rejection, file-selection handoff, audio preference persistence, collection ID/source/count invariants, localization parity, full unit/build/browser gates, and production smoke verification.
- **Supersedes:** Extends DEC-202; no other decision is superseded.

## DEC-205 — Finite Masbaha intentions and truthful Progress comparisons

- **Date:** 2026-09-24
- **Status:** Approved
- **Owner:** Product owner (explicit implementation request)
- **Related phase:** Phase 64
- **Context:** The dedicated Masbaha allowed an open-ended target, exposed reviewed remembrances through an unsearchable compact selector, and could discard a non-empty session when changing remembrance or resetting. Progress mixed a configurable weekly intention into fixed seven-day activity summaries, omitted the final days of long months from annual heatmaps, and retained stale or ambiguous visual labels.
- **Decision:** The dedicated Masbaha always resolves to a positive finite target, defaulting legacy or new open sessions to the selected remembrance's reviewed recommendation. It offers finite presets and a validated custom value, preserves the current count when only the target changes, confirms destructive reset or remembrance replacement, and keeps a completed counter actionable so its completion options can be reopened. The remembrance picker is a searchable labelled dialog that shows the exact reviewed phrase and concise benefit with the shared `Lightbulb` icon. Progress keeps routine frequency denominators fixed at seven days, displays the weekly intention as a separate labelled measure, renders every calendar day, and uses neutral unrecorded states without a stale partial legend.
- **Why:** A counter is more useful when it represents a clear intention, while selection and reset actions must protect effort already recorded. Progress comparisons must describe observed data honestly rather than changing their scale according to a preference.
- **Consequences:** Existing persisted open Masbaha sessions normalize safely without a storage migration; target changes no longer erase counts; selecting a different remembrance deliberately begins a fresh session after confirmation. Weekly activity remains comparable while the user's intention is still visible. No religious source text or repetition evidence is changed.
- **Files/contracts to update:** `src/app/screens/CustomCounterScreen.tsx`, `src/app/components/AuthenticZikrPicker.tsx`, `src/app/components/ZikrComponents.tsx`, `src/app/components/ProgressViews.tsx`, `src/app/screens/ProgressScreen.tsx`, localization, focused tests, design system, and Phase 64 report.
- **Tests/evidence required:** Counter normalization, target preservation, destructive-action confirmation, exact searchable remembrance selection, completed-state re-entry, weekly intention separation, full-month heatmaps, bilingual responsive visual review, and full local release gates.
- **Supersedes:** Clarifies the target and Progress presentation details of DEC-187 and Phase 45; no other decision is superseded.

## DEC-206 — Linkable secondary state and calm governed microinteractions

- **Date:** 2026-09-24
- **Status:** Approved
- **Owner:** Product owner (explicit implementation request)
- **Related phase:** Phase 65
- **Decision:** Treat Saved, Progress periods, and Settings panels as typed hash subroutes owned by `useAppRouting`, with predictable push/replace/back behavior. Use semantic links for primary shell and collection destinations while preserving modified-click behavior. Keep counter feedback to one bounded ripple, route all haptics through the optional preference boundary, and make Reader direction, active pills, audio layout morphing, and Qibla alignment finite and reduced-motion safe.
- **Why:** The review identified real discoverability and continuity gaps, while devotional counting requires confirmation without visual noise. A single routing and motion contract improves sharing, keyboard behavior, browser history, and calm focus without adding architecture or changing reviewed content.
- **Consequences:** Secondary state survives reload and can be shared. Browser Back remains inside the app. Modified links retain native browser affordances. Haptic and motion cues degrade gracefully when disabled or unsupported.
- **Files/contracts to update:** Routing, shell links, Reader/Qibla/Mushaf/audio/motion components, focused tests, architecture/design/motion docs, and release notes.
- **Tests/evidence required:** Focused unit coverage, navigation browser coverage, full quality gates, responsive evidence, and production smoke verification.
- **Supersedes:** None.

## DEC-207 — App-owned choice menus and invariant on-media/status geometry

- **Date:** 2026-09-24
- **Status:** Approved
- **Owner:** Product owner (explicit screenshot remediation request)
- **Related phase:** Phase 66
- **Context:** The previous pass rounded shared Radix items but left four native HTML selects in product and review surfaces. Android therefore continued to show an unrelated dark operating-system menu in Light mode. A compact Progress branch also omitted pill radius and padding, and the Home Qibla/Masbaha glass cards applied Light-theme child foreground tokens over a dark photographic wash.
- **Decision:** Route all choice dropdowns through the existing shared Radix Select primitive, including audio voice, prayer calculation method, prayer reminder lead time, audio-player voice, and the development review decision. Keep menu surfaces and every item token-driven and rounded. Status labels keep full pill geometry in every density. Any semantic child tokens on Home photography must be scoped by `.home-glass-surface` so Light mode resolves to the on-media palette.
- **Why:** A dropdown, status, or utility card should retain the app's identity and legibility instead of changing appearance by browser, viewport branch, or theme cascade.
- **Consequences:** Choice menus now look consistent across installed Android, desktop, RTL, and Light/Dark themes while preserving combobox/listbox keyboard semantics. Compact completion labels remain recognizably rounded, and Home Qibla/Masbaha copy remains readable over photography.
- **Files/contracts to update:** Shared select/dropdown primitives, affected product choice fields, Progress status anatomy, Home utilities, focused unit/browser tests, design system, phase report, and release notes.
- **Tests/evidence required:** No native selects in application JSX, themed overlay radius assertions, compact completion-pill assertions, Light Home on-media color assertions, focused WCAG scans, full release gates, and production smoke verification.
- **Supersedes:** Completes the menu and Light-theme scope of DEC-206; no other decision is superseded.

## DEC-208 — Stable full-width zikr disclosure cards

- **Date:** 2026-09-25
- **Status:** Approved
- **Owner:** Product owner (explicit implementation request)
- **Related phase:** Phase 67
- **Context:** Collection cards positioned a circular chevron over the text and reserved a 48px trailing inset for every line. Long devotional summaries therefore wrapped early and left an empty vertical column. On collection screens, the text region and chevron were also two keyboard-focusable controls for the same disclosure action.
- **Decision:** Give each zikr card one stable utility row with number and completion at logical start and a quiet 44px disclosure at logical end. Render the devotional summary on a separate full-width row without a permanent control gutter. Only the native disclosure button expands or collapses; show it when the two-line summary overflows or expansion reveals additional content. Preserve the wide Reader navigator's text selection as a separate named action. Keep the reveal calm: rotate the chevron, preserve reduced-motion behavior, and do not mask devotional text, add decorative dividers, or animate card height. Use singular repetition copy for a count of one.
- **Why:** The text regains its reading measure, the disclosure target remains stationary, keyboard users encounter one action per purpose, short cards lose false affordances, and Arabic/English layouts mirror through logical direction without obscuring sacred text.
- **Consequences:** Collection cards gain a compact utility row and may be slightly taller, but long text wraps less and the card anatomy remains stable when expanded. Resize/font changes remeasure overflow locally without persistence, network access, or a runtime dependency.
- **Files/contracts to update:** `src/app/components/AzkarListItem.tsx`, bilingual localization, focused unit/browser tests, design system, phase report, and agent index.
- **Tests/evidence required:** Native disclosure semantics, no duplicate text disclosure, completion isolation, overflow-aware visibility, long-surah expansion, singular copy, RTL/LTR responsive screenshots, focused tests, and repository quality gates.
- **Supersedes:** Refines the collection-disclosure presentation recorded in the responsive-shell contract; no prior product decision is otherwise superseded.

## DEC-209 — One visible audio progress control with stable shell actions

- **Date:** 2026-09-25
- **Status:** Approved
- **Owner:** Product owner (explicit implementation request)
- **Related phase:** Phase 68
- **Context:** Compact desktop and expanded playback could show a passive session-progress bar beside an interactive seek timeline. In a single-item plan both represented the same value, while the duplicated bars made the actionable control less obvious. The owner also required Expand/Minimize and Close to retain their positions across player forms.
- **Decision:** Render exactly one visible playback-progress indicator at every responsive state. Compact phones retain the inset passive strip because no scrubber fits there; wider compact layouts hide it and use the native timeline; expanded playback uses only that timeline. Keep Expand/Minimize and Close on their existing opposite logical edges without changing their DOM order or control rows. Page Up and Page Down move the focused timeline by 30 seconds while native fine seeking and Home/End remain intact.
- **Why:** One progress affordance removes redundant information without sacrificing mobile status or desktop seeking. Stable shell actions preserve muscle memory, and a bounded large keyboard step makes long recitations practical without replacing native slider semantics.
- **Consequences:** Expanded playback no longer exposes aggregate queue progress as a second bar; queue position remains visible in its existing track chip. No playback-plan, queue, completion, persistence, media-session, or reviewed-content behavior changes.
- **Files/contracts to update:** `FloatingAudioPlayer`, focused provider/component/browser tests, audio architecture and QA, design-system audio contract, phase report, and agent index.
- **Tests/evidence required:** One visible progress indicator at phone/desktop compact and expanded widths, Page Up/Page Down seek bounds, stable logical action edges in RTL/LTR, focused tests, and repository quality gates.
- **Supersedes:** Refines only the progress-presentation details of DEC-140, DEC-172, and DEC-173; their controller, direction, layout, and continuous-listening decisions remain intact.

## DEC-210 — Audit remediation uses explicit browser and startup boundaries

- **Date:** 2026-09-27
- **Status:** Approved
- **Owner:** Product owner (explicit “apply recommendations” request)
- **Related phase:** Phase 71
- **Context:** The evidence-led audit found stale Search/Settings titles, untrusted recent-search arrays, compact Home priority and prayer-label failures, raw Cloudflare fetch/storage work inside presentation components, and only 808 gzip bytes of initial-route budget headroom because startup validation loaded the complete devotional corpus.
- **Decision:** Normalize recent searches by runtime type, bounds, trimming, and deduplication; require custom full-surface routes to use the shared title hook; put Today's Wird before long evidence on compact Home and keep complete prayer names at 320px; use concise zikr selection names with the visible text as description; move device pairing and anonymous presence access behind `cloudflareSync.ts`; and validate startup progress/saved ids through a lightweight ordered identity index whose membership and order are contract-tested against the reviewed corpus. Keep Settings' large application-facing prop contract in a dedicated type module as the first incremental extraction rather than rewriting application state.
- **Why:** These changes close observed user-facing and crash risks, establish enforceable ownership boundaries, and reduce the measured initial route without changing content, persistence shape, sync payloads, or offline reading behavior.
- **Consequences:** Search and Settings titles stay current; corrupt local history is harmless; narrow Home foregrounds the next task; UI components no longer know Cloudflare keys or endpoints; and initial-route gzip falls from 253,465 to 147,450 bytes. Content additions must update the identity index in the same reviewed change, with tests preventing drift.
- **Tests/evidence required:** Focused normalization, accessible-name, title, pairing, visitor, progress, and corpus-index tests; 320px responsive geometry; updated bundle baseline; full local gates; screenshots; deployment workflow monitoring; and production smoke verification.

---

## DEC-211 — Daily repeating Quran Wird plan architecture and isolated progress tracking

- **Date:** 2026-09-27
- **Status:** Approved
- **Owner:** Product owner (explicit request to support daily repeating juz, surah, or custom page ranges)
- **Related phase:** Phase 72
- **Context:** Users who recite a specific section daily (e.g. Juz 1, Surah Al-Baqarah, or a fixed set of pages) had no way to mark it complete each day without advancing a continuous khatmah or resorting to untracked free reading. They needed daily resetting completion when 100% of their chosen section was read today, a quick way to restart the section, and clear weekly tracking signals.
- **Decision:** Introduce a `"repeating"` plan kind to `QuranWirdPlan` with `repeatStartPage`, `repeatEndPage`, `repeatScope`, and `repeatNumber`. Unify day progress under `getQuranWirdDayProgress()` which strictly measures unique pages read within the repeating range on the active day. Isolate outside readings so incidental recitation does not contribute to completing the repeating wird. Provide a dedicated "Start section again" action to jump to the beginning of the section. Keep week view binary completion based on 100% completion of the section.
- **Why:** Delivers a focused, intuitive devotional experience for readers with daily fixed routines while preserving existing continuous khatmah pacing, free reading, and offline-first state without data migration risks.
- **Consequences:** Repeating wird routines automatically reset each day; completion signals in Daily Path, Reader banner, and Home cards reflect exact range completion; existing plans remain unaffected.
- **Tests/evidence required:** Unit tests for goal and range counting, normalization tests, daily path tests, screen component tests, e2e tests, full merge gates.

## DEC-212 — Concise prayer information and reminder-first Home

- **Date:** 2026-10-01
- **Status:** Approved
- **Owner:** Product owner (explicit screenshot request)
- **Decision:** Use an icon-only 44px prayer information action, show Sunnah points first with logical RTL/LTR bullet alignment, and disclose supporting evidence progressively without changing reviewed content. Place the contextual reminder before the Wird tracker.
- **Supersedes:** DEC-210 compact Home ordering only.
- **Verification:** Prayer card interaction tests and responsive Home browser coverage, followed by repository gates.

## DEC-213 — Remove shortened listening during release review

- **Date:** 2026-10-01
- **Status:** Approved
- **Owner:** Product owner (explicit response during latest-changes review)
- **Decision:** Remove the pending shorter-listening setting. Preserve reviewed repetition counts and the existing Play Once/prescribed-repeat distinction. Review fixes must retain exact devotional text, shared counter styling, 44px controls, prayer bullets, and proper dialog focus behavior.
- **Verification:** Audio/controller and Reader/prayer regressions, responsive browser tests, and the unchanged local release gates.

## DEC-214 — Expanded listening belongs to the reading canvas

- **Date:** 2026-10-01
- **Status:** Approved
- **Owner:** Product owner (explicit screenshot request; local implementation only, do not push)
- **Decision:** Remove the redundant audio info action and replace the expanded modal with a flat listening surface that fills the Reader canvas below the session header. Preserve the reciter dropdown and its recording attribution, native sliders, full reviewed text, stable controls, and surrounding navigation. Adapt short landscape windows with text beside controls. Covered reading controls become inert; Escape and collapse restore access and focus without trapping the shell.
- **Supersedes:** DEC-172's expanded bottom-sheet/panel presentation and Phase 74's modal presentation only. Playback, content, progress, and persistence contracts remain intact.
- **Verification:** Focus/cleanup unit regressions, Arabic/English phone/tablet/desktop and short-landscape geometry, native text scrolling, nested-menu Escape, touch targets, axe scans, and local quality gates. No commit or push requested.

- **Follow-up authorized in this session:** Remove the implementation-only repeat eligibility cutoff at ten. High-count azkar, including the existing 100-count istighfar entry, expose prescribed repeat without altering reviewed words or counts. Play Once remains the default. Completion still requires the last natural ending of the selected run.

## DEC-215 — Prescribed repetition default and pending release review

- **Date:** 2026-10-02
- **Status:** Approved
- **Owner:** Product owner, explicit release-review response: "Approve prescribed repetition as the new default".
- **Decision:** New listening runs default to the existing prescribed count. Play Once remains selectable. Embedded repetitions belong to the selected recording and must be recalculated when its voice changes. Religious text and prescribed counts stay unchanged.
- **Supersedes:** The Play Once default in DEC-213/214 only. The current request authorizes committing, pushing, and verifying all pending changes, superseding the earlier local-only release restriction.
- **Verification:** Audio plan/provider regressions, complete quality/browser gates, Pages build, both GitHub workflows, and production smoke verification.

## DEC-216 — Apply sharing audit recommendations

- **Date:** 2026-10-03
- **Status:** Approved
- **Owner:** Product owner: "apply all recommendations", with UX, visual design and accessibility requirements.
- **Decision:** Apply the sharing audit's thirty recommendations within Phase 77. Use complete measured continuation cards and a shared preview for single zikr and collections; preserve reviewed words, benefits, translations and counts. Provide coordinated olive/gold/lavender artwork, Story/Square/Portrait/Tall formats, explicit optional content, mandatory available citations, accessible text, exact links/optional QR, serialized native sharing and explicit fallbacks. ZIP saving uses existing platform APIs and no new dependency. Story becomes the preview default; the earlier tall single-card format remains available.
- **Verification:** Corpus/text reconstruction and geometry, browser Arabic/English/offline/keyboard/narrow-screen/accessibility, existing PWA upgrade tests, full local gates, release notes and production deployment. Real phone social destinations, compression/QR scans, cutouts and human screen-reader sessions remain pending and must not be claimed as completed.
- **Exact-link context:** Validated routine and prayer parameters travel in the hash query and apply transiently, preserving the recipient's saved preferences. This closes the position mismatch between Complete/Core and prayer-specific lists without replacing the router.

## DEC-216-H — Opaque ordinary headers and local-only scroll repair

- **Date:** 2026-10-03
- **Status:** Approved
- **Owner:** Product owner, explicit screenshot request to fix content appearing behind the header and check similar issues; do not push.
- **Decision:** Ordinary shared headers use the opaque semantic background at rest and during scrolling. Direct-child headers cover the screen scrollport's top edge without container top padding; internal header spacing remains. Preserve the scroll divider/shadow, nested scroll ownership, and Home's separate photographic overlay contract.
- **Verification:** Header unit regression; Quran Wird, Qibla, Friday, and Progress browser geometry; Arabic/English and all themes; repository quality gates and screenshots. Keep changes local and do not deploy.

## DEC-217 — Implement practical devotional access recommendations

- **Date:** 2026-10-03
- **Status:** Approved
- **Owner:** Product owner, explicit request to apply recommended suggestions and exclude those rejected in the review.
- **Decision:** Add visible situational access, a Masbaha entry to the existing reviewed after-prayer reader, verified/resumable travel preparation, shared keyboard help with character-shortcut control, and explicit ordinary-reader focus with an always-visible exit. Reuse existing press feedback, motion preferences, content, progression, routing, and download services.
- **Excluded:** Speaker-based haptics, automatic counting, invented ritual combinations, grace-day quotas, decorative sound/number/sky effects, and generic Arabic typography changes. Badges and a canonical Mushaf ruler remain optional research ideas, not this implementation's acceptance criteria.
- **Authority:** DEC-216-H's local-only restriction remains; no commit, push, or deployment. Preserve unrelated pending edits.
- **Verification:** Focused unit tests, Arabic/English narrow/tablet/desktop browser checks, axe scans, screenshots, and repository quality gates. Automated evidence does not establish full manual accessibility compliance.

### DEC-217 follow-up — Mobile help and situational material

- **Date:** 2026-10-03
- **Status:** Approved by the owner's screenshot follow-up.
- **Decision:** Hide ordinary counter keyboard instructions below 768px on Reader, Masbaha, and Friday Salawat. Preserve shortcuts for attached keyboards. Match the situational card to Home's shared glass material when visual effects are enabled and to the selected theme's opaque surface when Reduce Transparency is enabled. Preserve localized semantic links, native modified activation, visible focus, and generous targets.
- **Authority:** Local changes only; no commit, push, or deployment. Preserve the owner's existing Reader and translation edits.

## Devotional footer redesign — owner-authorized local implementation

- Date: 2026-10-03.
- Authority: The owner requested implementation of the reviewed counter/actions redesign across Reader, Masbaha, and Salawat, then explicitly requested repair of issues and no push.
- Decision: Implement the compact shared tally, smaller labelled direction-aware Reader navigation, and visible Reader Benefit/Listen/Share support actions. Keep action sets specific to each screen and preserve reviewed content, audio completion ownership, manual advancement rules, and persistence. Use BookOpen for Reader evidence, retain Lightbulb for virtue/Benefits surfaces.
- Verification: unit regressions, responsive Arabic/English geometry and screenshots, keyboard and axe checks, existing WebKit enlarged-text help regression, full local quality and browser gates.
- Release: no commit, push, or deployment. Keep concurrent session changes intact.

- Owner refinement (2026-10-03): align the counter and Previous/Next at 56px minimum height; reduce tally numerals to 24px; use the shared control radius, equal labelled navigation widths, and symmetric 8px action padding. Increase the row gap from 8px to 12px. Preserve enlarged-text growth.

- Owner visual refinement: increase all devotional footer button radii to 20px and soften Reader secondary-action borders, preserving the aligned 56px row and established themes.

- Owner reference refinement (2026-10-03): use the supplied mockup for footer iconography (Lightbulb, Headphones, Share01 upward arrow) through the existing icon export layer. This supersedes the earlier footer BookOpen choice; reviewed evidence content remains unchanged. Place Previous/Next glyphs at their outer edges, mirrored for Arabic/English. Use pill-shaped corners across footer controls and reduce the shared counter/navigation minimum height to 48px with 24px tally type and 8px vertical padding. Keep 12px between rows and allow enlarged text to grow.

- Owner guidance-strip request (2026-10-03): replace plain counting guidance with the supplied rounded tinted strip and tapping-hand icon. Implementation recommendation: keep compact guidance available in ordinary counting views; do not introduce a first-use dismissal state or extra information control. Retain localized mode-specific wording and the long-surah counter-only rule.

## Coordinated footer hierarchy and release — 2026-10-03

The owner approved all recommendations in the final visual/UX/accessibility review: relocate counting guidance inside the reading surface above actions; unify footer width/insets; emphasize the primary counter; quiet secondary surfaces; harmonize label/icon typography and states; preserve 48px lower controls, pill corners, 12px row gaps, keyboard focus, reduced motion, and enlarged-text growth. No religious content, counting persistence, or audio ownership changes are authorized by this visual scope.

The owner's later instruction explicitly authorizes committing and pushing all recent local improvements, repairing necessary failures, monitoring workflows, and verifying production. This supersedes the earlier no-push instruction. Other-session changes remain included and preserved. The checkout was fast-forwarded to origin/main with a retained recovery stash; the keyboard-help sizing conflict combines the dynamic viewport height with upstream desktop auto-sizing.

## Counter progress and single-line text follow-up — 2026-10-03

- Authority: Owner's screenshot request to reduce counter text, keep all counter text on one line, shorten UI copy as needed, and fill the counter gradually rather than displaying a full surface before counting.
- Decision: Use scalable 20px tally numerals and 14px concise action labels. Keep full mode-specific counting guidance in the accessible name. Start with a neutral card surface, grow a primary-tinted fill by count/target from the language's logical start edge, and reserve the full primary surface for completion. Single-action readings remain empty until the explicit completion tap; no inferred reading progress.
- Supersedes: The prior solid primary background at zero and 24px tally face only. Preserve counting, persistence, audio ownership, target size, keyboard, motion, and reviewed content contracts.
- Scope: Isolated checkout; preserve concurrent main-checkout work. The owner's follow-up explicitly says not to push after completing the changes. Keep this refinement local; no deployment.

## Sharing usability refinement — 2026-10-03

Owner-approved selection follow-up: apply all seven reviewed refinements, with physically right-aligned checkmarks for method/scope/theme labels in both languages, reserved slots for stable label placement, a shared subtle selected surface, inline compact method controls, clearer scope heading and actual localized card counts, and a quieter enlargement action. Preserve 44px targets and enlarged-text reflow. This follow-up remains local: no commit, push or deployment.

Owner approved the combined sharing recommendations and corrected accessibility assessment, explicitly without pushing. Implement compact fit recovery, descriptive size options, native disclosure chevrons/summaries, visible selection checkmarks, actual palette samples, mirrored wide preview/settings columns, phone reflow and safe fixed actions. Preserve native details semantics, modal close behavior, reviewed content and export boundaries. Owner also approved minimal lint remediation: remove the unused audio attribution variable and exclude generated output scripts from ESLint. See phases/SHARING_USABILITY_REFINEMENT.md. No commit or deployment.

## Verified audit remediation — 2026-10-04

Owner approved the qualified audit assessment and its recommendations, explicitly without pushing. Implement one focused local phase covering semantic RTL exit/navigation icons, sheet inset ownership, shared translated progress, direct motion variables, quiet interactive surfaces, finite navigation cues, main-canvas route transitions, and centralized Friday Salawat product copy. Preserve reviewed religious wording, physical Mushaf page-turn conventions, existing sensor smoothing, haptic settings, checklist/status role distinctions, existing search recovery, and pre-existing local work. Keep unverified device/performance findings documented rather than applying arbitrary haptic throttles, font offsets, or decoration. See phases/AUDIT_VERIFIED_REMEDIATION.md. No commit, push, release-note rewrite or deployment.

## Shared-card hierarchy and content clarity — 2026-10-04

The owner approved the combined screenshot recommendations: a proportional 8px brand enlargement, cleaner spacing and coordinated accents, clearer repetition and citation presentation, content presets, removal of the misleading scan instruction, and distinct English translation versus reviewed Arabic-only difficult-word explanations. Ordinary QR stays optional/off; the existing mandatory Mushaf reminder QR contract remains. The owner additionally requires contextual “من أذكار الصباح” titles for single-zikr cards and the original category title for collection cards. These choices supersede the 4px badge gap and theme-derived Morning default. Reviewed devotional and glossary wording, counts, attribution, persistence and routing stay unchanged.

## Sharing footer and combined release — 2026-10-04

The owner requests removal of the screenshot-highlighted save/copy disclosure, explanatory copy and visible success message. Use three short icon buttons: prominent Share, quieter Save and Copy, with no wrapped labels. Preserve accessible context, success announcements, visible errors, native capability checks and scoped exports. The owner explicitly authorizes releasing the reviewed pending changes together; this supersedes earlier local-only restrictions for those changes. Further organization ideas remain recommendations, not additional product scope.

## Efficient release verification — 2026-10-04

The owner explicitly requests faster release rules and test execution without reducing test quality. Supersede the mandatory full local browser run on every push with affected-feature tests and a core smoke gate. Retain full non-browser checks locally, allowing only an unchanged content/environment/dependency-bound pass under 24 hours old to be reused; CI never trusts it. Keep the complete CI Quality suite and all assertions, coverage and budget ceilings. Pages must wait for successful Quality for the exact current-main commit rather than duplicating its suite. This preserves the release gate while removing repeated local and CI work.

## Audio waveform and transport refinement — 2026-10-04

The owner approves all player-review recommendations, actual waveform generation, strict transport symmetry/alignment, a click-open vertical volume disclosure and removal of the large seek thumb. Supersede the mirrored Arabic media timeline/transport and wide-compact scrubber/volume contracts: physical Previous, rewind, Play, forward, Next and media time stay LTR; Arabic text/settings remain RTL. Preserve the integrated reviewed reading canvas, language-aware recording selection, offline reading, prescribed repetition and natural-ending completion. Individual playback gains a frozen available collection queue with automatic continuation off; Play All enables it, and one independent switch controls continuation. Retain iOS hardware volume. Generate only checksum-verified peaks; two hosted checksum mismatches receive a truthful seek-line fallback rather than an unreviewed source or manifest replacement. See phases/AUDIO_WAVEFORM_TRANSPORT_REFINEMENT.md.

The owner subsequently requires these player changes to remain local until they review the result because other work is being implemented elsewhere. Do not commit, push or deploy this phase; preserve concurrent edits.

The owner’s follow-up removes the duplicate expanded zikr title, moves reciter and track position into its header, and shortens the visible continuation label to “تشغيل الكل / Play all” beside volume and the speed value. Speed keeps its accessible label but omits visible “Speed” text. Retain contextual prescribed repeat and recording-language information.

## Collapsed player waveform and edge controls — 2026-10-04

The owner approves the collapsed-player review: move Close and Expand to opposite outer edges, keep Play dominant, soften the surface and remove excess glow/dividers. The owner explicitly retains a shorter, simpler waveform. Supersede the compact strip-only contract with one passive 48-bin preview of verified current-recording peaks (14px maximum), using current media progress and a truthful line fallback. Expanded keeps a single interactive waveform. Use Close at logical start and Expand/collapse at logical end in both states, preserving physical LTR transport separately. Avoid duplicate focusable expansion actions: one labelled chevron, with equivalent pointer expansion from the body. Text must reflow/truncate within its reserved middle column without overlapping fixed actions; accessible description retains complete identity. Preserve concurrent edits and do not push. See phases/AUDIO_COMPACT_WAVEFORM_REFINEMENT.md.

Collapsed waveform follow-ups: the owner requests docking to the page bottom without the leftover gap, then a taller, fuller waveform similar in visual character to audio apps. Compact uses 26px maximum bars, averaged verified peak pairs and monotonic contrast scaling; it does not invent amplitudes. The Reader audio footer loses exterior padding and its desktop canvas bottom margin; device safe area stays inside the panel. Manual counter spacing remains unchanged.

## Latest changes review and release — 2026-10-04

The owner explicitly requests review, necessary repairs and publication of all latest pending changes, superseding local-only restrictions on the waveform/compact-player phases. During review the owner explicitly approved the denser shared-card layout and updating its contract: single Arabic text may fall back from 64px to 52px only after complete-content measurement; reduced Story margins are accepted. Preserve exact reviewed wording, explicit fit failure and source/checksum boundaries. The owner then confirmed that removing picker search/benefit previews and the Masbaha after-prayer shortcut is intentional; the current picker retains native radio keyboard behavior and explicit confirmation. Release review also repairs reference-copy feedback/targets and verifies replacement menu CSS canaries without weakening gates. The owner approves pruning redundant browser scenarios while keeping core coverage and asks that future product-behavior reversals be brought back for a decision.

## Unified reference and benefit cards & Masbaha full hadith — 2026-10-04

- **Authority:** The owner noted visual, structural, and typography differences between benefit cards in Reader vs Friday Salawat, requested fixing the one with issues to follow the same look, feel, behavior, and typography specs across similar items, and requested including full Hadiths for the hadith section of zikr within Masbaha following the same cards pattern. The owner explicitly commanded not to push changes after completion.
- **Decision:**
  - Standardize all benefit, hadith evidence, and source reference cards across the application using a shared `ReferenceCard` component (`src/app/components/ReferenceCard.tsx`).
  - Container: `rounded-2xl border border-border/70 bg-card/80 p-4 text-start` with semantic theme tokens across Light, Midnight, and Dark modes.
  - Typography: Heading `text-subtitle font-bold text-primary`; body `text-subtitle font-bold leading-7 text-foreground` with `zikr-text`, `dir="rtl"`, and `lang="ar"` for Arabic devotional text; source `text-label font-black text-primary` at the bottom.
  - Actions: Integrated `ReferenceCopyButton` with 44×44px touch target, 3px focus ring, and polite live status announcement. When no title is supplied, the copy button sits cleanly at the logical end of a dedicated top row.
  - Sourced Links: `ExternalLink` with 44px minimum target floor (`min-h-11 inline-flex items-center gap-1.5`).
  - Content Completeness: Enriched all 9 authentic azkar in `src/app/content/authenticAzkar.ts` with canonical Prophetic Hadiths (`hadithTextAr` vocalized, `hadithTextEn`, and Sunnah.com reference URLs), presenting both concise virtue and complete Hadith narration in Masbaha (`CustomCounterScreen`).
  - E2E & Accessibility Stability: Preserved exact semantic heading levels (`<h3>`), unique heading IDs (`#reference-benefit-heading`, `#reference-evidence-heading`, `#reference-source-heading`), and the 2-button contract in `ReaderReferenceSheet` required by Playwright suites.
- **Scope & Constraints:** Local only. Strictly no `git push`.

## Arabic listening direction and reading-text transitions — 2026-10-04

The owner approves the review fixes and explicitly supersedes the physical LTR audio contract: Arabic audio timelines, native seeking, waveform sequence/fill and transport follow RTL; Previous/rewind are on the right and Next/forward on the left. English remains LTR. Left Arrow seeks forward in RTL and Right Arrow backward; Page Up/Down and Home/End retain their time meanings. The standalone canonical Mushaf page-turn contract is unchanged.

The owner requests smooth movement of zikr text alone between entries. Use a restrained sheet-like directional slide (100ms exit, 240ms decelerating arrival), reverse it for Previous, preserve controls/DOM order, and make reduced motion immediate. Apply the same reading-text component to the Reader and expanded audio, without changing reviewed wording, audio completion or persistence. Repair clipped enlarged dialogs, allow headings to wrap, top-align expanded audio text, scope reciter disabling to actual entry availability and update affected browser tests. The owner authorizes verification, release notes, commit, push and production verification after these fixes.

The owner subsequently approves diagnosing and repairing the WebKit progress-restoration failure before pushing. Preserve the restored 50/100 state and 50% geometry assertion with its existing precision and timeout; synchronize rendered geometry rather than weakening accuracy, skipping the case or accepting a targeted rerun as a successful full suite.

## Recent review recommendations and owner refinements — 2026-10-04

The owner authorizes applying all recommendations from the recent-changes review while preserving their current edits. Retain the centered reciter header, waveform playhead, forced-color styling and browser timing repairs. Restore queue position in the footer, superseding its previous header placement. Disable voices absent from the active entry and display only controller-accepted identity; rejected active voice changes leave preferences untouched. Strengthen the unplayed functional waveform to measured 3:1 contrast. Quarantine the two freshly verified mismatched Arabic delivery variants using existing review status, preserve approved English recordings and all reviewed text/counts, and bump the audio manifest to invalidate earlier downloads. Replacement audio still requires exact-byte human review. Complete the repository-authorized release cycle; manual physical-device and screen-reader checks remain explicitly pending until human evidence is supplied.

## Expanded audio text centering — 2026-10-05

The owner requests horizontal and vertical centering of the devotional text in the expanded audio player's canvas. This supersedes the earlier top-alignment decision for passages that fit. Center the complete reading block between the reciter header and transport, use symmetric scrollbar gutters, and let overflowing/enlarged content start at the top with native scrolling. Preserve text, playback, controls, focus, and persistence. Regression evidence must measure both axes and access to both ends of overflowing content.

## Scoped Arabic audio restoration — 2026-10-05

The owner authorizes restoring only اللهم مصرف القلوب, سبحان الله وبحمده and أستغفر الله وأتوب إليه using the three supplied local files. The owner explicitly confirms Abdullah Muhammad, complete matching wording and one repetition in each file. Publish unchanged bytes at fresh immutable v2 paths; do not overwrite existing R2 files or change links for unrelated content. Retain English variants, stable assignments, reviewed devotional text/counts and historical failed-check evidence. Update only the affected assets, verified waveforms and manifest version. No commit, push or deployment in this session; the owner will publish from the other working session. Release-note freshness and complete release gates remain the publishing session's responsibility.

## Reader guidance and motion consistency — 2026-10-05

The owner approves the animation audit recommendations and asks to replace the separate desktop shortcut area with the counting information card, adapted for clicking/Space and a keyboard icon. Combine desktop/tablet guidance below the counter, preserve phone touch guidance, retain complete shortcut help and focus recovery, improve the open collection panel and keep ordinary navigation clear of text. Preserve the approved 100ms exit/240ms arrival directional text-only transition with immediate reduced motion. Remove the subtle 45-second 1–1.03 Home photo loop, use transform-based progress fills, bound Library entrance delays and enforce these contracts in the motion gate. Complete repository-authorized verification and release.

The owner additionally flags the overlapping floating collection toggle as a major usability problem and authorizes repositioning. Move it into the normal-flow header toolbar beside the menu, keep the title on its own wrapping row and preserve panel close/focus return. The owner explicitly approves including the concurrently completed scoped Arabic audio restoration after verification. The copied-state label and pending clipboard guard complete the audit's reference-copy microinteraction recommendation.

## Shared-card separator repair — 2026-10-05

The owner reports devotional text touching the separator in a lavender combined card. Reserve actual glyph height and at least 20 export pixels of clearance on each side of every section divider. Readability takes precedence over packing another item. The pending release is superseded by this repair.

## Resizable Reader collection panel — 2026-10-05

Owner subsequently requests a single visible collapse/reopen control, matching Codex: hide the Reader toolbar toggle while the docked panel is open; use the panel's own collapse control, then reveal the toolbar toggle to reopen. Transfer keyboard focus to the newly available control on either transition. Narrow-screen drawer access remains available.

Owner agrees to the proposed panel icon placement, collapsible familiar sidebar, continuous drag/keyboard resizing, viewport-aware min/max widths, 480px reading-space protection and narrow-screen drawer fallback. Keep preferred width, expanded previews and scrolling within the visit. Explicit latest instruction: do not push after implementation. This phase is local-only and supersedes the older fixed 288–352px collection panel contract.

## Compact prayer companion — 2026-10-05

The owner approves the prayer-card review recommendations and explicitly requests local changes only, with no push. Merge duplicate prayer hero/header into one compact heading and quiet status/count; retain complete reviewed virtue/source, plain wrapping checklist rows, existing recording and temporal logic, editing after completion, and one clearly labelled after-prayer action. Calm the Home tiles, distinguish viewed/current/next prayers, preserve chronological RTL/LTR order and semantic focus, and verify all widths and enlarged text. Keep the existing contextual shell tracks; internal columns are unnecessary. This supersedes only older separate hero/minimum-height virtue and decorative summary-tile anatomy, not prayer-time or content contracts.

## Prayer timer emphasis and checklist density — 2026-10-05

The owner approves local implementation of bolder prayer times (12px at the narrowest width, 13px ordinary phones, 14px wider views), higher time contrast, removal of expanded checklist label icons, 20px visual checks and zero extra row gap. Preserve 44px full-row targets, wrapping, native checked/focus semantics, reviewed wording, state and other tracking surfaces. No commit or push is requested. This is a follow-up to the compact prayer companion phase.

## Prayer tile breathing room and current emphasis — 2026-10-05

The owner approves continuing the local refinement: add 2px to summary tile element gaps, use bold 14px phone/15px wider times with a 12px narrow fallback, strengthen current-prayer tint and outline independently of selected detail, and quiet the upcoming status. Preserve responsive reflow, equal row height, semantic state and full targets. Explicit instruction remains local-only; no commit or push while other agents work.

## Prayer tile status gap and short next label — 2026-10-05

Owner requests removing the large time-to-status gap and using "القادمة" instead of "الصلاة القادمة" in small tiles, with single-line text and times. Remove the status auto margin, keep the 6px element rhythm, use summary-specific short localized labels and allow fewer grid columns at constrained/enlarged widths. No clipping, ellipsis or reduction in interactive target size. Local-only authorization remains in force.

## Bounded Home composition and consistent prayer font — 2026-10-05

Owner requests maximum widths for Home cards and prayer times instead of stretching across desktop, plus the surrounding app font for the prayer narration. Approved implementation: center the 70rem Home grid and utility header, independently center the 40rem prayer strip, bound individual reading cards to 40rem, keep existing two contextual tracks and full composite routine row within 66rem, constrain standalone Friday/situational cards, and retain fluid compact widths and semantic DOM order. The reviewed prayer narration uses inherited app typography with semibold weight; content/diacritics/source are unchanged. This supersedes the earlier 90rem Home measure and full-grid-width prayer strip alignment. Owner also authorizes publishing the completed combined working tree after gates; edits outside requested prayer/Home scope require returning to the owner first.

## Aligned desktop prayer column — 2026-10-05

Owner asks the prayer times and expanded card to share the same maximum width and contextual cards to align with the summary's top. At desktop (1024px+) with expanded detail, place the summary and detail in one bounded 40rem column beside the contextual stack. Use a flex column inside the grid so the stack's height cannot introduce a large empty gap between summary and detail. Tablet retains the centered full-row summary and two contextual tracks; phone stacks in semantic priority order. All reviewed hadith wording remains unchanged and the companion narration inherits app typography, verified against its heading font family. This supersedes the preceding centered desktop strip spanning the grid's midpoint.

### 2026-10-05 — Integrated Reader browser expectations

Owner approved updating the two outdated Reader header expectations identified by the combined prayer/Home release verification. Scope is limited to browser assertions covering the completed collection panel and drawer open/close states, toolbar actions and focus restoration; no Reader application behavior change is authorized by this decision.

## Reader options simplification — 2026-10-07

The owner approves trying the proposed Reader menu solution: clarify current-zikr versus collection labels, replace the implicit complete/core toggle with a labelled selector, group counter settings, keep focus/text size/save visible and use the existing bottom-sheet pattern on small screens. Unique audio and recovery actions remain available; reviewed content, progress and persistence boundaries are unchanged. The repository release authority applies.

## Interaction and search reliability — 2026-10-08

The owner approves the five usability-review recommendations and explicitly identifies the hand counting-guidance icon as requiring repeated activation. Repair first-count dismissal/manual reopening and stationary target access, search inventory/query restoration, temporary lookup context that preserves saved routine mode, modal shortcut ownership/history, and recognizable surah search previews. A fixed-width guidance row replaces the collapsed max-content row so the hand target no longer shifts horizontally when text expands. Existing sacred text, progress, audio and persistence contracts remain intact. Follow the repository release authority.

The owner also asks about embedded Mushaf rendering, consistent Quran fonts and synchronized phrase/word learning. Inspect the existing renderer and exact recording metadata, document a staged proposal, and require verified per-recording timings before implementing synchronization. Do not treat total duration as verse/word timing or silently substitute a different reciter's annotation.

## Phase 88 — 2026-10-08: Quran listening and timing review boundary

The owner approved applying the three recommendations: shared Mushaf/Quran typography, reviewed verse alignment before optional word alignment, and accessible subtle following controls. When asked for exact-recording timestamps, the owner chose “No timestamps—build the review-ready system”. Ship the listening presentation now and keep following unavailable until an independent review supplies matching annotations. Preserve reciters, religious text, one audio controller, offline fallback and reading progress. Mulk receives its missing structural 67:1–30 range metadata from the existing reviewed full-surah content; text and audio bytes are unchanged.

Phase 88 owner screenshot correction and timestamp follow-up: compact page controls, disclose alignment guidance on demand, and remove text bleeding above the scrolling toolbar. The owner asks for efficient timestamp detection/creation. Check existing exact-recording catalogs first, then prepare canonical word identities and use offline forced alignment with independent listening review. No arbitrary duration division, reciter substitution, automatic approval or runtime model dependency.

## Phase 89 — 2026-10-08: all audio word alignment

The owner explicitly asks to extend alignment and visible word following to all audio recordings, including English. Generate model-assisted drafts from exact approved audio and existing transcript sources, deduplicate recordings, and build a repeatable authoring/review path. Preserve independent human timing review before production activation. Do not rewrite reviewed translations to fit recordings, borrow timings between different bytes, or add runtime inference dependencies. Complete phase 88's pending layout release separately.

## Phase 90 — 2026-10-08: owner-reviewed Friday dua activation

The owner reviewed a sample and authorizes implementation. Their exported approved annotation identifies `friday-dua-18-abdullah-muhammad-v1`, with Ahmed Mahdy as independent reviewer. Register that exact validated file to activate Arabic word highlighting for the sample. Other recordings remain subject to the existing recording-specific review requirement; do not convert unreviewed drafts into approved data from sampling alone.

## Phase 91 — 2026-10-08: owner explicitly accepts all generated timings for testing

The owner subsequently states “I want to consider all as reviewed” and will perform full review later while testing; they do not have time now. This supersedes the activation prerequisite recorded in phases 88–90. Enable exact-recording model-derived cues across the library as owner-accepted previews, retaining true provenance rather than fabricating independent full review. Missing or invalid intervals stay unhighlighted, reviewed content/recordings are unchanged, and the existing independently reviewed contract remains strict for later final annotations. Generated controls clearly identify estimated word highlights. Preserve all release quality gates.

The owner also requests automatic scrolling to the highlighted word/section and color decoration without enlargement or layout shifts. Following defaults on, manual navigation pauses it, and users can resume it. They explicitly authorize including their parallel workspace edits in this release; preserve and test those edits together, including library tabs, searchable Quran plan pickers and reader menu refinements, without staging unrelated personal notes.

## Phase 92 — 2026-10-09: anchored menus, bottom Benefit and narrated word color

The owner replaces the October 7 compact Reader menu sheet decision: Aa and overflow must be normal anchored dropdowns, sized to content, without duplicated controls. Appearance belongs in Aa; unique actions belong in overflow. Benefit stays in the bottom action area across ordinary entries, full surahs and immersive reading. Active narrated words gain semantic-primary ink in addition to the faint background and underline, preserving all text geometry and following controls.

The owner identifies the additional Al-Kahf narration as Friday recitation bringing light between two Fridays. Add it alongside the existing Muslim 809 narration, preserving their distinct sources and grading. Mishkat 2175 reports Al-Bayhaqi's narration and Al-Albani's hasan grading (https://sunnah.com/mishkat:2175). Quran text, translations, repetition counts and recording/timing identities remain unchanged. Preserve the owner's still-in-progress audio layout edits in the primary workspace.

Contrast verification finds pure light Travel primary ink over the faint tint insufficient for ordinary-size English. Blend primary 60% with foreground 40% for narrated ink in both renderers, preserving hue, background and underline. Verify the actual Travel English recording across light, midnight and dark palettes at a 4.5:1 minimum; no theme tokens or typography are changed.

## Phases 93–94 — 2026-10-09: playback containment, excerpts and release history

The owner reports clipped controls and missing Benefit during surah playback. The initial playback Benefit interpretation is superseded by phase 95 below. Pass the close-focus action directly through the lazy player wrapper, and allow the reading track to shrink while controls remain reachable through native scrolling. Preserve safe-area padding and the owner's separate local audio-layout phase.

For short Quran recordings, select exact complete verses and original line/glyph tokens from shipped Mushaf pages: Ayah Al-Kursi, the last two Al-Baqarah verses, Al-Kafirun, Al-Ikhlas, Al-Falaq and An-Nas. Map existing transcript offsets only after checking the entire ordered word sequence, tolerating formatting/wasla differences for display. Recording/transcript hashes, timing approval and canonical religious data remain unchanged. Missing data or mismatches retain the existing readable highlighted text. Ordinary Reader word-meaning interactions are preserved.

The owner additionally requests a lasting release notes page. Settings › About › What's new retains actual recorded bilingual summaries, with bounded native disclosures and offline bundled history. The newest-only update manifest remains distinct. Future releases archive their summary and preserve the previous one before the pre-push release check passes. Historical backfill preserves committed copy, deduplicating identical summaries; it does not claim to reconstruct undocumented changes or prove each historical stamp was deployed.

## Phase 95 — 2026-10-09: reading-only Benefit and ayah image cards

The owner explicitly corrects the earlier assumption: Benefit must not appear inside the audio player. Use the familiar bulb throughout reading; on full-surah landing screens place a full-width secondary Benefit immediately after Listen, Read from Mushaf, and Already read. Ordinary and immersive readers retain their bottom reading action. Remove duplicate audio and sharing actions from overflow, keeping their existing player and main reading controls.

The owner requests ayah image sharing with portrait and square formats, optional Arabic word meanings and optional English Quran translation. Preserve the complete canonical Arabic text and Mushaf font, continue long content across cards at readable type sizes, and reuse reviewed content with accurate source labels. Missing optional data stays unavailable rather than inferred. Add preview, native sharing/download recovery, accessible text, keyboard focus recovery and export evidence. No reviewed religious wording, recordings, timings or persisted state change.

Release regression follow-up: full-surah sharing remains reachable through a secondary 44px Share control on its image, outside the four reading actions and overflow menu. Home/End on the focused player reading region scroll that region explicitly, pause automatic following, and leave embedded controls and modified shortcuts untouched. This preserves the existing sourced-surah reminder export and keyboard access at enlarged text sizes.

## Reading-first audio layout — 2026-10-09

The owner approved the complete screenshot-based recommendations. Expanded listening retains its opaque canvas, centered fitting zikr, top-start overflow and independent native reading scroll. A container-aware transport dock places speed and volume/options beside centered transport at 48rem of available control width; smaller canvases use a compact utility row. Queue and repetition progress and the active continuation/repetition mode remain visible. Repeat and continuation settings use one labelled Radix popover with Escape/focus recovery. Compact context is now a named native expand button, preserving independent Stop/Play/Expand controls and one passive waveform. Header edge controls share circular anatomy. Seeking labels include ten seconds.

The read-only Mushaf listening page grows to the available reading-region height minus its compact toolbar, with the existing 36rem minimum protecting canonical fifteen-line legibility on short windows. The shared fitter preserves canonical word geometry; short/enlarged windows retain native vertical scrolling. No content, timing provenance, audio controller, persistence or offline boundary changes. Following and estimated cue behavior retain the owner's phase 91 decisions. Targets stay at least 44px, and no drag handle, glow, new dependency or autoplay hiding is introduced.

Owner follow-up on 2026-10-09: complete this audio layout phase locally without committing or pushing; the owner is releasing changes elsewhere. Release notes remain the responsibility of that coordinated release.

## Settings and Progress clarity — 2026-10-09

The owner approves the qualified Settings/Progress recommendations and explicitly withholds pushing. Implement one focused local phase: recording rates through today with explicit denominators and missing-data meaning, correct three-routine coverage, separate location from notification scheduling, centralize Reading controls with an Accessibility shortcut, clarify progress preferences, retain the already photograph-free Day view and prayer-first native disclosure, and verify narrow calendar targets and visible chart labels. This refines DEC-188/DEC-191 without adding a combined worship score, inferring missed worship, changing reviewed content or migrating records. Preserve concurrent audio work. No commit, push, deployment or release-note changes. See phases/SETTINGS_AND_PROGRESS_CLARITY.md.

## Pending changes review — 2026-10-09

The owner asks to continue the sharing review and repair problems in previous changes, then explicitly clarifies “All pending application changes”. Review the pending sharing, Settings, Progress and audio work together and repair demonstrated defects with regression tests. The earlier instruction not to implement the sharing visual redesign remains in force, as do the active phases' local-only publication boundaries. No commit, push, deployment or release-note changes. See phases/PENDING_CHANGES_REVIEW_2026_10_09.md and reports/SHARING_REVIEW_2026_10_09.md.

## Reader footer tools disclosure — 2026-10-09

The owner clarifies that Benefit, Listen and Share are frequently used and must stay in the footer. They approve one explicit Hide tools / Show tools disclosure for that row, preserving the roomy primary counting/navigation row, choice across items, focus-mode hiding and independent playback access. The chevron controls tools; the hand remains counting guidance. Implement this focused phase locally; earlier no-commit/no-push/no-deployment holds remain. Quran snippet spacing and broader focus-mode redesign are separate proposals. See phases/READER_FOOTER_TOOLS_DISCLOSURE.md.

## Stable Reader disclosure geometry — 2026-10-09

The owner supersedes the space-reclaiming footer behavior: tools and counting-guidance toggles must not change text geometry or position. Retain their measured layout space while hidden, excluding hidden content from keyboard/accessibility navigation. Refine the tools pill and hand target with semantic surfaces, stable label width and visible focus. Use the standard connected-nodes Share07 icon for share actions through the existing icon export layer. All changes are local for owner review; no publication.

## Local responsive controls and low-vision sizing — 2026-10-09

Owner authorized all footer/audio recommendations locally before pushing; requested a calmer compact player and desktop/mobile Mushaf enlargement; emphasized symmetry. Apply container-based grouping and progressive disclosure while preserving geometry. Add 100–200% session-local page magnification preserving canonical text/lines, native panning and explicit page navigation. No publication authorized in this phase. See RESPONSIVE_READER_CONTROL_REFINEMENT.md.

### Owner correction: centered two-row Reader footer (2026-10-09)

The owner rejected the wide single-row arrangement after local review: it broke perceived symmetry and wrapped button labels. Use two centered action rows at every width, equal tool cells, non-wrapping labels, and centered Previous / Done / Next. Center fitting devotional text vertically and horizontally; overflowing text scrolls within the reading region above the footer. All work remains local and uncommitted pending owner testing.

## Offline downloads and coordinated release — 2026-10-10

The owner approves all qualified offline-download recommendations from the review and requests implementation, review of the supplied test report, and publication of all pending application changes. This supersedes the previous local-only release holds for those pending changes. Keep the existing essentials scope, expose independent Al-Baqarah/Al-Kahf and daily controls, use truthful origin storage and verified cache readiness, preserve cancellation/rollback and reviewed content, and repair demonstrated CI regressions without weakening tests. No new dependencies or persistence migrations. See phases/OFFLINE_DOWNLOADS_AND_RELEASE_2026_10_10.md.

## Paired Quran page refinement — 2026-10-11

The owner authorizes applying all screenshot-review recommendations locally: independent English-body scrolling, matched page margins and bands, stable verse-number gutters, shared scalable English typography, clearer translated headings/attribution, a softer divider, quieter glossary highlights, explicit recitation-follow resumption, and responsive pane selection. Native overflow remains for short/magnified Arabic. This supersedes the smaller English page text scale and desktop-only translation toggle. Preserve reviewed text, canonical pagination, offline reading, timing identity and persisted progress. No commit, push, deployment or release-note edits. See phases/PAIRED_QURAN_PAGE_REFINEMENT_2026_10_11.md.

## Uniform Quran snippets — 2026-10-10

The owner reports inconsistent Quran text scale/type in Reader and expanded audio screenshots and requests a complete app-wide correction. Use one regular Amiri Quran role and stable size per app setting across snippets, natural excerpt reflow without page-fitting transforms, shared numeric verse markers, and explicit Quran font metadata for exports. Preserve reviewed wording, prelude flags, semantic timing identity, offline behavior and the canonical full-page Mushaf. This supersedes printed-line fitting for short excerpts only. Apply normal release gates and publish under the standing main-branch authority. See phases/UNIFORM_QURAN_SNIPPETS_2026_10_10.md.

## Expanded listening hierarchy — owner-approved local refinement, 2026-10-11

The owner asks to apply the expanded-player UX, accessibility, responsive and visual review locally. Remove the redundant centered reciter, put full-surah page navigation in the fixed player header, and place Audio options beside centered transport when the available control width permits. This explicitly supersedes the earlier reciter-header and separate bottom-options-row presentation only. The selected reciter remains visible in Audio options; the surrounding Reader retains its title. Standalone non-Mushaf playback has a concise recording title.

Retain integrated nonmodal playback, locale-aware media direction, independent native reading scroll, canonical full-page geometry, shared flowing-snippet typography, reviewed text/timings, offline recovery and controller/persistence boundaries. Show queue/repetition and active mode feedback, distinguish page-navigation names from recording navigation, enlarge page/info and options-close targets, expose Arabic manual-browse recovery, and verify narrow/enlarged and short-window behavior. Preserve existing local translation/Mushaf work. This request authorizes local edits and verification only: no commit, push, deployment or release-note changes.

### Owner screenshot follow-up — 2026-10-11

The owner finds the bottom Audio options control detached and asks for a symmetrical placement above the zikr, while removing the redundant recording-position number already shown in the progress bar. This supersedes this phase's initial controller-adjacent options placement. Center the labelled Audio options pill between Stop and Minimize on mobile and desktop, keep full-surah page navigation in its own centered header row, and leave the transport centered and uncluttered. Remove the additional recording-position label; retain repetition and relevant mode context. The local-only scope remains.

## Settings and downloads simplification — 2026-10-11

The owner approves all recommendations for exactly three main download categories (available approved adhkar/dua recordings, Kahf and Baqarah recitations, complete Mushaf pages), seven main Settings destinations, and progressive disclosure of management, diagnostics and advanced controls. Apply locally only: no commit, push, deployment or release-note edits. This supersedes the visible essentials bundle and top-level individual daily download controls from the 2026-10-10 phase. Individual resource removal/download controls, exact verification, cancellation/rollback, independent prayer calculation/reminder services and existing deep links remain. Expand the adhkar group to all available approved recordings without changing reviewed text, recording approvals, cache formats, progress or synchronization. See phases/SETTINGS_DOWNLOADS_SIMPLIFICATION_2026_10_11.md.

### Owner correction: combined listening utilities — 2026-10-11

The owner asks to place Audio options and page navigation side by side and remove the Info icon. This supersedes the separate utilities rows in the prior screenshot follow-up. Keep one centered group above the devotional text, adapting its placement below the corner buttons on narrow surfaces without shrinking targets. Move full-surah following and word-emphasis preferences into the existing Audio options panel, preserving reader-owned state, keyboard disclosure and focus recovery. Apply locally only; do not commit, push or deploy.

## Coordinated release — 2026-10-11

The owner instructs this release chat: “ensure you coordinate well between all working sesison. after they finish, push all changes here.” This explicitly authorizes messaging the existing Azkarapp sessions, collecting their scoped handoffs, preserving and verifying their combined changes, committing and pushing to origin/main, and completing the normal Quality/Pages/production cycle. It supersedes earlier local-only publication holds for the completed paired-page, expanded-player, Reader Mushaf presentation, and Settings/downloads work. No unrelated feature, reviewed religious-content change, dependency replacement, or weakened gate is authorized. This chat owns the combined commit/push; feature sessions leave publication to it. See phases/COORDINATED_RELEASE_2026_10_11.md.

### Coordinated release publication hold — 2026-10-11

The owner subsequently instructs: “continuecontinue without pushing changes yet”. Continue coordination, local repairs and combined verification only. Do not commit, push or deploy until renewed owner authorization. Prepared release notes/history are a local draft and must be refreshed against the actual deployment range when publication resumes.

## Measured testing efficiency — 2026-10-11

The owner requests faster, more efficient testing after the application release has passed exact-commit Quality, Pages and production smoke. Stop redundant full local reconfirmation. Preserve every existing test, assertion, engine/device project, timeout, retry policy, coverage threshold and bundle ceiling. Add explicit feature commands, browser/file timing diagnostics and six balanced Linux CI partitions whose exact disjoint union is checked automatically. Quality / verify still requires all checks, every browser job and every report before Pages deployment. CI-only scheduling/reporting changes use local inventory and real split/merge validation plus the complete CI suite; broad application or browser-runtime changes still warrant the full local suite. The latest owner publication request and autonomous main-release authority supersede the historical hold above. Tooling-only deployment has no reader-visible release note changes. See phases/TESTING_EFFICIENCY_2026_10_11.md.

## 2026-10-11 — Compact mobile Mushaf translation

Owner approval in the current chat supersedes the separate compact language row in the paired-page contract: replace the mobile Surah/Juz selector with Arabic/English native choices when page meaning is enabled, keep the reading surface, and expose a visible exit restoring the index. Implement and verify locally only; do not push. Selecting Arabic changes the pane without disabling meaning. Opening meaning selects English, and exit restores Arabic without resetting reading state or playback. Wide paired-page behavior and reviewed content remain unchanged. Evidence: docs/agent/phases/MUSHAF_COMPACT_TRANSLATION_2026_10_11.md.

## English reader and ayah sharing refinement — 2026-10-11

Latest owner follow-up replaces the page/range header grouping: surah and juz occupy opposite ends; source and page form the footer. Move verse numbers left and reduce the compact margin/gutter. Match action/share Arabic text and card glyph typography to the Mushaf when a complete page/font match is verified; keep exact Unicode for accessibility/copy and unavailable-font recovery. Verify mobile/desktop and provide real images. Continue locally only, without commit, push or deployment.

The owner clarifies that centering applies to shared cards and sharing previews, not the English reading page, and requests keeping Ayat al-Kursi on one card plus bounded user text sizing. Approve transient 75–112.5% card sizing (Arabic 48–72px), default automatic fit within readable limits, centered body rows and measured tighter Arabic export spacing. Preserve complete semantic content and source attribution. Optional supplemental content may require additional cards. Publication remains on hold.

Owner follow-up on 2026-10-12 approves tighter ayah spacing, removes the redundant visible English-translation title because language selection already identifies the pane, and requests organized header/footer and mobile review of reading and sharing. Use the surah as heading, group page/range below, preserve source attribution without a repeated translation prefix, and use quiet dividers. This supersedes the earlier visible-heading and 12px paragraph-gap contract: use a 6px relative paragraph gap and 2px relative block padding at the default root size, retaining 1.65 leading, text scaling, the verse gutter and independent scrolling. No source text, navigation state or publication change is authorized.

The owner approves all recommendations in the English reader/share-dialog/export-card review and explicitly says to keep changes local without pushing. Preserve the recent approved reader geometry, scrolling, typography and following; refine hierarchy, share preview/actions, scope labels, native controls, matching text alternatives and card readability. Quran ayah cards now select the same existing reviewed Saheeh International meaning as the reader, preserving exact source assets and attribution. This supersedes the prior image-only numbered-passage translation selection; other Pickthall content stays untouched. Use existing components/cache/share/ZIP boundaries, asynchronous PNG encoding and cancellable generation without dependencies or persisted preferences. No commit, push, deployment or release-note changes are authorized for this phase. See phases/ENGLISH_READER_AYAH_SHARING_2026_10_11.md.

## Stable Quran snippets and complete Al-Imran — 2026-10-11

The owner approves applying the screenshot repair recommendations locally and explicitly says not to push. Rare-word help must not alter line breaks, fonts, word rectangles, passage height or scrolling. Keep one word layout and paint/actions only; snippets flow naturally while full Mushaf pages preserve their canonical fitter. Complete the waking passage from its existing 3:190 opening through 3:200 using shipped reviewed page words and explicit multipage font identities. Preserve its stable ID/count and sourced glosses. The owner confirms the displayed text is incomplete and authorizes completion from Mushaf; exact recording scope remains unverified. Retain the old audio asset/transcript/cues but remove its mismatched assignment until scope is reviewed, without weakening hashes or approval rules. Muslim 763b supports the existing ten-verse narration; distinguish its quoted wording from the explicitly labelled eleven-verse reading range. No commit, push, deployment or release-note edits. See phases/QURAN_SNIPPET_GEOMETRY_AND_IMRAN_2026_10_11.md.

## Reader control consistency — owner request 2026-10-11

Apply locally and do not push. Focus uses the same button appearance as its footer peers. Masbaha and Salawat share normal zikr reader controls/behavior where applicable, retaining their distinct counting targets and actions. Remove benefits beneath As-Sajdah, Al-Mulk and Al-Kahf in both reading choices and immersive Mushaf; retain contextual More/rail access to unchanged reviewed benefits. This explicitly supersedes the earlier footer placement. See phases/READER_CONTROL_CONSISTENCY_2026_10_11.md.

## Audio CORS repair and persistent ZIP export — 2026-10-12

The owner authorizes fixing the failed offline audio downloads and requests a persistent all-audio ZIP export, then explicitly prohibits pushing the improvements. Repair the live azkar-audio CORS policy by adding https://wa-zaker.com while retaining existing origins/methods/headers. Implement the ZIP action locally through existing selected-voice resolution, exact-byte/checksum verification, cache checkpoints and browser save handoff. Include available adhkar/dua and Kahf/Baqarah recordings, preserve individual exports and complete cached files, and refuse incomplete archives. This supersedes the prior single-file-only export scope and standing autonomous publication authority for this work. No commit, push, application deployment or release-note edits. See phases/AUDIO_CORS_AND_ZIP_2026_10_12.md.

## Al-Imran recording scope confirmation — 2026-10-12

The owner reports broken playback and explicitly confirms that the R2 recording matches the current closing Al-Imran text. This resolves the earlier unknown recording scope in the stable-snippet phase. Correct only the asset's incomplete transcript/fingerprint and Quran classification/range, reusing the existing reviewed 3:190–200 passage, then restore its exact assignment. Preserve immutable recording bytes, path, checksum, variant identity, source permissions and all resolver/timing safeguards. No old two-verse word cues are relabelled or extended. Verify hosted integrity and native playback. The owner subsequently explicitly instructs “continue, don't push changes. apply locally.” This repair and all concurrent work remain local: no commit, push, deployment or release-note edits. See phases/IMRAN_AUDIO_RESTORATION_2026_10_12.md.

## After-salat learning order — 2026-10-12

The owner requests a memorable after-salat arrangement and combining related separated entries, applied locally without pushing. Use stable numbered editorial stages and shared presentation groups for forgiveness/peace, tawhid/giving, and the complete 33/33/33 + 1 sequence. Preserve reviewed text, counts, IDs, sources, prayer filters and independent reader/counter/saved records. Explain that the complete arrangement is a learning aid, not a mandated religious order. The poster is a visual reference only. No commit, push, deployment or release-note changes. See phases/AFTER_PRAYER_LEARNING_ORDER_2026_10_12.md.

## Expanded player reading space — owner request 2026-10-12

The owner requests local application of the screenshot refinements: put Audio options and any page identity between Close/Collapse, remove page arrows and visible “Page” wording, omit page view for Tabarak/Al-Mulk, Al-Kahf and As-Sajdah, clarify the options disclosure, keep current-verse recovery from shifting text, increase scrollable Quran type and expand over the session title/progress. Continuous flowing listening for these three surahs supersedes their previous paginated presentation; printed Mushaf reading and reviewed content remain intact. All expanded players share the main-canvas/top-bar anatomy. No commit, push, deployment or release-note change. See phases/EXPANDED_SURAH_READING_SPACE_2026_10_12.md.

## Progress trends approval — 2026-10-12

The owner approves the screenshot/source review and proposed layout with “apply recomendations and create beautiful charts.” Apply one focused Progress phase: bring the Week checkmark matrix forward; replace Month/Year overview duplication with one clear azkar trend; disclose the Month calendar and exact chart data; simplify prayer summaries and group Day reflection. Supersede the old Month/Year presentation contract explicitly while preserving prayer-first ordering, independent Quran, recorded/elapsed-day semantics, selected calendar/day boundaries, offline records and existing religious content. No combined score, new dependency or state migration. Preserve all unrelated concurrent edits and publication holds. See phases/PROGRESS_TRENDS_CLARITY_2026_10_12.md.

## Optional Progress charts approved — 2026-10-12

The owner says, ‘I agree to these recommendations. go ahead.’ Implement the recommended Month heatmap switch and optional Week routine comparison, with one main Month visualization at a time. Preserve the Day continuation rows and Year monthly trend. This supersedes the calendar-disclosure-only presentation from the earlier Progress phase. Existing unrelated local publication holds remain in effect.

## Progress alignment and menu consistency — 2026-10-12

The owner requests aligned cards and charts, refined look and feel, relevant trends and app-consistent dropdowns. Remove Week/Month nested width constraints and reuse the existing themed select. Preserve optional chart details, independent practice records and existing local publication holds.

## Owner canonical Surah magnification and recovery — 2026-10-13

The owner supplies three screenshots and requires zoom to increase letter size rather than merely spacing, with invariant page line counts for Al-Kahf, As-Sajdah and Al-Mulk. They approve the five follow-up recommendations and request continuation. This supersedes height-only/extra-leading magnification and flowing long-surah listening: proportionally enlarge canonical pages, retain the normal fitter result through zoom, preserve fifteen source slots and word lines, exclude adjacent surah content without compacting slots and pan natively across/down enlarged pages. Ordinary short snippets remain flowing. Reveal the selected surah opening on entry. Missing layout data retains complete reviewed Unicode rather than inventing line breaks. Authorized scoped recovery work adds delayed-loading refresh and bounded successful-Quality discovery, while preserving exact-main enforcement and complete release gates. Real-device and human screen-reader evidence remains explicitly pending.

## Daily reliability recommendations approved — 2026-10-13

The owner says to apply the recommendations and leave widgets for now. Apply evidence-supported startup, continuation/recovery, offline/reminder clarity and accessible motion improvements within the existing web architecture. Widgets/native packaging are excluded. Preserve content and state boundaries; unavailable physical-phone and human screen-reader evidence remains pending. Existing autonomous main/Pages release authority applies. See phases/DAILY_RELIABILITY_POLISH_2026_10_13.md.

## Progress surface unification and card de-nesting — 2026-10-13

The owner approves the thorough review and plan: eliminate cards within cards within card, reduce visual clutter, add direct interactive SVG trend chart scrubbing with callouts, unify weekly cards into one cohesive surface, and refine month calendar cell luminosity with micro-pips. Preserve all independent practice records, offline data, and accessibility contracts. See phases/PROGRESS_SURFACE_UNIFICATION_2026_10_13.md.

## Persistent devotional downloads and human-readable archives — 2026-10-13

- **Authority:** The owner requested persistent offline storage for downloaded Azkar and Quran audio so they do not require re-downloading upon application updates (similar to YouTube/Spotify offline behavior), and requested human-readable filenames and categorized folders for full-audio ZIP downloads. The owner explicitly commanded: "ensure all changes are impelmented locally. as I'll consolidate all changes and push once."
- **Decision:**
  - Content Cache Protection: Guarded service-worker update cache eviction (`escapeStaleServiceWorker` in `pwaUpdate.ts`) with `isProtectedContentCache()` so caches prefixed with `azkar-audio-`, `azkar-mushaf-`, `azkar-qcf-fonts-`, and `azkar-listening-timings-` are strictly preserved during application code updates.
  - Non-Destructive Audio Cache Migration: Updated `cleanupStaleAudioDownloads()` in `audioOfflineCache.ts` to migrate still-valid cached files from older audio caches (`azkar-audio-v*`) into the active cache before retiring old caches, decoupling manifest version bumps from asset invalidation unless an asset's version actually changed.
  - Automatic Persistent Storage: Prompt for persistent storage (`requestDownloadPersistence()`) automatically upon initiating offline downloads in `DownloadsPanel.tsx`.
  - Human-Readable Categorized ZIP Archives: Formatted all ZIP archive entries in `audioArchive.ts` into bilingual numbered category folders (`01 - Morning Azkar (أذكار الصباح)`, `04 - Quran (القرآن الكريم)`, etc.) with clean 2-digit and 3-digit zero-padded track numbers, track titles, and localized reciter names, sanitizing filesystem-illegal characters across platforms.
- **Scope & Constraints:** Local only. Strictly no `git commit`, `git push`, or remote deployment.
- **Reference:** See `docs/agent/phases/PERSISTENT_DOWNLOADS_AND_HUMAN_READABLE_ARCHIVES_2026_10_13.md`.

## Masbaha and Friday Salawat Reader Alignment & Desktop Symmetry — 2026-10-13

- **Authority:** The owner requested aligning the Masbaha (`CustomCounterScreen.tsx`) and Friday Salawat (`FridaySalawatScreen.tsx`) pages with the core devotional Reader (`ReaderScreen.tsx`) experience, ensuring symmetrical max-width between the top progress bar and bottom action footer (`max-w-[42rem]`) on desktop, and establishing shared components so improvements to zikr groups propagate automatically. The owner commanded: "ensure all changes are impelmented locally. as I'll consolidate all changes and push once."
- **Decision:**
  - Symmetrical Layout: Constrained reading/counting progress bar containers to `max-w-[42rem]` (672px), perfectly matching `.reader-session-footer` across `ReadingScreenChrome.tsx` and `ReaderScreen.tsx`.
  - Reusable Appearance Menu (`AppearanceMenu.tsx`): Extracted `Aa` typography sizing dropdown into a shared component linked across `ReaderScreen.tsx`, `CustomCounterScreen.tsx`, and `FridaySalawatScreen.tsx`.
  - Rich Chrome & Mosque Scene Art: Connected `ReaderSceneArt` desktop hero directly into `ReadingScreenChrome.tsx`, providing consistent atmospheric illumination and minaret skyline across all reading and counting modes.
  - Flanking Counter Navigation: Added previous/next devotional buttons to `StandaloneCounterFooter.tsx` within `.adaptive-counter-row` and integrated horizontal swipe gestures (`useSwipeGestures`) in `CustomCounterScreen.tsx`.
  - Friday Salawat Formulas Picker: Created `SalawatFormulaPicker.tsx` supporting the Concise formula, As-Salat Al-Ibrahimiyyah, and Short Tashahhud with full Arabic/English Uthmanic typography and narration sources.
  - Friday Cumulative Rounds & Milestone Haptics: Added cumulative round tally indicator (`rounds > 0`) with polite announcements and 33-count milestone haptic feedback.
  - Devotional Sharing: Enabled single-card `CollectionShareModal` export directly from the 4-action support dock across both screens.
- **Scope & Constraints:** Local only. Strictly no git push or remote deployment.
- **Reference:** See `docs/agent/phases/MASBAHA_AND_SALAWAT_READER_ALIGNMENT_2026_10_13.md`.

## Stationary Progress controls — 2026-10-14

The owner explicitly requests keeping the Progress header and relevant filters visible while scrolling, based on the attached Day screenshot. Group the shared title, period tabs and date navigation in one opaque sticky owner with viewport-aware bounds and independently reachable short-screen controls. Preserve all recording/data contracts, DOM order and reviewed quotation text; supporting reflection may scroll outside the task chrome. Measured scroll padding and focus recovery must exclude portaled menus. Also complete the reproduced enlarged endpoint-label spacing repair without shrinking text or weakening geometry assertions. Follow normal intact release authority. See phases/PROGRESS_STATIONARY_CONTROLS_2026_10_14.md.

## Home clarity and owner additions — 2026-10-14

The owner approves the final Home image with current/next prayer summaries, all-prayer disclosure, default image-free daily wird, independent optional images/transparency, directly displayed reminder, retained mode selector, benefits information, header streak/palms, icon shortcuts and desktop-only Today’s path. Reuse the 900px expanded shell target. The owner also requests Mushaf lettering for the existing reliance quotation and an optional two-card supplied sleep sharing pack. Preserve reviewed text/counts and original raster bytes. No release-budget ceiling has been changed; the implementation exceeds the fixed total-output limit and release scope/contract requires owner decision.

## Home release budget exception approved — 2026-10-14

After requesting publication of all changes, the owner explicitly answered "yes" to increasing only the total-output limit from 11 MiB to 12 MiB. This supersedes the fixed total-output ceiling for this release and establishes the new 12 MiB backstop. The measured candidate was 11,941,511 bytes, including the original supplied sleep JPEGs and the offline page 207 font. Preserve every other budget, growth guard, content-integrity check and release gate. Publish the complete Home and follow-up changes after successful verification.

## Home glass and edge-to-edge desktop header approved — 2026-10-14

The owner explicitly agrees to the recommended full-width header surface with aligned inner content and visibly translucent Home cards. Replace excessive cumulative fills with shared standard/reading/header materials, preserve text contrast and user/system reduced-transparency fallbacks, and verify all scenes and responsive widths. Reuse existing components; no content, persistence, dependency or budget-limit changes. Normal autonomous release authority applies.

## Mobile Home follow-up approved — 2026-10-15

The owner requests all five prayers side by side in one mobile row, a two-by-two mobile daily-wird arrangement, and larger/bolder prayer times. A scrollable prayer row preserves readable card widths; a single-column wird fallback supports enlarged text. Include this in the pending full-width header/glass release; preserve existing quality ceilings and recording/content contracts.

## Home card density and compact disclosure — 2026-10-15

The owner explicitly selects the recommended combined benefits/palm help entry, then requests less vertical space in the image-free wird cards and a smaller mobile prayer disclosure alternative. Reduce block padding and reserved card height while preserving natural wrapped-text growth; retain photo-card geometry. Use one trailing 44px List/All or ChevronUp/Less control with visible localized short label and full accessible name. Preserve one-row native prayer scrolling and existing keyboard/data contracts. Supersede the full-width disclosure action. The prior workflow is cancelled as superseded by these follow-ups; verify the final commit with all normal release gates.

## Ruqyah identity compatibility approved — 2026-10-15

During the pre-push review, the owner explicitly approved migrating the former combined ir-ref-5 bookmark and completion to all three new surah IDs (ir-ref-5a/b/c). Apply the same compatibility at local-load, backup and sync-merge normalization boundaries. Preserve recorded session history, migrate partial repetitions without overwriting explicit new-surah tallies, retain legacy numeric completion identities, and make repeated normalization idempotent. Publication remains on hold for the requested review report.

## Home material correction approved — 2026-10-15

After release 2e93b36c, the owner explicitly requests restoring visible photographic translucency on mobile and desktop while retaining the improved Home layout and applying Apple's material principles. This supersedes the 48%/58% Home tints and 18px blur with measured lighter materials, stronger reading/scrolled-header variants, a contrast-bounded page scrim, restrained edge/shadow depth and intact application/system accessibility fallbacks. No native Liquid Glass rendering, new dependency, reviewed-content change or persistence change is implied. Actual previews and the normal release gates remain required.

## Desktop prayer overview and remaining interval approved — 2026-10-15

The owner requests at least three Home prayer timings on desktop and a remaining-time progress indicator. Use current/next/following from 900px, retain two on phones and five under All. The next prayer alone shows a shrinking remaining-time bar and localized countdown. Use dated selected-location occurrences, actual elapsed instants across midnight/DST, existing minute updates and native progress semantics without repeated live announcements. Keep next-day preview separate from today's recording state; no prayer formula, tracking schema or reminder behavior change.

### 2026-10-15 — Prayer overview fit-or-scroll and two-column cards

Owner explicitly replaces the focused two/three-card plus All/Less layout with all five prayers, two columns per compact card, extra space above the next-prayer bar and bounded widths/default height. Use the full Home width above the existing desktop columns; scroll only on actual overflow, show a partial card and localized hint, and retain keyboard access, chronological order, text enlargement and today's tracking. This supersedes the focused/following-preview presentation from this same phase without changing content or saved state.

### 2026-10-16 — Bounded compact prayer cards and preview gate

The owner requests implementation of the supplied grouping/hierarchy recommendations: five clearly bounded glass cards, aligned prayer names/times, contained next-prayer countdown/footer, compact natural height, current/next initial mobile visibility where possible, explicit temporal labels and a quieter viewed indicator. Preserve 44px actions, enlarged text, visible unavailable-action explanations, keyboard scrolling/focus and transparency fallbacks. This supersedes the preceding card size and next-only scroll alignment. Show actual images before pushing; this continuation remains local for review.

## Owner density and alignment correction — 2026-10-16

The owner removes the 30-minute availability explanation and rejects unused space below ordinary cards. Supersede the prior 7rem minimum/equal-height stretching: cards align at the top and end immediately after their content; next alone extends for its compact countdown footer. Every icon, name and time occupies the same shared row position across prayers at normal text sizes, independently of temporal/selected status. Keep existing openability logic and disabled semantics, natural enlarged-text growth and the screenshot-before-publication gate.

### Owner spacing and icon polish — 2026-10-16

Balance the compact summary header with 0.625rem top/inline and 0.5rem bottom padding. Use one 1.75rem icon badge per prayer, with the existing icon, a subtle current-color tint and border, and no additional blur. Every badge and identity/time row stays consistently positioned; natural text growth and existing focus/contrast fallbacks remain. The next footer is the only additional card height. This is the owner's follow-up visual refinement, still local for image review.

### Owner closer identity/timing groups — 2026-10-16

Center the two content-sized columns with a consistent 0.5rem gap instead of stretching them toward the card edges. Retain balanced header padding, icon badges, shared vertical positions and natural enlarged-text wrapping. The normal minimum width is 9.75rem to retain readable English times while keeping current and next together at 390px.

### Owner removes horizontal-scroll copy — 2026-10-16

Remove the visible horizontal-scroll hint in both languages and its obsolete described-by reference. Retain the named, keyboard-focusable native scroll region, scrollbar and partial neighboring card. No change to prayer availability or tracking.

### Owner tighter side padding and card widths — 2026-10-16

Use 0.5rem equal side padding, 0.625rem top padding and 0.5rem column gap. Bound ordinary cards to 9.75–10.5rem rather than allowing them to grow to 15rem. Bound the centered overview to 57rem above the existing desktop columns, keeping mobile width/scrolling and shell breakpoints intact. This removes the large empty margins created when a compact centered group sits inside an overly wide card.

### Owner final spacing values — 2026-10-16

The owner clarifies that the extra whitespace belongs between the two columns. Use a 0.625rem (10px default) column gap, up 2px, with 0.375rem (6px default) equal side padding. Keep top padding 0.625rem and bottom 0.5rem. Cards now span 9.5–10rem, with a centered 54.5rem overview. All row alignment, readability, scroll and enlargement checks remain.

### Owner 4px top and side padding — 2026-10-16

Set summary-header top and both side insets to 0.25rem (4px at normal text size); retain the 10px column gap and 8px bottom inset. The owner asks for recommendations about removing the outer surface and small-card outlines; those structural/material changes are recommendations only in this continuation, not implemented. Keep visible prayer boundaries until a proposed alternative has been previewed and tested.

## Owner approves standalone cards and responsive spacing — 2026-10-16

Remove the outer prayer surface, preserving a plain layout/scroll wrapper. Each glass prayer card now owns its single material layer and all existing opacity/contrast fallbacks. Quiet 12% white edges define ordinary cards; next alone retains the accent edge/countdown. Icon badges retain their faint tint but no border. Cards expand equally to fill available wide-screen width; the compact 9.5rem minimum and native overflow remain on phones. Supersede the 54.5rem overview and 10rem card ceilings.

The owner correctly observes that centered content made the visible insets larger than CSS padding. Distribute identity/timing columns toward the two actual 4px header insets: icons/titles start at the logical leading edge and times/status end at the trailing edge. Space-between absorbs extra wide-card width between the columns, over a 10px minimum gap. The existing enlarged-text container fallback remains. Tests measure actual content-to-card insets (4px plus 1px border), wide-row fill, larger actual column separation and no outer surface, rather than checking CSS padding alone. Preserve source content, timing, recording, keyboard focus and the preview-before-push gate.

### Owner increases visible insets to 8px — 2026-10-16

Increase all summary-header insets to 0.5rem (8px at normal root size), including top and both sides, and match footer side insets. This supersedes the 4px values. Use a 10rem readable minimum so English labels/times fit the larger padding. Keep full-row wide-screen growth, space-between column expansion, standalone materials and quiet edges. Actual inset tests now require 8px plus the 1px border.

## Owner concise matching footers and clearer expanded record — 2026-10-16

Give every summary a useful muted footer, aligned with the next-prayer countdown footer: saved At home/At mosque, Not recorded for an unrecorded current/past prayer, or Later today for later prayers. Legacy mosque booleans resolve through the existing trackedLocation boundary. Only next has accented countdown/progress; never add fake progress to other cards or infer missed prayer. Shared 3rem footer minimum and equal-height cards preserve aligned tops/footers; enlarged text grows naturally. This supersedes the earlier natural shorter-card-bottom decision. Preserve 8px actual header insets.

For the larger shared panel, remove the screenshot-highlighted temporal status/minute countdown and separate completion tally. Replace those with an explicit localized Record for weekday/date line from the exact supplied tracking dayKey, using dateFromProgressDayKey; keep the native time datetime value. This is the saved record date, not a new claim about civil/prayer-day boundaries. Retain Fajr sunrise context, the reviewed virtue/source, all checklist items, info action and primary adhkar action. No prayer calculation, tracking date assignment, midnight boundary, openability or persisted schema changes. The earlier temporal summary compared selected-location HH:MM with device-local hours; removing it avoids repeating an inconsistent countdown in this action panel, without claiming the independent leading-prayer calculation is repaired. Broader panel restructuring remains a recommendation pending owner review. Keep previews local before pushing.

## Owner checkbox affordance, reviewed Sunnah footers and equal mobile widths — 2026-10-16

Independent tracking actions retain native checkbox semantics but now use rounded-square indicators, gold checkmarks and the existing visible focus/disabled behavior. The shared prayer tracker/action checkmark changes; noninteractive Today’s path status marks keep their round form explicitly. Other inspected multi-select controls already use native/square checkbox affordances. Single-choice radios remain unchanged.

Replace Later today in future-prayer footers with compact before/after counts derived from the existing reviewed getPrayerSunnah data. Label confirmed entries Rawatib and optional entries Optional/mustahabb, keeping their rank distinction. Use localized counts and plain interface labels without editing reviewed source text, references or counts. Recorded/unrecorded footers and next-prayer countdown remain.

All five mobile cards must keep equal widths; wide-screen cards also grow equally. Content never determines individual card width. Long footer summaries wrap completely without truncation, ellipsis or font shrinking. A shared CSS subgrid aligns both header and footer rows to the tallest content across every card; the existing 3rem footer minimum remains. All card heights and footer dividers stay aligned at normal and 200% text. Browser checks explicitly compare all widths, heights, footer tops and text bounds at 320/390/1440px in both languages. Keep the native horizontal scroller, 8px visible insets and no outer surface.

### Owner concise single-footer correction — 2026-10-16

The owner requires equal width AND height on every small card, with concise relevant copy that fits. Show only one reviewed Sunnah summary on future cards: prefer a confirmed before entry, otherwise a confirmed after entry, otherwise the available optional entry. This is an overview, not an exhaustive source summary; all before/after items and their evidence remain in the larger card/info view. Keep explicit Rawatib/Optional rank and counts; Maghrib therefore shows its confirmed after pair instead of two footer lines. Do not add a second footer line at normal text size or widen one card for text. All card and footer dimensions match, including on mobile. At accessibility text enlargement, preserve complete text and equal dimensions across the row.

The attempted shared subgrid failed the 320px/200% text check by constraining natural footer content. It is removed. Reuse the existing ResizeObserver to measure natural footer child heights plus padding/progress margins and apply one shared minimum footer height. Observe content size as well as card size; measure natural children rather than synchronized boxes to avoid a growth feedback loop. Default concise labels fit the shared 3rem footer. This also preserves consistent geometry when font size changes or selection/recording changes.

## Owner approves one-purpose footers with Home glass preserved — 2026-10-16

Every prayer footer now contains the same kind of short reviewed Sunnah overview, regardless of temporal/recording state. Keep the exact established count/rank selection (confirmed before, then confirmed after, otherwise optional). Recording state moves into the main timing/status area. Temporal Now/Next/Passed/Not yet due labels sit above the time; next has its countdown below the time and one real interval bar above the footer boundary, outside the open button and outside the footer. All headers share fixed icon/name row geometry and equal card/footer dimensions. Increase only the bottom header clearance to 12px for the 4px progress bar and visible text gap; top and side insets remain 8px.

Preserve Home glass throughout: each standalone prayer card retains hero-glass/home-glass-surface and its existing tint, blur, saturation, edge highlight and opacity/contrast fallbacks. The plain row wrapper remains unboxed. Do not replace other Home materials, add nested blur or flatten the larger action/reading surfaces. Test every time-of-day scene, conservative bright-photo contrast, reduced transparency/high contrast and all summary/header/footer bounds alongside checkbox/focus/selection behavior. Native progress remains outside a button and is not a live announcement. Complete reviewed evidence and recording/openability/date contracts remain unchanged.

## Owner calendar consistency correction — 2026-10-16

Prayer record dates must follow the user's selected Hijri or Gregorian calendar, including the configured Hijri adjustment. Forward both settings through Home and the dedicated prayer screen into the shared panel and use formatDisplayDate, matching the Home header. Derive the displayed date from the supplied tracking dayKey; retain that original key in time datetime and all record writes, including across midnight. No calendar migration, prayer calculation or reviewed content change. Verify Arabic/English, both calendars, adjustment changes and unchanged record ownership; retain local image review before publication.

## Owner statistics interpretation note — 2026-10-16

The owner clarified: leave the existing checkboxes and card labels unchanged. For prayer-location statistics, an unchecked mosque option is to be interpreted as home, without requiring an explicit home confirmation; it must not be interpreted as a missed obligatory prayer. Preserve raw saved records and independent Sunnah/adhkar observations. This note records the rule for statistics work; the current Home/calendar refinement does not change statistical calculations, backfill records or modify controls.

## Owner final Home header and glass polish — 2026-10-16

On narrow phones the full selected calendar date takes priority over the palm and streak counters. A 44px Today’s path button opens the same sheet, which now displays both counts; the date can wrap rather than truncate. Desktop keeps its existing counter arrangement. The small prayer cards retain the approved 20% Home tint, 12px blur and 3.5% maximum highlight. Their card-specific override had reduced the edge to 12% white and removed the shared shallow outer shadow, making an otherwise active backdrop filter read as a flat dark rectangle against the dark upper sky. Restore an 18% quiet edge and the existing Home glass inset/outer shadow, keeping the next-prayer accent edge and all reduced-transparency/high-contrast fallbacks. Do not change the photo scrim, reviewed content, prayer timings or card anatomy.

## Owner balanced Home header — 2026-10-16

Keep the palm and streak counts visible in the Home header. Place the full selected-calendar date on the reading side and group the two indicators on the opposite side, following RTL/LTR direction. The two indicators share one 44px+ Today’s path action, a quiet inset glass pill and accessible count/name; this replaces the phone's palm-only button and the separate desktop counters/action. Strengthen the existing palm vector's stroke at its compact size without changing the icon system. Preserve the existing Today’s path sheet with full counts and status. Allow date wrapping on narrow screens, keep both indicators visible at 320px, and use the normal opaque fallback when transparency is reduced. Do not change the prayer cards or content.

## Owner clearer Home glass across views — 2026-10-16

The owner again requests visible glassmorphism and translucency on Home, on desktop and mobile in every view. Refine the shared Home material only: 16px blur, 135% saturation, a 5.5% maximum directional white sheen, 26% ordinary/24% prayer edges, brighter inset reflection and a shallow 14% shadow. Supersede earlier frost/highlight/edge values; preserve tint hierarchy, photo scrim, one material layer, next-prayer accent, card anatomy and all reading/recording behavior. The owner explicitly confirms: preserve device preference and improve normal glass. Preserve device/application reduced transparency and high-contrast fallbacks. The supplied image resembles the solid fallback, while explicit normal-preference captures show scenery through cards; this resemblance does not establish the user's actual device preference. Local screenshot review still precedes publication.

## Owner next-prayer priority and contextual footers — 2026-10-16

Notch/width continuation: the owner now requests the previously proposed connection effect. Implement paired stationary rounded tips on selected summary/expanded panel, with no connector crossing other columns, pointer interception or nested blur. Cap the centered row at 60rem and use equal tracks with 9.75rem compact minimum, reducing desktop/compact widths consistently. Increase top/inline header and footer inline insets by 2px to 14px; retain 12px header bottom. Preserve full-size time digits, using secondary 12px period labels to fit English without clipping or unequal widths. All existing source/timing/recording/accessibility boundaries and the local image-review-before-push gate remain.

Latest owner correction: make the whole small card clickable through the existing native button, preserve progress outside button semantics and existing future disabled rules, increase header and matching footer insets to 12px, and remove Viewing/معروضة copy. Retain aria-expanded and a quiet inset selected outline. Once next is inside the final 30-minute approach, current's decorative emphasis is zero rather than 50%; next retains its gradual gain. Preserve all readable text, data/content/timing and preferences. A full-card focus outline remains visible. Correct CI's status-row offset by reserving equal minimum status height. The owner requires local images before another push, superseding release authority for this follow-up. A glass tab plus matching panel notch is proposed for the water-drop relationship; connection implementation remains a recommendation pending owner choice.

Release approval: after accepting the completed visual previews, the owner explicitly authorizes applying and pushing all pending changes. Supersede the current Home continuation's local-only holds; preserve all changes and execute the full existing main-branch release authority, fresh release notes/history, hook gates, exact-commit Quality/Pages monitoring and production smoke verification. This release does not authorize unrelated content, state or dependency changes.

Subsequent owner-approved current-to-next surface priority supersedes next-only emphasis: current starts strongest, next grows from 15% to 100% in the final 30 minutes as current softens to 50%. Previous/later cards retain full text/card opacity with quieter borders/reflections. Derive strength from the existing dated prayer timeline and minute clock; no extra polling, pulsing, moving gradient, blur animation or persisted state. At adhan the new current takes full emphasis. Preserve countdown readability and all recording/openability rules. Reduced transparency/high contrast remain opaque without glow; reduced motion retains static minute updates. This is decorative and defines no religious prayer-window boundary. Keep local screenshot review before publication.

Alignment continuation approved by the owner: enlarge the remaining-time footer to the shared 14px step, use tabular numerals and align its text with the time column (Arabic left/English right). Keep a full-width bar underneath rather than compressing it beside the text, sharing 8px header/footer insets. Retain the existing aligned icon/status row and name/time baseline, equal dimensions and next-only strong accent. This supersedes the prior proposal-only status of these alignment recommendations; publication remains local-preview first.

The owner explicitly replaces the earlier uniform small-card Sunnah summaries. Remove Rawatib/Optional text from the overview, accent the next prayer's name/time and label while preserving glass, and group remaining time with its one native interval bar inside its footer. Other cards show saved mosque/home, independently completed adhkar when no location exists, Not recorded for current/past unrecorded prayers, or After {previous prayer} for later prayers. Do not infer missing prayer, home attendance or invented progress. Preserve equal card/footer geometry and natural enlargement.

Use الجمعة/Jumu‘ah instead of الظهر/Dhuhr for the noon overview on Friday, derived from the supplied civil record dayKey. Preserve internal prayer ID, callbacks, route, times and record ownership. This requested display substitution does not authorize rewriting religious source text or treating Dhuhr-specific educational evidence as newly reviewed Friday evidence. Existing expanded evidence/checklists remain unchanged. Preserve device transparency preferences and local preview-before-publication.

## Owner all-card Home glass follow-up — 2026-10-16

The owner requests visible glassmorphism and translucency for prayer and all other Home cards across mobile and desktop. The shared normal material uses an 18% navy tint, 16px/135% frost, a 5.5% directional sheen, 30% white edges and stronger inset reflections; prayer summaries use a 3.5–7% focus-weighted sheen. Reviewed long-text evidence keeps a 28% tint, and optional photographic Wird tiles keep full-opacity artwork with one glass caption. This supersedes earlier standard/reading tint and edge values without changing the page scrim, layout, source content or interaction. All material remains subject to the unchanged 4.5:1 bright-source contrast check and opaque reduced-transparency/high-contrast fallbacks. Review local screenshots before any push.

## Owner-approved Home and audio follow-up — 2026-10-16

The owner selects matching accent edges instead of the hourglass connection, direct Home routine sharing using the existing approved cards, persistent Play all default, consistent audio binary options, removal of the redundant visible expanded zikr title and a left-side desktop Play all indicator. Narrow players retain centered transport and put the indicator below at the left. Preserve manual continuation choice across new plans and reloads. A missing legacy preference defaults true; no playback mode/count or completion rule is changed.

The owner additionally requests visible Home card photos and compressed Cloudflare delivery. Opaque full-height photo captions were concealing the image under reduced transparency: retain solid text captions but expose a 4rem image band. Normal photo captions keep the contrast gradient. Deliver 360/720px AVIF with WebP fallback from versioned R2 URLs on hosted web builds, preserving local/native packaged assets. Allow only the exact existing R2 image origin in CSP. Preserve reviewed approved sharing-card bytes. Original decorative JPEG masters move to design-sources; Reader/Progress reuse the smaller WebP assets. The owner authorizes including the concurrent scrolling prayer summary after verification. Earlier preview-only constraints are superseded by the current explicit apply/release request.

### Owner correction: full-card artwork under reduced transparency

The owner explicitly rejects the partial-photo/opaque-caption split. Supersede the 4rem visible-band decision above: the whole card remains photographic, shaded by a fixed readable gradient with no backdrop filter. Apply this in ordinary, device/app reduced-transparency and Home-glass-off modes. High contrast uses a stronger fixed gradient; forced colors retains native Canvas fallback. Keep decorative artwork independent of the background-glass preference.

## Owner-approved desktop material and audio protection — 2026-10-16

The owner selects persistent Home appearance choices: Glass / Follow device / Solid. Follow device is the legacy default; explicit Glass overrides device and app reduced transparency on Home, while high contrast and forced colors always remain opaque. Decorative card imagery remains independent. The owner selects audio controls lock only: playback continues under a modal cover, short taps cannot unlock, a two-second hold unlocks and Escape provides keyboard recovery. Do not change religious repetition counts or introduce child practice completion.

The owner reports Arabic audio for اللهم اهدني وسددني speaking اللهم باعد بيني وبين خطاياي. Quarantine comprehensive-dua-39-abdullah-muhammad-v1, preserve the same bytes for the correctly matched friday-dua-25, remove the two mismatched owner-preview transcript annotations and rejected variant IDs, and retain approved English coverage. A reviewed replacement is required before restoring Arabic playback. Sacred text and exact assignments remain unchanged.

The owner explicitly approves inclusion of verified concurrent Qibla shortcut edits in this release, superseding their separate chat's earlier no-push instruction.

## Owner local-only automatic path and Home polish — 2026-10-16

The owner requests a local-only follow-up and explicitly approves cross-chat coordination while keeping these edits local. This supersedes earlier release authority for the shared snapshot. From policy-activated days on 2026-10-16 onward, three main zikr groups plus a completed Quran wird earn a regular palm; three distinct mosque prayers upgrade it to filled gold and five add an oasis. Remove chosen mosque targets and checkbox-shaped status indicators from Today's path. Preserve prior award policies and records. The bar continues to mean remaining time, decreasing to zero at adhan with native RTL/LTR direction; move the selected edge 7px below the small card. The requested smoother scroll handoff supersedes the earlier transform-only implementation: use bounded 260ms card/sticky height interpolation without scale or blur, preserving enlarged footer alignment and all reduced-motion rules. Preserve the shared glass material; the scrolled strip owns one frosted translucent ground while child card/header filters are suppressed in that state. Keep all preference and contrast fallbacks. Mark three embedded recitations on the comprehensive-dua-42 Arabic recording; keep the separate 100-count assignment's prescribed count and safe playback fallback. Incompatible one-occurrence timing previews are quarantined, not invented. See phases/AUTOMATIC_PATH_AND_HOME_POLISH_2026_10_16.md.

## Owner authorization to release all pending changes — 2026-10-16

The owner now explicitly instructs “push all changes.” This supersedes the local-only hold for every current pending Home, automatic-path, sourced-reminder, audio-protection/timing, Qibla and accompanying documentation/test change. The coordinating release chat owns one combined verified release: preserve the frozen snapshot, refresh notes/history for changes since the last successful Pages deployment, run the intact tracked hook gates, commit/push main, monitor exact-commit Quality and Pages build/deploy, inspect any failed jobs, and verify the deployed commit plus browser smoke. No force push, hook bypass, relaxed assertions or religious-count/source shortcuts are authorized. Prior local-only reports remain historical evidence; this decision is current authority.

## Independent App and Home appearance — 2026-10-17

The owner now requires genuine App/Home independence: choosing or reselecting App appearance must not write Home's preference. Both Glass/Opaque groups are directly visible in Settings → Appearance. Same as app remains optional; inherited Home resolves to App while explicit Home overrides survive every App change. Glass interface pages reuse the existing current Home scene; reading and playback protection, legacy values, contrast fallbacks and chrome-only blur remain unchanged. See docs/agent/phases/INDEPENDENT_GLASS_CONTROLS_2026_10_17.md.

## Home glass across all layouts — 2026-10-17

The owner rejects the dense Library/interface material shown beside Home and explicitly requests Home's translucency and glassmorphism for all Glass-mode screens, cards and layouts. This supersedes the 88% interface fill, extra 78% scene veil, chrome-only blur and exclusion of reading layouts. Share Home's scene/scrim, 18% ordinary tint, 28% long-reading tint and 16px/135% frost with directional sheen and inset edges; avoid nested blur. Preserve printed Mushaf glyphs/geometry, semantic contrast, independent App/Home choices, Solid/high-contrast/forced-color/unsupported-filter and failed-photo fallbacks. See phases/UNIFIED_HOME_GLASS_2026_10_17.md.

## Owner-approved frosted prayer hierarchy — 2026-10-17

The owner supplies a blue/gold prayer-row reference and approves comfortable horizontal cards that initially show current/next together, then scroll freely. Summary cards use icon tiles/dividers, larger times, temporal status pills and the existing native countdown interval bar; stored record facts remain in the button description and expanded action panel. Narrow rows rotate the overnight cyclic sequence to Isha then following Fajr so the pair can fit initially; wide rows keep ordinary chronological order. Reposition only on prayer/layout changes or keyboard/selected-card reveal, not during manual browsing. Current's pill is static gold with a quiet dot; no pulse or new clock. The earlier identity/time-on-one-row and saved-state-footer presentation rules are superseded. Calculations, record/openability rules, sacred text, outside selected edge and reduced-motion sticky behavior remain. See docs/agent/phases/PRAYER_GLASS_HIERARCHY_2026_10_17.md.

## Calm prayer and overlay separation — 2026-10-17

The owner's screenshot review supersedes the icon divider, bright blue/white summary outlines, next-prayer interval bar and 28% overlay tint. Prayer summaries use quieter boundaries and a text countdown, without vertical dividers or a progress bar. Keep current/next initial visibility, native free scrolling, recorded-state descriptions, full-card targets and stable name/time geometry through collapse. Expanded actions precede supporting evidence on phone; desktop retains separate evidence and tracking columns. Reviewed sources and tracking/calculation behavior are unchanged.

Text-over-text overlays require a denser material than cards: dialogs, menus, listboxes and expanded audio use 80% navy with stationary 28px/135% frost. Ordinary cards and reading tint retain their existing values. Expanded AudioPlayerSurface visually hides its covered main-canvas siblings using a reversible attribute, in addition to inert/aria-hidden, and restores them on collapse. The shared shell scene remains visible; transparent backgrounds cannot reveal duplicate Reader text. Native focus, Escape, touch lock, Solid/high-contrast/forced-color recovery and offline state remain. See docs/agent/phases/CALM_PRAYER_AND_OVERLAY_SEPARATION_2026_10_17.md.

## Frost clarity and compact headers — 2026-10-17

The owner's eight-screenshot review supersedes the earlier 18% ordinary/28% reading material. Shared ordinary cards now use 36% navy and long reading surfaces 48%, with stationary 22px/135% frost; overlays retain 80%/28px. Sticky page headers and the whole Progress tab/date group use 98% navy/28px to obscure passing text. Nested controls borrow outer frost; no blur animation is added. App/Home choices and opaque/high-contrast/forced-color fallbacks remain independent.

Glass palettes set light success ink with matching dark foreground for filled status marks, rather than inheriting light-theme dark green. Home sharing uses explicit on-media ink and a stable button ground. Shared headers omit decorative border/shadow; Settings rows omit separators by default. Reader and standalone-counter desktop titles share their control row (96px Reader hero versus127px before); compact headers retain56px and may grow for wrapped/enlarged text. Remove standalone bottom instruction banners while preserving phone introductory guidance and header keyboard help. Religious text/counts, state and audio ownership remain unchanged. See agent/phases/FROST_CLARITY_COMPACT_HEADERS_2026_10_17.md.

Owner screenshot selection: retain the open scene-backed Masbaha/Salawat canvas without an extra dark reading panel. Frost remains on their controls/menus; compact shared titles and removed bottom banners remain. This specifically supersedes applying long-reading tint to the standalone counter canvas.

Owner frost correction: replace the near-opaque navy header shade with a lighter slate glass (42% tint), soft white sheen and stationary36px/135% frost. Extend Progress's sticky material across the page gutters, add16px lower breathing room and rounded lower corners. This supersedes98% header shade; maintain44px controls, focus scroll clearance, opaque accessibility recovery and the owner-selected open counter canvas. Test foreground contrast and moving-content separation against actual screenshots.

## Compact Progress prayer tracking — 2026-10-18

The owner supersedes the initial input-panel interpretation: Progress must show statistics rather than let users record. Implement concise read-only daily prayer/practice totals, an optional per-prayer breakdown and plain daily-wird records. Remove prayer-entry links and mutation controls from every daily statistics group; retain meaningful period/chart controls. Friday statistics read the cycle associated with the selected date. Preserve Home, normalized persistence, calendar rules, optional-practice independence and historical analytics. See phases/PROGRESS_COMPACT_TRACKING_2026_10_18.md. No commit, push or deployment.

## Combined release authority — 2026-10-18

The owner explicitly requests continuing and pushing all changes. This supersedes local-only publication holds for the pending Home, glass/scroll, prayer, Reader/header/sidebar and read-only Progress work. Preserve intact local hooks, full exact-commit Quality, Pages build/deploy and production smoke verification.

## Shared chrome and explicit mosque recording — 2026-10-18

Owner requests the same sidebar/header look and frost and replaces ambiguous Prayed wording with صليتها في المسجد. Reuse one fixed 32px chrome frost and header tint/sheen, render the scene behind Home navigation, keep mosque-only checks distinct from home records and retain general read-only statistics. Supersedes variable-strength header frost only; no persisted-data or content change. Existing release authority continues.

## Adjacent after-prayer reading action — 2026-10-18, local only

The owner approves the mobile/desktop card concept while requiring existing mode colors, Glass material and responsive contracts. PrayerActionsCard groups each native checkbox with its label at logical start, and places a separate compact Read / قراءة button as a sibling in the after-prayer adhkar row. Reading never toggles completion and remains available for completed records and non-recordable previews. Retain the subsequently approved mosque wording صليتها في المسجد. Remove the standalone full-width CTA.

PrayerMomentPanel retains HomeCard and shared theme/on-media tokens without a new tint, frost or palette. After the owner rejected unused desktop space, the title and checklist use the first logical column; record context fills the upper second column and complete evidence aligns with the checklist below it. This removes a dedicated full-width metadata row and shortens the panel. Record date remains explicit and sunrise gets its own line. A card-width container query at 40rem enables this composition. The reading button immediately follows its intrinsic-width checkbox/label group with an 8px gap instead of being pushed across the column. Below that available measure, evidence is a keyboard-operated disclosure following the checklist. Enlarged text can return to one column. This supersedes the former viewport-768px two-column arrangement and always-visible narrow evidence, preserving source wording, dates, tracking fields, future restrictions, offline behavior and shared fallbacks. Scoped checkbox styling removes decorative glow while retaining visible keyboard focus. No publication is authorized.

Owner alignment follow-up: Fajr sunrise moves directly beneath the prayer title in the same text column, with identical logical text edges in RTL/LTR. The record date remains over the evidence column at wide card widths. Read has a 112px minimum width with the same 44px minimum height and 8px label gap; labels wrap naturally on narrow/enlarged layouts. Existing modes, material and tracking remain.

## Prayer evidence alignment and secondary record context — 2026-10-18, local only

The owner requests removing the visible record line, aligning virtue with the title and keeping its citation inline. Move the same explicit time/dayKey/date label into the existing information sheet; no date assignment or calculation change. On wide cards, align the evidence heading at the prayer title top edge and span its column alongside the title/checklist. Fajr sunrise remains directly beneath its title. Append the unchanged source as a smaller inline span after the complete quotation; allow natural wrapping when the final line has insufficient room, never truncate or alter devotional text. Keep the established narrow disclosure, reading button, semantic colors, Glass/fallbacks and keyboard targets. This supersedes the earlier upper evidence-column record line. No push.

Owner typography/alignment follow-up — 2026-10-18: prayer and virtue headings share the existing 17px title step and normal line height. The attribution increases from 12px to 13px and uses the same line metrics and 4px heading gap as Fajr sunrise. Both columns therefore align their heading and secondary text rows with matching logical edges in RTL/LTR. The source remains inline; no religious wording, theme, glass or responsive breakpoint changes. Local only.

## 2026-10-18 — Preserve prominent temporal charts in Progress

Owner correction: line charts are relevant for change over time and must remain prominent; add charting where useful while retaining meaningful comparisons. Apply locally. A large selectable remembrance line replaces the repeated miniature routine plots, preserving every routine series; add a prayer line for each independent practice and selectable prayer. Keep categorical bars and strongest/attention summaries because they answer which practice needs attention. Explain axes, denominators, complete days and partial buckets; show dated values without large dropdowns or in-page numeric tables. No persistence/content changes or publication. See phases/PROGRESS_TIME_SERIES_2026_10_18.md.

## 2026-10-18 — Apply all remaining Progress recommendations, locally

Owner approves concise mobile writing, direct chart interaction, fair elapsed-period comparisons and new individual-zikr tracking. Preserve prominent line charts and useful categorical comparisons. Use native disclosures for detail, tap/keyboard date exploration, equal complete-day comparison windows, and additive observed-day item history with deterministic normalization/merge and private-data ownership. No legacy backfill, religious-content interpretation or publication. See phases/PROGRESS_REFINEMENTS_2026_10_18.md.

## 2026-10-18 — Full Home reminder readings, authorized R2 content upload

The owner selects Reading flow and requests full authentic text for all rotating content, with ellipsis/expansion beyond four rendered lines and an independently expandable brief meaning. The owner explicitly asks to review and make all 185 older fallback entries usable. Source comparison yields 165 verified-reading mappings and 20 authenticated alternatives where old routes, promises or attribution cannot safely be retained. Preserve canonical collection text, counts, IDs and persistence. Record alternatives and their reasons; clear the old benefit/target on an alternative Home card. Keep meanings, Quran translations, editorial guidance and Companion attribution distinct. Preserve local reviewable sources.

The owner's subsequent instruction, “we can upload content to R2. you can do that to avoide hitting the ceiling,” explicitly authorizes publishing the immutable content package. Upload to the existing Azkar bucket, pin its URL/size/checksum in a small manifest and retain verified bytes for offline Home reading. The binary is excluded from site output. Preserve core service-worker installation independently of R2 availability. Existing wa-zaker.com/Pages CORS origins are retained; add only the local verification origin 4897. The bucket currently has no attached custom domain; use its existing public endpoint without DNS changes. Application changes remain local; no commit, push or application deployment in this phase.

## 2026-10-18 — Consistent devotional footer and complete labels, local only

The owner requests footer consistency across all azkar including Masbaha and Salawat, with text-hugging desktop/mobile layouts. Reuse shared footer/action components; replace equal-width clipped tool cells with content-sized controls and balanced compact reflow. Preserve screen-specific actions, sacred content, counts, persistence and focus recovery. Keep all changes local; no commit, push or deployment. See phases/DEVOTIONAL_FOOTER_TEXT_FIT_2026_10_18.md.

### Owner correction — single tool row and no counting guidance

The owner explicitly requires tools to stay on one row and the tap-to-count information to be removed globally. Use content-sized labels on wide footers and consistent named icon controls on compact footers. Remove first-use instructions and hand/reopen controls from Reader, Masbaha and Salawat, including their unused component/hook. Preserve header keyboard help and counting behavior. This supersedes the initial wrapped/two-column implementation. Local only.

## 2026-10-18 — Seamless headers, unhighlighted text and app discovery

The owner explicitly requests local application only and prohibits pushing. Remove the Reader text-area pointer highlight; verify Home Glass across independent App/Home choices. Resting page headers blend into their content canvas; existing scroll thresholds enable protected shared frost only when content passes underneath. This supersedes always-frosted resting page headers while preserving stationary navigation and accessibility fallbacks. Include https://wa-zaker.com/ in native image captions and quick-pack download text while preserving approved artwork and reviewed devotional wording. See phases/SEAMLESS_HEADERS_AND_CARD_LINKS_2026_10_18.md. No commit, push or deployment.

## 2026-10-18 — Stationary Library photograph

Owner requests local application of an unchanged image-backed header with content scrolling below it and no frost. Apply to the pictured Azkar Library first: bounded list viewport, stationary transparent header, native short-height control recovery. Other headers retain existing contracts. No commit, push or deployment; preserve unrelated pending work.

## 2026-10-18 — Session gaps and direct hadith meanings, local only

The owner requests implementing the remaining session-review gaps and explicitly rejects distracting app/methodological caveats inside brief meanings. Add a visible website footer outside supplied card artwork, precise bilingual citation metadata for verified originals, and move editorial cautions to reference evidence. Preserve original narration, counts, timing and identities. Do not turn a Home alternative into evidence for its original collection item. Keep physical-device, human assistive-technology and independent source acceptance distinct from automated results. Application publication remains withheld; the revised immutable reminder content uses the existing authorized R2 workflow.

## 2026-10-18 — Combined release .4 authorization

The owner explicitly authorizes verifying all pending hadith/rotating reminder content on Cloudflare R2, pushing all changes and completing deployment with intact quality gates. This supersedes earlier local-only holds. The header chat owns integration, release notes, commit/push, exact-commit CI/Pages and production verification; other sessions freeze edits. See phases/COMBINED_RELEASE_2026_10_18_4.md.

## Mobile Reader surface repair and combined release — 2026-10-18

The owner requests fixing the marked mobile progress area, checking similar issues and pushing all changes. Apply one compact Reader material across title/progress/body and visible muted progress tracks in the shared compact counters. Preserve pending approved changes and complete the intact release cycle. Reuse valid prior checks, run only necessary affected regressions and required release gates. This publication instruction supersedes pending local-only holds. See phases/MOBILE_READER_SURFACE_2026_10_18.md.

## Mushaf clarity, remaining source comparison and timed CI — 2026-10-18

Owner requests a fresh review of the remaining 20 original collection identities before expansion, timing-based CI shard balancing preserving all 2,098 existing cases/projects, protected Mushaf glosses and explicit Glass-mode identification in appearance controls. Plan: three bounded scopes with separate commits; no new planning gate. Complete source comparison and document unresolved scholarly decisions without changing reviewed religious content. Separate page color from material, reuse the approved dense overlay treatment and retain all release gates. Standing direct-main release authority applies. See phases/MUSHAF_CLARITY_SOURCE_REVIEW_CI_2026_10_18.md and BROWSER_SCHEDULING.md.

Owner clarification: check grading disagreements against Dorar and retain the resource already shown within the card. Treat a documented named scholarly view as attributed evidence, not a blanket blocker merely because another scholar differs. Separate concrete wording/citation/narrator mismatches from grading disagreement. All 20 entries receive a Dorar follow-up; reviewed devotional wording remains unchanged in this release.

## Home width parity — 2026-10-18

Owner requests expanding Home to match Azkar's responsive grid width, margins and padding. Reuse max-w-7xl and px-page across Home's three aligned frames, remove its narrower CSS cap and redundant desktop inset, preserve card breakpoints and mobile scrolling. Extend existing alignment cases with actual Library geometry; retain every existing browser case. Include this follow-up in the authorized release and supersede the running older-commit CI.

## Complete Benefits hadith narrations — 2026-10-18

Owner explicitly requests full hadith text in the pictured Benefits cards, applied locally and coordinated with other sessions. Replace all 21 reward summaries with complete selected matn and bilingual meaning, preserving citations, derived benefits and stable IDs. Prepare externally during release freeze and integrate after coordination; no commit, push or publication. See phases/BENEFITS_FULL_HADITH_2026_10_18.md.

## Final refinements and combined release — 2026-10-18

The owner explicitly instructs: apply recommendations, push all changes, and ensure proper testing and deployment. This supersedes the pending Benefits and stable prayer-scroll publication holds. Include the final documentation reconciliation, fresh bilingual release notes/history and all pending approved application/test/content evidence. Use the intact local hook and exact-commit Quality/Pages gates, then production smoke. The separate eight original collection corrections remain subject to content review; this release does not reinterpret reviewed sacred content. See phases/FINAL_PENDING_RELEASE_2026_10_18.md.

## Home frost/motion and Android developer preparation — 2026-10-19

The owner rejects the dark backing behind Home header/prayer cards while scrolling and requests smooth, accurate motion. Supersede the 88% shared ground/stacked header tint with one 60% on-media surface, existing stationary 32px frost and restrained sheen. Synchronize the expansion value to the shared 220ms standard transition with no initial hold, coordinating footer/countdown fades within the same duration. Preserve independent appearance, opacity fallbacks, stable text/flow, interaction holds and reduced motion. Also inspect/rebuild the existing Capacitor Android host and prepare a developer handoff: shared screens/domain logic, current native permissions/reminders/widgets/export and the explicit remaining persistent native-file storage/device/signing/Play work. No destructive storage migration or religious-content interpretation. See phases/FROST_MOTION_ANDROID_HANDOFF_2026_10_19.md.

Owner follow-up: website caching must remain; recommend separate native-file storage through a platform adapter for the Android developer. The owner's latest explicit instruction is to complete local work and return before pushing. This supersedes standing release authority for this phase: no push or deployment pending owner review.

## Sharing steps, trustworthy additions and explicit menus — 2026-10-19

The owner requests implementation of a clean multi-step sharing form with visible steps, Previous/Next controls and live preview, and asks that dropdowns unmistakably look like menus rather than pill icons. Apply the existing app design system and export artwork, shared step navigation, labelled rectangular dropdown fields, complete continuation-card selection, explicit capability recovery and preserved choices. Skip inapplicable steps.

Expose existing source-compared English meanings omitted by the Home/Quran Benefits sharing adapters; audit canonical translation coverage and constrain presets/additions to actual renderer-eligible content, with partial coverage descriptions. No new religious content, interpretation or dependency is required. Preserve data, offline reading and exact complete exports. See phases/SHARING_STEPS_AND_AVAILABILITY_2026_10_19.md. This is a new sharing phase under the repository's standing release authority; older isolated draft worktrees are outside its scope.

The owner's subsequent follow-up prioritizes minimizing scrolling and asks for research-backed input selection. Use compact primary dropdown fields, visible small theme choices and native independent checkboxes in optional disclosures; remove repeated help, oversized theme samples and the separate final review block. Verify measured common-phone bounds as well as enlarged/narrow recovery. Do not claim that removing all scrolling is possible without compromising enlarged text or complete readable content.

The owner supplied an English preview with inward arrows spread across the panel. Keep the card navigation grouped beside its preview, explicitly resolve arrows from the dialog language and verify both pointer and keyboard movement for generated and approved cards. Reserve room so the complete controls remain visible above the footer.

## Sharing geometry and Quran wird adaptation — 2026-10-19

Owner supplies phone screenshots of unnecessary preview whitespace and asks for explicit expand/collapse, modern progress, full-width content/language dropdowns and responsive refinement. Apply intrinsic preview sizing, compact spacing and an accessible native step-progress indicator. Also improve the Quran wird overview on tablets/desktops while preserving its phone layout. The owner asks for a Progress review and good plan for unified date ranges/custom metrics; document that separately for review before the broader implementation. Standing release authority applies to the bounded sharing/wird changes.

Owner correction: combine the duplicate progress bar/count and numbered steps into one connected numbered stepper. Keep editable stages, accessible position labels and aria-current; remove the separate bar/count.

Owner explicitly approves one image-first flow: final-step Include text with image and exact caption preview, secondary Copy text, and Copy reading link only for a meaningful reading/collection. Remove ordinary Text/Link modes. Preserve manual clipboard recovery and text saving; approved artwork captions use existing title/link metadata, never invented transcription.

## Owner publication hold and single-line action follow-up

The owner explicitly requires confirmation before any further push. This supersedes standing release authority for all pending changes: do not push until the owner confirms the concrete reviewed result. Replace the cramped cards-to-share row with one full-width labelled select and give image-copy its own wide footer row on phones; ordinary labels stay one line without truncation or smaller text. Enlarged text retains accessible reflow. Quran wird layout is implemented locally; Progress remains the separate documented proposal only.

## Compact Quran wird planning — 2026-10-19

The owner explicitly approves all recommendations following the six-card screenshot: four Reading plan choices, a subordinate Hijri/Gregorian/custom-duration schedule, selected-only fields/help, searchable Juz/Surah choices, numeric page/day controls, one compact live summary and explicit Save/Cancel. Replace the section-scope button row with a labelled select; retain compact duration shortcuts. Reuse select primitives and preserve canonical plan kinds, adaptive calculations, day boundaries, saved progress, offline behavior and normalization. This supersedes Phase 72 presentation only. No extra wizard, dependency, religious-content or persisted-schema change. Keep all work local under the current publication hold. See phases/WIRD_COMPACT_PLAN_FORM_2026_10_19.md.

## Sharing board adaptation — 2026-10-19

The owner approves the reviewed combination of board 2 desktop proportions and board 1 control grouping: balance settings and actual preview, use container-width reflow and a compact expandable phone preview, keep one stepper and add an explicit optional Design skip that preserves the current choices. Label artwork as supported approved/custom image designs; rename Interactive studio to Custom design to avoid implying a hosted experience. Remove redundant approved-card pagination dots. Show atomic visible copy/download/share-handoff feedback and clear it when moving stages. Source continues to mean reference/citation, distinct from Arabic text, meaning and label language. No new hosted link permissions/expiry, embeds, interactive mode, alternate output style, decorative phone frame or celebration page. Preserve exact images/captions/reading links, all source content and persistence. Latest publication hold remains. See phases/SHARING_BOARD_ADAPTATION_2026_10_19.md.

Owner visual clarification: both supplied boards govern the complete look and feel, including the illustrated choice icons, header, buttons and panels. Apply the existing icon family and theme materials, retaining supported image-first behavior and actual exported images. Illustrate the two artwork choices with document/brush icons and descriptions; keep menu chevrons clear alongside globe/translation icons. Preserve all reading content and explicit publication hold. At enlarged text, keep device-share recovery in the Share settings so the action footer remains reachable.

Owner stepper follow-up: enlarge the 1/2/3 circles to 2rem and color the same connected indicator as stages change. Completed lines fill fully, current outgoing lines fill halfway, upcoming lines remain neutral, and RTL uses the correct fill origin. Keep circle/label/connector clearance derived from one size token, 44px minimum action targets, responsive wrapping, and compact outer padding. Preserve the single indicator and existing focus/state semantics.

## Combined publication authorization — 2026-10-20

The owner's subsequent "push all changes" instruction explicitly confirms publication of all pending changes and supersedes the sharing-board and compact-wird publication holds above. Preserve the separate Progress proposal as documentation only. Verify the pending sharing and Quran planning work, refresh and archive the newest-only bilingual release notes, commit and push to main through the intact hook, then monitor exact-commit Quality, Pages build/deploy and production smoke. Record results in the combined release report; do not infer deployment from a successful push.

## Performance, stability and header review — 2026-10-20

The owner asks for performance/stability enhancements, review of Progress improvements and correct content behind header backgrounds during upward scrolling. Diagnose and repair demonstrated defects without a planning gate. Stabilize Progress date/empty-record identities, retain record/clock invalidation and use an opaque base controls surface when frost is unavailable; supported Glass, 8px/2px hysteresis and stationary Library behavior stay unchanged. Shared select options use 48px targets matching compact form fields. Keep the larger Progress composition/custom-range/preferences proposal separate from this bounded repair. Continue the authorized release; exact-commit CI findings require remediation without reducing assertions, timeouts or inventory.

The owner clarifies that the overlap happens mostly in Progress, then explicitly requests continuing fixes/performance locally without pushing while other changes are in progress. This supersedes publication authority for further work: no new push or deployment trigger. Reproduced title/tab overlap at 320×480 with 200% text during independent controls scrolling. The always-transparent inner Glass header policy needs a narrow exception: use the existing opaque on-media surface only while its own controls scroll, with the existing 8px/2px thresholds and no second blur. Keep outer frost and the 60% viewport cap. Preserve concurrent work; do not include unrelated changes in this phase.

Owner correction after reviewing images: the background color must not change or darken while scrolling; stronger frost is allowed. This explicitly supersedes the opaque inner-title repair above for supported Glass. Preserve the existing visible canvas with transparent Progress chrome at rest and during record/filter scrolling. Use stationary frost at each independently scrolling boundary when needed, rather than a dark fill; retain solid/accessibility/unsupported-filter fallbacks, original thresholds and keyboard clearance. Keep all work local. The broader Progress layout/date-range proposal is still unimplemented; answer that status explicitly rather than treating a status question as approval to implement it.

The owner's next message explicitly authorizes implementing the focused Progress layout and date-range redesign with meaningful, accessible analytics, charts and smart tables. This supersedes the proposal-only disposition above. Follow phases/PROGRESS_FOCUSED_DASHBOARD_2026_10_20.md: shared validated ranges including Custom, independent overview metrics, one selected trend and progressively disclosed exact comparisons/records. Preserve civil/devotional date semantics, known-versus-unavailable history, offline data and all quality assertions. Keep preferences visit-local and all changes uncommitted/unpushed during the owner's publication hold.

## Footer labels, sharing geometry and control feedback — 2026-10-20

Owner requests larger targets plus icons-only/icons-with-text settings, consistent sharing actions, removal of redundant Back, non-overlapping phone previews and an app-wide microinteraction review. Default devotional tools to labels, with 52px minimum targets and a normalized/synchronized readerToolLabels preference in Reading settings; compact labels may sit below icons and enlarged text may reflow. This supersedes automatic compact label hiding. Keep previews in normal flow on single-column layouts; only wide two-column forms retain sticky preview. Final exports use three named equal-height actions and the persistent stepper for earlier stages; no unavailable first-step Previous. Share entry controls use the compact press token; keyboard activation and range/selection engagement share finite feedback, with still OS/app reduced motion. The owner's English-reader follow-up adds a visit-local button replacing Arabic with existing English meaning and back, preserving item/count and original payloads. No new content or database schema. All changes local: no commit/push/deployment.

## Local reliability and performance — 2026-10-20

The owner explicitly requests applying all five review recommendations locally. Protect the only saved snapshot during failed preference recovery; reuse exact Quran glyph preparation within each cancelled/replaced export generation; retain immediate single-key counter persistence while reusing only immutable unchanged normalized fields; reuse boot normalization only while exact stored bytes and devotional day agree; group historical daily-path inputs and judge each garden day once without changing historic policy or recording semantics. No storage migration, runtime dependency, reviewed-content change, commit, push or deployment. Measure actual work and preserve concurrent Progress, reading and sharing changes. See phases/LOCAL_RELIABILITY_PERFORMANCE_2026_10_20.md.

## Remembered English reading and live footer preview — 2026-10-20

Owner approves all follow-up recommendations and requests further animation/microinteraction polish: remember main English meaning on this device, keep its action reachable outside scrolling text, and preview footer styles in Reading settings. readerMeaningOnly is a normalized device-only preference, omitted and forbidden from remote snapshots; account merges preserve the local value. This supersedes the prior visit-local-only language decision. A stationary toolbar uses the existing language action, reserved label geometry, existing translations and unchanged count/selection/Mushaf ownership. The readonly example reuses actual action anatomy/styles. Refine finite shared color/press feedback, cancellation and semantic disabled/reduced-motion behavior without adding ambient effects. Short ordinary Reader windows may scroll natively to recover all enlarged controls. Preserve concurrent Progress work. The owner's latest instruction explicitly reserves pushing for themselves: no commit, push or deployment.

## App-matched Progress dropdowns — 2026-10-20

The owner requests polished, robust dropdowns consistent with the application and reiterates local-only continuation. Replace the new generic Progress selectors with the existing shared Select primitives, preserving metric/range meaning, keyboard control and reversible Custom date drafts. Use full wrapping labels, logical RTL alignment, selected indicators, app tokens and viewport-constrained portalled menus. Preserve all concurrent edits; no commit, push or deployment.

## Focused chart controls and honest flat trends — 2026-10-20

The owner supplies screenshots rejecting the prayer chart's two button clusters and stretched, space-heavy line. Replace the nine always-visible choices with two app-matched fields (Practice and Prayer, All prayers by default); use one Routine selector for routine detail. Retain existing series and exact export/inspection semantics. Compact flat series and explain their unchanged values without inventing variation. Markers stay circular in screen space, the plot keeps its zero-based scale and missing-data gaps, and only exact equal rates/counts qualify for the steady-value summary. Keep focus on the selected control when practice changes. This supersedes the prior always-visible series-button presentation and large empty flat-plot treatment. Local only; no commit or push.

## Purposeful animation and next-prayer seconds — 2026-10-20

The owner approves the reference's small progress ring and requests one-line mobile digits without “left”. They welcome beautiful, functional animation and microinteractions as a default product quality, with the existing Reduce Motion setting and OS preference providing a calmer alternative. This supersedes the earlier prayer-summary no-progress-indicator restriction for the small interval ring and a blanket interpretation that recurring functional updates are disallowed. Actual data-driven progress may use short finite transitions while visible; hidden/offscreen work pauses. Decorative loops, flashing, sacred-text distraction, layout/blur interpolation and expensive screen-wide updates remain prohibited. Keep all quality gates, prayer calculation/record/persistence contracts, and no new dependencies. Implement an isolated next-card seconds clock, stable localized digits, actual dated interval arc and immediate still updates with reduced motion. Local application only; no commit/push/deployment. See phases/PRAYER_SECONDS_AND_PURPOSEFUL_MOTION_2026_10_20.md.

## Single-line mobile Progress controls and language-directed charts — 2026-10-20

The owner rejects two-line button/dropdown values and explicitly requires Arabic charts/diagrams to progress right to left, English left to right. This supersedes the earlier left-to-right-in-both-languages time-series decision. Preserve ascending source records, exact counts, exports, Home/End chronological endpoints and semantic DOM order; mirror time coordinates, date labels, pointer hit testing, the range control and physical Left/Right navigation together. Adjacent progress/partition bars use the application language direction. Stack labelled fields and actions at full available width on phones, omit redundant leading icons there and use concise localized values while keeping full definitions in nearby prose. Do not shrink text or truncate values to satisfy the one-line preference. The owner also authorizes coordination with existing sessions to avoid duplicated work; Progress remains owned here, shared popup protection and prayer seconds stay with their existing sessions. No commit or push.

## Prayer-card restoration after native browsing focus — 2026-10-20

The owner explicitly approves repairing the independently reproduced WebKit prayer-card scrolling failure locally. Native horizontal-list focus is browsing context, not an active prayer control: keep keyboard focusability and native scrolling, but hold card geometry only for actual focused prayer buttons or open details. Reconcile on closing against the current scroll position; release when focus leaves a prayer button, including when it enters the browsing region. Preserve 96px/8px hysteresis, all existing assertions and the approved seconds/motion work. No timer, synthetic scroll/focus movement, commit, push or deployment. See phases/PRAYER_SECONDS_AND_PURPOSEFUL_MOTION_2026_10_20.md and its report.

## Local motion/control audit — 2026-10-20

The owner asks whether motion and microinteraction practices cover all controls/content, requests recommendations and instructs local application. Retain the positive purposeful-motion policy and existing reading/state contracts. Complete keyboard/pointer cancellation and existing Home icon-cue parity, still OS/app reduced-motion recovery, stationary routine photos and immediate native-slider engagement. No new dependency, content/state change, commit, push or deployment. Existing broad shared coverage does not establish exhaustive control-state or physical-device acceptance. See phases/MOTION_CONTROL_POLISH_2026_10_20.md for scope, evidence and prioritized follow-up.

## 2026-10-20 — Final Progress/Mushaf polish and publish all changes

The owner approves the final recommendations and requests pushing all changes, superseding the coordinated publication hold. This chat owns integration and exact-commit release verification. Preserve purposeful default animation, with quieter behavior only when app/OS Reduce Motion requests it. Selected dates precede secondary period/calendar settings. Exact Records gets a stable stronger reading tint within existing Glass, and compact date headers reclaim spacing while retaining enlarged text and 48px Close. Keep matched complete-day comparisons explicit. Both Mushaf hosts offer a remembered device-only colour-swipe switch and reversible gesture guide; explicit colours and ordinary scrolling remain available. Existing visible recovery handles, independent meanings, task-based overlays, old-paper loading retention and latest-request cancellation stay intact. Physical-device/assistive-technology checks remain unverified and are not inferred from browser evidence.

## 2026-10-23 — Android Kahf and Baqarah audio authorization

The owner authorizes distributing and caching the existing Muhammad Al-Shara recordings for Surah Al-Kahf and Surah Al-Baqarah in the Android app. Android playback, offline download, readiness checks and file export may include these two reviewed variants. Preserve the existing checksums, hosted paths, reviewed Quran text and native HTTP boundary; no recording bytes or religious content changes are authorized.

## 2026-10-21 — Counter footer and longer menu previews

The owner requests repairing the Masbaha footer and checking Salawat, including longer, more uniform zikr menu labels, and asks whether a full release is needed. This is a focused patch using the existing footer preference and protected dropdown primitives. Restore the missing Benefit label marker in both hosts; display existing full localized text for abbreviations with responsive two-line previews rather than authoring religious text or imposing a character budget. Preserve named short titles, counts and concise closed triggers. Reflow the paired fields and retain native scroll recovery at enlarged text; menus remain keyboard accessible and collision-height bounded. All normal local/exact-commit CI/Pages/production gates still apply to publishing; no major redesign or dependency is needed.

## 2026-11-01 — Reliable first use and calm controls

The owner reports repeated update failures on wa-zaker.com and requests first-use permission guidance, default-selected prayer/main-routine/Friday/pre-Fajr reminders, daily dua reading restart and a quieter palm dialog plus Home-inspired pill consistency. Preserve explicit existing reminder choices and all history/saved content. Browser permission remains reader/device-controlled; first-use setup is optional and ordinary saving works without it. Apply the daily reading reset to Comprehensive duas, retaining same-day resumption, situational collections and weekly Al-Kahf. Growth rules become one initially closed disclosure; shared pill paint preserves tabs/radios, keyboard/focus/contrast and reduced motion. No server push service, religious wording or new dependency is authorized by this implementation. Standing release authority and intact exact-commit gates remain. See phases/RELIABLE_FIRST_USE_AND_CALM_CONTROLS_2026_11_01.md.

Owner continuation supersedes the preceding Comprehensive-only scope: “restart all daily,” with the explicit exception “Keep Al-Kahf’s weekly reset.” All other zikr/dua tallies, partial counts and collection-reader positions restart daily, including travel/illness; recorded history, saved items, bookmarks and the main Mushaf position are preserved. The owner also requests a more appealing Library Search and filters disclosure. Use a readable wrapping context chip, one label/icon/chevron, native disclosure interaction and existing theme/focus/target/reflow contracts; preserve its controls and filter values.

The owner further requests accurate cross-device display of “تذكير لك الآن,” with accessibility, visual/UX quality, maintainability and performance. Preserve reviewed content and contextual timing, repair confirmed transient-load/reflow issues and add three-engine responsive/source/meaning/refresh evidence. The existing standing publication authority supersedes the older local-only reminder phase hold.

The owner's subsequent interaction review requests consistent feedback by control type and smooth, well-tested Home animation. Retain the shared press/release, icon cues, native values, finite transitions and both still alternatives. Shared icon-sized Button and sheet/modal/drawer Close actions join the existing compact icon recipe; no per-control listener/timer or competing motion system. Verify actual Home transitions, repeated action/cancellation, pointer/keyboard and disabled/reduced-motion behavior across engines. See phases/INTERACTION_REVIEW_2026_11_01.md.

The owner requests faster testing and current quality guidance without conflicts. Add explicit Home/reminders focus groups and refresh scheduling weights from all nine reports of the last successful deployed Quality commit, keeping retry costs and refusing incomplete/failed/duplicate/missing-project data. Preserve every assertion, project, coverage threshold, budget and exact-commit release gate; update the current behavior-to-test mapping. Stop an in-progress final check before changing its inputs, then freeze the complete tree for one final valid pass. See phases/TEST_EXECUTION_REFRESH_2026_11_01.md and its report.

## 2026-11-01 — Readiness, data safety and seamless headers

The owner approves applying the reviewed recommendations and searching for header backgrounds like the expanded-listening screenshot. Extend existing reminder test/permission/location controls and backup/sync/download boundaries with truthful independent status. Add coarse privacy-safe screen attribution and measured startup evidence before speculative cache changes. Make non-overlapping audio and Glass sheet headers share their owning surface; retain sticky/portalled text occlusion and all accessibility fallbacks. Preserve the existing Home primary action/focus-stable reminder and collect human comprehension acceptance. Maintain one active phase pointer and separate CI retry investigation from product defects. Real-phone, TalkBack/VoiceOver and closed-app delivery require actual device evidence and cannot be inferred from automation. Existing release authority and complete gates apply. See phases/READINESS_SAFETY_SURFACES_2026_11_01.md.

## 2026-11-02 — Audio improvements and pre-release review

The owner requests applying all pending recommendations and identifying remaining improvements before release. Implement the agreed fixed-label المتابعة التلقائية switch, repetition clarity, optional queue, device-only validated paused resume and sleep timer using existing media/persistence/component boundaries. Preserve original devotional content, prescribed repetition and ritual-round completion rules, offline reading/downloads and complete release gates. The implementation stays local for the pre-release assessment; no new publication is part of this phase. Actual phone/assistive-technology acceptance remains outstanding and cannot be substituted with browser emulation. See phases/AUDIO_CLARITY_CONTINUITY_2026_11_02.md.

## 2026-11-02 — Prayer-inspired cards and modal filters

The owner requests consistent prayer-inspired Progress/app cards, controls and pills, and clarifies that the duplicated controls refer to date/filter actions. Keep one Progress header date opener and passive selected context at every width; move date controls to the shared modal rather than pushing content down. Keep the independent metric-customization action visibly labelled and visually distinct. Use the prayer pills/icons for pronounced gloss, quieter card borders/inset edges and existing Glass reflections. Compact Library search/groups use a shared sheet with reflowing choices and retained screen-owned values; wider controls stay exposed. Correct shared protected-menu stacking above the modal scrim. This supersedes the prior adjacent wide date/tabs and phone native in-flow filter disclosure. Preserve the pending local audio work, all calculations/content/persistence and standard release gates; publication remains pending pre-release review.

The owner rejects the still-boxy Progress metrics and requests rounder edges plus images before implementation. Generate Arabic light and English Glass reference images first; then follow their centred card hierarchy and existing 1.75rem large-card radius, retaining actual product strings/data, one full-card keyboard action, matching rounded focus outline and natural enlarged-text reflow. The illustrations are design references, not shipped bitmap controls or evidence of accessibility compliance.

The owner then selects the generated English dark Glass image as the design reference. Apply its independent rounded card silhouette and centred icon/value hierarchy, remove the redundant outer overview frame, and reuse the denser existing exact-records tint for Glass card legibility. Keep actual semantics, content, typography, scene selection and single-header-date/opaque-sticky contracts.

The owner requests sleeker icons following Untitled UI. Reuse the already-installed official package through icons.ts and remove custom prayer-rug/beads/mosque glyphs from Progress's metric mapping. Use consistent 24px/native 2px round line icons, preserving labels, decorative semantics, metric identity and target geometry. No new dependency or global icon-system replacement.

## 2026-11-02 — Smooth navigation and Month default

The owner rejects abrupt Collections/Saved and Quran/Library arrivals and requests smoother performant transitions. Repair demonstrated loading/motion competition with one bounded owner, preserve purposeful motion and both still preferences, and keep navigation/focus/content/offline contracts. Month becomes the default for every unqualified Progress entry including primary navigation; this explicitly supersedes the rolling-range default above. Explicit period links remain authoritative. Review and recommend a clearer Progress arrangement and Mushaf improvements; broader redesign remains a recommendation until selected. Preserve the current publication hold and pending local work.

The owner subsequently approves compact metric spacing, hover repair, consistent wide calendar/routine panels and Quran overview card/alignment improvements. Remove repeated tracking/faith disclaimers from screens while retaining accurate status, calculations and reviewed content. Quran overview loses its title Back/Continue-arrow glyph; ordinary shared title Back hides only with an actual rail/sidebar, while compact/immersive/nested recovery remains. The owner supplies the current Settings grouping as the positive visual anchor and requests a complete consistent hover/press/focus/selection/loading/cancellation/reduced-motion plan. These are documented in OWNER_DESIGN_BRIEF_2026_11_02.md and the current MOTION_SYSTEM matrix. The owner explicitly rejects moving Library filters beside Search: keep the full-width Search field above filters. All comments, references and implementation/recommendation boundaries must stay traceable. No publication is authorized.

The owner then reports a split/truncated weekday in the Quran overview week card and requests layout polish. Remove fixed label-width/empty-icon waste; preserve full weekday wording, Saturday-first order and factual reading data. Use compact wide tiles and naturally reflowed narrow/enlarged rows, with no passive-card hover affordance. Record the sixth owner reference and verify label line boxes and overflow across engines.

## 2026-11-02 — Consolidation-only planning gate

Owner explicitly stops further app implementation and requests a complete recent-comment checklist before judging the changes. Preserve local drafts; do not commit or publish. Consolidate stronger eased hover/icon/toggle feedback, faint-to-strong outlines, spacing/form/menu consistency, metric/plan modals, audio control polish, Quran imagery placement, Mushaf header/juz alignment with fidelity-preserving spacing review, ayah/translation Quran typography/no extra rules/sticky chrome/full per-verse sharing, and the recurring “تذكير لك الآن” loading failure. The reminder failure is high priority but its cause is not established. See CONSOLIDATED_REVIEW_CHECKLIST_2026_11_02.md; app changes remain gated on owner review.

## 2026-11-02 — All checklist implementation approved

Owner says to begin implementing all consolidated requirements/fixes. This lifts the consolidation-only implementation gate and approves the proposed scoped methods while retaining the separate local publication hold, content/fidelity contracts and complete quality gates. Follow phases/CONSOLIDATED_IMPLEMENTATION_2026_11_02.md sequentially; physical acceptance is not inferred from browser tests.

## 2026-11-02 — Reading symmetry and recorded-page visuals

During implementation the owner requests removing visible keyboard instructions/help that disrupt symmetry, stronger consistent segmented-pill hover, useful chart content in the empty plan/routine-column areas, and corresponding design-system updates. Retain keyboard help in More, use a shared read-only recorded-page distribution with actual elapsed dates, and preserve content/data/quiet reading contracts. Reference screenshots are preserved with the owner evidence.

The owner rejects the new mini-chart/heatmap clarity and the Library descriptive subtitle. Improve explicit units/totals/weekday-date labels, empty zero baselines, compact calendar cells with month context outside and a naturally sized inspector. Preserve exact values, fixed bands, keyboard and selected-day semantics. Remove the redundant subtitle in both languages.

The owner also requests stretching the recorded-page plot/panel to align its lower edge with the neighboring wide summary card. Use flexible plot height in the paired composition and compact natural height when stacked; keep selected-date inspectors content-sized. Preserve actual counts and no synthetic filling data.

## 2026-11-02 — Evidence-led final-touch implementation

After the testing-only recommendations report, the owner authorizes applying the recommendations, improving quality, updating tests/contracts and increasing useful animation, microinteractions and hover feedback. Follow `phases/FINAL_TOUCH_QUALITY_MOTION_2026_11_02.md` in scoped checkpoints. This supersedes the report-only implementation hold, while publication remains on hold. Retain exact content, offline verification, persistence/merge ownership, existing tools/budgets and both reduced-motion alternatives; native persistent file migration/device acceptance remains separately bounded.

## 2026-11-02 — Paper-grain visual treatment

The owner requests dust/speckled paper grain across all color themes. Use one small pre-rendered repeating surface texture. Preserve the earlier performance contract by avoiding full-shell turbulence/blend overlays or animated noise. Keep functional text/controls sharp, protected dropdown surfaces opaque and accessibility/plain-material fallbacks intact. This is authorized local implementation under the existing publication hold.

The owner subsequently requests an enable/disable setting after visual/performance refinement. Add Paper texture in Appearance using the existing Settings switch. Default enabled, preserve the explicit device choice across reload and foreign-state merges, and retain accessibility precedence with clear contextual copy. Reuse current normalization/local persistence and do not introduce a remote schema or new storage mechanism.

Owner reports no visible grain in the local preview and explicitly requests a noticeable refined treatment. Inspection confirmed Paper texture on but the Windows reduced-transparency media preference suppressed it. Separate static background grain from the OS frosting preference: OS reduced transparency still controls translucent material effects, while static grain remains governed by its own switch, app Reduce transparency, high contrast, forced colors and print. Tune ink/fibre strength for normal-zoom visibility and verify the actual preview, including card overrides.

The owner rejects the dense texture, especially on light backgrounds, requests online research and supplies https://creativemahdy.space/ as the visual reference. Inspect its actual card styles: the observed reference uses grayscale fractal grain at 4% opacity on light cards and 7% on dark. Replace the earlier black/white random speckle with fine grayscale material, pre-rendered into two small theme-specific tiles to avoid live filters. Preserve the switch, local preference and accessibility precedence. Source research informs the technique; owner aesthetic acceptance remains open.

## 2026-11-02 — Owner follow-up: shared states, Masbaha, default look and focus mode

The owner explicitly requests a global hover/border repair, responsive Masbaha controls, exclusive navigation selection, dropdown option hover, intact routine-pill labels, clearer Settings grouping and continued requirement tracking. Fresh defaults are Arabic, navy Midnight, Paper texture enabled, medium text size, the middle Clear zikr font and icons-only reading tools. This supersedes the earlier English/Humanist/labelled defaults only when a setting is absent or invalid; preserve explicit saved choices. Navigation labels remain separate. Move standalone counting keyboard help into More, preserving shortcuts and focus recovery.

The latest light material keeps reference-inspired fine neutral frequency, increases pore definition through a tonal cut and reduces average wash. Do not restore rejected coarse brass particles. Current assets total 13,105 bytes within the original 14KB guard. Owner aesthetic acceptance remains open.

The Mushaf small-page defect is reproduced after phone-to-desktop resizing with Reduce Motion: a globally nonzero transition duration inadvertently transitions layout and leaves old fitted measures in synchronous reads. Set layout transitions to zero; retain purposeful non-reading feedback separately. Match Juz/Surah/folio capsules, reclaim chrome clearance, and expose existing focus mode through More with a labelled 44px exit. Preserve fifteen-slot/source geometry, reading position and offline behavior. These changes remain local under the publication hold.

## 2026-11-02 — Complete outstanding local requirements

The owner asks to apply the remaining requirements locally after the status review. Complete the reading-boundary repair, confirmed narrow/enlarged control defects, combined automated verification and tracker reconciliation in the current phase. Keep the publication hold. Explicit Tab entry retains viewport indication, while counting/volume/pointer events do not create a reading boundary. No reviewed content, persisted data contract, dependency or native-storage migration is authorized by this presentation continuation. Human visual and physical-device acceptance remain separately recorded.

## 2026-11-02 — Local index, bilingual card and counting-menu alignment

Owner screenshots authorize a scoped alignment checkpoint: remove the Mushaf index's outer tab boundary, align controls/search/results; align bilingual reader header/cards/footer; match zikr menu width to its trigger like the target picker. Retain selected/focus semantics, opaque portalled collision-bounded surfaces and enlarged-label reflow. Keep exact reviewed text, fifteen-slot Mushaf contracts, navigation/bookmark/share and persistence behavior. Publication remains held. Automated geometry evidence does not assert aesthetic perfection or physical/AT acceptance.

## 2026-11-02 — Grain accepted and adaptive navigation approved

The owner accepts the procedural light grain. The owner then approves implementing the navigation recommendation with Settings permanently retained: compact/medium Home, Quran, Azkar, Qibla, Settings; add Masbaha only when the navigation container has 36rem available, so enlarged text recovers to five items. Keep the Home Masbaha card and More fallback. Progress is secondary on compact screens via Today's path and More; keep existing Progress URLs and wide-navigation access. Add a discoverable Home More action; expose utilities in wide rail/sidebar with one active selection. Stable container thresholds govern optional visibility, not screen content, scrolling or audio state. Existing immersive reading/focus exclusions remain. No content, data, routing-system replacement or publication. Physical-device acceptance remains separate.

## 2026-11-03 — Dark paper strength and audio/Mushaf recommendations

The owner requests a modest dark-paper increase and asks for audio-footer and Mushaf performance recommendations. Increase only the authored dark/Glass tile's opacity calibration, preserve accepted light-paper bytes, static paint ownership, existing asset/bundle ceilings and accessibility opt-outs. Inspect and report audio/download proposals separately; the existing queue/repetition/continuation semantics and canonical Mushaf reference remain authoritative. Preserve pending optional-update/Masbaha work. The owner's explicit local-only/no-push instruction remains in force.

## 2026-11-03 — Quran entry font/size stability

The owner asks to continue locally and reports a brief font/size change when opening Quran pages and Quran-containing azkar. Repair avoidable warm-entry fallback and partially initialized spreads, start critical resources together and add small navigation-intent warm-up. Keep exact content, fifteen-line geometry, offline data, immediate readable fallback and late-font recovery. Do not hide loading with artificial waits or add a new cache/dependency. All changes remain local, with publication prohibited.

## 2026-11-03 — Audio focus controls and Mushaf performance

The owner approves compact queue and repetition context, Play next, and independent audio focus and control lock. The owner also approves foreground Mushaf request priority, bounded decoded-font retention and independent offline status checks. See the local audio footer and Mushaf performance phase.

## 2026-11-03 — Labelled auto-play and subtle audio hover

The owner rejects the large queue selector and icon-only continuation switch. Give the switch a visible concise label and spare width, bound queue/repeat to their content, and retain the one-row arrangement. Use an audio-scoped tint and small icon cue for hover, with keyboard focus and reduced-motion alternatives. Simplify the timer description and group its field. The local-only instruction applies.

## 2026-11-03 — Flat audio menu and quiet collection headers

The owner rejects cards within the audio options panel and the deeply inset scrollbar. This supersedes the preceding rail-under-Close alignment: keep a fixed header, flat labelled sections, section dividers and an edge scrollbar with consistent content gutters. Input fields retain their boundaries. Remove individual title/action background fills from decorated collection headers and the Back control finish while preserving the shared contrast surface and keyboard indicators. Retain all previous footer, optional update, Masbaha and Mushaf work locally. No commit, push or deployment.

The owner then requests less scrolling: pair speed and volume when labels fit, stack them for enlarged text, preserve full-width voice/timer fields, and move supporting timer/device prose into Playback help. Keep ordinary phone options visible without scrolling, related text controls together and unsupported iOS volume rows absent. Native disclosure and all controls retain keyboard access and 44px targets.

## 2026-11-03 — Final auto-play copy and compact keyboard menus

The owner chooses تلقائي for the visible Arabic auto-play label; keep the full accessible name. Keyboard-help entries leave compact zikr, Masbaha and Friday menus below their existing 768px wide-header boundary. This supersedes earlier phone-menu discoverability guidance. Actual keyboard shortcuts and wide-menu access remain. Existing Mushaf rail-only keyboard help retains its contract. Consolidate previous comments and preserve the publication hold.

## 2026-11-03 — Menu dismissal and notification writing

The owner requests outside-pointer dismissal, flat visual groups without headings and clear bilingual reminder messages. Keep the existing prayer/route contracts and validated device cache. Verify saved Mushaf page/font reuse after a fresh document load. Continue showing readable fallback on genuinely uncached entries, pending evidence of a repeat download or a different cold-entry policy. Changes remain local.

## 2026-11-03 — Mushaf bands and compact embedded surahs

The owner reports that phone controls can cover the first line and prefers a compact embedded surah without the decorative title. The phone controls now reserve actual in-flow space outside the paper, including translation tools and the focus exit. For short surahs inside zikr groups this supersedes the ornamental presentation in DEC-127. Preserve the basmalah, named accessible group, existing text and source layout in the full Mushaf. Keep the implementation local.

## 2026-11-03 — Stable first-visit lettering, size catalog and hover review

The owner approves brief bounded preparation then stable readable fallback for the visit, a measured versioned Mushaf size catalog, the mobile Progress sticky-header repair and an app-wide hover review. This supersedes earlier immediate-fallback/late-upgrade presentation. Reuse existing data/font caches and explicit retry. Shared icons use a smaller 1.05 cue, audio retains 1.035, and card pointer feedback uses a quiet inset tint with keyboard focus boundaries. The latest instruction keeps the working tree local.

## Owner correction · 2026-11-04 Glass and reader presentation

The owner requests the Quran Wird heading remain stationary, 4:3 surah thumbnails with gold names above, reader vibration controls, consistent card translucency and removal of whole-control hover fading. This supersedes the brightness and full-card hover-tint guidance in the previous motion checkpoint. Shared ordinary cards use the Glass card material, exact-record reading and protected overlays retain their dedicated legibility treatment.

## Owner correction — 2026-11-04 local Mushaf listening space

The owner requests verifying prior comment completion and local improvements to audio Mushaf: remove the redundant visible page number, move current-ayah recovery to footer tools, use whitespace efficiently in Focus and emphasize the word rather than the whole ayah. Move page selection into Audio options to retain browsing. Use stationary ink with a stronger fill/outline/underline, retaining marker fallback and semantic verse state. Remove obsolete floating-button clearance. Preserve the pending Glass/reader batch. The latest local-only request takes precedence over publication instructions quoted in the pasted historical conversation; do not commit, push or deploy this checkpoint.

## Owner follow-up — 2026-11-04 footer pill space and dark-paper evidence

The owner shows a large empty gap in the auto-play pill and requests improving the entire row. Remove its fixed/growing width, size it to the label/track, center the utility controls with consistent gaps, and preserve label/count visibility and targets. This supersedes the earlier relative-width preference that auto-play be wider than queue. Capture the row at phone/narrow/enlarged/desktop sizes. The owner also requests concrete stronger-paper evidence: compare the previous committed tile, current stronger local tile and off on identical dark/Midnight solid/Glass screens. No additional texture increase, publication or new product scope.

## Owner follow-up — 2026-11-04 homogeneous Progress heading

The owner shows Progress's distinctive dark heading and requests consistency with other screen headers. The existing shared Header is retained; remove Progress-only opaque background-variable and 54px filter sizing overrides. Apply the same clear-at-rest/frosted-on-scroll Glass material to its outer sticky controls, retaining full-width coverage, title/type/gutters, date identity, enlarged layout and all solid/accessibility fallbacks. The owner request supersedes the earlier always-opaque/no-frost Progress presentation only. Screenshot comparison uses the actual Quran Wird header as reference and verifies both resting/scrolled paint and sticky hit-testing across RTL/LTR, narrow/200%, tablet and desktop. No data, religious content or publication changes.

## Owner correction — 2026-11-04 equal Progress control frames

The owner identifies unequal button sizes and slight icon misalignment in the latest Progress screenshot. The preceding standard 44px filter correction matched the inner tab target but missed the 54px outer frame. Match the complete frame through a shared content-sized grid row and choice-pill surface; the square filter follows that actual row height, including enlarged labels. Normalize the three glyphs to 20px and prevent flex shrinking (Firefox exposed this at labelled widths). This supersedes only the standalone icon-size part of the prior heading decision; shared material/type/sticky/filter semantics remain. Verify actual outer edges, icon geometry, matched surfaces, hit-testing, RTL/LTR and 320/600/enlarged/wide screenshots locally. No publication.

## Owner release authority — 2026-11-04 button consistency and full pending batch

The owner requests continuing the Choose metrics/shared-button work and explicitly instructs pushing **all changes**. This supersedes the earlier local-only holds for the pending Glass/reader, audio Mushaf/Progress-control and button-family checkpoints. Finish visual/keyboard regressions, fresh bilingual release notes, complete local hook gates and commit the full reviewed batch to main. Monitor all triggered workflows, inspect every failed job and remediate minimally until Quality verify and Pages build/deploy pass and the exact release is live. Keep native signing/device/AT acceptance distinct; no force push, skipped hook, weaker assertion, content change or dependency replacement.

## Owner agreement — 2026-11-04 shared button families

The owner requests Choose metrics match the pill controls, consistent button appearance across the app, updated testing and design-system rules. Implement a shared neutral pill action and migrate equivalent configuration/navigation actions; replace copied Progress dialog buttons with shared primary/neutral/ghost roles. Keep tab selection, destructive confirmations, Settings rows, reading/counting/audio transport, native fields and protected menus semantically distinct. No blanket button selector or universal shape/size replacement. The design matrix defines family geometry, role hierarchy, focus/hover/disabled/motion rules and audit limits; cross-screen browser screenshots/paint/keyboard tests cover actual Progress, Quran and Settings usage. The subsequent explicit push-all instruction authorizes release after verification.

## 2026-11-04 — Settings row feedback and trigger-anchored queue

Owner follow-up: repair remaining Settings hover inconsistencies and make the listening menu originate at its own dropdown button. Keep the current control-family checkpoint and existing push-all authority. Settings row hover uses a local whole-row inset tint with stable ink/opacity/geometry and persistent separators; enabled-row press must not fade the whole row. Listening queue uses the existing portalled Radix popup anchored to its trigger, protected opaque material, collision/height bounds, and current-recording focus/reveal after positioning. Retain selection/playback/checkpoint behavior and keyboard recovery. Do not reduce test assertions to match regressions. Reconcile superseded material assertions, repair translation-column top alignment and verify async Quran/font readiness before geometry measurements.

## 2026-11-04 — Approved balanced Mushaf proposals

Owner: apply all recommendations after image review, with explicit correction that Mushaf buttons retain their deliberately distinct existing capsule geometry, menus function as before and the color pill remains a transient notification matching the applied theme. Keep the desktop rail; refine the page measure/height and centering, safe-area breathing room and short two-column surah index with grouped tabs/search and unchanged navigation/bookmark semantics. Generated Qur’anic lettering is illustrative and must never replace reviewed data. Preserve manual zoom, canonical slots, offline/font fallback, reduced motion and large-text scrolling. This is the one active implementation checkpoint.

## 2026-11-06 — Notification usability and optional catalogue choices

The owner requests applying the notification usability and app recommendations. Show named upcoming reminders and their clocks, compact permission details, real Android readiness and a shared source preview. Preserve existing pre-Fajr opt-ins and require a choice for new readers. Add the ready Friday Salawat and Monday/Thursday preparation alerts as optional settings. Use the approved source excerpts and respect local prayer windows and the saved Hijri offset. Retain the local review gate and record physical-device evidence separately.

## 2026-11-06 · Adaptive surah entry and surface hierarchy

The owner approved the phone, tablet and desktop surah-entry recommendation and requested the accompanying progress, notification and dense-surface refinements, performance validation and deployment. Keep the earlier word-only Mushaf cue, fixed reading chrome and compact Home spacing. See [the approved phase](phases/ADAPTIVE_SURAH_AND_RELEASE_2026_11_06.md).

## 2026-11-06 · Image-led surah covers and listening desk

The owner supplied a visual reference for larger covers and authorized a verified release. Apply the same responsive composition to Al-Kahf, As-Sajdah and Al-Mulk. The layout draws from the reference while retaining the app's Glass and paper materials. This supersedes the prior cover dimensions and hosted artwork delivery. The approved listening desk applies to single-track canonical Quran listening. Keep the canonical full-page reader, text, playback and stored progress contracts. See [the phase brief](phases/SURAH_COVERS_AND_IMAGE_DELIVERY_2026_11_06.md).

## 2026-11-06 · Home startup, reminders and downloads

The owner approves the startup audit recommendations and requests reliable notification updates and Android and desktop downloads. Preserve the existing offline installation promise, the exact reviewed Al-Baqarah text and evidence, and the reminder schedule and consent rules. Measure the full Home path, reconcile owned native alarms against the current plan, and retain verified file checkpoints when a download stalls. See [the phase brief](phases/STARTUP_REMINDERS_DOWNLOADS_2026_11_06.md).

## 2026-11-07 · Persistent Home dates and phone Mushaf index

The owner approves keeping the slightly larger secondary date visible during scroll, replacing the expanded prayer ring and seconds with the localized minute countdown, and applying the reference Mushaf control placement and in-content index on phones. Preserve the wider reader presentation and canonical pages. See [the phase brief](phases/HOME_DATES_PHONE_MUSHAF_2026_11_07.md).

## 2026-11-24 — Approved combined offline download experience

The owner approves the two Arabic downloads concept boards and requests implementation with UX, visual design, accessibility and performance verification. This supersedes the 2026-10-11 presentation rule for exactly three top-level categories. Lead with one Download all action, disclose category/page-juz selection and secondary management/export/storage controls, keep one reachable progress/cancel surface, remove the full-height active gold line and prevent progress replay from zero on return. Preserve approved content/voice coverage, exact verification, independently recoverable groups and completed files; no full-Quran-audio, byte-range-resume or app-closure transfer promise. See phases/DOWNLOADS_OVERVIEW_2026_11_24.md.

### Owner publication hold — 2026-11-24

The owner explicitly says: “I don't want to release now. I want to continue improving the features and doing reruqired tests but I don't want any chat to rlease now. I'll use a new chat for thefinal release.” This supersedes standing autonomous release authority for all current work. Continue local improvements and required testing; retain all concurrent feature edits. Do not commit, push, deploy or rewrite the deployed release-note manifest in this chat. Final consolidation and release belong to a new owner-selected chat. Current mixed-checkout lint/format, cache-test timing and total-output-budget findings must be included in the handoff, with successful feature-specific evidence kept separately.

## 2026-11-24 — Qibla approved; Home and future hub excluded

The owner approves implementing Qibla essentials and optional details/recovery, then explicitly rejects the Explore mockup's Home look and limits work to Qibla. Preserve Home and navigation. Move distance/coordinates into opaque shared details and retain explicit sensor/location permission, honest uncertainty and static fallback. Add validated on-device true-north correction without dependencies, geocoding or prayer-profile changes. City comparison/switching, Explore and learning modules remain future proposals. See phases/QIBLA_CLARITY_2026_11_24.md.

## 2026-11-24 — Precision-instrument compass appearance

The owner rejects the cartoonish dial appearance and requests a robust, slightly photorealistic finish. Apply the material/needle/Kaaba refinement within the existing Qibla layout. Preserve Home/navigation, behavior, offline performance and the global publication hold.

## 2026-11-24 — Final Qibla recommendations approved locally

The owner approves all final recommendations, requests screenshot evidence of the current implementation and explicitly prohibits pushing. Implement saved-location clarity, top-of-phone guidance, direct sensor recovery/calibration, approximate-location warning and model-maintenance gate. Prepare and record real-device acceptance separately; simulated browser sensor evidence cannot be called physical acceptance. Home and navigation remain unchanged.

## 2026-11-24 — Approved final download refinements

The owner says to implement all final recommendations locally: reopen/resume clarity from verified files, visible readiness summary, current-group progress labeling, open-app guidance and specific actionable failures, plus physical Android/TalkBack verification where available. No connected Android device was found; retain the explicit acceptance checklist. Preserve the global publication hold: no commit, push, deployment or release-note edits.

## 2026-11-24 — Location result is a dismissible modal

The owner supersedes inline location-update/approximation paragraphs with a notification modal, a close button and no change in the underlying page positioning. Reuse the shared portalled Modal, retain prayer/location privacy contracts and publication hold, and verify geometry/focus in Arabic/English.

## 2026-11-24 — Surah entry recommendations approved locally

After reviewing the supplied surah-entry screenshot, design/performance findings, dark/light concept board and actual bundled-font comparison, the owner says “apply recommendations”. This supersedes the 2026-11-06 entry-specific Mushaf face, oversized image-led cover and title-side Share. Use the existing Noto Sans Arabic UI title, bounded inset landscape art, primary reading/secondary listening/tertiary completion, a Share/More entry header and meaningful single-surah status. Keep real multi-item progress. Show bundled artwork immediately; optional sharper desktop detail cannot blank it out. Defer closed long-surah navigator content while preserving its existing interactions. Preserve reviewed names/text, canonical Mushaf, audio, offline reading, persistence and all concurrent work. The existing publication hold remains: no commit, push, deployment or release-note rewrite. See [approved phase](phases/SURAH_ENTRY_CLARITY_2026_11_24.md).

## 2026-11-24 — Approved prayer-settings recommendations, local only

The owner approves the reviewed Arabic prayer-location and calculation-picker concepts and explicitly requests no push. Separate location/method/advanced groups, collapse timezone detail, use a protected phone method sheet and city picker, show concise values with complete authority names nearby, and keep explicit location results in a closable modal without moving the page. Preserve immediate local calculation, method IDs/parameters, adjustments, normalization and offline persistence. Starting a manual city flow cancels outstanding GPS work. Reuse date/zone-keyed timezone status with foreground/date refresh. No commit, push, deployment or release-note rewrite. See phases/PRAYER_SETTINGS_CLARITY_LOCAL_2026_11_24.md.

## 2026-11-24 — Qibla final acceptance and local gate repairs

The owner says “OK. go ahead. dont push changes yet” after the final acceptance recommendations. Continue Qibla contrast/browser evidence and the previously recorded lint/format/bundle-blocker repairs locally, preserving every concurrent feature. Keep physical-device/screen-reader acceptance Pending when unavailable. Retain all size ceilings and assertions; share only identical emitted metadata and preserve document-generator templates. No commit, push, deployment or release-note change.

## 2026-11-24 — Expanded desktop prayer information and inline recording date

The owner requests removing the desktop More information panel, presenting all existing guidance within the expanded card, improving spacing and eliminating unnecessary clickable hadith/reference text. They explicitly request actual screenshots along the way. Keep the exact recording date visible in the card at every width. This supersedes the earlier desktop modal, date-in-sheet and source-preview-link presentation only; preserve all reviewed quotations, references, grading, rank distinctions, counts and Friday alternatives. Compact information dialogs remain available, with resize/close focus recovery. Use existing shell/card boundaries, semantic materials and normalization/recording callbacks. The global local-only publication hold remains in force. See phases/PRAYER_CARD_DESKTOP_LOCAL_2026_11_24.md.

## 2026-11-24 — Home location adjacency and completion

After reviewing the local Home redesign, the owner agrees Refresh belongs next to the location and says “continue and apply any further reocmmendations”. Keep the location selector sized to its label, an 8px default gap and separate 44px targets, with long-name/200% reflow. Complete the previously approved Home overview verification; preserve the original desktop card anatomy, centered phone tiles, theme/material adaptation, existing prayer/recording rules and independent pending changes. Location feedback remains a closable protected modal with a visible heading. This authorizes local improvements and tests; the global publication hold remains in force. See phases/HOME_PRAYER_OVERVIEW_LOCAL_2026_11_24.md.

### Owner screenshot correction — desktop prayer whitespace, 2026-11-24

The owner rejects the first fuller desktop screenshot as too empty, awkward and inconsistent. Supersede its full-width lower guidance row. Use two independent content columns: checklist/date with Rawatib beneath, and virtue with prayer-specific Sunnah beneath. Related groups use 12px, the wide gutter remains 32px, and shared headings, hairlines and passive quotation/reference anatomy keep one hierarchy. Preserve all existing text, ranks, recording, compact recovery and publication hold. Show the actual revision during implementation.

## 2026-11-24 — Approved two-line Home summary and location footer

The owner approves applying the corrected reference. Current/Next labels are on the first line, prayer names on the second, with the remaining time beside the next name. Use logical start alignment independent of the shaded interval. Move city, explicit Change and Refresh below the five timings with a divider. Change opens existing location settings; Home gains no extra dropdown. This supersedes the prior header location and centered/three-line mockups only. Preserve timing/recording/data contracts, desktop card anatomy, existing scroll animation and the global publication hold. Enlarged text reflows without shrinking. See phases/HOME_PRAYER_OVERVIEW_LOCAL_2026_11_24.md.

## 2026-11-24 — Approved final prayer refinement and coordinated full release

The owner approves the rendered recommendation images and explicitly instructs this chat to coordinate with the other working chat, finish all approved changes and push **all** pending repository changes, not merely the two chats' feature files. This supersedes the earlier global publication hold for the current consolidated batch. This chat owns the combined release: preserve all pending work, collect the Home handoff, implement the tighter desktop heading gap, aligned edges, quieter headings and uniform passive evidence, repair integration/tooling failures, update bilingual release notes, run the intact local hook gates, commit/push main once ready and monitor exact-commit Quality, Pages build/deploy and production smoke. No force push, skipped hook, weakened assertion/coverage/budget, data migration or religious wording change is authorized.

## 2026-11-24 — Concept A selected during coordinated release

The owner selects Concept A in `Create view improvement mockups` and explicitly requests coordination with the chat pushing after tests. The release owner accepts the handoff. Keep both independent columns and all complete reviewed inline text. Use one opaque subtly lighter checklist/date inset, generous wrapping rows, an independent outlined Read action, stable desktop reading ground, 24px section gaps, the existing 18px quotation step and far-edge Collapse with no title overlap. This supersedes only the previous unfilled checklist, smaller desktop quotation/gap and central Collapse placement. Compact dialogs, 44px targets, enlarged RTL/LTR stacking, calendar/recording semantics and existing materials/fallbacks remain. Include every pending shared-checkout change, repair all failed exact-commit CI jobs and complete the intact local/CI/Pages/production cycle. See phases/PRAYER_CARD_CONCEPT_A_RELEASE_2026_11_24.md.

## Settings separation and offline place labels — 2026-11-25

The owner requests separate Audio and Downloads destinations, readable prayer-location names and local-only work. Reuse existing panels/routes; Downloads returns to the main Settings list. Coordinate-only/unnamed locations may show a bounded nearby-city hint from the offline catalogue, explicitly qualified as “Near” and localized with its country; outside coverage use Device location or Saved location. Never infer location from the device timezone or replace precise calculation coordinates. This supersedes the combined Audio & downloads menu presentation only. No commit, push, deployment or release-note update is authorized for this phase.

## Settings summaries approved locally — 2026-11-25

The owner requests applying all four recommendations locally: selected audio voice/speed, last-verified download readiness and approximate app storage, saved reminder selection beside location, and weekly-goal context replacing Garden-only wording. Reuse existing checks without menu-time cache scans; explicitly label last-check/unknown/busy states and distinguish reminder choices from permission/delivery. Preserve offline reading, persistence, exact file verification and responsive row/focus contracts. Correct Downloads' desktop selected-row identity. No commit, push, deployment or release-note changes.

## Learn placement and native reading — 2026-11-25

The owner approves integrating the three enhanced publications as native HTML, with optional PDF editions, contents/search, remembered position, bookmarks and explicit offline management. They plan prayer, ablution and Forty Nawawi Hadith modules and explicitly choose **Learn under More, with an Azkar shortcut**. Preserve daily Azkar/Quran tasks and the main navigation; use stable resource/unit identities and separate books, guides and hadith collections as content kinds. Show only available resources. Position/bookmarks are device-local and do not count devotional completion or enter synchronization. Keep the current local publication hold and independent Home/Settings changes. See [the implementation phase](phases/LEARN_LIBRARY_LOCAL_2026_11_25.md) and [content/delivery contract](../learning/README.md).

## English edition pairing — 2026-11-25

The owner agrees to the English translation/sample-first recommendations and explicitly requires Qur'anic text in **both Arabic and English in the English version**. Apply this to all standalone and embedded Qur'an passages in HTML and PDF. Preserve Arabic source text, align exact corresponding English meaning/excerpt, attribute the translator, retain source references and distinguish surah-opening citations from full recitations. Draft selected prose/hadith for review without editing the approved Arabic corpus. Prepare one representative sample per book before scaling to full editions; no publishing or live-app English-coverage claim at this checkpoint. See [the sample phase](phases/ENGLISH_BOOK_SAMPLES_2026_11_25.md).

## English samples approved and original-source priority — 2026-11-25

The owner approves the three samples and requests full English editions. When the current Arabic adaptation abbreviates the Wird travel supplication or contains broken sentences, the owner explicitly directs: “Use the author’s original PDF for affected English passages; record differences for separate Arabic review.” Use the original PDF to resolve those English source boundaries, retaining references and counts; record the exact pages and differences. Do not change the existing Arabic books. Independent language/religious-source review, app-language integration and publication remain separate checkpoints. See [the full-edition phase](phases/ENGLISH_BOOK_EDITIONS_2026_11_25.md).

## Authoritative originals for both languages; available-source scope — 2026-11-25

In response to the Al-Mukhtar differences, the owner identifies the Umrah QR download, Al-Mukhtar PDF and author's Wird page as “the authentic references you can rely on for both arabic and english.” This supersedes the prior English-only restoration restriction. Reconcile both languages to these originals, recording corrections and preserving source metadata; source comparison does not confer independent scholarly approval. The signed Umrah download returns AccessDenied after its 2026-11-25 06:43:43 UTC expiry, and the unsigned URL requires a signing key. The owner directs: “rely on what you have and the working links you have for now.” Continue with the cached original Al-Mukhtar/Wird and the clearly labelled current 16-page Umrah adaptation. Do not claim that this adaptation translates or reproduces the inaccessible complete 138-page Umrah original. Preserve the local publication hold.

## Home prayer cards and tracking dialog approved locally — 2026-11-25

After reviewing research and rendered Arabic tablet/desktop/light/phone concepts, the owner requests applying all recommendations locally. Use desktop-style tablet timers, dated recorded checks, a protected responsive tracking overlay, manual Show/Hide within Now/Next and shared ordinary-page scroll treatment. This supersedes compact-tablet tiles, in-flow Home tracking and automatic phone folding only. Keep complete reviewed guidance, exact recording dates, current opening/recording windows, calculation, offline use and persistence/sync unchanged. The clock never opens a tracking modal; explicit disclosure survives scrolling, clock updates, resizing and dismissal. Reuse existing primitives/tokens with no runtime dependency. Preserve independent Settings and devotional/learning-document changes. No commit, push, deployment or release-note update. See phases/HOME_PRAYER_DIALOG_LOCAL_2026_11_25.md.

## Home inline status and split location approved locally — 2026-11-25

After reviewing the actual Home evidence and three successive concept boards, the owner chooses inline status over corner badges/shared strip, requests a one-line Now/Next summary and rejects the future clock indicator as confusing. The owner approves the final recommendations and requests implementing all of them: recorded check and eligible-unrecorded circle beside the time, directional next arrow, no future status icon with quieter readable styling, an independent current top marker, and a content-width city/crosshair split control below timings. City opens existing location settings; crosshair explicitly detects fresh device coordinates. Remove the visible footer status text/divider and separate Change/pencil/Refresh controls. Keep complete accessible descriptions, 44px targets, natural text reflow and an accessible compact disclosure. This supersedes only those prior presentation contracts; dated tracking, prayer calculation, recording windows, reviewed content, deliberate disclosure, persistence, synchronization and location failure/focus recovery remain unchanged. Preserve independent local work and the publication hold. See phases/HOME_PRAYER_STATUS_LOCAL_2026_11_25.md.

## Home status correction: floating corners and original cards — 2026-11-25

During implementation review the owner rejects inline status and asks why the desktop/tablet look changed. Their latest instruction places passive status indicators at a top corner like social-media badges, occupying no layout space. Restore the original desktop/tablet card size, type and materials; render check/circle/next-arrow absolutely over the logical-start corner without shifting names or times. Future unrecorded prayers have no badge. Preserve the approved single-line/reflowing summary, compact city/crosshair split control, existing recording/location behavior and publication hold. This supersedes the immediately preceding inline-status selection and compressed-card interpretation only. See phases/HOME_PRAYER_STATUS_LOCAL_2026_11_25.md.

## Home density, grouped phone reference and page-motion audit — 2026-11-25

After reviewing responsive screenshots, the owner identifies excess empty tablet/desktop card space and asks for UX/visual-design correction and accurate motion across pages. They supply a circled phone reference showing one rounded prayer rail with compact icon/name/time items and a warm selected surface, explicitly retaining badges and other features. Apply the grouped-phone anatomy and size wide cards to content while preserving large type/materials; this supersedes the preceding fixed 9.5rem minimum and individual phone boxes. Retain passive corner badges, dated records, current/next separation, tracking overlays, manual disclosure and split location. Audit shared navigation, panels, controls and overlays; repair confirmed shared reduced-motion/snapshot gaps and collect route-family/default/app/OS endpoint evidence without claiming perfect physical-device motion. Preserve independent English-book/Settings/Learn scopes and the publication hold. See phases/HOME_PRAYER_RAIL_MOTION_LOCAL_2026_11_25.md. The subsequent owner screenshot explicitly requests removing the wrapped-name/time whitespace and decreasing AM/PM. Keep whole phone prayer names and one baseline-aligned time group; use smaller proportional period annotations and existing compact type steps at narrower measures while preserving badges, enlarged reflow and wide styling.

## Seamless light system bars approved locally — 2026-11-25

The owner selects the Seamless light visual and says “apply locally.” Preserve the continuous warm compact reader surface and existing text/actions. Resolve status-icon contrast against the actual protected system-bar ground, including paper texture, Glass and accessibility overrides; dark icons belong on light paper, and light icons on dark surfaces. A subtle visible progress track is in scope. The tonal header/divider alternative is not selected. No commit, push or deployment. Preserve independent pending Home/Settings/Learn work. See phases/SEAMLESS_LIGHT_SYSTEM_BARS_LOCAL_2026_11_25.md.

## Global local overlay consistency — 2026-11-25

The owner approves the preceding recommendations and requests applying them globally, locally only. Ordinary phone reader tools follow the index: usable stationary bars, bounded content, one panel, top/down and bottom/up opening, consistent visual anatomy and finite reversible motion. Keep contextual menus anchored/collision-bounded and retain genuine modality for focused tasks/confirmations. Shared overlay text protection supersedes the earlier ordinary translucent overlay fill, with the listening-lock shield remaining transparent. Preserve reviewed content, wider reading geometry, offline/progress/audio/state contracts and every independent pending change. No commit, push, deployment or release-note update. See phases/GLOBAL_OVERLAY_CONSISTENCY_LOCAL_2026_11_25.md.

## Desktop screenshot safe-area correction — 2026-11-25

The owner identifies the empty top strip in the desktop review image and requests applying improvements locally, stating they will push all changes later. The 32px strip came from applying Android inset simulation to ordinary desktop evidence. Replace wide browser images with real zero-inset captures and add Arabic/English 768px/1440px geometry regressions; retain actual mobile/native safe-area support. No commit or push. Six new cases pass across Chromium/Firefox/WebKit; see the Seamless light phase report and corrected evidence gallery.

## Seamless page headers approved globally, locally — 2026-11-25

The owner asks whether all pages are seamless. After being told that desktop Reader, Masbaha and Salawat retain fixed navy bands, they agree to theme/material-aware page headers and protected scrolling/overlay surfaces and request applying the recommendations locally. This supersedes the old fixed navy reading/counting header treatment. Keep Home imagery, Quran/publication artwork, readable menus, independent pending work and actual mobile insets. No commit or push; the owner will publish the combined batch later. See phases/SEAMLESS_PAGE_HEADERS_LOCAL_2026_11_25.md.

## Additional audio variations and review pilot — 2026-11-25

The owner approves implementing optional additional voices while preserving current hosted recordings and defaults, then asks to continue the unfinished OpenDua pilot. Prepare three explicit matching du'a recordings and named, checksum-bound comparison/export evidence without production activation. Independent qualified Arabic listening review remains mandatory; text normalization or owner implementation approval does not approve the served recording. Al Quran Cloud remains pending permission for self-hosting, offline use and export. The later owner instruction in the coordinating release chat authorizes aggregate verification/publication of release-ready work; this audio session hands off the verified independent voice-preference fix and DEV-only pilot, without activating pending audio or independently committing/pushing. See phases/ADDITIONAL_AUDIO_PILOT_2026_11_25.md and its report.

## Coordinated completion and verified release — 2026-11-25

The owner explicitly asks this chat to coordinate all working sessions, ensure their approved implementation is complete, wait for validation, push all changes and verify deployment. This supersedes earlier local-only commit/publication holds for the pending shared-checkout batch. One release owner owns the final combined gates, commit/push and every triggered Quality/Pages workflow through production identity and smoke verification. Preserve independent source/translation/licensing and physical-device acceptance boundaries; release authority does not approve draft religious content.

Release inspection found confirmed original/adaptation differences in Arabic Al-Mukhtar and Wird, while the ordinary production gate excluded only English Umrah. The release owner directs retaining the two source-conflicted Arabic editions in local review and excluding them from ordinary production until correction/review, with safe direct-link recovery, preserved records and removal-only cached-pack management. The available Arabic Umrah adaptation retains an explicit 16-page/excerpt scope; English Umrah and the three additional audio samples remain review-only. No religious text is rewritten as release remediation. See phases/COORDINATED_RELEASE_2026_11_25.md and reports/LEARN_PRODUCTION_HANDOFF_2026_11_25.md.

## 2026-11-26 — Notification-first welcome, local only

The owner approves all reviewed desktop/mobile onboarding recommendations and asks to apply them locally without pushing. Replace the initial multi-permission presentation with one optional notification decision, illustrative preview and collapsed real selections; continue after grant, ask for city only when location-dependent reminders need it, retain Later and usable denied/unsupported/iOS recovery, move storage protection to Account & data. Preserve explicit existing choices, overnight opt-in, independent saving, prayer calculation and honest web closure limitations. This supersedes earlier first-use presentation only. No commit or push for this phase.

## Exact dhikr evidence alignment — 2026-11-24

The owner requests reviewing all dhikr text, benefits and supporting narrations, and explicitly selects exact sourced wording and counts with audio and progress checks. Correct source-specific mismatches in both languages; retain permanent IDs and historical records. Suspend changed-text audio assignments pending independent recording review rather than modifying approved transcripts or matching rules. Remove the evening-specific threefold protection step from the morning routine while keeping its old identity resolvable. Grading disagreement alone remains distinct from a mismatch. See phases/DHIKR_EVIDENCE_ALIGNMENT_2026_11_24.md.

### Dhikr review publication hold — 2026-11-24

The owner instructs: finish applying and validating the corrections, but do not push; the owner is modifying other elements and will push later. Retain this phase locally in its isolated worktree. No application deployment is authorized after this instruction.

## Consolidate all developments into main — 2026-11-26

The owner explicitly requests consolidating and pushing all uncommitted work and auditing other branches for missing developments. This lifts prior implementation/publication holds for the combined release, including the exact-source dhikr branch and accepted optional-audio candidate, while preserving content, recording, translation and device-review boundaries. Follow phases/CONSOLIDATED_MAIN_RELEASE_2026_11_26.md through exact-commit Quality, Pages and production verification.

## Books, desktop listening and estimated following — 2026-11-27, local

The owner then rejects the initial uneven player composition and oversized phone book text. Use one centered primary reading/transport axis, with secondary desktop settings opened on request; Quran settings retain the normal-reading overlay geometry. Native book defaults adapt to the reader's actual width and theme without nested phone gutters. The owner explicitly extends the correction to **global header/footer padding and spacing from the viewport edges**. Apply a shared responsive edge rhythm with existing safe-area ownership, keep enlargement and 44px controls, and verify all page families. Their latest direction is **continue locally**; publication stays held.

The owner requests a thorough review and local improvement of books and the expanded desktop player, including matching the new reciters to text. They select clearly labelled estimated word highlights like the earlier recordings. After initially waiting for the current release, they explicitly direct: **Start improvements locally now; keep publication on hold**. This supersedes the wait-before-editing sequence for this follow-up only. Use exact source-backed corrections, preserve original devotional wording/counts/references and existing timing/progress/offline identities, and retain honest estimated/source-review status. No commit, push, deployment or release-note rewrite. See [the scoped plan](phases/BOOKS_LISTENING_LOCAL_2026_11_27.md).

## Owner-approved inline Quran and player polish — 2026-11-27, local

After reviewing the revised image, the owner approves implementing all recommendations locally. Replace the ordinary phone Focus-slot action with Zoom, recover the removed extra-row space for canonical reading, integrate measured enlarged portions into the same canvas, and compact the word meaning to an aligned word/verse/close header plus exact explanation. Retain non-phone/keyboard Focus and explicit Focus exit, all reviewed words/source slots, existing settings/persistence/offline behavior and flowing-excerpt enlargement. The owner also requests a robust, less cluttered expanded audio player on desktop/phones without ordinary-size scrolling; preserve exceptional short-screen/large-text recovery, independent ongoing audio side-column work, controller/timing identities and book/source corrections. No commit, push or publication. See phases/QURAN_INLINE_PLAYER_LOCAL_2026_11_27.md.

## Expanded-player normal-reading symmetry and coordination — 2026-11-27, local

The owner rejects the small off-center Quran against a large boxed frame and supplies the normal Mushaf as the visual target. They require a symmetric, natural reading view with no clutter or letter shrinking and explicitly ask this chat to coordinate with **Improve books and audio player** for one universal expanded player. Quran uses centered normal-page proportions and shared canonical rendering, a continuous canvas, balanced title/transport controls and on-demand protected options that never move or narrow the page. The initial permanently visible Quran options column is superseded. Preserve non-Quran responsive work while the books/audio chat owns the universal player integration; this chat owns inline zoom/meaning and the shared symmetry/reference-size regressions. No publication is authorized. See phases/QURAN_INLINE_PLAYER_LOCAL_2026_11_27.md.

## Vivo Y500 / Android 16 safe-area repair — local 2026-11-27

The owner reports an installed APK overlapping both system bars on a Vivo Y500, confirms OS version 16 and requests applying all investigation recommendations locally. This authorizes a focused native edge-to-edge/inset correction, shared four-edge CSS normalization and portalled bounds, debug-only local geometry/version diagnostics, meaningful regressions and a rebuilt test APK. It supersedes reliance on legacy fit-system-window/layout flags for this boundary; preserve existing safe-area ownership, page materials, icon contrast, offline/data/content contracts and independent pending changes. No commit, push, deployment or device installation. The exact original APK/WebView and intermittent trigger remain unknown; no Vivo-specific acceptance is inferred without connected-device evidence. See phases/ANDROID_SAFE_AREAS_LOCAL_2026_11_27.md.

## Full-source Umrah restoration and audit priority — 2026-11-27

After the complete scanned original becomes available and the audit identifies unsupported adaptation attribution, the owner selects **Restore a faithful full-source edition**. Restore the complete 138-page Arabic source; preserve exact original identity and keep the 16-unit adaptation's Arabic/English reading records separate. Do not transfer its claimed institutional approval to the restored digital edition or call its English draft a full translation of the original. Publication remains held.

When the shared aggregate check reports the existing Mushaf-cache timeout and an output-budget failure, the owner explicitly chooses **Continue the full-source Umrah restoration first**. Record the failed gates without weakening them; defer independent gate remediation until this source checkpoint is complete. See [the audit phase](phases/BOOK_CONTENT_AUDIT_2026_11_27.md).

## Prayer-location screenshot review — 2026-11-27, local

The owner's subsequent instruction prioritizes simplicity: users should select options or use their current location, without manually entering data. This supersedes the preliminary validation implementation and older manual-coordinate editing/always-visible timezone/provider-detail contracts for this page. Remove manual city/coordinates/timezone/number fields and Save; retain existing stored values, primary GPS and complete catalogue browsing without typing. Keep optional filtering inside the city picker, full authority names inside calculation choices, and timezone selection/seasonal status/44px Earlier/Later corrections plus Reset under More settings. Retain all offline, cancellation, normalization, data and no-publication boundaries. Earlier validation evidence is not evidence for the final simplified UI.

The owner requests applying remaining relevant fixes to the supplied prayer-location page locally and reiterates “continue. don't push changes yet.” Retain the approved location/method/advanced hierarchy and the existing protected pickers. Repair repeated country context, reject blank/invalid manually entered timezones with localized attached field errors and focus recovery, and cancel late GPS even after a rejected manual save. Clear obsolete errors/announcements when superseded by a newer successful action. Existing calculation, GPS/device-timezone provenance, storage and reviewed-content boundaries remain authoritative. Preserve independent completion/book/audio/native work; no commit, push, deployment or release-note rewrite. See [the local phase](phases/PRAYER_LOCATION_REVIEW_LOCAL_2026_11_27.md).

## 2026-11-27 — One reading zoom level and compact settings, local

The owner approves the revised image depictions and requests local implementation. Replace the search-like zoom glyph with expansion, integrate only zoom level and Page view into the existing header, keep one footer page number and restore the original Mushaf at 100%. The owner accepts continuous vertical scrolling through the complete current-page text instead of additional portion navigation. Compact labelled page-colour previews, explicit Follow app and secondary Advanced original-page magnification remain in scope. This supersedes the earlier canonical inline portion toolbar, without changing the separately scoped excerpt/listening presentation. No commit, push or deployment. Preserve all independent work and content/persistence/offline contracts. See phases/HEADER_ZOOM_LOCAL_2026_11_27.md.

## Verified aggregate main release authorized — 2026-11-28

The owner requests checking the latest changes, resolving any issues/conflicts, pushing all changes to main and verifying deployment, with efficient tests where needed. This authorizes committing/publishing the complete pending batch and supersedes its historical local-only holds. Preserve every content/draft/timing/data-integrity boundary and unchanged release gate; no independent human or physical-device acceptance is inferred. See phases/VERIFIED_MAIN_RELEASE_2026_11_28.md.

## Book visual direction accepted — 2026-11-28

The owner selects **Keep this visual direction** after reviewing the source-confirmed Wird bedtime opening/context image and sa‘i schematic with visible selectable instructions. Retain this shared visual approach while continuing the incomplete all-book source review. This is visual acceptance only, not approval of every source transcription, citation, translation or religious attribution. The full 138-page Umrah edition remains outside activated reading content until its source restoration and verification are complete. See phases/BOOK_CONTENT_AUDIT_2026_11_27.md.

## Native background audio approved — local 2026-11-29/30

The owner's 2026-11-30 correction requests a simpler, more attractive player without an image background. Omit native large artwork (retain the small app icon) and give in-app listening a plain opaque theme surface. This supersedes the background-player plan's artwork requirement and the historical translucent/texture audio backdrop only; preserve system-owned geometry, useful transport, canonical text/themes, protected options and accessibility recovery. Keep it local.

After the architecture decision request, the owner instructs applying the recommendations and explicitly withholds pushing. Allow one platform-native player/media session on Android builds exposing AzkarAudio, retaining one logical AudioProvider and browser/older-host fallback. This supersedes only the HTMLAudioElement-only Android ownership contract. Preserve exact reviewed recordings, embedded/prescribed repetition, canonical text/timing validation, existing downloads/bookmarks and normalized completion boundaries. Use existing Android APIs without a new runtime dependency; native service/permissions need a rebuilt binary. Verify system controls, offline/background queue/sleep and foreground reconciliation locally. Preserve independent pending scopes; no commit, push, publication or release-note rewrite.

# Consistent Mushaf controls approved — local 2026-11-28

The owner approves the pill and mobile actual-app proposals and requests a consistent, polished implementation. Use shared soft capsules and rounded icon buttons, clear existing labels, stable state/focus feedback, 44px minimum targets and content-aware compact bars: 56px desktop and 60px phone at ordinary text size. Preserve all canonical text/line geometry, one bottom action row, native inset ownership, enlarged-text recovery and both reader hosts. This supersedes the Mushaf-specific use of the global 20px desktop/12px phone edge rhythm, without changing other screens. No commit, push, deployment or release-note rewrite. See phases/MUSHAF_CONTROLS_LOCAL_2026_11_28.md.

# Mushaf surrounding-control radius correction — local 2026-11-28

The owner reports inconsistent surrounding pills/buttons and directs local continuation. Use one 14px corner radius and shared soft control surface across normal/enlarged headers, footer, icon actions, rail, tablet turns and printed-page furniture. This supersedes the earlier capsule-versus-icon shape distinction only; preserve primary/checked states, compact heights, source text, safe areas and keyboard recovery. No commit, push or deployment.

## Umrah educational graphics and consistent reading treatment — local 2026-11-29

The owner requests replacing the cluttered source scan as the main instructional graphic with clean accessible eLearning diagrams, giving Quran/reported supplications consistent treatment, and aligning every indication with its relevant graphic/text. This explicitly supersedes the full-reader phase's facsimile-only/no-redraw presentation restriction. Use fixed source geometry, numbered short callouts, physically aligned endpoint/marker labels, matching seven-passage keys and complete selectable source labels. Keep the exact scan in a native disclosure. All recitations share unfilled anatomy with explicit source labels and unchanged references; preserve every word, count, order, continuation and attribution. No new authentication or independent scholarly approval is inferred. Continue locally without commit, push or publication.

The owner then explicitly requests structured, accessible tables for the text below the figures. Replace floating keys/guidance with captioned tables and scoped row/column headers in native and PDF output, preserving source wording and figure-number associations.

## Accelerated books’ reference audit — local 2026-11-29

The owner asks to complete the remaining books’ reference audit quickly and then reiterates: continue applying changes locally, without pushing. Continue the same controlled book phase with reusable primary Arabic evidence, complete-wording comparison, scoped citation/attribution/count/grade findings and separately traceable preferred readings. Preserve original transcription and independent audio/native work. Do not turn matching phrases or inventory coverage into full reference or independent scholarly acceptance. No commit, push, deployment or production activation. See [the audit report](reports/BOOK_PRIMARY_AUDIT_LOCAL_2026_11_29_REPORT.md).

## Native notifications and optional lock-screen tasbih — local 2026-11-29

The owner further requests removing the inset card for all notifications, explicitly including Masbaha. Apply the seamless native surface to its custom layout too; keep the jade ring/+1 button and native actions, text and durable counting unchanged. Verify actual Android screenshots locally; no commit/push.

The owner subsequently approves all proposed seamless-reminder refinements: remove the nested green card/duplicate decorative crescent, use available native content width without custom horizontal inset, make the existing caption quieter than the quotation and tighten vertical spacing. Keep Read then Dismiss in the native action area, every text byte and the existing queue/counter behaviour. Android owns remaining outer insets; no edge-to-edge guarantee. Apply locally with fresh native evidence and no push.

The owner accepts the refined notification/tasbih concepts and requests implementation locally with actual screenshot evidence. Preserve existing reminder titles, captions and quotations exactly. Remove references and grading from delivered notification bodies only; keep their catalogue metadata and existing in-app evidence access. Add an optional native saved counter handoff with +1/Undo/End, guarded recovery and the existing daily boundary. Android owns outer notification styling and lock-screen access; enlarged system text retains a standard native template fallback. No commit, push, deployment or release-note rewrite. See [the scoped plan](phases/NOTIFICATIONS_TASBIH_LOCAL_2026_11_29.md).

## Quran meaning card approved — local 2026-11-29

2026-11-30 follow-up: the owner requires the selected word bold and definition regular, with a slightly tighter gap. Keep the shared selected Reading font; use 700/400 weights and a 0.25rem word-to-definition gap. Canonical Mushaf text remains unchanged. No push.

The owner accepts the image proposal in this chat and requests particular care with alignment and UX/visual design. Refine only the anchored meaning card: a quieter neutral outline/shadow, one selected Reading font family for all card text (the latest owner preference), using the existing --font-zikr token and unchanged settings choices/defaults, a larger readable explanation, aligned Arabic text and a separate left close target in both interface languages. Preserve exact reviewed wording, page theme/opacity, optional All meanings, dismissal/focus recovery and canonical reading geometry. Long meanings scroll below the stationary header/Close. The selected word uses a soft highlight/solid underline with the keyboard focus ring retained. No commit, push or publication. See [the scope](phases/QURAN_MEANING_CARD_LOCAL_2026_11_29.md).

## Refine publication spacing and source-note hierarchy — 2026-11-30

The owner supplies the current Wird and Al-Mukhtar PDF screenshots and asks to improve look and feel, alignment, padding, visual design and UX along the way. Refine the derived publication layout within the same correction-closure phase: consistent card/content insets, quieter inline references, compact source-note hierarchy, aligned numeral/reference runs and clearer section spacing. Preserve every religious/source word, selected reading, count, attribution and source-page identity. Natural whitespace at an original-page boundary is preferable to clipping, shrinking devotional text or changing reading order. Verify actual saved light/dark/navy PDFs before updating downloads. No push requested.

## Owner approves current book drafts — 2026-11-30

The owner approves the current draft and asks to mark it complete unless a major issue remains. Close owner review of this exact available draft snapshot, bound by file hashes in [the approval record](../learning/audit/owner-draft-approval-2026-11-30.json). Al-Mukhtar64/64 and full Umrah138/138 are complete, owner-approved translation drafts. Wird12/137 is an approved partial draft;125 original pages remain untranslated in the integrated authoring edition. Full English reader/PDF integration, complete primary-reference audit and qualified independent review remain separate open work. Do not present owner approval as independent scholarly acceptance or all-book completion. No publication or push is requested.

## Complete all remaining book translations — 2026-11-30

The owner instructs completing all125 remaining Wird pages and all books/translations, then reiterates continuation. All339 original-page English translations are now authored. Continue local source-English reader/PDF integration and closure of source findings through the existing correction layer, retaining edition-specific saved records and immutable originals. The earlier owner approval stays bound to its reviewed snapshot. Complete translation coverage does not invent independent scholarly review or close the855-occurrence reference audit. No push requested.

## Umrah reader first and linked-reference acceptance — 2026-12-02

The owner directs completion of the Umrah document/native reader before PDF work and before other books or curriculum modules. A clear reference that is easy to open satisfies the owner's content-review acceptance criterion; further exhaustive narration comparison is not a prerequisite. Preserve already supported corrections and named qualifications. This supersedes the earlier exhaustive-per-claim completion requirement for this module; it does not claim independent scholarly review. Complete reference access, visual design, navigation, source-page continuity, bilingual text, saved state and offline functionality, then handle Umrah PDFs. Do not broaden the work to other modules.

The owner-linked-reference acceptance also closes the Umrah reading-content gate for both languages. Make the full English reader available with the existing full Arabic reader, preserving other books' review gates and the separate PDF refresh. This changes local availability; it does not authorize this chat to push or deploy ahead of the owner's existing hold.

## Remaining book reviews and compiler recommendation — 2026-12-03

The owner asks to finish the incomplete book reviews and add visuals where needed. During the bilingual review, Al-Wird p32–33 is identified as extending the cited hundredfold repentance/seeking-forgiveness reports to several compiler-selected formulas. The owner explicitly chooses: “Keep the compiler’s recommendation, explicitly distinguish it from the hadith’s wording and count.” Preserve all formulas, their order and the page continuation. Identify the recommendation as the compiler's practical application, rather than claiming the two Muslim reports enumerate every formula with that count. Record complete bilingual editorial reading separately from exhaustive claim-level authentication and independent scholarly acceptance. See [the controlled phase](phases/BOOK_REVIEW_COMPLETION_2026_12_03.md).

## Continuous book flow, index ownership and editorial endnotes — 2026-12-03

The owner selects uninterrupted book reading rather than original PDF page structure, requests actual screenshots for visual agreement and places the desktop expand/collapse action inside the index sidebar. Preserve original unit identities and exact text, source access, bookmarks and saved reading. The owner rejects the inline restoration/correction explanations shown in the English reader: retain those authored explanations and source links as accessible footnotes/endnotes for storage and review, while concise citations and necessary practical source prose remain with the dua. No new religious assessment is inferred. See [the scoped layout phase](phases/BOOK_LAYOUT_REVIEW_2026_12_03.md); publication follows visual agreement and intact verification.

## Second curriculum image batch and eye visibility — 2026-12-03

The owner supplies `C:\Users\AhmedMahdy\Downloads\part 2` and asks to incorporate suitable images. Asked about the earlier eyes-out-of-view brief, the owner replies: “Yes, suitable photos may show eyes.” Apply that permission to accurate selections from this batch; it is not blanket pose or religious-content acceptance. Preserve one visible full image, short localized view choices, Next / Previous and all existing source/review boundaries. The [scoped phase](phases/WORSHIP_PART2_IMAGES_2026_12_03.md) and [selection review](../learning/worship-artwork/PART2_IMAGE_REVIEW_2026_12_03.md) record ten selected images and remaining precise requests.

## Curriculum image relevance and repetition correction — 2026-12-03

The owner reports that the same standing photo repeats within a section, then requests reducing repetitions and improving quality, UX and relevance as much as possible. This supersedes maximizing illustrated instruction count. Remove generic context/repeated placements; retain directly useful image details at one additive placement per lesson, including asset aliases. Do not replace a duplicate with an arbitrary different pose merely to retain coverage. Preserve original foundational illustrations of genuinely repeated actions, exact reviewed instructions and sources, complete text, short controls, optional images and review-only availability. See [the scoped curation](phases/WORSHIP_IMAGE_CURATION_2026_12_03.md).

## Instruction-first lessons — 2026-12-03

The owner requests the instruction card as the page beginning and less clutter around Try it yourself. Use one lesson title and lesson number in the sticky header, with instruction reading immediately beneath. Preserve objectives and save/co-learning tools inside About this lesson; keep maps optional. Place collapsed voluntary practice and adjacent-lesson navigation at the final instruction, without requiring practice completion. Preserve all instructional text, answers and sources. See [the instruction-first phase](phases/WORSHIP_INSTRUCTION_FIRST_2026_12_03.md).

## Explicit book pages and reading mode — 2026-12-03

The owner's latest instruction supersedes the earlier continuous-only preference: books open page by page, with continuous scrolling available through Reading options. Show source-page labels and dividers; put number-only duaa metadata alongside the reading. Remove the Review copy header badge while retaining truthful source/edition details and review evidence. This presentation instruction does not certify independent religious review, alter source words or regenerate exports. The mode is visit-local; existing normalized source-page progress and bookmarks retain their identities. See [the paged-reader phase](phases/BOOK_PAGED_READER_2026_12_03.md).

## Local nested controls and centered zikr follow-up — 2026-12-04

The owner reports disappearing nested menus/modals and volume controls, then requests middle/center alignment of the expanded zikr and says: “apply any rocmmendaitons locally. don't publish yet”. Apply the focused interaction repairs and centering locally. Fitting devotional passages center within the available reading canvas; long/enlarged passages retain top-first scrolling and canonical Quran remains unchanged. This supersedes the earlier top-led short-passage presentation only. Preserve all independent pending work. No commit, push or publication is performed for this local checkpoint.

## Local security foundation and publication hold — 2026-12-04

The owner asks: “can we aapply these recommendaitons without pushing changes and without causing issue to app?” Apply the bounded local security foundation: native update validation, optional signing preparation with the installed plugin, static-host security headers, separate security-scanning configuration and a truthful PQC/assurance register. Preserve all independent pending work, stored data, reviewed content, offline reading and existing Quality/Pages gates. No production keys, live account/edge settings, commit, push, workflow dispatch or deployment are authorized here. Signing enforcement, compatible-toolchain advisory remediation, live two-account/PQC verification and independent penetration testing remain explicit subsequent work. See [the phase](phases/SECURITY_FOUNDATION_LOCAL_2026_12_04.md) and [report](reports/SECURITY_FOUNDATION_LOCAL_2026_12_04_REPORT.md).

## Masbaha design versus colour, and complete publication — 2026-12-05

The owner rejects the unpolished Ivory screenshot and requires symmetrical, aligned, theme-consistent Masbaha. Global Settings offers both app colour and Masbaha design; quick settings changes the design only. Use Landscape, Minimal and Beads as shape/artwork choices across the existing themes. Remove the crowded arch and redundant target shortcut while retaining target selection in quick settings. Earlier palette-named prototypes are superseded; normalize their local preference values and preserve counts, targets, laps, reviewed text and other screens.

The owner then explicitly requests finishing Masbaha, pushing all pending changes to main and resolving release issues until deployment is verified. Their subsequent instruction explicitly includes everything uncommitted in every other worktree. This supersedes the previous local-only holds for the coordinated batch. Preserve independent source/device acceptance and private-service activation limits. See phases/CONSOLIDATED_RELEASE_2026_12_05.md.

After an explanation of the seven-day quarantine, the owner explicitly answers “Approve the two exact exceptions” for cross-spawn@7.1.1 and minimatch@11.0.10. No blanket exclusion or other package-age bypass is approved. Tar@8.0.2 reaches natural eligibility on 5 December 06:01:26 UTC and requires native/archive validation.

## 2026-12-05 — Complete pending-work preservation and bounded integration

The owner's all-worktree instruction includes historical safety batches. Preserve the six normally committed dirty worktrees, the completed book-review branch, the root audit snapshot and all seven older stash/index/untracked trees as reachable main history. Active newer source-reviewed publications and current interaction/reflow contracts take precedence over older conflicting variants. Restore missing source/evidence files and bounded reader repairs; retain alternate original implementations in exact source snapshots rather than silently replaying them over later approved work. The retired CounterGuidance pair stays retired (eec295b7). No history reset, force push, dropped stash, bypassed hook or new stash is authorized or used.

The restored font-map repair is verified against all 729 current full-Umrah Arabic PDF pages with identical raster, content streams and extracted text. Refresh its input provenance only after this verification; retain current saved-file identities. The primary-domain reviewed header rule is validated and applied as the sole response-header entrypoint, with HTTP 200 and browser frame refusal observed. Its policy is separate from GitHub Pages.

## 2026-12-05 — Repair primary-domain publication under release authority

Live inspection finds `wa-zaker.com` on a separate Git-integrated Cloudflare Pages project. Its successful main-push deployments bypass the documented Quality gate and omit SHA metadata, even while GitHub Pages Quality is cancelled. Under the owner's explicit instruction to resolve deployment issues and finish the release, disable only automatic production Git deployments (previews remain enabled). Add a trusted successful-Quality workflow using the existing exact-current-main verifier, frozen graph, unchanged budgets, root artifact/browser smoke, deployment identity, pre-upload recheck and live bilingual/offline smoke. Preserve the independent GitHub Pages artifact and native-update host. This repairs the deployed pipeline to the existing contract; it does not weaken or bypass Quality.

## Owner Quran viewport follow-up — 2026-12-05

The owner requests eliminating unnecessary internal scrolling, widening/compacting the Mushaf rail, simplifying reading settings and showing relevant desktop/touch instructions. This supersedes the previous continuous-scroll inline enlargement preference: reuse fitted complete-word portions while preserving the original printed source. The follow-up explicitly removes visible time/page numbering above expanded Quran progress, requires continuing screenshot evidence and retains visual/accessibility best practices. Seek values and navigation context remain accessible without a repeated visual row. See [scope](phases/QURAN_VIEWPORT_REFINEMENT_2026_12_05.md).

## Owner follow-up — Quran navigation arrows, 6 December 2026

Previous always uses a left arrow and Next always uses a right arrow in Arabic and English, including the desktop rail, tablet controls, listening pages and fitted enlarged portions. Arrow Left goes previous; Arrow Right goes next; help reflects the same mapping. Horizontal navigation groups retain Previous on the left and Next on the right. This explicit owner decision supersedes older physical Mushaf button/key direction contracts. Source pagination and touch swipes retain their existing behavior. Verification and screenshot evidence remain local; no commit, push or deployment is authorized for this continuation.

### Compact English listening refinement — 6 December 2026

The English phone regression exposed a full-height page plus an automatically expanded translation below it. Keep the native meaning disclosure initially collapsed in compact layouts, reserve its summary within the fitted page measure and open it beside the page on wide layouts. Preserve an explicit user disclosure choice across resizing/page turns. Long optional meanings retain accessible native scroll recovery.

### Owner planning gate — compact Mushaf controls, 6 December 2026

The owner explicitly requires researched mockups before further application implementation. The earlier local persistent-language-strip draft is not approved. Review Direct paging and Minimal controls, both using the existing settings entry for secondary reading/audio choices. These are proposals, not approved behavior contracts. Stop implementation until the owner chooses; preserve the local-only/no-push instruction and all independent checkout changes.

### Owner mockup clarification — audio tracks versus reading pages

Audio playback must keep Previous track, Play/Pause and Next track available. Reading without active audio uses the existing desktop page arrows/keyboard and mobile page gestures; do not add another permanent paging row or reuse audio-track controls for pages. Existing settings/menu actions remain a tap alternative. Revise the mockup into Audio playback and Reading without audio states, superseding the earlier Play/Pause-only and mixed-page/audio footer proposals. The mockup-before-implementation gate and local-only instruction remain in force.

## Approved immersive book reader — 6 December 2026

The owner approves the generated tablet/phone and contents/settings concept boards and requests implementation, working index links, source-supported nesting where useful, organized existing/book-specific settings, and real application screenshots after each milestone. This explicitly supersedes the permanent desktop book-index sidebar and its rail opener. Keep one on-demand protected contents overlay at every width, bookmark/settings in the compact header, source-note/page-jump access and a compact dock outside the sole reading scroll area. Preserve current edition text, source/reading-page distinction, state, downloads and paged default with continuous opt-in. See [the controlled phase](phases/IMMERSIVE_BOOK_READER_LOCAL_2026_12_06.md). Existing independent local publication holds remain; this is visual implementation/review scope.

Subsequently on 6 December 2026, the owner explicitly approves adding an optional, validated device-local `readingPage` hint tied to the book pack identity (`packSha256`) inside `azkar.learning.v1` `position` so reloading restores the exact reading page when several logical reading pages share one source `unitId`, and directs fixing all discovered visual design, UX, and accessibility issues along the way. Existing `unitId` positions, bookmarks, and sync boundaries remain unchanged.

### Owner-approved Home compact Qiblah & Full Qiblah refinements — 6 December 2026

The owner approved the two-checkpoint plan and concept depictions to:

1. Relocate Home's `< 900px` Qiblah tile into one compact interactive `HomeQiblaControl` beside `HomeLocationRow` directly below `#home-prayer-timings` (staying visible when timings collapse and keeping Masbaha full-width with no new desktop Home shortcut).
2. Refine the full Qiblah page with visible location provenance, softer dial glare, shortest-turn directional arc (`qibla-turn-arc`), explicit confirmed alignment badge (`✓ تمت المحاذة` alongside retained `qibla.aligned` heading `"أنت متجه نحو القبلة"` / `"You are facing the Qibla"` for existing test continuity), and explicit static north-up schematic fallback (`رسم ثابت • الشمال للأعلى` + clockwise dashed bearing arc) using one shared `useQiblaGuidance` hook. Work remains local with no commit, push, deployment, or release-notes change.

Subsequently on 6 December 2026, the owner explicitly directed that the small Home Qiblah card must display the live compass direction automatically without requiring a tap first (superseding the earlier passive-render restriction while retaining gesture-owned iOS permission prompts when required by the platform).

## Owner-approved Mushaf edge chrome — 6 December 2026

After reviewing the two original screenshots and refined image depictions, the owner explicitly chooses applying the approved layout to the app. Preserve the current app's button dimensions/heights and original Mushaf text/fonts/line layout; position header/footer at the screen edges to protect reading height, make index search discoverable and give each displayed page its own jump control. The owner's subsequent correction places Previous/Next inside the reading canvas edges, requires the tools menu to float as in the original image, and rejects global app-settings navigation: the header gear opens Mushaf settings. Omit duplicated settings/page navigation in the floating rail. Preserve keyboard, focus, pointer, contrast, reduced motion, responsive recovery, completion and original source order. This scope does not approve the separate mobile audio prototype. Existing local-only/no-commit/no-push/no-deployment instructions remain. See [the controlled phase](phases/MUSHAF_EDGE_CHROME_LOCAL_2026_12_06.md).

## Consolidated UX/UI, motion, reduced-motion, and overlay implementation — 6 December 2026 (local)

Under the approved `phase0_motion_plan_matrix.md` execution:

1. Consolidated reduced motion (`app` setting, `html.reduce-motion`, and OS `prefers-reduced-motion`) through `shouldReduceMotion` and gave `@media (prefers-reduced-motion: reduce)` parity in `surfaces.css` so press opacity feedback behaves identically across both still paths while `AzkarLibraryScreen.css` and `pill-controls.css` preserve `animation-name: fade-in` at `0.01ms`.
2. Consolidated overlay and scrim animation ownership exclusively inside `overlay-surfaces.css` (removing competing `tw-animate-css` classes on `[data-overlay-surface]` and `[data-overlay-scrim]`), added inert exit frames to `QuranWordPopover`, `MushafThemeNotice` (`useTransientThemeNotice`), and the safe-area/audio-aware `ReaderScreen` undo toast.
3. Enforced cold-open and index-jump page neutrality (`data-page-transition` only on adjacent page turns), synced Masbaha ring endpoint transitions and `tabular-nums`, stabilized standard counter digits across increments, calmed `.nav-active-cue` (`nav-cue-settle`), removed dead `WaveformBars` and `1200ms` startup splash delay, replaced layout-transition CSS rules with transform/static layouts, hardened `scripts/check-motion-rules.mjs`, narrowed `e2e/helpers/motion-audit.ts`, and explicitly preserved Glass `view-transition-name: none` per `glass-refinement.spec.ts`.
4. All changes remain local in the working tree with no commit, push, deployment, or `public/release-notes.json` edits.

The owner subsequently removes redundant top-left search, requests simple collapse/expand and Floating/Docked controls, and requires Play plus all important actions to remain available. Search stays inside the existing index. Keep explicit Play/Pause reachable in collapsed mode, preserve all existing tools when expanded, and retain source-page size/position across menu modes. Presentation choices are visit-local; the existing player/controller and persistence remain unchanged. Produce actual-app visualizations of all three menu states.

The owner's later screenshots request sufficient top/bottom menu padding and enlarged reading with the same physical canvas-edge page arrows, a smaller/absent footer and improved spacing. In explicit clarification, the owner selects **turn original pages; keep text-part controls separate**. Preserve all source text/fonts, use single-source-page steps while enlarged, retain scale across page turns, put named text-part controls in the existing header only when needed, remove the redundant bottom folio/portion bands and preserve keyboard/focus recovery. Reading settings relocation remains a proposal. The owner reiterates continuing locally without pushing; no commit or publication is included.

## Owner scrollable Mushaf zoom — local 6 December 2026

The owner requests removing the text-part bar and using scrolling through the entire current Mushaf page, retaining surah, juz and page number. This supersedes the 5 December fitted-portion preference and the edge-chrome enlargement follow-up for inline Mushaf only. Preserve separate page arrows, original sources/layout on reset and all offline/persistence/audio boundaries. No push; existing local no-commit/publication hold remains. See [the updated phase](phases/MUSHAF_EDGE_CHROME_LOCAL_2026_12_06.md).

## Compact prayer strip approved — local 7 December 2026

The owner subsequently removes the prayer graphic from the phone's top remaining-time header to recover space. Hide only that decorative graphic below the existing 600px phone/tablet boundary; preserve timetable icons, tablet/desktop graphics and all text/control information.

After reviewing the actual strip, the owner rejects its uneven spacing and insufficient visual polish. Refine the same bounded presentation: larger Qiblah allocation, no nested surface or bulky non-directional status glyph, concise visual state prompts retaining full accessibility, stronger primary typography and a quiet unboxed disclosure. Preserve 44px controls, full enlarged-text recovery, the upper time bar and no desktop Qiblah. Actual application screenshot review is required; no claim of perfect design or device certification is inferred.

The owner then requests progress as part of the timing header's top rather than a separate item. Integrate the existing 3px remaining-time track into the rounded card's top edge, clipping through the parent radius and removing its former separate row/gap. Keep the same value, accessible context, minute clock and inset control focus. This is the latest authoritative progress placement for this phase.

After reviewing the generated compact concept, the owner asks to implement the compact prayer area, add relevant prayer-specific graphics, include the progress bar above the card area, and exclude Qiblah from desktop. This supersedes the old Now/Next/shaded-interval presentation for the Home status only. Reuse the existing minute timeline, prayer graphics, shared progress and compact compass; retain disclosure, tracking, content, persistence and location safeguards. The ordinary height target yields to enlarged-text/accessibility recovery. Preserve independent work and the existing local publication hold. [Phase](phases/HOME_COMPACT_PRAYER_STATUS_LOCAL_2026_12_07.md).

## 2026-12-07 — Compact Home sharing and inline copy, local only

The owner approves the second generated navy/gold desktop/mobile concept, including an embedded Copy link action, and requests implementation without pushing. Replace the earlier single-button invitation with a passive compact panel and independent Share/Copy link Buttons. Share retains the protected sheet and opener focus; Copy works directly on Home, confirms briefly with text/check and provides selectable-link recovery after failure. Use existing semantic palettes/Home material, genuine bundled QR, bilingual copy and enlarged-text/accessibility fallbacks. This supersedes only the invitation's single-action/oversized geometry contract. Preserve independent pending work. No commit, push or deployment. [Phase](phases/HOME_SHARING_COMPACT_LOCAL_2026_12_07.md).

## 2026-12-07 — Reference-matched study depiction accepted

The owner approves the updated Translation/Tafsir image depictions and requests continuation with no clutter or unnecessary spacing. Implement the locally scoped deep-navy study palette, reference panel composition, centered authentic source identification, regular English serif prose, compact contextual options and complete responsive verification. Preserve existing reader control behavior and every verified content/state/offline owner. This supersedes the visual-plan pause; no commit, push or deployment. [Approved plan](phases/MUSHAF_REFERENCE_FIDELITY_PLAN_2026_12_07.md).

## 2026-12-07 — Aligned Home header, approved Option A

The owner selects the recommended aligned-card concept and requests implementation: location remains a distinct card beside the top coming-prayer header on tablet/desktop, with equal heights and consistent gutters above the full timetable. Reuse existing materials, icons and location controls; preserve phone layout, integrated top-edge progress and no desktop Qiblah. This supersedes the former below-timetable location placement at 600px and above only. Enlarged text and focus recovery take precedence over a forced single row. Independent work and the existing local publication hold remain. [Phase](phases/HOME_ALIGNED_LOCATION_LOCAL_2026_12_07.md).

The owner adds an explicit spacing correction after the aligned cards: the timetable must have balanced breathing room above/below, with consistent in-between gutters. Implement the local 16px vertical / 12px horizontal rhythm and preserve phone spacing.

## 2026-12-07 — Study page selector follows the Arabic page

The owner approves aligning the existing page selector beneath the Arabic Mushaf frame in desktop Translation/Tafsir split view. Preserve ordinary Mushaf centering, current page-turn/jump behavior and footer height; add no duplicate folio in the mobile study sheet. No push. [Local follow-up](phases/MUSHAF_STUDY_FOOTER_ALIGNMENT_LOCAL_2026_12_07.md).

The owner adds that the existing Mushaf navigation help must sit at the physical bottom-left, aligned with reading content in both locales. This supersedes its locale-dependent right/left placement; it remains secondary to the Arabic-page-aligned folio and preserves its compact/spread recovery. No push.

## 2026-12-07 — Approved Lucide reading toolbar and stable Options frame

Owner accepts the compact docked/floating/collapsed screen depiction and requires equal Options height for all tabs. This explicitly supersedes the Untitled-only contract for reading toolbar actions: use the scoped mushafToolbarIcons layer backed by lucide-react, 24px/1.75 stroke, 44px targets, 12px gaps and 10px corners, supplied dark colours with existing theme/accessibility recovery. Preserve action order/state in collapsed mode, retain separate المعاني and تفسير وترجمة, remove check badges and duplicate More, and keep resource panels unchanged. Floating movement includes bounded keyboard/drag/reset recovery. Options holds one bounded frame with stable title/tabs and a native scrolling body. Work stays local.

## Focused prayer header and centered wide-card badges — approved local 2026-12-07

The owner rejects the broad dashboard mockup and supplies the actual prayer-area crop as the visual baseline, then authorizes implementation. Preserve timing cards on desktop/tablet/phone, including their fonts, dimensions, icons, positions, states and interactions. Move only existing standalone tablet/desktop badge containers to the center of their top edge; preserve each glyph and keep phone badges unchanged. Refine the upcoming countdown header with a simple decorative prayer-icon frame on tablet/desktop, balanced padding and stronger countdown/name hierarchy. Preserve phone graphic omission, integrated top-edge progress, aligned location, compact Qiblah safety and enlarged-text recovery. This supersedes prior mockup suggestions for new timing-card anatomy, new status tags, forced rows or unrelated dashboard changes. A new monthly-calendar destination is outside this bounded visual scope. Existing local-only publication instructions remain. [Plan](phases/HOME_PRAYER_HEADER_FOCUS_LOCAL_2026_12_07.md).

## 2026-12-07 — Theme-aware reading help and resource-header refinement

Owner requests all-theme colour accessibility, small selection dots instead of overlapping checks, palette-following tooltips for each action and better use of Translation/Tafsir header space consistent with Mushaf chrome. This authorizes only the resource-header follow-up beyond the prior toolbar-only boundary; reviewed prose/sources/download/state owners stay unchanged. Header actions reuse shared reading buttons; Tafsir verse context occupies the existing subtitle instead of another prose row. No header/footer height increase. Tooltips retain local paper/ink through the portal and coordinate one visible explanation; native accessibility palettes retain precedence. Reserve original rail width so auto-spread availability stays intact. Local only.

## 2026-12-07 — Approved compact mobile prayer bar and icon-only compass

The owner approves the revised mobile concept and explicitly requests implementation: place remaining time first at the RTL right, Qiblah in the middle and city-only selection last, reduce the bar height and omit the repeated prayer name/time. After viewing the application, the owner removes visible Qiblah name/instructions and the city dropdown arrow, and requests centered, consistently spaced alignment. Retain full accessible location/compass/countdown state, a safe state-dependent compass glyph, existing timing disclosure and location-settings/GPS access. This supersedes phone-only presentation in the focused prayer-header/aligned-location phases below 600px. Preserve tablet/desktop, prayer tiles, all calculation/state/offline owners, independent work and the publication hold. [Scope](phases/HOME_MOBILE_PRAYER_BAR_LOCAL_2026_12_07.md).

## 2026-12-08 - Miniature mobile compass

The owner requests a functioning reference-inspired miniature compass with distinct state artwork and actual validation screenshots. Preserve shared sensor/guidance owners, safe untrusted states, compact bar geometry and the local publication hold. See [phase](phases/HOME_MINI_COMPASS_LOCAL_2026_12_08.md).

## 2026-12-08 — Separate study preferences from selected-ayah commands, local

The owner approves the concise menu review. Study options now contains only study text size and ayah linking. A separate contextual selected-ayah button exposes Copy, Bookmark and Details. Share stays direct in Translation and appears in that contextual menu in Tafsir, where no direct Share exists. The visible ayah reference remains read-only and is not repeated as a menu heading. Preserve existing reading/resource state, keyboard recovery, responsive header geometry and the local publication hold. This supersedes the selected-ayah-actions placement in the earlier study options decision only.

## Desktop Home location sizing — owner follow-up, 8 December 2026

The owner approves applying the generated location concept, then corrects the current-location button's small size using actual desktop screenshots. At 900px and above, stretch the independent button to the same full intrinsic header height as selection/countdown, use a 72px minimum width/height and matching 20px corners. Keep the aligned header allocation and natural enlarged-text recovery. This supersedes the initial 48px detached action recommendation only. Preserve phone/tablet and existing local publication holds. See phases/HOME_DESKTOP_LOCATION_LOCAL_2026_12_08.md.

## 2026-12-09 — Consistent Mushaf page frame and study geometry, local

The owner asks for stable page-arrow placement and consistent controls and page frames in ordinary and Tafsir/translation reading. This supersedes the 7 December continuous unframed study canvas and visible central rule: desktop reading pages and the study pane share the same subtle surface, radius and width, with only space between them. The visible Tafsir ayah circle shrinks within a 44px target. Preserve source content, the current mounted-page/loading boundary, navigation meaning, mobile sheet and all offline/state owners. The existing local publication hold remains. [Phase](phases/MUSHAF_FRAME_CONSISTENCY_LOCAL_2026_12_09.md).

## Complete first-use reminder selection — approved 9 December 2026

The owner approved the notification settings mockup and requested application. Select all ten reminder types and all five prayers for new readers, including pre-Fajr dua, Friday salawat and fasting preparation. This supersedes previous default-off first-use decisions for these three settings. Existing saved choices retain their existing normalization/merge ownership. Show a direct pre-Fajr choice during setup, retain gesture-owned permission, and provide explicit bulk selection in Notifications. Prayer customization uses a compact summary and accessible disclosure with selected prayer chips. [Scope](phases/NOTIFICATION_SETTINGS_POLISH_2026_12_09.md).

The owner further requests a modern time picker and every reminder enabled in the default settings themselves. All ten categories and all five prayers now default on through DEFAULT_APP_STATE and normalization of missing fields. Explicit saved false values continue to be explicit opt-outs. Time editing uses localized hour/minute/AM-PM controls and confirmation through existing protected primitives.

## 2026-12-09 — Rounded Mushaf chrome, docked default and contained daily progress

The owner requests clear, beautiful header/footer separation across Mushaf screens, aligned or visually grouped footer items, docked tools by default and correction of the floating phone/tablet progress pill. They explicitly add rounded edges and established visual-design/UX practices. Use the shared 14px control radius, quiet opaque reading-theme surfaces, contained 44px plan targets and a separate flexible progress track. This supersedes the previous floating initial state and overlapping compact inlaid label only. Retain visit-local floating/collapse options, Arabic-page-aligned study folio, canonical content and existing state/offline ownership. See [bounded phase](phases/MUSHAF_CHROME_PROGRESS_2026_12_09.md).

## 2026-12-09 — Fixed Mushaf chrome and consolidated study actions

Subsequent footer correction: the owner asks to combine the visible Share button and adjacent copying/options menu. Use one Share dropdown for share, copy, optional bookmark and details; preserve fixed chrome and existing action owners. See phases/MUSHAF_UNIFIED_SHARE_2026_12_09.md.

The owner rejects any header/footer expansion or downward displacement of reading content. Keep study/desktop bars at their existing 56px height, including narrow/enlarged recovery. Consolidate selected-ayah commands and reading preferences into one protected menu, retaining the independent resource selector. Remove the visible Study options heading and repeated menu labels; preserve accessible names. This supersedes earlier separate selected-ayah/preferences menus and additional header-row recovery for this surface. Full source attribution remains available in the resource menu when the fixed header uses ellipsis. See `phases/MUSHAF_FIXED_HEADER_LOCAL_2026_12_09.md`.

## Neutral Mushaf toolbar — owner follow-up, 9 December 2026

The owner removes highlighted toolbar buttons and asks for a one-word Tafsir/translation caption, smaller dock utilities and about 32px separation from reading tools. Use the existing neutral action surface for Play and selected tools, with semantic state, small dots and visible keyboard focus. Keep utility glyphs at 16px within 28px faces and 44px native targets. Preserve docking/collapse behavior and existing state/source owners. This supersedes earlier gold Play/selected-fill styling only. See phases/MUSHAF_NEUTRAL_TOOLBAR_2026_12_09.md.

## 2026-12-09 — Inline Translation/Tafsir density

The owner explicitly approves all reviewed spacing/highlight recommendations while preserving the main container layout. Replace circular badges/reserved number columns with inline native 44px references; format digits by content language (English translation / Arabic Tafsir), keep 8px entry gaps and existing prose sizes/leading, and use a subtle selected wash plus leading rule with separate blue keyboard focus. This supersedes the earlier badge/transparent-selection requirements only. Source content, footnotes, state, offline ownership and the existing local publication hold remain. Scope: phases/MUSHAF_STUDY_DENSITY_2026_12_09.md.

## Responsive Home header polish — 9 December 2026

The owner approves the complete responsive-header recommendation. This supersedes earlier always-visible mobile Remaining/city captions and the tiny absolute chevron. Preserve full accessible meaning, honest approximate locations, equal phone columns and existing action/state owners. [Scope](phases/HOME_HEADER_RESPONSIVE_POLISH_2026_12_09.md).

## 2026-12-09 — Direct reading-plan choices and free reading

The owner finds the dropdown difficult and the full recorded-page list unnecessary, and requests a polished modal with an option to read without a plan. This supersedes the October 19 compact-menu presentation for this form. Show small directly visible radio groups, first-class free reading, compact accurate totals and optional collapsed manual recording. Preserve all existing plan kinds, calculation/history/position boundaries and explicit Save/Cancel; retain access to the editor from reading options after free mode hides daily progress. [Scope](phases/MUSHAF_READING_PLAN_SIMPLICITY_2026_12_09.md).

## Home location and timetable disclosure — 9 December 2026

The owner removes the misleading location dropdown arrow and requests centered Qiblah and independent timetable disclosure. Subsequent screenshot feedback rejects the circular control, requests symmetry, a visible small phone city caption and 2px extra top padding, and explicitly prohibits disclosure from pushing the location text. Overlay a bare chevron at the bottom corner (logical start on phones, logical end on tablet/desktop) with no reserved side space, retain normal symmetric insets and equal summary columns, and center the wrapping city caption below the pin. Match the extra top padding at the bottom to preserve vertical centering. Keep the 44px target and existing localized disclosure semantics. This supersedes the preceding trailing location chevron, grouped countdown-chevron and narrow pin-only decisions. Preserve all existing action/state/source owners and independent pending work. See [scope](phases/HOME_LOCATION_DISCLOSURE_2026_12_09.md).

## 2026-12-13 — Owner approval of public Forty Hadith activation

After reviewing the Phase 4B closeout and its retained content and audible-timing review requirements, the owner states “I reviewed it. everything is fine. activate publicly.” This authorizes public activation and release of the accepted Forty Hadith reader. Record acceptance as owner-reported review. Enable the ordinary Learn entry and direct route in production, retaining source attribution and the estimated timing descriptions. Release from a focused current-main checkout and verify the deployed feature.

## 2026-12-12 — Masbaha reference composition

The owner reiterated the supplied Masbaha image during the isolated UX implementation. Place the selected reviewed dhikr inside the gold-outlined selector above the bead counter. Group Information, Listen, Share and Expand in a labeled circular utility row. Place Undo and Reset in a separate row. Use the real count and target. Beads is the default for new installations while explicit saved appearance preferences and legacy mappings are retained. Listen explains missing verified coverage until a recording is assigned. Preserve confirmation, source attribution, counting, focus recovery and enlarged-text scrolling. This supersedes the earlier three-action Masbaha footer composition.

## 2026-12-12 — Immediate Masbaha selection and centered modal

The owner requests a centered modal, immediate selection without Continue, and search only above thirteen items. Use native action rows. Arrow keys explore without choosing, Enter or a click selects, and dismissal keeps the active item. Preserve each item’s saved tally and return focus to the selector. Align the count, target and completion icon on the bead ring center. Start the odd bead at the tassel axis so both sides mirror.

## 2026-12-12 — Masbaha completion, daily progress and grouped beads

The owner requests completion feedback in a modal, daily accomplishments in a progress modal, a recent bar chart and Resume for unfinished rounds. Implement saved completed-round history for Masbaha in this phase. Keep the broader situational-collection occasion design in Phase 7. The owner also requests larger grouped beads with intelligent partial filling for larger targets. Use a stable centered ring, exact numeric count and visible scale, with immediate updates under Reduce Motion. Goals through 33 use one bead per count, 34–100 use 25 beads and larger targets use 20. Preserve the existing explicit New round action.

## 2026-12-14 — Phase 8 integration and one-line playback controls

The owner requests review of both local previews and one combined release candidate based on refreshed current main, preserving the released Forty Hadith work. Hold merge until combined checks pass. Coordinate active source chats to avoid duplicate heavy testing. The owner additionally requires the sleep-timer and similar utility buttons to remain on one line; use concise visible labels with complete accessible names and preserve target sizes and enlarged-text recovery. Physical listening, interruption, upgrade retention and TalkBack/VoiceOver remain exact-candidate acceptance.

## 2026-12-14 — Phase 8 acceptance and release preparation

The owner reports completing physical-device listening, interruption/upgrade retention and TalkBack/VoiceOver checks and accepts the combined candidate. Apply the final recommendations and prepare merge/push readiness. Mandatory CI may acquire hosted audio for integrity verification; local media downloads remain prohibited. Record acceptance as owner-reported and retain the normal local hooks, exact-commit CI and Cloudflare deployment checks.

## 2026-12-13 — Shared card hover reference

The owner supplies the Library Zikr Benefits card screenshot and requests the same hover effect for similar cards throughout the app, with a design-system update. Use its semantic primary edge and muted fill in the existing shared card recipe, with material-aware paint, stationary geometry, stronger keyboard focus, both Reduce Motion preferences and opaque accessibility fallbacks. This supersedes older shared hover-paint guidance only. Passive cards and specialized controls retain their existing owners. See phases/CARD_HOVER_CONSISTENCY_2026_12_13.md.

## 2026-12-14 — Remove obsolete application phone persistence

The owner approves removing the unused stored phone number after CodeQL identifies legacy contact persistence. Remove phone and lastPhoneNumber through the application normalization/merge and backup boundaries, and prevent profile hydration from restoring provider or remote phone values. Preserve account ownership, authentication, other profile fields, all progress and preferences. This is an application-state migration; no live account database or authentication-provider records are deleted.

## Android widget refinement — 14 December 2026

The owner approves the pre-implementation recommendations and requires retaining supplied boards/artwork as references. The [isolated phase](phases/ANDROID_WIDGET_REFINEMENT_2026_12_14.md) records the new metadata-header scope, unchanged provider identities, native dynamic content, three semantic themes and separate durable counting boundary. Work stays on the requested side branch while other integration continues. Source review remains required for an exact Dhuha time; visual approval does not supply a religious timing definition.

## Complete native widget family and supporting timings — 14 December 2026

The owner explicitly requests extending the current engine for Dhuha/other important timings and finishing all widget refinement. This supersedes W1's unavailable-Dhuha choice. Use a source-documented, labelled approximate Dhuha window (sunrise +20m to Dhuhr -10m), a separate mid-morning suggestion and dated sunset-to-next-Fajr night fractions, without changing the five obligatory prayer times. Continue the approved widget stages on the isolated side branch, preserve references and existing provider identities, and reuse the normalized progress/source/native-journal boundaries. No main merge or publication is requested.

## 2026-12-14 — Owner rejects initial widget composition and requests vector variations

The owner identifies mismatched button/menu sizes, spacing/alignment, detached graphics and poor fidelity to the supplied boards. They explicitly request widget options with and without graphics and high-quality SVG assets. Continue on the isolated widget branch. Use original supplied SVGs imported to native Android gradient vectors, provide Minimal/With artwork in gallery and per-instance settings, preserve functional native content and capture both actual variants. This supersedes the temporary PNG fallback for these supported illustrations.

## 2026-12-14 — Complete the prayer-card reference treatment

The owner asks specifically about prayer cards after the reading-card correction. The five responsive native layouts exist; the latest SVG pass had left the earlier silhouette in place. Complete the already-approved prayer reference work with the supplied mosque-arch SVGs, Minimal/With artwork captures in spacious Focus/Overview cards, and a compact live countdown where available native space allows. Keep strip/expanded tables minimal and preserve calculated timing/state owners.

## 2026-12-14 — Native widget density, language numerals and graphical finish

The owner explicitly supersedes the earlier 48dp native widget button size: max 40px, followed by a request for smaller controls. Use 36dp as the compact Android control height for this widget scope; retain full labels through native fitting and selected values as separate text. Widget numeral script always follows its language, ignoring stale overrides. Compact prayer cards remove separators, align metadata on one row, emphasize upcoming time/icon and show elapsed progress between actual scheduled prayers. Use gentle semantic-token gradients and keep artwork/minimal choices. Subsequent feedback removes the geometric texture from behind artwork so illustrations never overlap graphics or text, and aligns the prayer headline (icon, title, time, countdown) to the language start edge (right in Arabic, left in English), superseding the earlier "texture inside illustration column" note. This is an owner-approved exception to the earlier target-size baseline, not a claim of full accessibility compliance.

## 2026-12-14 — Owner approves final Android widget polish (Option A, flush progress, unified padding)

The owner approves Option A and all accompanying alignment/padding/microinteraction recommendations, supplying a home-screen flush-edge progress bar example. Expanded `4×3` timetables drop the inline `Remaining` countdown text/group for 8 pure single-line cells (`[icon] Prayer  Time`, `minHeight="36dp"`), keeping only the gold upcoming-cell highlight. Standalone `4×1` drops its nested tray card; `4×2`/`4×3` trays drop `1dp` borders. All progress bars unify to flush `3dp` bars hugging bottom container rims without corner overhang (`marginStart/End="6dp"` inside `14dp` trays, `10dp` inside `20dp` `widget_card` frames), including legacy `widget_prayer.xml`. Cards unify to `14dp × 10dp` standard / `12dp × 8dp` compact-enlarged padding (fixing Tasbih `200%` corner clipping; `12dp × 1dp` only at `≤50dp` effective prayer height), move `widget_configure` (`•••`) into `widget_header` on non-prayer families, keep `6dp` CTA clearance, share hero text baselines on `overview`, allow safe wrapping on `180×100` `compact_row`, and separate pressed vs keyboard-focused selector drawables (`widget_table_row_action_{mode}.xml`). Subsequent owner-approved review fixes align `WidgetConfigurationActivity` radio labels with their buttons, highlight active accordion chevrons, center Minimal reading `widget_subtitle`/`widget_source`, rebind `prayer_artwork` cleanly across `reapply()` toggles on `260×220` Focus cards, widen `WidgetCounterRing` inner text clearance, and consolidate shared `WidgetActivityLayout` renderer helpers. Strictly scoped to Android widgets, generator scripts, evidence, and documentation; `src/`, reviewed content, and existing unrelated audio work remain untouched.

## 2026-12-16 — Settings organization and widget discovery, local

The owner approved all recommendations after reviewing mobile concepts and explicitly corrected their order: Language and calendar lead Appearance & language, followed by app appearance, Home/card presentation and feature-specific Masbaha appearance. On Android, Home-screen widgets belongs directly in the Settings overview and search, near Prayer & reminders. Remove duplicate gallery actions from Appearance and About. The native gallery shows featured widget previews before optional preview controls and retains All widgets. Per-instance configuration shows the live preview and relevant family choices first, with type and material controls under Advanced options. Preserve existing widget provider identities, state ownership, selected values, Apply/Cancel behavior, localization and offline operation. Keep this implementation on `codex/consolidated-local-20261216` for local review and verify actual Android geometry and TalkBack separately.

The owner then approved three follow-up refinements: overview rows order Appearance, Reading, Accessibility; label the app material choice in Appearance; and carry the same saved-state summary into matching Settings search results.

## 2026-12-17 — Combined release and Home prayer-bar selection

The owner requests proper testing, merging of recent local changes, and a release to remote main before another widget review. The owner explicitly selected the compact Home prayer bar with city at the language-end side, an icon-only central Qibla dial, and the countdown at the language-start side; the expanded Qibla text panel from the competing screenshot must not replace it. The native timetable must include the validated Shorouk and approximate Dhuha times. Offer per-widget native app font, IBM Plex Sans Arabic, and Noto Sans Arabic choices, with IBM as the default for new instances; preserve explicit saved font choices. Keep connected native tests on the emulator-only preview package to protect the installed phone app and data.

## 2026-12-18 — Adaptive and exact-design Android widgets

The owner requests the complete widget improvement plan and emulator and connected-device testing. Keep live native text as the default, offer an individual exact-design image option and share the approved 3dp progress edge. Use the checked-in design references for the local preview. Physical launcher appearance, resizing, taps and TalkBack remain subject to device review before rollout. The [phase brief](phases/ANDROID_WIDGET_DUAL_DESIGN_2026_12_18.md) records the scope.

## 2026-12-19 — Figma prayer-board correction and hybrid widget rendering

The owner supplied the full prayer-widget board and identified it as the durable visual reference. Save the image in repository evidence. The owner corrected the RemoteViews-only approach: use native RemoteViews for the host, interactions, live elements and accessibility while Canvas/StaticLayout render the visual elements, particularly bundled Cairo text, that a launcher may substitute. The new board's inset progress track and marker supersede the earlier flush-edge treatment for the Figma-aligned prayer overview and compact variants. Keep other widget families unchanged until their references are reviewed. Do not capture or inspect the connected phone without explicit approval; finish emulator work first and reserve the phone for final validation. See [the alignment phase](phases/ANDROID_WIDGET_FIGMA_ALIGNMENT_2026_12_19.md).

## 2026-12-20 — Independent strict Glance preview

The owner approved Kotlin and Compose build plugins and Glance 1.2.0 dependencies in the isolated preview. Use Glance text and decorative graphics with best-effort minute updates. Keep the existing permission set and production widgets unchanged. Review each phase before starting the next. This decision applies to the independent preview and leaves the production hybrid widgets in place. The [implementation roadmap](phases/ANDROID_GLANCE_IMPLEMENTATION_ROADMAP_2026_12_20.md) records the complete sequence.

## 2026-12-20 — Widget B–E implementation authorization

After reviewing Phase 3, the owner approved implementation of all remaining widgets in order: prayer strip, compact countdown/ring, Shorouk/Duha and daily adhkar. Continue in the isolated preview with per-family evidence. The Figma board does not depict the daily adhkar grid. The source is the existing validated routine/Quran projection, without adding or changing religious text. Phase 8 remains the separate hardware, TalkBack, picker/configuration and release acceptance phase.

## 2026-12-20 — Prayer strip follows the Figma strip anatomy

During Widgets B–E implementation, the approved roadmap's Phase 4 text was corrected to match Figma: Widget B shows current interval, next prayer, countdown, urgency and progress; Widget A's timetable card retains the row of all five prayer times. This keeps the small strip readable at its declared 84 dp height and records the distinction in the plan.

## 2026-12-22 — Finish and release the six Glance widgets

The owner approves completing the visual and accessibility refinements, sharing every theme and the same organized settings across the six widgets, increasing text substantially and using IBM Plex Sans Arabic where supported. The owner requests emulator testing while the phone is unavailable and authorizes catalogue cleanup. Keep existing receiver identities and settings for placements. Use the public Glance text API for scalable live widget text and IBM Plex Sans Arabic in configuration. See [the release phase](phases/GLANCE_RELEASE_FINISH_2026_12_22.md).

## 2026-12-22 — Widget excellence, IBM Plex Sans Arabic in Glance, modern hub & CI hardening

After inspecting the released widget previews and in-app gallery screenshot, the owner approves applying all recommendations thoroughly: embed real `@font/ibm_plex_sans_arabic` inside Glance widgets via `AndroidRemoteViews` (with clean pre-API-28 fallback) and enforce one unified larger baseline type scale (`caption=13sp`, `body=15sp`, `title=18sp`, `metric=24sp`, `hero=30sp`) across all six distinct widgets; add `configuration_optional` and an optional uncluttered quick-settings icon on medium/large widgets; replace the outdated legacy `WidgetGalleryActivity` with a modern theme-aware Glance Widget Hub and replace `GlanceConfigurationActivity` Spinners with visual theme swatches and segmented controls; hide all redundant legacy widget picker entries while keeping existing placed receivers safe; and harden Cloudflare Pages deployment, live smoke timeouts, Firefox e2e stability, and signed Android release packaging. See [the widget excellence phase](phases/GLANCE_EXCELLENCE_2026_12_22.md).

## 2026-12-28 — Authentic narrative stories, local validation only

The owner requests that the weekly story be a complete narrative, drawing from authentic Sirah or Companion accounts, and approves the earlier modal styling recommendations. Use the title لطائف ورقائق, identify editorial retellings explicitly, preserve the reviewed hadith corpus, and register primary-source comparison for every new narrative. Four bilingual accounts are sourced to Sahih al-Bukhari 2311, 3798, 3701 and 4418. The owner's earlier instruction to prepare for release without releasing remains active: no commit, push or deployment in this continuation. See `phases/DAILY_LEARNING_MODAL_POLISH_2026_12_28.md` and `../learning/stories/SOURCE_REVIEW_2026_12_28.md`.

## 2026-12-28 — Reader and benefit-modal glossary pills

The owner requests compact, attractive word/definition pills below the supporting benefit and benefits beneath Qur'an passages within collection readers. Subsequent instructions explicitly extend the pills to the benefit/reference modal, require English labels and explanations in English mode, and require start-edge alignment (right in Arabic, left in English). Preserve authored Arabic wording, existing English benefits, hadith/source/copy controls and the existing Qur'an annotation toggle without duplicate inline lists. Record the 119 glossary translations against their exact Arabic definitions and keep this continuation local. See `phases/READER_SUPPORT_PILLS_2026_12_28.md` and `../learning/reader-definitions/TRANSLATION_REVIEW_2026_12_28.md`.

## 2026-12-29 — Release interface now; review the 360-day collection separately

The owner approves a mix of sourced stories and clearly labeled reflections for a future 360-day لطائف ورقائق collection. This approves the format, not individual Arabic or English wording. The owner subsequently chooses to release the verified interface now and publish the collection after item-level source and bilingual review. Keep the four draft retellings and the 360-day entry out of the published navigation until that review is complete. The current interface release includes the quiz and other approved refinements; it must not claim a 360-day collection is available. See `phases/LATAEF_360_CONTENT_PLAN_2026_12_28.md`.

## 2026-12-30 — Exact dependency quarantine exceptions for the release audit

The owner approves exact exceptions for `tar@8.2.2`, `minimatch@11.0.25`, and the latter’s required transitive dependency `@isaacs/nonrecursive-glob-match@1.1.13`. These build dependency changes resolve the advisories found by Security on `d7061f6e`. The owner approved replacing the initial `tar@8.2.1` exception after the updated audit reported GHSA-h4px-73qx-fmc4. The seven-day policy continues to apply to all other versions. These three versions remain pinned and the full Security audit remains required.

## 2026-12-31 — Classic phone default and a single desktop prayer row

The owner reviewed Phase 0 and selected Classic as the phone default. Refined remains a saved device-local option. The latest desktop instruction places the prayer icon, prayer name, scheduled time, remaining duration and disclosure in one row. Show the name once with its time beside it, and allow recovery at enlarged text. The follow-up reduces the desktop decorative glyph to 20px inside a 32px frame at default text size. Keep the timer's full localized accessible name. Phase 2 covers shared responsive cards, Benefits tabs, citations and scroll edges. [Approved scope](phases/RESPONSIVE_FOUNDATIONS_2026_12_31.md)

## 2026-12-31 — Complete all phases locally before publication

The owner explicitly holds every push and deployment until all roadmap phases and their individual verification are complete. This supersedes autonomous release timing for this improvement round. Continue local implementation, phase-scoped commits, tests and evidence. Give a short progress report after each completed step. Run integrated release verification at the end, then follow the owner's release direction. The in-progress push was stopped and origin/main was verified at 19b2ea47. Preserve completed browser cases and run the remainder as a local test command without a publishing parent process.

## 2027-01-01 — Standalone Android prayer timetable

The owner requests the full timetable as a direct widget choice and a compact painted surface for the expanded prayer widgets. Expose a separate Prayer timetable in the launcher picker and Widget Hub and keep the existing Prayer overview provider and per-widget settings. The full table uses the existing five prayer times, sunrise, approximate Duha and last-third time from the shared local projection. Keep the date and location adjacent to the overview content. The launcher owns the allocated home-screen grid cells. When an allocation cannot fit all rows at the chosen text size, offer an accessible route back to the app with resize guidance. Launcher and TalkBack acceptance are pending before publication.
