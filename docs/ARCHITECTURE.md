## Canonical Cloudflare R2 Media Layout and Custom Origin — 14 December 2026

Public hosted media resolves through `https://media.wa-zaker.com` (`src/app/content/mediaOrigin.ts`) backed by Cloudflare R2 bucket `azkar-audio` under three canonical families (`audio/`, `images/`, `data/`), removing redundant single-file folders and moving 663 unserved camera originals and superseded variants to private `InfrequentAccess` bucket `azkar-media-archive`. Redundant bucket `azkar-quran` was retired and deleted. Browser offline audio caches (`src/app/audio/audioOfflineCache.ts`) and Tajweed study caches (`src/app/content/tajweedStudy.ts`) verify and promote legacy `r2.dev` URLs to canonical `media.wa-zaker.com` keys using SHA-256 digests without re-downloading. Legacy R2 prefixes remain live during the soak window; see [R2 Layout](media/R2_LAYOUT.md).

## Direct Mushaf entry and reading-plan panel — 9 December 2026

Navigation, Alt+2 and Home open the canonical reader directly. An unnumbered Quran/Mushaf route resumes the normalized saved position; explicit numbered routes, including page 1, remain exact. The legacy Quran-wird overview URL remains supported. KhatmahReaderScreen composes MushafReadingPlanPanel inside the existing protected sheet. The panel owns visit-local editing/input state only and reuses the embedded draft editor and existing daily/overall/weekly selectors. App supplies historical daily goals, the last reading event and existing record/undo/plan callbacks. No persistence, merge, source, resource, audio or offline schema changes. [Scope](agent/phases/MUSHAF_DIRECT_ACCESS_2026_12_09.md).

## Mobile Mushaf location and section-based Wird

The compact reader’s location control shows the current surah and Juz. The footer folio shows the page and opens page jump. Selection adds Share to the footer’s existing end group. The daily count continues to open the same progress sheet. At narrow widths the decorative ring yields to the count and the existing progress line. Desktop spread navigation still identifies its pages separately.

A daily plan can carry a section unit, quantity and starting page alongside its page-goal fallback. Older daily plans remain page-based. The shared daily selectors calculate assignments against the bundled Madani page boundaries using pages already recorded in the plan’s earlier days. Today’s page range stays stable while reading, and the next unread page within the range drives continuation. The existing day history, normalization and sync pathways remain authoritative. Progress counts whole printed pages, including for section boundaries within a page. [Local phase report](agent/reports/MUSHAF_MOBILE_HEADER_WIRD_UNITS_LOCAL.md)

The shared Wird editor uses separate plan-type and daily-goal pickers. Daily presets are 4 pages, half a Juz and one Juz. Half a Juz uses the existing one-Hizb plan representation. Custom amount reveals unit and quantity fields, and the draft preview uses the same assignment calculation as the saved plan. In the ordinary desktop reader, the canvas has 4px of space at each block edge. The existing 56px bars, 44px actions and source-page geometry still govern the reader.

## Reversible Mushaf selection — 9 December 2026

useMushafStudy distinguishes deliberate toggleSelection from explicit select/navigate. Clearing selection records an explicit page-local null so fallback/playback cannot immediately reselect an ayah; changing pages restores ordinary context. Both reader hosts use the toggle for native ayah/reference activation. MushafStudyPanel keeps page-wide Tafsir mounted through deselection and passes selected identity separately from its loading/navigation anchor. No persistence, source, offline or audio ownership changes.

## Daily reading header progress — local 8 December 2026

KhatmahReaderScreen passes the existing shared daily goal/history result into pure MushafDailyProgress. MushafDesktopHeader and the phone top control band host one instance at their lower boundary. Desktop geometry reuses alignMushafHeader’s fitted source-width/offset properties without feeding a new measurement back into scripture layout. ProgressBar owns the existing finite fill transition; the label exposes exact localized counts and completion. No source, storage, merge, sync, audio or page-recording rules change. [Scope](agent/phases/MUSHAF_HEADER_PROGRESS_LOCAL_2026_12_08.md).

## Page-wide Mushaf Tafsir — local 8 December 2026

MushafStudyPanel supplies the current page's canonical ayah keys to the existing AyahTafsir/useTafsir owner. The hook reads them sequentially through offlineTafsir's verified chapter cache, retains independently recoverable entries and cancels obsolete page work. Selection uses those same results without restarting page acquisition. The panel opens at the page beginning; later selections reveal within its own scrollport, preserving manual browsing and recovering navigation focus. Source and explicit offline controls remain shared; the save-surah action applies to the selected ayah's surah. Contextual ayah details retain single-ayah scope. No scripture, storage schema, audio, progress or synchronization boundaries change. [Phase](agent/phases/MUSHAF_PAGE_TAFSIR_LOCAL_2026_12_08.md).

## Worship playback and navigation recovery — local 8 December 2026

`useWorshipAudio` invalidates waiting-module and in-flight starts on Pause/cancellation. Ordinary Pause retains the accepted clip and its unique logical learning-plan ID, allowing the single controller to resume its timestamp; navigation cancellation also clears that selection. Ownership uses plan ID plus learning purpose because Android resolves plan copies. Other playback contexts are never resumed or paused through stale learner state. Stage/unmount cleanup cancels pending starts. No new media owner or persisted field is introduced.

`WorshipStepPicker` focuses/reveals its current row during overlay autofocus using only its list's scrollTop. Dismissal/selection retain existing recovery. The final basic-guide action focuses the selected All steps control through the pane-local helper. Curriculum saving is moved into the existing resource/tools row and retains the normalized learning-state boundary, pressed state and status/error announcements. [Phase](agent/phases/WORSHIP_REVIEW_FOLLOWUP_LOCAL_2026_12_08.md).

## Study control/end-matter presentation — local 8 December 2026

MushafStudyPanel reuses its existing live header portal and state callbacks for separate resource-radio and reading-options dropdowns. Canonical selected context stays read-only; source metadata is attributed in the resource menu and full source disclosure. AyahTafsir moves only study navigation ahead of its supporting details and derives collapsed readiness from the already verified reading result. Inventory remains disclosure-driven in useTafsir; transfer/cancel/storage and confirmation owners are unchanged. A collapsed active transfer exposes the existing cancel callback outside its disclosure. Normal ayah details retain their existing navigation/labels. [Phase](agent/phases/MUSHAF_STUDY_CONTROLS_ENDMATTER_LOCAL_2026_12_08.md).

## Integrated study chrome — local 7 December 2026

MushafPageViewer owns one desktop study-header slot and supplies its element through a presentation-only context. MushafStudyPanel portals its existing header into that slot while retaining component state, resource callbacks and source ownership. The region is labelled by the same heading across DOM locations. The existing ResizeObserver boundary projects fitted study/source frames into header geometry and detects global-action collisions. Mobile uses the same panel with an inline header inside its existing protected sheet. No persisted schema or resource boundary changes. [Phase](agent/phases/MUSHAF_INTEGRATED_STUDY_HEADER_LOCAL_2026_12_07.md).

## Study inventory refresh — local 7 December 2026

useTafsir separates ayah reads from offline inventory. The full saved-resource status is read when Offline opens and when resources invalidate while open. Ayah navigation alone performs no full inventory scan. Existing reads still verify source checksums. Late disclosure results are ignored after cleanup. Presentation retains existing resource, storage and download owners. [Phase](agent/phases/MUSHAF_STUDY_POLISH_LOCAL_2026_12_07.md).

## Visit-local Ayah selection and contextual sharing — local 2026-12-07

`useMushafStudy` retains explicit `{key, page}` selection independently of default study/playback following. Both canonical reader hosts render selected actions through `MushafAyahSelectionBar`; this reusable component owns no storage, network or source reads. Canonical copy resolution and stale-request exclusion live in `useAyahClipboard`. Sharing reuses each host's existing immutable `activeAyah` request boundary and direct `AyahInteractionSheet` preview entry. Closing returns to the same selection and source page. `useAyahActivation` cancels moved/multitouch/scroll/blur gestures and guards consumed releases; touch-generated context events select, while deliberate desktop context activation retains details. No persisted schema or sync payload changes.

Existing footer/header slots own presentation: no second footer, no automatic dialog on selection and no timer-driven action changes from playback. Study width follows the actual fitted Arabic frame through the existing resize observer; English reference buttons occupy their own column so target geometry does not alter prose line-height. [Scope](agent/phases/MUSHAF_SELECTION_SHARING_LOCAL_2026_12_07.md).

## Unified Mushaf toolbar and options — approved local 7 December 2026

Both reader hosts use one options-open state and MushafReaderOptions. The component composes existing appearance/Tajweed controls, direction-aware native radio/tab controls and the existing bookmarks/focus callbacks. Wide rail layouts use an opaque Radix portal anchored to the actual options control with safe-area collision bounds; other layouts reuse ResponsiveSheet. View owns applicable reading/page layouts, toolbar side, contextual playback following, saved bookmarks and explicit hiding; Appearance owns the current palette and gated colour features; Help owns existing instructions, keyboard help and contextual references. No Advanced disclosure or font-size slider is added to this surface.

The separate Tafsir/translation toolbar entry opens/closes the existing study owner, selecting Tafsir initially in Arabic and English translation in English. The existing panel's resource switch remains authoritative. المعاني keeps its existing boolean/loading state and callback. Both entries remain distinct; no translation/Tafsir presentation, source, download, prose-size, linking or selection ownership moves into options. Phone playback is directly reachable without duplicating it in settings. Page-center taps have no Focus callback; explicit hide/show and keyboard controls retain visit-local behavior. Overlay recovery recognizes the new single options and resource entries. [Phase](agent/phases/MUSHAF_TOOLBAR_OPTIONS_LOCAL_2026_12_07.md).

## Compact worship step selection — local 7 December 2026

`WorshipStepPicker` composes the shared protected `ResponsiveSheet`, named native step buttons and current-step semantics. Curriculum/basic screen owners supply titles/current position and route or instruction callbacks. Dismissal restores the trigger; selection closes the sheet and focuses the selected instruction through `focusWorshipInstruction`. The component owns only visit-local open/selection state. Image identity/count and neutral navigation share `ViewControls` inline/enlarged. Reviewed clauses retain their existing elements and ordering while adjacent reminder decoration is consolidated. [Phase](agent/phases/WORSHIP_COMPACT_POLISH_LOCAL_2026_12_07.md).

## Shared worship frame ownership — local 7 December 2026

`WorshipLessonFrame` is presentation-only: it composes the existing screen/navigation primitives, one owned `[data-worship-scroll]` body and one responsive pair of native controls. Comprehensive/basic screen owners still select steps, persist progress and orchestrate audio. CSS container capacity selects side gutters or bottom controls; very short windows transfer scrolling to the outer screen. Non-scrolling frame chrome uses overflow clip so focus/scroll requests cannot move its controls. `focusWorshipInstruction` targets only the active owner, retains a visible selected progress item and always focuses with `preventScroll`; the older sticky-pane fallback remains for unframed consumers.

`lessonArrowDelta` rejects native widgets, ignored tools, overlays, selection, modifiers, repeated/composing and consumed events. Frame events must originate within its actual DOM, excluding portal content. `WorshipLessonScene` uses native target listeners bound on actual mount (including delayed portal children), consumes image arrows before outer lesson handlers and shares one native view strip inline/enlarged. Full image assets, captions, loading/retry and source/audio/state contracts remain unchanged. Reading prose/recitations use an independent flow beside media instead of spanning media across text grid rows. [Phase](agent/phases/WORSHIP_SHARED_FRAME_LOCAL_2026_12_07.md).

## Grouped Mushaf quick destinations — local 7 December 2026

MushafQuickDestinations and MushafShortcutEditor are presentation-only. MushafNavigationModal owns visit-local preview/edit draft/cancellable lookup; one explicit footer action commits destination navigation. Canonical ayah search stays in the content loader and searches only the selected Surah's existing pages. mushafQuickShortcuts is a bounded ordered list of validated surah:n/juz:n identities in AppStateSnapshot, composed through both reader hosts. Missing legacy preferences get defaults, explicit empty arrays stay empty, remote valid preferences replace rather than union, and local reconciliation preserves an explicit reorder/removal alongside unrelated concurrent writes. Clearing private data resets this user-curated list to defaults. No component storage/network calls, dependency or reviewed-content change. [Phase](agent/phases/MUSHAF_QUICK_DESTINATIONS_LOCAL_2026_12_07.md).

## Mushaf index palette ownership — local 7 December 2026

The same bounded follow-up uses a content-sized 62rem desktop dialog, a natural-height six-column Juz selector and four quarter cards per Hizb row at sufficient container width. The index exposes its current tab as data-index-tab so Surah search can keep stable geometry while results change. First tab visits clear inherited panel scroll before current-location reveal; subsequent visits restore their own offset. No density or tab-scroll state is persisted.

Both reader hosts pass their resolved MushafPageTheme into MushafNavigationModal. Its inline/portal root uses the existing named theme scope and data-mushaf-index-theme ownership marker; no new palette data or persisted state is introduced. Glass variable and overlay-paint exceptions are restricted to that owned index. Existing high-contrast/color-vision token definitions also target the local scope so those preferences retain precedence. The shared choice primitive adds an opt-in tonal variant; other callers retain their existing paint. [Theme phase](agent/phases/MUSHAF_INDEX_THEME_LOCAL_2026_12_07.md).

## Responsive Mushaf index — local 6 December 2026

MushafNavigationModal retains protected modal/toolbar-replacement ownership, caller-selected entry tabs, reader callbacks and page/verse bookmarks. MushafJuzIndex is presentation only; visit-local previewJuz is independent of currentPage. Selector activation changes preview only; a named Juz action or direct Hizb/quarter action commits navigation once. Container queries split selector/details only when real labels fit. Panel scroll offsets are visit-local per tab; search and explicit current-location reveal have separate ownership. Localized page input accepts three digit sets and validates the entire integer before calling the existing reader. No storage, sync, source metadata, font or dependency changes. [Scope](agent/phases/MUSHAF_INDEX_RESPONSIVE_LOCAL_2026_12_06.md).

## Current Mushaf direction and keyboard — local 6 December 2026

The owner correction supersedes earlier same-day direction descriptions: physical left / ArrowLeft advances; physical right / ArrowRight goes back, invariant across UI language. Semantic Previous/Next handlers retain canonical page order and their host-owned progress/offline boundaries. Shared keyboard guards yield to native widgets, overlays, browser modifiers, composition and consumed events. Enlarged source pages retain one-page turns and native vertical scrolling; scrolling from chrome controls returns focus to that region. Localized native tooltips/shortcut metadata share existing i18n hints. [Scoped phase](agent/phases/MUSHAF_DIRECTION_KEYBOARD_LOCAL_2026_12_06.md). No new dependency, storage schema or service call.

## Approved page-aligned Mushaf header — local 6 December 2026

The owner approves right-page surah / left-page juz alignment within the top header for spreads, and one joined centered selector group over a single page. MushafPageViewer projects actual rendered source-page centers into header geometry through its existing ResizeObserver boundary, including rail-state, font and page changes. Native selector identity, index callbacks and focus remain stable; edge-action collisions recover a second header row. This supersedes whole-header location centering for ordinary Mushaf only. Audio, source text, page fitting, persistence and navigation retain their existing owners. [Scoped phase](agent/phases/MUSHAF_PAGE_ALIGNED_HEADER_LOCAL_2026_12_06.md). No commit, push or deployment.

## Measured expanded audio header — local 2026-12-06

AudioExpandedHeader measures complete title/reciter font metrics and actual edge-action widths to choose a symmetric top row when they fit, including phones. It retains the full-width lower identity recovery otherwise. ResizeObserver, metadata mutations and font completion update presentation; cleanup disconnects all observers/listeners. Children keep their DOM identity and focus. Existing playback, scripture layout, state and protected menus retain ownership. See [the approved scoped phase](agent/phases/AUDIO_HEADER_SYMMETRY_LOCAL_2026_12_06.md). No dependency, storage, network, polling or publication change.

## Polished sharing presentation — local 2026-12-06

The approved identity follow-up uses `drawShareFooterBrand` to group the exact existing crescent/star paths with the native Arabic app name. Both exporters reuse the shared footer; the 26px wordmark is measured and optically centered without changing pagination, QR coordinates or persisted state.

Approved follow-up: `shareGlossaryTable` measures source-bound RTL word/definition cells before pagination in both exporters. Full glossary strings, definition bytes and full source names remain in captions and semantic text; only the exported source label uses the approved concise i18n copy. Oversized cells continue at measured line boundaries with repeated table headings and term context. The shared footer paints the exact symbol paths from `public/azkar-icon.svg` in palette ink, outside both QR quiet zones. Ordinary footers use 192px height with 14px vertical QR insets; paired QR footers retain 216px for their labels. The existing larger pagination reservation remains stable. No stored state, source content or network ownership changes.

Continuation follow-up: collection and ayah renderers paint `drawAppDownloadFooter` only on the final generated card. Both destinations share that boundary. Pagination continues to reserve the existing footer capacity on every card, keeping text flow, continuation identity and preview/download parity stable; selected subsets do not relocate the footer.

Optional `ShareDesign` flows through existing collection and ayah input/options; no persisted or synchronized schema changes. Both Customize views reuse `ShareDesignPicker`. Collection frame changes invalidate image generation while retaining the content/layout cache and compatible card selection. `shareCardOrnaments` owns decoration-only responsive paths and measured plaques; semantic source strings, Quran shaping/verse markers, pagination, QR generation and export dispatch retain their existing owners. Shared `shareCardLayout` measures the enlarged identity and footer with compact Square recovery. Export artwork is generated locally with existing canvas/font resources; no concept raster, remote asset request or runtime dependency is introduced.

## Mushaf physical turns and floating canvas — local 6 December 2026

Both Mushaf hosts provide explicit semantic Previous/Next callbacks. Physical left and ArrowLeft select earlier pages; physical right and ArrowRight select later pages in Arabic and English. The shared viewer's fallback uses the same edge names and scoped page bounds. Canonical spread order and fifteen-line geometry remain source-owned. Floating tools share the reading grid row with a full-width paper canvas and live side clearance; docking reserves the actual rail column, and collapsing recomputes the remaining reading width. Main rail cells, external playback and enlargement share the same usable width. [Scoped phase](agent/phases/MUSHAF_TOOLBAR_NAVIGATION_LOCAL_2026_12_06.md). Local only.

## Quick Share flows, caption parity & proportional sharing horizon — local 2026-12-06

`shareDispatcher.ts` enforces one cross-platform image-caption rule via `imageShareText`: when `includeCaption` is off (empty/omitted `text`), neither Web Share nor Android `NativeSharingPlugin` injects `wa-zaker.com/`, while `quickRoutineShare.ts` explicitly supplies `SHARED_APP_URL`. `AyahShareStudio` routes all single, multi-page, text, and ZIP exports through `saveFile(...)` alongside `CollectionShareModal`, and shares `ShareAppearancePicker`, `ShareFormatBar`, and `ShareMultiSaveMode` (`zip` vs `individual`). `nativeSharing.ts` serializes base64 encoding across multiple exports, and `NativeSharingPlugin.java` isolates shares in per-share UUID cache directories while pruning exports older than 1 hour. Both renderers (`collectionShareCard.ts`, `ayahShareCard.ts`) reuse `shareLandscapeHeight` from `shareCardLayout.ts`, bounded `waitForShareFonts(..., 2500)`, QCF network grace (`4000ms` in `quranGlyphs.ts`), layout caching (`cachedLayoutRef`) across palette switches (preserving valid card selections), and proportional artwork placement in `shareCardArtwork.ts`. Local work only; no commit, push, or deployment.

## Immersive book reader — local 6 December 2026

LearningReaderHeader presents Back/title/bookmark/settings; the reader owns actions and normalized state. LearningContents opens in one protected portalled Modal at every width, replacing the permanent desktop index. The floating contents opener and compact dock remain outside the single reading scrollport. Source notes, direct page access and reading/source-page distinctions remain available. useLearningPanelPalette copies the opaque reader palette into the portal so global Glass cannot replace paper/ink; supported reading overrides retain existing persistence. Logical page selection is visit-local for heading/search jumps and explicit turns, with an owner-approved optional device-local `readingPage` and `packSha256` hint on `LearningReadingState.position` so reloads restore exact split reading pages when several readings share one source-unit ID. Paged mode preserves the active page's `unitId` without rewriting coalesced URLs during intra-page scrolling. The position hook refreshes DOM references when that presentation changes. No content packs, routes, sync payloads or dependencies change.

## Fractional Masbaha presentation — local 2026-12-06

The owner-approved polish derives each bead's clamped fractional fill from count/target, and reuses the counter's finite tap sequence for one stationary highlight. App/OS reduced motion suppress feedback. Settings owns a collapsed localized explanation. The production artwork pack excludes retired divider/image beads while preserving all authored SVGs. No persistence or content boundaries change. See [the follow-up report](agent/reports/MASBAHA_FRACTIONAL_POLISH_2026_12_06_REPORT.md).

## Local Masbaha bead progress and sizing — 2026-12-05

The owner's local follow-up makes the existing counter surface own either radial or bead progress. Beads are 33 evenly spaced proportional goal segments inside the square button, with numeric accessible progress unchanged. Completed beads include a small inset mark; the next segment has an outline. High contrast, reduced transparency and forced colors retain the plain radial fallback. Focus mode preserves the selected progress presentation. The reading scrollport supplies size-container height after safe-area/audio padding, so counter size and gaps fit the remaining space; long/enlarged content retains native scrolling. No state, content or audio owner changes. See [the local phase](agent/phases/MASBAHA_SCROLL_POLISH_LOCAL_2026_12_05.md).

## Public learning candidate and private checkpoint transport — 2026-12-05

Learning candidates expose existing ablution/salat routes and English Al-Mukhtar/Al-Wird editions with source/review qualifications, unchanged saved identities and separate device-only learning records. The internal recording-review interface remains development-only. Build-only lossless packing moves the complete worship curriculum, basic content and presentation data into one precached binary. Exact round-trip tests retain every authored field and character. The screen boundary awaits that resource before mounting readers; failure/retry and offline availability remain explicit. Recording/chunk metadata compaction changes representation only and preserves bundle ceilings.

Private Tajweed maintenance verifies exact downloaded font-metadata bytes before parsing; JSON round-tripping must not round checksum-bound numeric spellings. Administrative checkpoints retain every source row in a bounded, hash-checked gzip/base64 envelope, with legacy uncompressed recovery and a 120 MB decompression ceiling. This transport stays in the private bucket; the gateway serves only signed descriptors and selected pages. Administrative requests retain their one-minute bound. No provider font or raw checkpoint enters the application/repository.

## Focused Mushaf index scrolling — release repair 2026-12-05

The existing focusable index tabpanel owns unmodified Home/End scrolling when the panel itself holds focus. A native listener is registered only while the index is open and resolves the current portalled/inline panel at input time; it is removed on close/unmount. Child controls and Alt/Ctrl/Meta/Shift combinations retain their native behavior. Both edges are explicit across native browser platforms. This changes no page selection, source text, persisted state or overlay ownership.

## Masbaha design and theme boundaries — 2026-12-05

Masbaha keeps one counting owner in App and the existing normalized snapshot. The optional device-only `settings.masbahaAppearance` selects Landscape, Minimal or Beads; legacy preview palette names normalize to these designs. Remote snapshots omit and reject this field. Both global Appearance and the transactional Masbaha quick sheet reuse `MasbahaAppearanceChoices`. Global theme/material tokens own all colors. Reusable presentation performs no storage or network operations. Decorative kit SVGs are losslessly packed at build time, decoded once, recolored only on theme changes and excluded from counting semantics.

## Local release-readiness boundaries — 2026-12-05

Browser tests, helpers and configurations have a strict `tsconfig.e2e.json` gate. Local browser commands own ports/build snapshots/reports/traces; full CI identities and artifact paths remain unchanged. Ordinary Pages artifacts and deployments gain disposable, API-write-blocked bilingual browser smoke alongside existing exact-SHA HTTP verification. Full-page Tajweed stays available in development/source review and isolated browser fixtures; ordinary production requires explicit `VITE_TAJWEED_PAGES_ENABLED=true` after the private delivery service is verified. Tafsir and accepted word study retain independent availability/storage. No backend activation or deployment is included locally.

## Shared measured export groups — local 2026-12-05

The subsequently approved text-only `drawShareBrand` centers each native Arabic/Latin line by its ink bounds. Both export engines reuse it. Crescent sources remain in reserved artwork but are omitted from the active production pack. No application-wide branding or source/state contract changes.

`shareCardLayout` owns the 8px export grid, equal 104px reading insets and shared header/footer geometry for collection and ayah images. Both renderers retain real glyph measurement, verified source text, QCF preparation and complete continuation exports. Verse-end glyph metadata is derived presentation data, never persisted or substituted into plain-text payloads. `drawShareReference` places logical directional runs and numeric components on one baseline to avoid canvas engines reordering Arabic-Indic chapter/verse ranges. `drawAppDownloadFooter` owns the measured locale-mirrored footer and both independently labelled QR identities; preview and download continue to use the same generated PNG. No network/state ownership changes. See [the local phase](agent/phases/SHARING_LAYOUT_RTL_LOCAL_2026_12_05.md).

## Shared-card branding and store footer — local 2026-12-04

shareCardBrand now aligns the Arabic/English wordmark as one centered column beside the existing crescent. The owner-approved follow-up removes ornamental flourishes and pins ordinary single-card titles near branding instead of centering the whole reading. drawAppDownloadFooter generates a public Play Store QR locally with the existing QR library and official configured PLAY_STORE_URL. Its black/white four-module quiet zone is independent of optional passage QR and source text. Both card renderers reserve the footer before pagination. No content/state/network ownership or dependency change; no publication.

## Optional source-matched Tajweed pages — local 2026-12-04

The ordinary and immersive Mushaf share `mushafLines`, source-owned fifteen-line data, font leases and the existing page fitter. QCF V2 stays the initial reading mode. Reading settings can opt into V4 for a visit; forced colours, preparation failure and an unavailable edition retain V2. The verified V4 source owns its Unicode words, full ayah text and line/glyph grouping. The three existing V2 semantic differences and two glyph-group differences are preserved as separate editions, never normalized. Full source ayah words go through exact study/context hashing, so V2 study annotations cannot silently attach to a changed word.

`useTajweedPages` lazily loads the resource service only on request. The service verifies a pinned-public-key ECDSA manifest, exact page/font hashes and identity/position/source shape. Original provider font bytes load through bounded CSS-connected faces; base palettes and CSS filters change paint only. Source verse markers remain unfiltered; canonical text, word colour descriptions and standard reading provide independent access. Font blobs are allowed only in `font-src`; no secret/API token is present in browser code. Zoom preserves font, base palette, filtered ordinary ink and measured source ink height.

A separate IndexedDB database owns optional page/font bytes, saved-descriptor freshness and mutation generations. Transactions bind checked bytes to the accepted manifest, reject stale writes/removal races across tabs and discard changed saved-page identities on an edition change. Validated visit-only reading survives storage denial/quota. Signed withdrawal and authorization loss remove the optional resource. Offline outages keep only a previously verified copy. App startup/online/visibility maintenance checks existing optional storage without creating it on a first visit; six-day rechecks leave recovery time before the provider's seven-day obligation.

The existing Cloudflare Worker has an application-serving, read-only page gateway backed by a **private** R2 binding. It never exposes raw snapshots/checkpoints or font exports. Server-only Content Sync handles canonical resource filters, opaque pagination, invalidation, complete row replacement, deletion and final-only checkpoints. Generation pages precede the atomic visible pointer; a private cleanup journal retries deletion of obsolete generation pages. Unknown corrected glyph/edition coverage withholds the renderer rather than serving an older copy as current. A daily maintenance workflow is prepared, disabled by default and not dispatched or deployed. Provisioning, secrets, exact-commit CI and publication remain owner-held; see the [runbook](external-sources/QF_TAJWEED_OPERATIONS_2026_12_04.md).

## Local sharing export refinement — 2026-12-04

The existing shareLayout/collectionShareCard ownership remains unchanged. Individual generated images draw their reading directly on the full canvas, while multi-item packs retain grouped surfaces. Single text width is 936 of 1080 export pixels; supporting LTR copy uses at least 48px. All Story layouts reserve platform-chrome clearance, including their sources/footer/optional QR; ayah exports independently reserve the same kind of clearance with their original complete-word/font pipeline. Home reminder sharing and implicit studio size start on Story; explicit feed/square/tall choices remain. Format destination tags remain visible outside the size guide. Exact source strings, text/ZIP payloads, continuation ownership and native dispatch are unchanged. See agent/phases/SHARING_FULL_BLEED_LOCAL_2026_12_04.md. No publication or Masbaha implementation is included.

## Selected-word gloss presentation — local 2026-12-04

The source/diacritics follow-up adds exact reviewed occurrence metadata for 2:230 and 65:2. MushafPageViewer supplies the existing word position; lookup verifies the exact bound canonical word before returning its explanation and declines ambiguous positionless matches. Complete ayah meanings preserve distinct repeated entries and canonical heading spans. The generator applies an explicit stale-checked extraction/mark-repair ledger to the immutable source before writing public chapters, while preserving both reviewed bundled subsets. No canonical Quran asset, persisted state or audio owner changes.

Word-meaning normalization locates definitions only. A normalized match returns the selected canonical word unchanged for its displayed heading; flowing-text matches use the exact selected source span. Existing glossary IDs, catalogue wording, definitions, offline assets and canonical Quran bytes remain unchanged. QuranWordPopover retains its shared portal/theme/focus/collision boundary; an intrinsic-width grid lets Close span the word/reference and explanation rows without imposing a 44px heading row. The bounded body still owns long/enlarged scrolling.

## Security boundary preparation — local 2026-12-04

`native/liveUpdate.ts` requires a checksum and an exact published-layout ZIP under the configured manifest's HTTPS directory; bundle IDs and native minimum versions are bounded, and manifest redirects are rejected. Optional signatures are forwarded to the installed native verifier. `scripts/live-update-signing.mjs` supplies protected-file signing and optional public-key-only native configuration; production key provisioning and native rollout remain pending. `public/_headers` supplies a separate anti-framing CSP plus nosniff/referrer policy without replacing build-injected resource CSP or cache rules. A separate local `Security` workflow prepares CodeQL and complete dependency auditing; the existing Quality/Pages gate is unchanged. See [the security/PQC register](SECURITY.md) for threat boundaries, open tooling advisories and deployment/device limitations. No persisted-state, content, service or runtime dependency changes.

## Audio availability and delivery readiness — local 2026-12-04

`nativeMushafDownload.ts` matches `VITE_AUDIO_BASE_URL` as well as the default R2 origin so custom audio-host migrations retain native Android range streaming. `mushafAudio.ts` selects its fallback `defaultVoiceId` from the first approved source-allowed variant rather than assuming index 0 is approved. `validate-audio-manifest.mjs` enforces `scripts/audio-coverage-baseline.json` across both web and Android source policies, validates all 114 `mushafAudio.data.json` records, cross-checks shared path/checksum/size metadata, verifies `audioVoices.ts` labels, bounds optional Mushaf/waveform `.bin` packs to `optionalAudioResource.ts`'s 250 KB/2 MB limits, checks worship-guide `existingContent` text bindings, and probes `Range: bytes=0-0` + CORS across `amahdy59.github.io`, `wa-zaker.com` and `https://localhost`. No religious text, recording identity or publication hold changes.

## Accepted word-level Tajweed boundary — local 2026-12-04

AyahInteractionSheet lazy-loads AyahTajweedStudy as an optional collapsed disclosure. useTajweedStudy owns cancellable selection/acquisition and explicit resource actions. tajweedStudy validates the pinned manifest/chapter bytes, bounded gzip decoding, source shape and exact app-word/context hashes. Canonical words come from the existing complete ayah page loader; relative Unicode focus is rendered only in the separate study area, preserving QCF glyph/font geometry. No word-meaning normalization or derived ayah-offset transfer is used. The immutable authoring projection delivers only app-word hashes/positions and accepted source conditions, without republishing the unverified reference Quran edition.

Explicit surah saving/removal owns only Cache Storage azkar-tajweed-study-v1. Read/open does not persist resources automatically; unavailable storage retains truthful visit-only study. Resources remain outside the install corpus; production uses the existing R2 host and development/browser tests use strict local chapter/manifest routes. Existing account/progress/Quran/Tafsir/audio stores and copy/share inputs are unchanged. See [accepted scope and remaining limits](agent/reports/TAJWEED_WORD_LEARNING_2_2026_12_04_REPORT.md).

## Worship navigation and source presentation — local 2026-12-07

`focusWorshipInstruction` performs deliberate Next/Previous/Return navigation within only the closest `.app-screen-surface`, measuring the current sticky header and focusing with `preventScroll`. It does not call ancestor/document `scrollIntoView` or schedule delayed scrolls. The legacy guide applies focus after its new stage renders. `WorshipNavigation` observes its own height to reserve real enlarged-title clearance; image choices update paint/focus without scrolling. `curriculumSourceGroups` prioritizes current-step evidence and deduplicates exact URL/display-label pairs without mutating source records or persisted lesson identities. Compact step metadata is positional; the ambiguous completion bar is removed. Every relevant recitation is rendered without disclosure state. Existing normalization, audio, offline and course-release boundaries are unchanged.

## Shared worship reading roles — local 2026-12-07

The owner's later consistency correction gives curriculum and basic course screens one shared UI font, retaining separate resizable size/weight roles for recitations, headings and support. Course recitations no longer opt into the separate global zikr-reading font class. Content strings and global reader preferences remain unchanged. `WorshipNavigation` supplies pane-local measured sticky clearance and a plain semantic title. `worship-navigation.css` defines resizable reading roles for both curriculum and legacy guide hosts. `WorshipLessonStepper` remains a wrapping group of native buttons with current-step semantics; direct selection preserves selected-button focus and visible progress, while sequential navigation focuses the instruction through the existing pane-local helper. The final step directly invokes the existing next-lesson/index route callback; no completion record or new persistence is introduced. Guide cards describe the existing normalized saved lesson/offset. `WorshipSupplicationSection` retains all authored cards and existing audio ownership, adding only a shared decorative icon and compact responsive presentation. Source/content, identity, offline and review-only publication boundaries do not change.

## Book and worship refinements — 2026-12-04

Existing curriculum instruction IDs remain the persistence boundary. Sentence grouping changes presentation only; exact card maps select the registered recitations for each action. The interim Abu Dawud 832 card retains its inability qualification and named assessment without inferred audio. Book continuation cues use the validated endnote continuation map without merging or renumbering units. Derived English publications reuse that endnote planner; original authoring remains immutable.

Full Umrah remains owner-published in Arabic and English. Unfinished English Al-Mukhtar/Al-Wird editions and the comprehensive worship course retain their review-only availability. An explicit source-page visit is saved before waiting for fonts; scroll fractions are measured only after layout settles, and viewing endnotes keeps the devotional position.

## Concise Tafsir resource boundary — local 2026-12-04

`tafsirAnchor.ts` pins approved manifest SHA-256 values and the current immutable delivery identity. `tafsir.ts` validates bounded manifest/gzip bytes, decoded lengths, canonical keys, source IDs and complete safe-text entries. `tafsirOffline.ts` composes that reader with the separate `tafsirStore.ts` resource database. IndexedDB transactions own chapter/manifest writes, the active edition and a mutation generation; staged updates activate only after the entire saved chapter set verifies and still matches. Cancellation/removal in another tab invalidates old tokens. No application state, bookmark, synchronization or existing resource-cache schema changes.

`useTafsir` owns request cancellation, visit-only/saved readiness and explicit transfer state. AyahTafsir is presentation inside the protected AyahInteractionSheet; canonical adjacent-ayah lookup asks the existing host to update sheet selection, preserving the underlying page/audio/progress. Source metadata and footnotes remain separate from Quran copy/share. The local optional-resource middleware serves only bounded manifest/chapter paths; production uses the existing R2 origin without adding the corpus to the install bundle. Full source/permission/update evidence is in [the contract](external-sources/TAFSIR_MUYASSAR_RESOURCE_CONTRACT_2026_12_04.md).

## Approved listening controls and recovery — 2026-12-03

The existing build-only emitted-string compactor now considers frequent short UI/locale labels before minification and accepts only a strict reduction in actual final UTF-8 bytes. It preserves the existing key/import/directive/eval/source-map exclusions and hoisted getters. Tests compare values, labels, paths, cycles and final byte counts. This supplies room for the approved audio controls without a toolchain/dependency change or weakened bundle ceilings.

FloatingAudioPlayer retains one controller and uses AudioTrackNotice for bounded preparation/buffering/error recovery in both sizes. Surah cancellation invalidates its request token without changing the playable source, natural-ending context or downloads. The compact metadata/adjacent chevron owns expansion; a separate protected-options button retains modal focus return. Expanded metadata is passive beside a named options icon. A mounted reading-node callback binds devotional follow listeners after the portalled canvas exists; collapse preserves following intent, and an explicit Return restores reading focus without seeking. Non-default rate, prescribed repetition and the actual sleep deadline are passive contextual text, not another clock/live region.

AudioOptionToggle reuses the shared ToggleTrack presentation through a small module (SettingsRow preserves its export). Binary controls expose switches, stable labels and separately described hints. ListeningTimingDetails discloses matching timing availability/loading/estimation/offline recovery through the existing optional loader. A visit-local high-visibility choice decorates exact active words without changing dimensions; the current main canvas inherits the choice until the player unmounts. No reviewed content, timing source, persisted schema, media engine, dependency or network boundary changes. See agent/phases/AUDIO_EXPERIENCE_2026_12_03.md.

## Current Umrah reader and derived PDFs — 2026-12-02

The owner's linked-reference acceptance makes the full Umrah Arabic/English reader available without changing other edition gates. Presentational Umrah guide, diagram and reference components use native semantics and receive page/language/actions. The compact reference index includes original-page access for all 138 units. The corrected English reader and six verified current PDF identities have separate manifests, so reader preparation does not silently reuse a stale PDF. Source packs, IDs, progress normalization and archival publications remain intact.

Lazy JavaScript modules discover their imports through the native module loader. Vite retains stylesheet preloads and HTML-entry hints while omitting repeated JavaScript preload lists from lazy callers. This removes redundant loading metadata; it does not remove modules or change the service-worker precache inventory. Existing bundle/startup ceilings and the baseline remain authoritative.

The Umrah reference build transform dictionary-encodes repeated collection/URL prefixes and page indices, then reconstructs the exact public JSON shape synchronously. Its scope is one known authoring file; unknown fields, malformed IDs, nonsequential pages and unsupported shapes fall back to the normal JSON build. No content, runtime dependency, saved state or network boundary changes.

The aggregate budget repair also shares repeated object-key shapes in the existing additional-recording JSON during build only. A tagged array envelope distinguishes original arrays from object rows; decoding restores own keys, nesting, order and every primitive synchronously before the default export is consumed. Real-catalogue tests compare every field before and after minification, including immutable paths/checksums and special own keys. Authoring JSON, eligibility/defaults, recordings and timing/persistence boundaries remain unchanged.

## Devotional book navigation — 2026-12-02

LearningContents passes visit-local heading/search/page intent to LearningReaderScreen. The reader resolves native semantic elements after bundled fonts settle and scrolls only its existing reading region. Matching never rewrites nodes, Arabic text, routes or correction paths. A same-page chapter intent retains its selected index row; an ambiguous contents/body label falls back to the original source-page start. Ordinary bookmark/continuation visits still use useLearningPosition. LearningPageJump is a presentation-only native disclosure/form; its pure resolver accepts localized digits and resolves actual sourcePage metadata before emitting an existing unit ID. Invalid input has a labelled field/error and cannot change reading state. Search previews are visually bounded outside the full selectable reading. No new persistence, network boundary or dependency is introduced.

## Native Android widget projection

The widget continuation adds separate Dhikr/Ayah/Daily Companion/After-prayer providers, preserving the first seven provider identities. Native reading cards use complete generated reviewed source records; insufficient space opens the full offline reader. Routine projections carry actual current-day done/total values and an allowlisted item-index/mode route; Quran progress carries its expiry. The companion supports time-based or fixed routine selection without recording completion. After-prayer entry passes the latest calculated prayer context to the existing source reader.

Widget Tasbih actions extend NativeCounterStore's journal rather than writing presentation snapshots. A serialized asynchronous receiver commits taps before rendering. A SHA-256 owner scope prevents cross-account handoff; the application persists the existing receipt before acknowledging. A last-acknowledged guard refuses starting from an unrefreshed projection. Multiple widget instances share one session. Scoped widget sessions may use target zero for open counting; legacy unscoped notification validation retains its positive-target rule. Journal mismatch/frozen/persistence errors retain data for recovery. Pure native rendering never edits app progress.

The native gallery renders the same RemoteViews with real local snapshots, passive previews, theme/size choices and Android's optional pin request. Settings → About opens it through the existing native plugin. The launcher owns final placement, resize and reconfiguration. No new service, network API or runtime dependency is added.

The isolated 14 December refinement appends PrayerCountdownWidget without reordering existing providers. It selects native compact/focus/strip/overview/two-column layouts from available dp and font scale. Chronometer delegates ticking to the host; the existing bounded boundary receiver owns prayer transitions and remains subject to Android/OEM delay. An optional sunrise entry is derived by the same calculation/IANA conversion as the five prayers and validated separately; old v2 snapshots remain valid. Dhuha has no fabricated exact instant. Appearance/calendar/location/time-format/numeral/artwork preferences remain per-instance native drafts. All presentation remains read-only. See [the scoped program](agent/phases/ANDROID_WIDGET_REFINEMENT_2026_12_14.md).

Prayer widgets store `calendar-{widgetId}` locally as Gregorian (default) or Hijri. The v2 prayer-day projection optionally includes `hijriDate`, formatted in the selected location timezone using Umm al-Qura and the existing app date adjustment. Native validation bounds the optional string and accepts older snapshots. Rendering uses the instance preference; missing Hijri labels ask for an app refresh without replacing valid prayer times. Apply/Cancel and deletion own the native preference; no application persistence or calculation boundary changes.

PrayerRailWidget is an additional provider sharing card index 0 and the same validated prayer model, routes and refresh receiver. The original provider identities remain in order; the new provider is appended to the native inventory. Renderer selects its generated icon-rail layouts by provider identity, with a readable compact fallback. Row typography fits actual native glyph advances and rounded cell geometry without truncating names/times. WidgetConfigurationActivity groups presentation-only drafts into native disclosure/radio sections, restores them across recreation and commits only on Apply; its fixed actions and scrolling body share one system-inset owner.

Android hosts negotiate AzkarWidgets version 2 and receive a bounded display snapshot through the native-services hook. Browser builds resolve that hook to the platform no-op. Existing older hosts retain v1. Native providers render local reviewed content, validate allowlisted routes, schedule inexact boundary refreshes and never write devotional progress. Per-instance material/theme preferences stay native. See the [isolated widget report](agent/reports/ANDROID_WIDGETS_LOCAL_2026_11_30_REPORT.md).

## Background Android audio ownership — local 2026-11-30

The owner approves one platform-native playback engine on installed hosts exposing AzkarAudio, alongside the existing single logical AudioProvider controller. NativeAudioProvider observes/controls AzkarAudioService; WebAudioProvider retains the current HTMLAudioElement for web and older native hosts. The existing Vite platform alias excludes native controller/service adapters from browser delivery. No runtime dependency, reviewed content, account payload or original download registry changes.

The service owns the media clock, OS card/actions, focus, queue and sleep deadline independently of React execution. Exact resolved recording metadata and token-scoped snapshots connect both interfaces. Cached source bytes cross a bounded, SHA-checked derived-file boundary. Timestamped natural-ending batches are additive and respect the configured progress-day boundary; pause/seek/Stop do not become completion. Canonical Mushaf text and saved listening are still rebuilt by their existing validation boundaries. See docs/audio/architecture.md and docs/ANDROID.md for preparation/storage and lifecycle limits.

## Compact audio presentation — local 2026-11-29

FloatingAudioPlayer reuses controller Previous/Next, surahNavigation boundaries/preparation and its existing expansion ref for a single title/reciter/chevron action. Container queries select horizontal desktop, two-row ordinary phone and enlarged recovery. Native seek, measured clearance, single media ownership and the temporary Reader counter remain intact. No dependency, content, recording or persisted-state change.

## Compact book reader chrome — local 2026-11-29

LearningReaderHeader owns one presentation-only Back/title/Index/options bar. The screen keeps only contents/options modal state; language and edition disclosures reuse options rather than additional header actions. The desktop Index button owns its existing visit-local visibility and focus. LearningContents begins with named tabs/search and independently scrolling results. The footer owns a stable source-page label and checked bookmark icon through the unchanged normalized learning state boundary. A root-relative container threshold gives enlarged narrow titles a whole line; ordinary bars use 6px block padding, 44px targets and physical safe-area bounds. No content pack, download, route or persisted identity changes are needed for this presentation.

The header's index action is icon-only, with expanded state and state-specific accessible/hover names. LearningContents maps current-unit reading order to the nearest preceding contents target, retaining the first row for duplicate targets; search/bookmarks use exact unit identity. A local ResizeObserver reveals only the selected index row after mounting/navigation/reflow. It observes the list/selected row while mounted, skips zero-height hidden lists, disconnects on replacement/unmount, and never scrolls the page or changes focus. No new persisted selection or timer is introduced.

## Haram reciters and offline acquisition — local 2026-11-29

The selected Abdullah Al-Juhani, Bandar Baleela and Ali Jaber masters append 342 exact-file variants without changing existing defaults/identities. The original 338-recording Mushaf catalogue remains bundled for offline recovery; expanded metadata and lossless waveforms use checksum-addressed optional resources with explicit verified Cache Storage for PWA/Android. `mushafAudioDownloads` selects an exact reciter without fallback and reuses `audioOfflineCache` transfer/verification/registry checkpoints through document-owned download sessions. Matching timing resources must also persist before offline readiness is announced. Generated Mushaf v1 records survive startup maintenance, and merging downloads preserves other reciters. Removal targets only the selection; a saved-audio/timing-failure checkpoint remains removable and retryable. See docs/audio/haram-reciters/README.md.

## Full-source Umrah review boundary — local 2026-11-29

The distinct dalil-al-mutamir-full resource reuses the safe LearningPack loader, optional content-addressed assets and independent normalized device-only state. A strict reviewOnly gate withholds it in ordinary production before reading/cache/download/position hooks mount. Existing adaptation and English identities remain unchanged. Definition lists and native disclosures are allowlisted without arbitrary attributes or executable SVG. Fixed source teaching geometry is rendered by the shared component, never loaded as executable pack content. A fingerprinted presentation sidecar labels reported recitations while retaining exact words, citations, order and continuations. The Glass wrapper excludes the stable book reader so its foreground and opaque canvas stay paired.

## Local audio navigation and following — 2026-11-28

The single AudioProvider owns lazy 114-surah navigation through `useSurahTrackNavigation`; ordinary azkar retain their playback-plan queue. Preparation keeps current playback available, respects paused selection and available selected voices, rejects stale requests after newer playback/Stop, and exposes recoverable errors. `useQuranPlaybackPage` resolves exact semantic words across printed-page boundaries; seeks reconcile with the actual media clock. Paged manual-browse and Follow actions update one synchronous intent guard as well as rendering state, so late translation/scroll callbacks cannot overwrite a chosen page. No persisted identity/bookmark schema changes.

Exact-recording provider estimates load through a bounded immutable index and checksum-verified optional resources, with independent reviewed timings retaining priority. They do not enter startup/precache. The existing timing cache supplies later offline reuse; first acquisition requires connectivity. All 338 newer Mushaf recordings have registered estimates, not independent listening approval. The remaining Arabic owner-preview batch has 38 transcript candidates for 33 recordings; English gaps remain explicit.

The expanded Quran AudioPlayerSurface owns the selected Mushaf theme and one continuous reading background. Read-only page wrappers own geometry and text, without nested Glass/frost or decorative paper boundaries. This keeps explicit reading-theme overrides legible without changing the normal Mushaf. The header opens one protected Tracks/Options panel; separate menu/footer refs preserve Focus recovery through portal unmount. Focus retains Exit/Lock, and no controller or audio element is recreated by these presentation changes. See the local audio phase and report for verification limits.

Surah metadata is a separate shared build chunk: its new use by the audio controller must not let Rollup absorb the Home/reading index into the deferred audio owner. Audio-owner imports retain stylesheet preloads while JavaScript dependencies use native module discovery, avoiding repeated optional preload tables. The existing build-only compactor emits SURAHS/JUZS literal rows plus a synchronous object mapping; authored metadata and every exported value/order remain unchanged. Round-trip tests compare all exported data, every page's surah/juz lookup and minified size, and reject executable/getter/reordered shapes. Hard output/startup ceilings and the bundle baseline remain intact.

## Release build literal compaction — 2026-11-28

Exact-commit release remediation keeps native reader index/settings panels above the measured compact-player clearance without refitting the underlying page. Canonical listening retains the applied paper ground with its ink rather than borrowing the outer audio theme through transparency. Nonmagnified desktop spreads may fit below the old 32rem floor when interface text is enlarged; explicit original-page magnification retains its overflow contract. Opening-page spacing preserves all eight source slots while giving their text the same readable allowance. Sharing derives its preview maximum from the actual bounded scroll area, preserving the complete card and 44px navigation targets. No content, state, prayer or recording identity changes.

`compact-chunk-strings.ts` runs after Vite minification and shares repeated emitted string values only when UTF-8 output shrinks. TypeScript's existing parser distinguishes values from property/accessor keys, module specifiers and directives; generated identifiers avoid every existing binding, and replacement whitespace preserves minified token boundaries. Hoisted literal getters preserve calls made before module evaluation through import cycles. Direct-eval and source-mapped diagnostic chunks retain their original output. Source catalogues, public URLs and reviewed text bytes are unchanged. VM regressions compare real audio catalogue values and exercise escaping, Arabic, scopes, accessors, minified control flow and early calls. This reduces deployed raw bytes with a small gzip overhead; the UI batch's measured Home startup growth is recorded explicitly in the bundle baseline. All hard ceilings remain unchanged.

## Canonical reading enlargement — local 2026-11-27

Consolidated-release geometry repair (2026-11-30): phone-control spacing is an explicit presentation input independent of index visibility, including the compact translation toolbar, so toggling translation retains the same page height. The line fitter measures fractional line/slot bounds and retains six-decimal fit precision; canonical slots/text and ink allowances stay unchanged. Listening recovery occupies a reserved 44px timeline slot outside Focus instead of inserting another footer row. These repairs add no persisted state, service or content boundary.

QuranReadingZoom keeps transient size/open state and supplies one header slot to MushafPageViewer. InlineQuranReading renders the source word array once in a native vertical scroll region, preserves a visible word anchor through size/viewport/font changes and registers Back recovery. The original canvas stays mounted, hidden/inert during enlargement, and returns at 100% with opener focus. Both reader hosts pause audio following and reset original-page magnification before enlargement, without changing the stored reading state. Excerpt/listening modal portion rendering remains separate. MushafSettingsSheet uses protected shared surfaces, existing normalized follow-app/theme callbacks and keyboard radio navigation; Advanced discloses existing original-page/layout/rail controls. No new persistence, services or dependency.

## Public application QR sharing — 2026-11-27, local

The owner-reported Home color correction passes the already resolved `homeVisualEffects` value through HomeAppShareSection to HomeAppShareCard, rather than inferring it from the application theme. Sharing and More opt into the same hero-glass/home-glass-surface family as their Home peers; a failed/disabled photograph returns them to solid presentation. The shared Home Glass companion now pairs its on-media foreground with an on-media background for nested outline Buttons, fixing light inherited fills under white labels. The books icon and sharing accent use on-media roles. Solid themes and body-portalled overlays retain their existing owners; no new persisted appearance state is introduced. See the local Home material color phase.

HomeAppShareSection owns transient opening and defers the domain-specific AppShareSheet until requested. HomeAppShareCard and AppShareSheet use the existing protected ResponsiveSheet and Button. The owner's screenshot follow-up removes destination selection and separate link/QR/save actions: one Share app action includes the bundled QR PNG when supported, otherwise the owner-supplied Google Play URL; Copy link remains quiet and secondary. appShareLinks embeds a 393-byte monochrome PNG with opaque white ground/four-module margins as a data URL so reopening never depends on HTTP image cache. The local authoring script uses the existing QR generator; runtime sharing decodes those exact verified bytes synchronously without canvas or a runtime generator. Native handoff occurs in the original click through the existing Android adapter or direct Web Share, with only the Play Store URL as caption. Manual URL selection appears only after copying fails; rejected/cancelled shares never download. Feedback remains local to the mounted sheet and actions serialize. No network QR provider, dependency, persistence, synchronization or device-pairing token is introduced.

## Android safe-area delivery — 2026-11-27, local

Capacitor SystemBars owns native inset dispatch; MainActivity initializes supported edge-to-edge once and keeps appearance/focus recovery separate from window layout. `styles/safe-area.css` normalizes all four native CSS values with browser environment fallbacks, respecting intentional native zeros. Existing shell, bottom-navigation, immersive and portalled-surface owners consume those shared values without a second physical inset. `useSafeAreaCollisionPadding` shares one root observer/resize subscription while popup consumers are mounted, publishes live physical edge bounds to Radix and retains caller-owned dialog collision boundaries. Debug-only native diagnostics observe geometry without replacing Capacitor's inset listener, pause offscreen and never acquire devotional/user data. Release variants omit diagnostic evaluation/logging. No persisted, content, prayer, sync or audio-controller boundary changes. See Android and the local safe-area phase.

## Inline Mushaf enlargement — 2026-11-27, local

MushafPageViewer composes the existing QuranReadingZoom measurement/portion renderer inside its paper instead of another modal. The canonical page stays mounted with its original fitted geometry; its contents are inert and hidden from the accessibility tree until return. The existing row owns one toggle, replacing the ordinary phone Focus slot in both host readers. Session-only size starts relative to the current fitted type. Portion navigation consumes its own keys; the shared overlay Back registry recognizes the named inline reading region without replacing its nonmodal semantics. Escape/return restore the surviving zoom opener. Flowing excerpts/listening retain their existing separate-modal presentation. No state schema, content, persistence, progress, cache or controller identity changes.

The shared QuranWordPopover remains body-portalled and page-theme aware, now with the protected opaque-surface marker, an aligned passive verse reference, exact explanation and explicit close/focus return. Collision measurement uses untransformed dimensions and remeasures content size; exceptional long/enlarged glosses scroll internally without dismissing themselves. Expanded audio builds on the existing single-controller responsive dock, wraps full voice names and keeps its ordinary options content-sized. The owner’s subsequent normal-reader correction keeps Quran’s canonical page centered with on-demand overlay options, continuous material and no redundant per-page zoom rows; ordinary non-Quran playback retains optional docking. Short/enlarged windows and open help retain native recovery.

## Cinematic worship-learning candidate — local 2026-11-27

The accepted generated style replaces the unaccepted procedural scene. `worshipArtwork.json` pins 17 WebP assets, intrinsic dimensions, bilingual alternatives and bounded detail focus; `worshipArtwork.ts` explicitly maps all 33 stages. The shared image component owns only transient full/detail/loading/error state. Routes, normalized device-only continuation and single-controller learning audio remain in their existing owners. Three.js and its types/chunks are removed. Originals and prompt/hash provenance stay in `design-sources/worship-learning` and `docs/learning/worship-artwork`; optional immutable WebP bytes use the existing local learning-asset middleware. No image is mirrored in RTL or installed with ordinary production while this guide is gated. Image/pose/source review is recorded separately from owner style approval. See the cinematic phase and report.

## Quran/Progress clarity — local 2026-11-26

Progress keeps normalized facts, existing date boundaries and Settings export. Fixed summaries and heatmap own Overview; Trends owns automatic charts, contextual prayer/routine details and explicit Friday/individual-zikr history. Removed garden presentation does not delete shared domain logic or records. Quran reuses all plan/reading callbacks with one weekly presentation.

## Optional OpenDua variants — 2026-11-26, local

Three checksum-bound owner-accepted recordings append to their existing exact-text segments under opendua-muhammad-jumah. Each carries dated variant-level review provenance; existing asset review records, defaultVoiceId, asset versions, assignments and manifest/cache version stay intact. The existing resolver owns explicit preference/fallback and unchanged offline integrity/export boundaries. About retains the source's required English credit and licence link; Settings explains the limited coverage. The authoring uploader validates acceptance and local SHA-256, refuses immutable overwrites and verifies public bytes/MIME/CORS/ranges. No production visual component imports the pilot corpus or original MP3s. The selected Quran comparison is separate generated authoring output; no provider timing enters live playback.

The owner subsequently accepts the exact complete-Al-Mulk comparison recordings by Al-Minshawi, Al-Hussary and Yasser Al-Dosari. Their three optional variants append to s-hm-110b with its existing default, range, version and cache identities preserved. Quran menu options derive only from currentEntry.availableVoiceIds; localized Quran names remain outside dua preference choices. AudioProvider's existing content-kind boundary writes only the Quran preference when switching these voices. Provider permission/owner acceptance, immutable uploads, exact-byte peaks and About credits remain authoring/registry concerns. Other Quran ranges and every annotation registry remain unchanged.

## Seamless reading header family — 2026-11-25, local

Next-release location follow-up (2026-11-26): HomeLocationRow consumes the screen-resolved place name regardless of GPS source; its accessible description retains the source. Home and Settings success notices use displayLocationName on the detected coordinates. Known presets format localized city/country; custom names and the bounded offline “Near” fallback retain their meaning. No stored coordinate/name schema, prayer calculation, network naming or sync change. Protected-surface paint remains unlayered; its viewport-width fallback sits in the base layer so component measure utilities remain authoritative.

Next-release Home learning composition: a deferred HomeLearningSection subscribes to the existing normalized device-only learning boundary and selects continuation exclusively from learningEditions. HomeLearningCard receives display data/callbacks only. No pack, image, PDF, cache scan or devotional progress is acquired to render it. Optional positive safe-integer lastReadAt records a reader-section visit alongside the existing position; legacy positions/bookmarks remain unchanged, with stable catalogue order when no recency exists. It remains outside backup/account synchronization like the existing learning records and is erased with them. The shared sheet initial-focus callback is forwarded to compact drawers, wide modals and non-modal ToolbarPanel; explicit cancellation wins, while compact default focus stays on its named surface.

ReadingHeaderSurface is a presentation-only in-flow wrapper shared by collection Reader and ReadingScreenChrome (Masbaha/Salawat). It borrows the owning canvas without a painted band, rounded background or additional frost. ReadingHeroToolbar, the shared 44px action recipe and progress colors consume semantic foreground/muted/primary tokens. Reading viewport, controls, keyboard/overlay origin, counters, normalized state and routing retain their existing owners. Ordinary Header and existing sticky scroll protection remain authoritative; this is not blanket overlay transparency. Home photography, publication covers and independent Mushaf paper retain their existing domain roles.

## Shared overlay family — 2026-11-25, local

ResponsiveSheet retains Radix/Vaul modality and the existing layout tiers. useOverlayOrigin captures one opening snapshot before autofocus, from shared reference-counted activation listeners, explicit toolbar edges and inherited menu origin. ToolbarPanel portals ordinary phone Mushaf options/settings into the viewer content slot; useToolbarPanel permits one ordinary panel per reader frame, independently of nested blocking dialogs. The surrounding bars remain usable and the paper remains mounted but hidden while covered. Trigger recovery crosses menu handoffs without storing DOM references in application state. Existing content-specific sheets and wider docking remain. Shared overlay-surfaces.css owns finite entry/exit, dynamic viewport bounds, overscroll containment, shared radius and app/OS still alternatives. No persistence, content, routing or audio boundary changes.

## Completion reflection and collection sharing — 2026-11-25, local

Approved greeting follow-up (2026-11-27): CompletionScreen's header consumes separate localized blessing/acceptance labels in a wrapping row; the completed category owns h1. The visible completed-count summary is removed, while optional existing streak feedback moves into the current details Modal. The main ordinary layout has three rows instead of four. No count/history/progress derivation or sharing payload changes; the azkar list still derives the actual collection/prayer/mode for sharing. Existing session timestamps and responsive desktop-modal ownership remain. See agent/phases/COMPLETION_GREETING_LOCAL_2026_11_27.md.

The owner's 4px spacing/larger-check correction changes only the existing screen/card CSS and shared icon sizing: 16px main gaps, 12px action gaps, 8px secondary gaps, 56px check/28px glyph and a static themed finish. CSS container rules deliberately stack long English wishes and omit their separator on narrow surfaces. No new listener, timer, animation owner, package or geometry measurement is introduced.

Local viewport follow-up (2026-11-27): CompletionScreen owns transient Session details Modal state instead of native in-flow disclosure. Frozen time/date and optional garden status retain their existing inputs; explicit opener focus supports return in WebKit. CompletionReflectionCard separates stationary heading/source/Benefits from a labelled native quotation scroll region. The owner's density follow-up gives the grid intrinsic height capped by the shell instead of stretching the reading track, removes automatic quotation margins and reserves 1.5rem screen-edge padding. Existing useMediaQuery selects the shared protected desktop Modal at 900px; the same screen-owned session metadata survives responsive presentation changes. The modal content uses intrinsic flex layout and the shared available-height variable, avoiding cyclic percentage/grid sizing; phone/tablet keep size-container recovery. No geometry measurement subscription, synthetic scroll positioning or persistence change is added. The lazy sharing status is visually hidden so loading cannot add page height. Shared Modal explicitly marks its existing modality and has a focused-content Escape fallback limited to the foremost overlay and unhandled keys, preserving nested menus/native dismissal. See agent/phases/COMPLETION_VIEWPORT_LOCAL_2026_11_27.md.

Desktop completion composes a fixed check/Close row from the existing Button/icon layer above its scrolling content, replacing the phone's in-content check. Close cannot overlap enlarged text or lower actions. The shared Modal remains the focus, dismissal and protected-surface owner.

CompletionScreen composes CompletionReflectionCard from the unchanged reviewed Benefits catalogue through completionReflection's deterministic session seed. benefitEvidencePresentation supplies the same source labels to completion and Benefits. Quran keeps the shared canonical renderer, Arabic text and attributed existing English meaning; failed/offline optional glyph preparation retains its Unicode recovery. Session completion/progress remains owned by useSessionHandlers. App supplies the actual stored completion timestamp/level when available so Benefits navigation cannot extend a finished session or change a shared abbreviated completion. Session details are transient native disclosure state; no persistence or synchronization contract changes.

Explicit Share lazily opens the existing CollectionShareModal with real mode/prayer-filtered items, localized collection titles, the current theme, balanced composition and all-card scope. The studio owns the contextual reading link and existing source/repetition/export rules. Private time, streak, completion phrases and progress records never enter its payload. This supersedes the historical completion-only phrase export for this entry point. See agent/phases/COMPLETION_REFLECTION_LOCAL_2026_11_25.md; the publication hold remains.

## Native system-bar presentation — 2026-11-25, local

applyAppAppearance resolves the shared CSS --system-bar-background after setting theme/material/accessibility state, updates browser theme-color and delegates native appearance to native/systemBars. AzkarSystemBarsPlugin accepts an opaque hex ground; SystemBarAppearance selects contrasting icons by luminance and retains an older-Android navigation fallback. MainActivity owns UI-thread window updates and focus recovery, retaining only the last native color outside the normalized devotional snapshot. The native shell pseudo-surface protects the already reserved top inset without adding padding. No visual component calls a plugin, and no counting/content/offline/synchronization boundary changes.

## Language-specific Learn editions — 2026-11-25, local

Learn separates interface language, resource identity and content-edition language. Existing Arabic resource/routes/state keys remain stable; the completed English Umrah review edition adds a validated language query and an independent normalized device-only reading identity. The safe semantic pack carries optional language/direction and fixed diagram kinds, never raw executable HTML/SVG. Edition-aware optional asset verification, job/readiness/removal and PDF export reuse the existing boundaries; shared illustrations survive removal when another saved edition uses them. Draft editions are visible only in development/isolated review builds, with no ordinary production language option until review. See `docs/learning/README.md`.

## Home responsive material and shared motion — 2026-11-25, local

HomePrayerOverview reuses useMediaQuery for the existing phone/wide presentation boundary: one shared phone rail surface or five wide card surfaces, with one chronological DOM and unchanged screen-owned models/callbacks. Wide rows use intrinsic subgrid content sizing instead of a fixed empty footer area. Passive badges remain absolutely positioned. No persisted/responsive-shell tier or prayer-domain state changes.

Shared route snapshots explicitly apply the same standard duration/easing to group/old/new app-content pseudo-elements, and disable those pseudo-animations for either app or OS Reduce Motion. This closes a gap in ordinary universal element selectors; the existing safe View Transition callback/fallback owner remains unchanged. Page/control/overlay motion is verified by route-family endpoint evidence and existing interaction suites, not replaced by a new animation system.

Settings keeps its existing targets, direction and AnimatePresence owner while supplying the intended transition through the actual Motion prop. Reduced CSS also clears retained delays. These repairs change presentation timing only, with no callback, route, persistence or state-ownership change.

## Home corner status and split location — 2026-11-25, local

HomePrayerOverview presents the existing dated model and normalized tracking record as independent temporal/recording indicators. Passive status glyphs are absolutely positioned over the card corner; future unrecorded prayers render no badge. Badges reserve no grid track or timing width, and the original desktop/tablet dimensions and typography are retained. Hidden localized descriptions and native titles preserve meaning without visible footer text. The current marker is decorative redundancy for the shared Now/Next context. HomePrayerSummary places its context on one line when it fits, with natural wrapping and an accessible 44px compact disclosure control.

HomeLocationRow remains presentation-only. Its city button opens the existing settings route; its crosshair passes the native opener to the unchanged explicit location callback. Busy state is announced locally and the existing screen-owned result dialog restores that opener. The containing surface is sized to its content rather than the prayer grid. No service, timer, state schema, calculation or synchronization boundary changes. This presentation supersedes earlier two-line/status-footer/separate-Change descriptions only; see agent/phases/HOME_PRAYER_STATUS_LOCAL_2026_11_25.md.

## Learn resources and native reading — 2026-11-25, local

LearnScreen and LearningReaderScreen are deferred route owners. More and Azkar compose navigation callbacks; reusable LearningContent, LearningContents, LearningOfflineActions and UmrahStageArtwork receive data/actions and make no storage/network calls. The reader renders a validated semantic tree and uses the existing fonts, app text preference, icons and protected Modal. Source Arabic retains independent language/direction. A stable opaque reader base prevents Glass photography from competing with devotional text; compact named 44px controls preserve reading room at 320px/200%.

The learning service verifies content-addressed optional text/images/PDFs before use, independently verifies cached bytes, retains download work across screen navigation and removes all indexed versions of a requested book. Device-local normalized reading records are separate from core AppState and synchronization; private-data erasure clears them, and full erasure additionally clears publication downloads. Settings loads Books management only when expanded. Future guides and hadith collections share the resource destination and stable identity model, with independently reviewed content rather than daily completion semantics. See [Learn delivery/content contract](learning/README.md).

## Deliberate Home prayer tracking — 2026-11-25, local

HomePrayerSummary owns presentation of current/next context and a screen-owned disclosure callback. HomeScreen keeps its transient expanded choice across scroll/clock/resize/overlay updates; HomePrayerOverview composes dated records through trackedLocation without storage or network calls. The selected prayer opens only after native activation in PrayerTrackingDialog, using protected ResponsiveSheet/Modal, existing PrayerMomentPanel/PrayerActionsCard and immediate App-owned writes. Compact guidance expands within that overlay; desktop retains complete inline columns. Shared focus scope owns resize recovery, native Android Back/Escape and opener restoration; browser history retains existing route navigation. Reading closes the overlay before existing reader navigation. No automatic modal is clock-driven.

The header contains only dates and Now/Next. The timing grid and location follow in the ordinary scroll flow, with inert/aria-hidden disclosure endpoints and one finite grid/opacity transition. useScrollElevation supplies the same threshold-only state as other headers. ResizeObserver measures only the persistent header for scroll padding and short-viewport release. The old automatic-fold hook, duplicated compact row and fold-space reservation are retired. Shell tiers, calculation/availability/recordability, dayKey, normalization, persistence and sync boundaries are unchanged.

## Home prayer overview and explicit location — 2026-11-24 (local)

HomePrayerOverview and HomeLocationRow present screen-owned models and callbacks. The five-prayer grid and shaded interval share the existing timeline; they do not calculate, record or persist prayer state. The summary pairs labels with prayer names beneath them and keeps the next countdown inline at normal sizes. A screen-composed location slot follows the grid. Compact layouts have one material owner; desktop has five independent card surfaces, one interval-summary surface and one location-footer surface. Container queries reflow enlarged desktop content while retaining its card anatomy.

Home reconnects its intrinsic header measurements when the compact prayer row mounts or unmounts at the desktop breakpoint. Fold-space reservation uses the current row after resizing, preserving content coordinates and native scroll recovery without writing a corrective scroll position.

useHomeLocation owns explicit detection, duplicate-request prevention and stale/unmounted-result rejection. App's existing location callback owns normalization, persistence and reminder reconciliation. Refresh preserves calculation preferences and failed detection preserves the saved location. The screen owns the protected result modal and return-focus reference, and holds the expanded prayer section during the request/result so the disabled trigger remains available for focus recovery. Change opens the existing location-settings route. Presentation components perform no storage or network work.

## Home startup and offline acquisition — 2026-11-06

Home launches start the shell import before starting the overlapping Home import. This preserves the normal order of the shell and Home styles, including Glass and reduced transparency. Both callers share one Home import promise and the regular screen boundary owns localized loading and retry feedback. The startup bundle check walks the entry, shell and Home graphs together. Home uses reviewed Al-Baqarah metadata for its evidence rotation, while the complete text, transliteration, translation and page boundaries load through the full collection or listening paths. The install cache retains the complete reading chunk and the Ruqyah route hydrates before rendering.

Explicit Mushaf downloads bound each active resource request. A stall ends the job and leaves independently verified page and font files available on retry. The Android audio bridge checks each response's declared byte range against the returned bytes before advancing. Downloaded audio still requires full-file size and checksum verification before publication.

## Local optional update and Masbaha settings

Release metadata can announce a new browser build while its offline shell is still preparing. Preparation checks or awaits the service worker without activating it. A ready worker goes straight to activation after the reader accepts, then uses the existing bounded handover and one-time stale-worker recovery. Later applies the existing per-release deferral while downloads finish. The Android host keeps the downloaded bundle as a candidate in memory and selects it for the next load only on acceptance. The plugin continues to own bundle validation and rollback.

The compact Masbaha settings sheet holds only draft dhikr and goal values. Apply delegates to the screen's current target or switch workflow. A changed dhikr with an active count still requires its save/reset confirmation. The screen continues to own persisted counts and targets.

## Combined release recovery — 2026-11-03

AccessibleCombobox consumes Escape from its own popup at window capture before parent document-level dismissal, preserving the enclosing plan dialog and restoring its trigger. Compact ResponsiveSheet defers protected-dropdown Escape. This is transient overlay ownership only; no route, stored state or native permission boundary changes. Header subtitles scale their leading with font size; Progress date context uses a block box for correct enlarged-text measurement.

## Reading viewport focus intent — local completion

useReadingFocusIndicator owns only a transient DOM presentation marker. Collection readers and useStandaloneReadingFocus share it; document capture listeners distinguish deliberate Tab entry from counting/device/pointer events without preventing native events or altering focus, shortcuts, saved counts or persistence. Listeners resolve the current ref, clear on focus exit/window blur and clean up on unmount. No data schema or global persisted modality is introduced.

# Application architecture

Paper texture is a device-only appearance preference normalized through the existing state boundary and retained from the local base during foreign snapshot merges. The explicit remote-settings whitelist omits it. Appearance switches update App-owned state, atomic appearance application sets `data-paper-texture`, and one CSS token gates the shared static PNG. Reload/reset uses existing persistence; no new storage, timer, remote schema or texture renderer is introduced.

Final-touch downloads use a small document-owned external store (`src/app/downloads/downloadSession.ts`) for the active controller, truthful progress and one completion notice. Route unmount does not abort offline playback acquisition; explicit cancellation/private-data clearing does. Reload requires explicit resume using existing verified-file checkpoints. No job URL/content or new application-state schema is persisted. ZIP/file handoff remains screen/gesture-owned and ZIP work cancels on departure. Status refreshes cancel stale scans and yield between file verifications; actual resolved voices and optional page/juz selection use existing content/download boundaries. Native persistent-file migration remains a separate Android handoff stage.

Quran word/HUD styles load from their owning reader components rather than the global stylesheet. The unused-CSS inventory includes non-ignored untracked working-tree files, preventing false cleanup recommendations during local development.

Bilingual Quran uses one ordered ayah list as its scroll owner between stationary in-flow header/footer controls. AyahMushafText reuses reviewed per-page glyphs/fallback; direct verse Share opens the existing AyahInteractionSheet in its full share studio without a duplicate export system. Modal plan pickers portal within the owning dialog with bounded collision geometry so focus and text opacity stay protected.

## Stable screen return and Month entry — 2026-11-02 (local review)

retryableScreen retains only successfully loaded component code and shares an in-flight import. Rejected imports clear pending state so explicit retry still works; unmounted instances cannot set their state. Screen-local/user data is not cached. Repeat Library/Quran visits mount the downloaded screen directly instead of inserting a loading placeholder for a resolved import. Their one local opacity arrival replaces a competing route snapshot; Library section history still round-trips, with local panel feedback and no whole-page transition. Shared tabs use immediate selected paint and a stationary finite finish. Their finish stays in the existing pill stylesheet; shared card-action/panel/ordinary-header recipes load with their reusable components, and Quran arrival loads with its screen. Keep feature-only presentation out of the startup theme without changing motion or visual semantics. Unqualified Progress and primary navigation default to Month, preserving explicit period URLs and all date/calculation/storage semantics.

## Stationary filter surfaces — 2026-11-02 (local review)

ProgressScreen keeps one header date action, selected range context and view tabs in its sticky owner. The existing ProgressRangeToolbar/custom-date validation runs inside the shared Modal; selection closes back to the opener without adding in-flow geometry. Metric selection remains a separate labelled action opening the shared protected Modal with draft/apply/cancel/reset and explicit focus return. ResponsiveFilters portals phone controls into ResponsiveSheet while query/group ownership stays in AzkarLibraryScreen; wide controls remain direct. Shared Card/control paint is presentation only, with protected menus on layer 110 above sheets/modals on 100. No persisted progress, routing, calendar, normalization or remote schema changes.

## Audio continuity boundary — 2026-11-02 (local review)

Prayer reminder audio is an optional saved reminder setting, normalized to silent for older state. The selected Arabic/English recordings are bundled for the web and Android rather than fetched at delivery time. Foreground web delivery attempts audio only while visible; the existing notification text remains the fallback. Native local alarms select a language/time-specific Android sound channel. Audio settings do not alter prayer instants, reviewed reminder copy, daily completions, or synced state ownership.

AudioProvider owns device-only listening checkpoints and a session-only sleep deadline. listeningBookmark validates its version, age, IDs, context and positions and rebuilds through buildPlaybackPlan/current reviewed assets before offset restoration; no raw URL/content is restored from local storage. Clear-private/local-data signals stop playback and cancel pending restores before storage removal. Sleep expiry pauses and never emits completion. Settings receives capability callbacks; presentation components perform no storage/network operations. Shared AudioQueueSheet delegates selection to the existing controller and preserves paused state. No app-state/account schema or runtime dependency change.

## Readiness and safety summaries — 2026-11-01

Settings Notifications groups actual permission, next configured reminder, selected location/timezone, existing test and platform limitations. The summary reuses getNextReminderDelay and explicitly allows completion-based suppression; it is configuration visibility, not confirmed OS alarm registration. The test does not guarantee later delivery. Account data receives actual local-save results from App, confirmed account sync time and paired-device transfer state independently. Offline shell readiness requires the native bundle or active worker plus cached app-shell HTML; optional audio/full Mushaf readiness remains in Downloads. No persistence schema, database or merge behavior changed.

Telemetry emits only allowlisted coarse screen names. Routing records committed hash transitions in a bounded 64-entry monotonic timeline. Buffered interaction entries retain the screen at their start; navigation LCP/CLS/TTFB retain the entry screen. Scope is explicit. Existing collector CLS thousandths, DNT, absent-endpoint behavior and error privacy remain intact. These diagnostics do not establish complete standard web-vitals lifecycle parity or field acceptance.

## Reliable updates and first-use setup — 2026-11-01

Web update attempts allow 120 seconds for offline download/install, independently of the four-second activation handover. The controller observer starts before messaging the registration's current waiting worker. AbortController cancels expired/superseded attempts and removes listeners; late completions cannot activate or reload. Existing stale-worker recovery still preserves user-download caches and saved state.

The production custom domain returned a four-hour HTTP cache lifetime for sw.js during diagnosis. Cloudflare Pages `_headers` now explicitly requires fresh worker/release-manifest responses; fingerprinted assets retain their existing delivery. Verify the actual custom-domain headers after publication. GitHub Pages does not interpret this Cloudflare-specific file.

New installations preselect prayer, four routine reminders, Friday reading (09:00), Friday dua (60 minutes before Maghrib) and pre-Fajr dua (20 minutes before Fajr) when completing onboarding. Stored settings are never overwritten; missing new optional settings remain off. The deferred FirstUseSetup screen provides separate explicit notification/storage actions, location/notification Settings links and optional Continue/Close. Ordinary saving needs no browser permission. Context reminders use existing selected-location prayer/timezone helpers and browser timer/history boundaries plus the native seven-day queue. Native contextual IDs remain inside the existing cancellable 10000–19999 range. Browser closure limitations remain; no server push service is implied.

Every zikr/dua collection joins daily current-tally rollover on boot, midnight and foreground reconciliation, including situational collections, lazy dua partial counts and collection-reader page positions. Same-day entries resume and event collections retain their explicit New session action. Al-Kahf alone retains its weekly cycle, including its lazy reader identity and page position. Saved IDs, sessions, historical daily records, bookmarks and the independent main Mushaf position remain unchanged. This is a reading convenience, not a new daily religious obligation.

The Friday companion's dua reader uses one dated device-local current tally, cleared on sign-out and read as empty after midnight. Its independent weekly activity remains monotonic and synchronized: a fresh reading or tally undo does not erase the historical activity record. Friday practice records and Al-Kahf keep their existing cycle.

Home's checksum-identical compressed reminder package is shipped as a deferred app asset and precached. It no longer depends on the external R2 host for first acquisition. Reads still verify pinned byte length/checksum before decoding and retain the existing verified cache; an 8-second abort releases stalled acquisition for retry. First-load failure has localized visible status/retry instead of a silent missing card. No religious source, schedule or package byte is changed.

Build-only audio literal interning shares identical long string values in the two existing manifest modules, leaving reviewed authoring files and every exported object unchanged. Actual-manifest round-trip tests cover all text, hashes, variants, attribution and review metadata. This creates room for the local reminder asset within the unchanged output ceiling; no browser decoder, data format, dependency, media-controller or persistence change is introduced.

Home retains the verified current reminder while a replacement loads. Failed first catalogue acquisition retries on online/visible recovery, guarded against overlapping work and removed on context change/unmount. Successful minute ticks reuse the existing verified promise/cache; there is no polling retry or additional clock. Reviewed source selection, timing, checksums and focus-pinned reading remain authoritative.

## Ordinary-page layout consistency — 2026-11-01

The shared Header defaults to the ordinary 80rem page frame and responsive page gutter. A shared CSS title recipe reserves a 44px row with subtitles below it; Library and Settings reuse that recipe without replacing their scroll owners or heading hierarchy. Search now uses the same visible header and frame while preserving its native field label and deferred search/index logic. Progress keeps its full-scrollport opaque wrapper and moves the common measure/gutter onto its inner controls, matching its body. Utility content uses the same frame/gutter; Category keeps its narrower form body below an ordinary outer header. ReadingScreenChrome/Reader explicitly opt into compact devotional geometry; immersive Mushaf and Home prayer alignment remain separate intentional contracts. Layout checks compare measured coordinates and reflow across ordinary routes in both directions and enlarged text.

ProgressMetricCard contains reusable presentation only: normalized values, metric identity, localized quantity/caption and navigation arrive from ProgressDashboard. Theme tokens and CSS container queries own color, hierarchy and reflow. No storage/network request, extra index, animation clock or dependency is added. Existing icon exports and the shared ProgressBar supply the symbol and bounded fill feedback.

## Progress title/filter/export refinement — 2026-11-01

The owner replaces three Progress tabs with Overview and Trends and restores the shared visible Header. At the existing 600px compact boundary, the date editor is initially hidden behind an accessible filter action; the applied range remains in the title subtitle. Completed preset/custom choices close the filters and restore focus to their visible opener. Wider screens keep adjacent date/two-tab controls. The opaque full-width sticky wrapper and native focus-clearance boundary remain authoritative.

Settings Account & data owns a shared DataExportMenu sheet offering the existing normalized/restorable full backup separately from dated progress JSON. The app passes a snapshot-bound async callback; progressExport loads only on export intent and reuses existing index/range/unknown-goal rules plus the native-aware file dispatcher. The Progress page no longer mounts its former Records table or file-export UI. Exact chart tables, calendar date details, data schemas and persistence remain intact. Shared form labels, native date fields and protected select primitives supply the same control anatomy.

Compact Settings subheaders retain a 16 CSS px maximum inline gutter and fixed 8px Back/title gap, so enlarged text keeps its reading width beside the 44px Back action. Downloads storage-details headings/status and diagnostic label/value rows wrap independently at narrow enlarged widths; no clipping or storage-behavior change is introduced.

## Progress mobile and scrolling correction — 2026-11-01

The owner supersedes the frost-only Progress header. One opaque full-scrollport sticky wrapper owns an unconstrained inner control row, protecting gutters and keeping enlarged controls reachable in its bounded scroll area. The body owns page gutters separately. Heatmap cells reflow through a named container query instead of horizontal scrolling; physical up/down keys follow actual rendered columns. Phone date activation opens exact records in ResponsiveSheet with native close/focus recovery, while wider layouts retain inline detail. Fixed colour scales and date/month exploration preserve the shared range and persisted data.

## Progress recording calendar and rolling range — 2026-11-01

The approved heatmap refinement supersedes the separate seven-day presence strip/latest-day list. Unqualified Progress visits default to the typed `last30` rolling range; explicit `day`, `week`, `month`, `year` and `last30` links round-trip. A selected range owns Overview, Trends, Records and JSON export; heatmap date/month exploration never changes it. Last 30 days is thirty inclusive civil dates, with existing per-practice devotional/civil clipping and complete-day comparison rules applied afterwards.

ProgressHeatmap consumes the existing normalized daily index and uses pure fixed-band/weekday helpers in progressHeatmap.ts. It defaults to Daily azkar, exposes exact selected-date details, preserves unknown Quran goals and neutral absence/future states, and bounds long selections to one month of interactive cells with year/month exploration. ProgressRoutineComparison shows equal-scale routine recording bars and an optional composition of saved completions only. RecordingTimeline supports columns and lines with the same units, gaps, keyboard/pointer/RTL exploration and exact bucket tables. Month/Last30 use daily buckets; long custom/year aggregation remains bounded.

ProgressScreen retains a date-clock identity until its civil/devotional boundary changes, so minute ticks do not invalidate range/history derivations. Optional ProgressDetails mounts its existing reflection calculations only when disclosed and preserves the visit-local topic choice. Memoized calendar/comparison presentation reuses stable inputs. No storage/schema, synchronization, content or dependency changes.

## Progress single-range control — 2026-11-01

The owner-approved compact Progress header supersedes the older multi-control date toolbar below. ProgressRangeToolbar exposes one protected shared selector for Day, Week, Month, Year and Custom dates. Calendar type comes from Settings; no local calendar override, period arrows, Today action or filter disclosure remains. Custom dates edits validated start/end drafts in ResponsiveSheet; equal boundaries select one day. Apply/Cancel/Escape restore focus to the selector. One applied range still owns Overview, Trends, Records and JSON export, with existing civil/devotional boundaries and complete-day comparisons. The h1 remains available to assistive technology without visible title/share chrome; detailed reflection retains sharing. No persisted or synchronized format changes.

## Android interaction reliability — 2026-10-31

Counter/accessibility continuation: `useOverlayBack` associates open shared modal/sheet content and the Mushaf index with their dismissal callbacks. Native routing resolves the foremost visible accessible overlay before history/exit; unregistered library menus/alerts retain their own Escape dismissal and busy guards. Nested sheet Escape handlers close only their own foremost surface. No synthetic history, persisted overlay state or dependency is introduced. `counterAnnouncement` supplies the small shared milestone policy; `useCounterAnnouncement` suppresses initial restored-state speech and clears stale context/reset messages. Reader retains its existing completion message and synchronous count ownership.

Shared interaction feedback selects exactly one native-Android or browser path. The native plugin converts web on/off waveform timing, respects system settings, marks vibration as interaction sonification and cancels on pause/destruction; native changes require a new installed binary. Play-all pending intent belongs to its originating route, category, routine, language and current item. Lazy loading reports failure separately from provider readiness; navigation cancels obsolete intent. Failed module loading offers an explicit app reload, clearing the browser's failed import cache; the reader then chooses playback again. No saved-progress format changes.

The build manifest retains entry/dependency/CSS graph records and referenced asset records. It omits unreferenced font/binary/CSS lookup records whose emitted URLs already live in CSS/JS. Redundant direct imports are removed only when another retained dependency still reaches them, excluding paths that cycle back through the current record. Tests preserve reachability from every record, cycle safety and stylesheet references. All actual files remain in the output and in the complete on-disk bundle budget. No budget ceiling changes.

## Derived download recovery — 2026-10-31

Mushaf readiness validates page JSON through the shared parser and checks WOFF2 headers/length before counting resources. Invalid entries are evicted individually and retried through the normal download path. Reading a damaged cached page attempts one online replacement and validates it before caching. The browser performs final font decoding; a decode failure clears that derived font for the next attempt. Structural checks are not cryptographic font integrity or religious-content review.

Home sticky measurements finish geometry reads before style writes and reuse ResizeObserver border-box observations, avoiding a forced second layout during the existing prayer-card transition. Animation timing and reduced-motion endpoints remain unchanged.

## Universal Progress dates and focused detail topics — 2026-10-20

One ProgressRangeToolbar owns the scope of Overview, Trends, Records and full export. The displayed date is an explicit picker button, retaining preset/Today/previous/next controls. Its native radio/date editor applies one civil date, an inclusive range or a Gregorian calendar month through screen callbacks; drafts never mutate applied scope. Month entry selects Gregorian month navigation explicitly. Existing Hijri display/presets retain their boundaries. Compact editing uses the shared ResponsiveSheet with a protected opaque fill, fixed close header and independent scroll body; desktop retains its bounded inline form. Explicit close-autofocus recovery returns to the visible date button when the preset-menu opener becomes hidden. Apply/Cancel/Escape restore focus and compact completed selections collapse. Records have no secondary search scope. Sorting and pagination remain presentation-only; calculation/export explanations live in Help.

Visit-local detailTopic mounts only Prayer, Azkar/Quran, Friday or day-only Reflection within optional context. Every original source/range prop remains intact. Empty activity is distinct from saved targets/unknown goals and may offer existing Home/Quran navigation; there is no aggregate score or missed-worship inference. Single-date Trends remains a snapshot with a Week action. Summary card visible labels are concise; complete metric/action names remain accessible.

## Mushaf tap ownership, preparation and Progress views — 2026-10-20

MushafPageViewer owns ordinary edge/centre paper taps; KhatmahReaderScreen and the immersive track own swipes only. The word popover ignores its own anchor during capture dismissal so the word's toggle can close it, and its explicit body/ayah buttons dismiss without falling through into counting or page actions. An ordinary outside paper dismissal is consumed before its pointer-down reaches the canvas. Escape and All meanings remain separate recoveries. The interactive anchored gloss is a non-modal named dialog.

Both reading hosts start a page's QCF font before awaiting local page JSON. Their existing bounded fallback and font-loaded subscriptions remain; current/adjacent requests precede farther prefetches. useMushafMeaningsReady owns independent chapter preparation, cancels obsolete decoration and skips disabled background warming on Save-Data. A pending meaning chapter cannot delay the paper or font; readiness is keyed by the actual displayed chapters. Existing CacheStorage/deduplication/normalization and reference text/glyph/layout boundaries are unchanged.

ProgressScreen owns visit-local Overview/Trends/Records selection through the shared accessible TabList. One selected date/calendar context applies to all views. ProgressDashboard keeps metric selection/order and the selected trend across switches; heavy chart/table content mounts in its own view. A metric card selects its trend and returns focus to the Trends tab. Detailed reflection remains optional Overview context. Counts, opportunities, unknown goals, domain day boundaries and complete source exports retain their existing meanings; decorative icons do not create a new score or denominator.

## Mobile sharing, filters and listening protection — 2026-10-20

Compact sharing fills the available dynamic viewport with safe-area padding and stable header/actions; the middle body scrolls, with existing whole-surface recovery for enlarged text and short windows. Reader supplies its actual mode/prayer-filtered collection alongside the selected zikr. CollectionShareModal owns transient content scope independently of current/selected/all exported cards, retaining design/language choices and cancelling obsolete generations. Short single-card readings balance vertically; measured text, continuation pagination and reviewed payloads remain unchanged.

ResponsiveFilters reuses native details/summary: compact layouts start closed with the applied context visible, wider layouts expose fields. A completed preset/category choice collapses only on phones; search edits and Custom drafts remain open until the reader finishes. Radix close-focus recovery returns to the disclosure when its trigger becomes hidden. No filter preference or draft is persisted.

AudioControlLock acquires a temporary counted interaction guard shared with useAppRouting and AudioPlayerSurface. It blocks internal navigation and presentation collapse; a changed same-document hash is replaced with the rendered route, without pushing synthetic history entries. Media completion/automatic queue progression remain unchanged. The two-second hold shows real elapsed progress and resets on release, pointer cancellation/leaving the target, blur, pagehide and hidden visibility. Unmount releases timers/guard; Escape remains accessible recovery. OS/browser exit is outside this guard; Audio options provides explicit device-pinning help.

## Isolated prayer seconds clock — 2026-10-20, local only

Owner-approved local restoration repair: Home's geometry hold recognizes focused prayer buttons, not a focused horizontal browsing region. WebKit can leave that native region focused after a pointer close; handlePrayerOpen reconciles the current scroll immediately when closing, while real button focus retains its hold. Blur to non-prayer controls releases it. The 96px/8px thresholds, native focus/scroll ownership, date/record semantics and existing motion remain unchanged. No deferred callback, new timer, synthetic scrolling or focus stealing.

buildPrayerCardModels adds a transient countdownInterval containing the previous/next absolute adhan instants. PrayerCard enables usePrayerCountdown only for the next summary; one second-aligned timeout and IntersectionObserver pause hidden/offscreen work, resynchronize from Date.now and clean up at expiry/unmount. Both PrayerCountdown presentations share the card's clock. Home's minute-based useNow and all calculation/record/reminder owners remain unchanged. No persisted fields, network service, dependency or screen-wide second clock. See MOTION_SYSTEM.md for the owner's positive animation policy and the reduced-motion alternative.

## Focused Progress dashboard — 2026-10-20, local implementation

ProgressScreen composes a shared Period/calendar toolbar, four independent default overview metrics, one selected timeline, optional comparisons, a searchable/sortable/paged exact-record table and the existing detailed insights/reflection. Custom dates are validated drafts applied atomically; input dates are explicitly Gregorian and display uses the visit-local chosen Gregorian/Hijri calendar. Day/Week/Month/Year URLs remain supported. Custom ranges, calendar overrides and metric/order choices are visit-local; no stored schema, backup or sync changes.

`progressDashboard` builds sparse normalized daily facts once per input revision/devotional day. It reuses prayer merge/count rules, deduplicates routine completions and valid Quran pages, and never applies a current Quran plan to unknown historical targets. Explicit historical goal/completion records are preserved. Prayer uses civil dates, routines/Quran use the configured devotional boundary. Current Day shows each domain's actual day; other ranges are clipped independently to elapsed dates. Overview includes current records; trends and equal-length period comparisons use complete days only. Unknown denominators stay null, including chart gaps and out-of-window table cells. Page counts use a zero-based count scale; rates keep 0–100%. Custom plots use at most 24 labelled bins; annual presets use actual calendar months.

Exports include all independent metrics, exact scoped daily facts and relevant source records with explicit windows/definitions; table filters/pagination never narrow the file. Detail tables mount only on request. Existing per-prayer/routine/item/Friday/reflection views and complete exports remain in optional detailed context; Custom has selected-range prayer/item/Friday context. Missing records are not interpreted as missed worship.

Owner's image correction supersedes the earlier opaque inner-title repair below: supported Glass Progress retains transparent background/color at rest and scroll. Only stationary 32px/135% frost activates at the existing thresholds, independently for outer records and inner overflowing controls. Parent frost cannot mask its own descendants, so a second filter is used only for that separate scrolling boundary. No dark tint/sheen/shadow is added to Progress. Existing solid/accessibility/unsupported-filter protection and keyboard clearance remain.

## Local reliability and bounded performance reuse — 2026-10-20

The integration repair retains pinned Noto Arabic, Latin, extended-Latin/transliteration and symbol files with exact Unicode ranges/weights; the unused mathematical supplement is no longer shipped or precached. Amiri Quran, IBM Plex and QCF remain unchanged. A tested post-order Vite plugin compacts only `.vite/manifest.json` whitespace, preserving entries/imports/hashes and budget traversal. No ceiling or reviewed source bytes change.

Startup owns one createAppStateReader, shared between initial appearance and App's lazy mount. It reuses normalized data only while exact primary/legacy storage bytes and the devotional day agree; changed storage, corrupt/denied reads and rollover retain existing normalization/fallback behavior. Ordinary loadAppState calls stay uncached.

App separates stable snapshot fields from partial counts/Masbaha state. Its mount-owned createAppStateWriter retains one normalized serialized base, rebuilding it on any other input identity/shape or day change. Counter fields are normalized on every write; the existing complete single-key localStorage write remains synchronous. Imports, remote merges and ordinary saveAppState retain full normalization. This optimization requires immutable application snapshots and creates no new persisted format or global history cache.

Preference recovery returns success only after the replacement write commits. Read/parse/write failure never removes the saved snapshot; the independent error boundary announces failure and retains retry controls. Its bilingual failure copy stays inline under the existing crash-recovery dependency exception.

Collection sharing owns one exact-text/canonical-identity glyph preparation map per generation, shared by compatibility checking and rendering. Cancelled compatibility checks stop before fonts, after fonts/glyphs and before layout. Existing sequential generation, complete text, URL cleanup and shared resource loads remain. Home/Progress memoize day-grouped path inputs per record/policy revision; each garden calculation reuses each day's verdict only within that calculation. Calendar boundaries, historical policies and missing observations are unchanged.

## Independent Progress controls and cancelled exports — 2026-10-20, local only

The shared Progress title observes its nearest controls viewport, independently of outer records elevation. During internal overflow scrolling it uses the existing opaque on-media ground in Glass, without another filter; at internal rest it remains transparent even if the records are scrolled. This narrow exception supersedes the always-transparent inner Progress header policy. Existing 8px/2px hysteresis and the 60% actual-viewport control cap remain. Keyboard focus recovery also clears controls beneath the inner title, allowing only the gap that fits the available height. Pointer interactions retain their existing scroll behavior.

Collection image generation checks cancellation before font preparation, after fonts and after asynchronous glyph preparation, before allocating the layout canvas. Shared font/page loads may finish for other consumers; discarded generations skip subsequent layout/render work. Existing progressive-page URL ownership and cleanup remain authoritative. No content, persistence, cache or dependency changes.

## Progress rendering and header fallback — 2026-10-20

Progress retains stable selected-date and empty optional-record identities across presentation-only header elevation renders. Record changes, calendar/period navigation and the existing clock invalidate derived history; the devotional-day boundary is unchanged. Progress controls start with an opaque theme background, overridden by supported Glass inside its existing feature query. A selected Glass preference without frost must not expose moving records beneath filters. No persistence, calculation or shell change.

## Complete sharing and common sizes — 2026-10-19, local only

`shareLayout` continues oversized quotations and selected additions across measured, numbered fragments at existing reading sizes. Each part repeats its heading and selected citation; original items stay intact for Text/ZIP, with duplicate identities removed from selected-card archive text. Benefits supplies the entire section independently of its screen batch, explicit bilingual payloads, no repetition metadata and all-card scope by default. Short individual evidence uses centered Square cards.

`shareContinuation` finds locale-aware exact sentence offsets. Collection continuations end at the last complete sentence that fits and move a following sentence to a fresh card first. An individually oversized sentence prefers existing clause/pause punctuation; unpunctuated text retains a word-boundary recovery with explicit continuation cues. No punctuation is inserted into reviewed text. Both image renderers label previous/next continuation; ayah translation/meaning rows keep fitting sentences together. Quran drawing reserves 8px extra inline ink clearance for QCF overhang.

`ShareFormatSelect` owns the common Story/Square/Portrait/Tall choices, dimensions and two localized destination tags in both image studios. Ayah layouts consume `SHARE_DIMENSIONS`, preserving complete text, QCF drawing and cancellation. General Quran drawing also resolves existing Benefits/Home/Wird excerpt identities; glyph-to-Unicode offsets preserve exact semantic slices across continuations. Existing readable font recovery and long-surah Mushaf reminders remain.

Home's lazy studio captures and holds the displayed source until close. `reminderSharing` supplies missing prophetic attribution as presentation text without editing reviewed quotations, excluding Quran, Companion reports and reported actions. Reading and sharing use the same attribution helper. Persistence, R2 delivery and prayer behavior are unchanged. No publication is authorized.

## Home frost/motion and Android handoff — 2026-10-19

The owner supersedes the 88% scrolled Home ground and stacked header tint with one translucent 60% on-media material and the existing stationary chrome frost. The existing registered CSS expansion value now uses the shared 220ms standard duration without a contraction delay; footer/countdown fades finish with geometry. No scroll hook, prayer, persistence or remote boundary changes. The [Android handoff](ANDROID_DEVELOPER_HANDOFF.md) maps the existing packaged host/adapters and identifies persistent app-private download files as follow-up: current native playback still consumes WebView Cache Storage, while native document export is a separate service.

## Supplied-card attribution and collection citation follow-up — 2026-10-18

Supplied routine cards append an export-only website footer through `share/attributedCard.ts`. The original image remains complete; prepared files feed Share, Save and studio previews, while Copy encodes the same layout as PNG. Decode/encoding failures retain explicit recovery and never export unbranded originals. `contentReview.ts` applies precise bilingual citation metadata to 165 verified original identities from the dated source audit; 20 Home alternatives are excluded. Counts, wording and stored identities are unchanged.

## Actionable Progress insights — 2026-10-18, local only

Historical Progress derives prayer comparisons and three daily-routine patterns from existing normalized records. `progressInsights.ts` resolves the selected calendar range, excludes the current unfinished progress day, deduplicates collection/day pairs and groups daily, seven-day or calendar-month trend points. No stored schema, tracking-start inference, synchronization or devotional text changes. Prayer analysis retains civil dates, while routine analysis uses the configured devotional-day rollover. Historical denominators include every complete day in the period, including days without records; this supersedes earlier through-today denominators for Progress only.

`RecordingInsights` handles ties, no records and fewer than three complete days without inventing a winner. Chart labels state the measure and approximate weekly averages; exact counts remain in accessible descriptions and explicit JSON downloads through the existing device-file boundary. `RoutineInsights` replaces historical matrices/calendar/dropdowns with routine comparisons and separately labelled trend lines. Quran and configured weekly intentions remain independent. `PrayerTrackerStats` exposes three visible practice controls, counts home/mosque equally for obligatory recording and excludes Asr from Rawatib comparisons. Daily prayer facts use a native read-only list. Home entry behavior and persistence remain unchanged.

## Local prayer selection light — 2026-10-18

usePrayerSelectionAnchor owns decorative geometry only. Home supplies existing sticky-strip and detail refs plus the expanded prayer and direction. A layout effect, passive horizontal-scroll listener and ResizeObserver align bounded CSS light variables to the selected summary; no React scroll state, timer, persisted field or forced scroll is added. The hook accounts for changing strip padding to retain 20px separation, fades the receiving light when its summary leaves view and disconnects/removes styles on closure. Prayer/record ownership remains unchanged. This owner-approved local follow-up supersedes the earlier no-measurement/full-width-edge presentation rule.

## Seamless resting headers and image captions — 2026-10-18, local only

The owner's latest screenshot request supersedes always-frosted resting page headers. Existing threshold-only scroll ownership now selects transparent resting chrome and the existing protected tint/sheen/frost while content passes below. Home retains independent material resolution; navigation retains its stationary material. Opaque and accessibility fallbacks remain. Reader text has no hover/press fill. Native image dispatch appends https://wa-zaker.com/ to the caption while preserving existing text and approved image bytes; quick-pack ZIPs include a plain-text app link. Receiving apps may discard captions; generated images retain existing printed branding. No persistence, content or release change.

## Stationary interface headers — owner correction, 2026-10-18

Glass header tint/sheen stay unchanged on scroll; frost increases from 22px to 32px at the existing 8px/2px threshold, without frame-driven React work or blur interpolation. The named app-content route-capture boundary prevented descendants from sampling passing content; Glass disables that name while retaining the existing root animation suppression. Opaque mode keeps the named route transition. Progress retains its native scrolling records beneath one sticky controls group, ResizeObserver scroll-padding and keyboard focus recovery. This supersedes the briefly tested separate records-viewport approach after the owner specifically requested content frosting beneath headers like Home. Solid/high-contrast/reduced-transparency/forced-color and the accepted Home card material remain authoritative.

## Header scroll ownership — 2026-10-18, local refinement

The approved [stable prayer-card follow-up](agent/phases/STABLE_PRAYER_CARD_SCROLL_2026_10_18.md) supersedes the earlier 280ms/no-shared-ground/no-compact-countdown preview. useHomePrayerScroll retains 96px/8px hysteresis and holds geometry during prayer interaction. One registered CSS expansion value contracts over 160ms after a 60ms footer fade; native CSS handles reversals and reduced-motion cancellation. ResizeObserver reserves the expanded flow footprint without writing scrollTop, while footer measurement observes natural content rather than its animated container. The scrolled full-width ground owns one frost layer; cards retain their individual frost at rest. A visually duplicated compact next countdown is aria-hidden and keeps the original accessible description. Native horizontal browsing and its hidden scrollbar remain.

useScrollElevation binds one passive listener to the header's vertical viewport, initializing from restored scroll position and rebinding at responsive resize. Explicit data-header-scroll-owner identifies fixed-header list viewports; sticky headers resolve their ancestor viewport. Progress, shared Header, Settings subheaders/root search and Library share 8px-enter/2px-exit hysteresis. Nested reading, chart or horizontal scrolling cannot reset elevation. Home retains its independently owned native viewport and 96px/8px collapse handoff, using the coordinated CSS handoff described above. No persistent state, route, data boundary or deployment change.

## Completion and ayah share entry points — 2026-10-17

Completion lazily composes the existing image studio only after an explicit Share action, with the original localized completion phrase and category link. Its Square preview has no devotional repetition metadata and does not add recorded metrics or alter session/progress state. The ayah action menu places the existing image-studio entry before its retained text action; canonical copy, bookmarks, glyph layout and native text sharing stay unchanged.

## Shared image-first export — 2026-10-17

The existing collection studio also composes milestone export through localized ShareItem summaries with hideRepetition. It receives local count/date props; no progress data is fetched, persisted or shared without an explicit action. Portrait is a per-composition initial format; the same measured canvas renderer, semantic preview, PNG/ZIP dispatcher, cancellation and URL cleanup remain authoritative. Ready-made pack files load only on explicit selection. Image copy capability is checked for the actual selection and cannot silently substitute text. Supplied art and reviewed devotional payloads remain unchanged.

## Release QA backend isolation — 2026-10-16

The browser preview build overrides the Cloudflare API origin with a loopback-only namespace through scripts/browser-test-environment.mjs. Test request fixtures retain the same API boundary without producing real presence/device writes. The preview override does not affect production or Pages builds; deliberate live health/smoke is separate. The 2026-10-16 investigation confirmed D1 write-quota exhaustion (API code 7500), so the visible counter can remain unavailable until the allowance resets even when its provider/UI is mounted correctly. No fake count, paid-plan change or persisted-data rewrite is used to hide this condition.

## Simple appearance and visible listening protection — 2026-10-16

The owner supersedes the three/four-way selectors with Opaque/Glass. Superseded by the 2026-10-17 independent-controls decision: App changes preserve Home; both groups are directly visible with an optional same-as-app switch. Legacy system values remain normalized and display their effective value without a migration. A deferred AppSceneBackground shares the existing Home time helpers, responsive assets and cache across non-reading routes. It is stationary, decoration-only and uses a theme veil; Save-Data, failure, high contrast, forced colors and legacy reduced-system fallbacks do not require new photos. AudioControlLock retains Radix modality/focus restoration and transparent touch interception while playback/text remain visually unobscured; a fixed safe-area hold-to-unlock pill preserves pointer/keyboard cancellation and Escape recovery. No audio ownership, religious content or stored schema changes.

## App material and scroll responsiveness — 2026-10-16

The owner-approved appMaterial preference uses existing normalized snapshot/partial-merge boundaries and initial appearance application. Home retains its explicit legacy system/glass/solid choice and can independently inherit the app choice. Root appearance resolves system transparency changes reactively; high contrast and forced colors retain priority. Shared non-reading interface surfaces use static translucency, with bounded blur on chrome only. The photographic Home and dense Quran/azkar/listening surfaces retain their own contrast contracts. No runtime dependency, AI request or additional server is added.

Missing/invalid app-wide preferences normalize to Solid, preserving the pre-upgrade opaque interface and avoiding new rendering costs by default. Explicit System/Glass/Solid choices remain valid. Material washes exclude form controls and selected states so their own contrast and selection tokens retain authority.

Minute-based screen clocks pause while hidden and resynchronize on visibility. Headers dispatch React state only at their scroll threshold. A full-shell turbulence/blend overlay is removed; native scrolling remains browser-owned. Automatic reader following uses immediate positioning instead of queuing smooth scrolls. Home's discrete silhouette handoff is shortened from 260ms to 180ms under the owner's subsequent responsiveness request; ordinary scroll ticks do not animate layout. Device Save-Data skips decorative hero pictures and retains an opaque fallback. Offline text and existing cache persistence remain unchanged.

## Home scroll and relevant reminders — 2026-10-16

useHomePrayerScroll owns discrete, cancelable threshold feedback using Home's content/sticky refs and existing reduced-motion preference. Header spacing/summary columns stay fixed. Home restores VisitorCount through the existing global presence provider. reminderPlan combines dated selected-location prayer windows with shifted topic rotation and conservative fasting exclusions. The thirty-source authenticated extension stays in a deferred, precached JS module; four duas reuse COMPREHENSIVE_DUAS text/meaning. Existing routine/progress/count/sync ownership is unchanged. Manual refresh traverses eligible contextual sources without repeating the same evidence identity across contexts.

## Final interaction lifecycle refinement — 2026-10-15

ResponsiveSheet's Modal, SidePanel and drawer capture their opener in the focus scope's open-autofocus event and restore in close-autofocus after trapping is released, including conditional unmount. Caller-specific SidePanel recovery still takes precedence. This replaces a passive mount capture that could observe an already-focused dialog.

Continuous Quran listening records manual follow intent synchronously before scheduled geometry recovery. Home/End explicitly scroll the focused reading region; an explicit End remains at the endpoint through late page/font fitting until another browse action or focus exit. No playback timestamps or content change. Main Mushaf compact audio reserves zero page-height padding and uses transient Hide/Show UI; other screens retain overlap clearance.

DownloadsPanel composes one top-level AudioFileExports from all existing selected-voice collections. It loads only when disclosed and uses the same checksum-verified saved-file service/export boundary; group Manage still owns removal/resumption. Situational progress guidance describes the existing explicit reset/history contract without changing normalized state.

## Explicit situational sessions and evidence sharing — 2026-10-15

Home/travel/distress/mosque/food/illness collections retain their tally across navigation and startup day cleanup until an explicit new session or confirmed reset. `useSessionHandlers.startNewSession` clears only that collection's current counts, preserving daily completion records and session history. Daily and Friday-cycle boundaries retain their existing ownership. Completed Reader/category surfaces and the summary expose the same new-session action.

Wird evidence uses a pure typed share adapter and the existing lazily loaded CollectionShareModal. Optional bilingual custom payloads and an explicit source URL extend the shared boundary without creating fake Zikr records or inferring verse data. Text direction is explicit for English non-Quran quotations. Existing content, translation and attribution remain unchanged; generation/cancellation/export/focus recovery remain owned by the common studio. Palm mechanics are presented on Progress rather than before the evidence list.

Evidence suppresses repetition metadata in all export modes and its accessible preview, without changing counts or badge layout for actual azkar. A context-specific dialog title identifies evidence sharing accurately.

## Combined release integration — 2026-10-14

Audio migration retires an old cache only after its copy pass succeeds; quota/read/write failure retains the source for retry. Stale-worker recovery clears only application precache and route namespaces. Curated morning/evening artwork is supplied unchanged by the owner and explicitly precached for offline use. The interactive sharing studio remains the default; the supplied pack is an explicit alternate. Failed image fetches and non-image responses cannot become exported files, and failed pack loading returns to the generated studio without retaining obsolete files. Counter swipes suppress subsequent canvas clicks; Salawat totals accumulate actual completed counts rather than recalculating earlier rounds from a changed target. These additions do not change normalized persisted state or reviewed devotional source records.

## Persistent devotional downloads and human-readable archives — 2026-10-13

`escapeStaleServiceWorker` preserves user-downloaded devotional caches (`azkar-audio-`, `azkar-mushaf-`, `azkar-qcf-fonts-`, `azkar-listening-timings-`) while clearing only precache and route caches (`workbox-precache-`, `azkar-routes-`). `cleanupStaleAudioDownloads` migrates still-valid recordings across manifest version updates before deleting retired caches and decouples invalidation from manifest version bumps alone. Initiating any download auto-requests persistent storage permission (`requestDownloadPersistence()`). Exporting all audio as ZIP structures entries into cross-platform sanitized, numbered bilingual category folders (`01 - Morning Azkar (أذكار الصباح)`, `04 - Quran (القرآن الكريم)`, etc.) with human-readable track numbers, titles, and localized reciter names.

## Daily reliability — 2026-10-13

The shared notification service checks current permission before and after the active service-worker lookup. It uses getRegistration rather than waiting indefinitely for ready on unregistered pages; desktop Notification construction is the fallback, and unsupported mobile delivery returns failure. Callers provide a cancellation predicate so obsolete requests do not notify. Reminder lifecycle listeners remain registered while permission is blocked and reconcile on visible return; revocation stops scheduled delivery. Settings refreshes permission on return and prevents concurrent test requests. These foreground reminders do not promise background or closed-app delivery.

HomeCards imports a standalone reviewed-source badge rather than the reader counter component module. This removes the reader counter chunk and its stylesheet dependency from Home's required loading graph without changing content or rendering.

## Canonical Surah pages and bounded recovery — 2026-10-13

QuranSurahListeningReader retains all fifteen source line slots from useListeningMushafPage, filtering adjacent surah tokens without shifting selected tokens. MushafListeningPage/MushafPageCanvas render selected-surah headings only. Magnification enlarges both canvas dimensions while the normal fitted measure survives zoom changes; page/font/text-scale changes still invalidate fitting. The complete passage remains mounted, with exact existing timing and semantic text. Missing page data uses complete reviewed Unicode; canonical line identity is available only with page layout data. No reviewed source asset, persistence or audio identity changes.

ScreenFallback schedules one cancellable 15-second timer and then exposes safe user-requested refresh outside its polite status region. Ordinary loading remains unchanged and naturally resolving imports replace the fallback. Existing retryableScreen continues handling rejected chunks without discarding local state. Deployment candidate verification retries delayed visibility of successful Quality at most six times, ten seconds apart, and rejects a superseded main SHA immediately on every attempt. Every release still requires successful exact-commit Quality.

Stopping docked playback records a focus-return request in ReaderScreen. A layout effect waits for the inactive audio state to commit, then restores the counter or surah-reading action after a frame, with cancellation on unmount. It replaces the fixed 50ms guess so slow rendering cannot consume the return request while reading controls are still absent or inert.

## Reading responsiveness and diagnostics — 2026-10-12

useListeningMushafPage publishes complete local page words as soon as data resolves. A missing QCF font no longer blocks publication for 1.8 seconds: Unicode is usable immediately, with a matching-font notification/settlement upgrading the same page. Font failure preserves readable words; cancellation prevents a late request from upgrading another page. Font/data caching and exact verse identity checks remain in the existing service boundary.

Reader overflow triggers no longer preload export fonts because sharing has its own explicit action. Shared Quran typography is 21.5/23/27px with 1.65 leading, without an implicit continuous-listening enlargement. Printed Mushaf geometry, normalized persistence, synchronous tally durability and media ownership are unchanged.

scheduleIdleAfterPaint uses two animation frames before optional idle work, retaining cancellation and timer fallbacks. Startup maintenance and Home's optional reviewed reminder library share this boundary. Equivalent reminder contexts stay stable across ordinary clock ticks; language, real context, reminder slot and manual refresh still invalidate selection. Library-load failure retains the local reviewed fallback, and context changes clear obsolete optional evidence. Mobile coarse-pointer/non-hover surfaces permit native panning without whole-interface pinch magnification; viewport scaling remains unrestricted for browser accessibility controls, and explicit text/Mushaf sizing stays available.

Observability contains synchronous collector failures and falls back to fetch when sendBeacon declines a payload. Runtime errors remain observed when PerformanceObserver is unavailable. CLS uses the maximum session window (under 1-second gaps, under 5-second total); its existing collector unit is thousandths of a score. Interaction events are grouped by ID with ten bounded latency candidates and one excluded outlier per fifty interactions. Native interactionCount is preferred; engines without it use Chromium's seven-step ID-range estimate. Event observation requests a 16ms threshold. Latest LCP and diagnostics flush when hidden or monitoring stops, not on foreground visibility changes. These remain lightweight diagnostics, not a claim of full web-vitals library parity: unsupported entry types, non-Chromium count estimation and back/forward-cache lifecycle handling require separate interpretation. No identifiers, query strings, account data or devotional content are added to telemetry.

## Expanded listening canvas — 2026-10-12

Expanded AudioPlayerSurface portals into #main-content, covering the Reader title/progress as well as its card. Covered siblings are inert and hidden from assistive technology until collapse/stop; app navigation remains outside this boundary. QuranListeningReader routes Al-Kahf, As-Sajdah and Al-Mulk to QuranSurahListeningReader, a continuous passage composed from existing page/font cache hooks and range-filtered canonical words. It reuses MushafExcerptCanvas at 125% of shared flowing Quran type, with existing magnification applied on top. Original printed pages and Quran data are unchanged. Local following/word state, exact timing resolution and native media ownership remain unchanged. Each passage follows only its own exact active word; geometry recovery observes the complete stream. Manual wheel/touch/keyboard browsing pauses following. Recovery portals over the reading pane without changing text geometry. Remaining paginated listening uses a numeric native select instead of page arrows. No dependency, persistence, sync or recording change.

### Stable Quran word geometry and multipage excerpts (2026-10-11)

Reader Quran passages always use QuranWordText/QuranVerseText. Meaning annotations attach actions and paint to existing word spans rather than fragmenting text into phrase buttons; toggling help does not remount words, change type metrics or insert breaks. Unicode fallback preserves the same word boundaries. Snippets wrap naturally, while full Mushaf pages keep their fifteen-line fitter.

The explicit Al-Imran 3:190–200 range spans pages 75–76. Both pages must be ready before QCF display is selected; each token and end marker uses its own page font. Original semantic text remains the source for copy/accessibility. Pages 75–76 join the daily precache. On 2026-10-12 the owner confirmed that the existing R2 recording matches this complete passage: its incomplete catalog transcript is corrected and its exact assignment restored. Recording bytes/path/checksum and strict resolver/timing checks remain unchanged; old short-transcript cues cannot match the expanded text. Image export uses complete Unicode when one canvas font cannot represent a multipage glyph passage. See docs/agent/phases/QURAN_SNIPPET_GEOMETRY_AND_IMRAN_2026_10_11.md and docs/agent/phases/IMRAN_AUDIO_RESTORATION_2026_10_12.md.

### Ayah sharing refinement (2026-10-11)

The reader supplies the selected ayah's explicit page identity. AyahMushafText reuses the existing cached page/font hook and QuranGlyphSlice. Image generation resolves the same complete semantic-to-glyph mapping with a bounded font wait; both require the first word, end marker and every glyph. Missing fonts or partial/mismatched page data retain complete Unicode. Glyph strings are rendering-only and never replace copy/share semantic text or persisted content.

Card text scale and automatic ayah fitting are transient parent-owned choices. Layout clamps scale and uses measured ink/width to choose readable Arabic size, without changing the semantic payload. It keeps a complete fitting ayah on one card; supplemental sections retain continuation/source labels. Rendering centers every body row independently of RTL/LTR shaping. These controls do not affect reader typography or persisted settings.

A scoped ResizeObserver detects insufficient studio reading space and falls back to scrolling the whole dialog; short viewports use the same fallback.

AyahShareStudio uses the same cached local Saheeh International loader as Quran reading; this supersedes the earlier image-only numbered-passage translation selection without editing existing source assets. The parent owns transient share choices across Back/reopening; no share preferences enter persistence or sync. Studio owns one scrolling body, a fixed header/footer, readable/copyable matching text and explicit all-card sharing/current-card saving. Unsupported native file sharing offers existing ZIP/PNG downloads explicitly. Native failure or cancellation does not trigger fallback downloads. A short generation coalescer and AbortSignal prevent obsolete sets being published; the last preview remains visible but input identity disables stale exports. Encoding uses asynchronous toBlob, yields between cards and revokes every owned URL on replacement, abort/failure or unmount. See docs/agent/phases/ENGLISH_READER_AYAH_SHARING_2026_10_11.md.

### Verified Quran snippet lettering (2026-10-11)

`useQuranSnippet` resolves explicit passage/evidence identities through the existing Mushaf loader. `excerptWordMapping` validates consecutive source tokens against the cited Uthmani words; only display normalization is applied, including orthographic joins. `QuranGlyphSlice` paints page-specific QCF glyphs while preserving the original accessible source and offsets. Unverified text or unavailable fonts use the shared Unicode fallback. A late font notification upgrades the fallback without blocking reading.

Quran entry stability (2026-11-03, local): the shared listening/snippet hook reads the validated in-memory page and decoded-font readiness synchronously for its initial/page-change render, rather than discarding ready content. Cold font and page acquisition start together. Full and immersive Mushaf readers initialize both already-ready spread faces through `getReadyMushafPage`; no cached single-page-to-spread handoff is needed. App-owned navigation intent lazily warms at most two page/font pairs from a category or the next two reader entries through `quranReadiness`, reusing the same deduplicated loaders. Hidden screens, Data Saver and 2G skip speculative requests. This does not add a cache or persistence schema, block reading on fonts, or remove late-font/offline fallback recovery.

The daily page fonts and JSON for 42, 49, 603 and 604 are precached for first offline use after installation. `scripts/prepare-daily-quran-fonts.mjs` refreshes dated assets and records provider URLs and hashes; updates must also change the local font directory in `qcfMushaf.ts`. Image exports prepare separate verified drawing data and preserve the original text payload. Quran Foundation credentials are not bundled or used for font loading.

Settings/download simplification (2026-10-11, local owner approval): SettingsRootPanel is a compact navigation/search surface with seven primary destinations. AppearancePanel owns theme, language and calendar controls; PrayerSettingsPanel groups the still-independent location/calculation and notification routes; AudioSettingsPanel links to downloads. Existing subsection hash links remain supported, with new appearance and prayer routes. DownloadsPanel composes three categories (all available approved adhkar/dua recordings, Al-Kahf/Al-Baqarah recordings, and complete Mushaf pages), reusing existing exact-variant deduplication, verification, removal and cancellation services. Full Al-Baqarah is excluded from the adhkar group. Individual controls and technical diagnostics use native disclosures; a category keeps its cancellation control visible even if individual management is closed. Request identity prevents late status checks from publishing after navigation or language changes. Shared presentation components receive callbacks and never own cache, network or persistence operations. No migration or reviewed-content change.

Paired Quran page refinement (2026-10-11): QuranPageTranslationPanel owns a height-constrained presentation column with fixed heading/attribution and the native QuranTranslationText scroll body. KhatmahReaderScreen owns transient narrow-pane selection and exposes translation at every width, pairing it only when the spread fits and magnification is 100%. Both English text roles share scalable typography and a stable verse-number gutter. Resume callbacks stay in the existing playback owners; presentation components do not mutate progress, storage, or timing. QuranListeningReader passes manual-browse and resume callbacks through its existing following state. Canonical Arabic overflow remains available for short/magnified pages. No state migration, content edit, network boundary or runtime dependency is added.

Home startup defers optional QCF/audio cache maintenance until the application has committed and a frame/idle slot is available. A lightweight download-registry/cache-name check keeps audio catalogues out of fresh startup. Existing recordings still pass through audioOfflineCache normalization and verified cleanup. App state is loaded through a lazy state initializer rather than re-read on every render. Audio warms when entering a screen that offers playback or audio settings; Home and onboarding do not initialize the player.

Unavailable release notes preserve the existing deferral identity until a known release is fetched. Manual-review focus uses the shared button's React 18 ref forwarding to its native element.

Update dismissal is device-local (`azkarapp.update-deferred.v1`), outside normalized progress/account sync. The waiting release and an expiry timestamp defer the same release for 24 hours across navigation and reload. New releases remain independently eligible; Settings → About can reopen the waiting prompt without applying it. Manual review moves focus to the update action and dismissal restores its trigger, including Safari pointer activation; automatic discovery does not move focus. Storage denial retains the current mounted-session choice. Async update-note results use request identity so stale responses cannot replace the latest prompt; deferral timers are released on unmount/application.

This document describes Azkarapp's runtime structure and the boundaries maintainers must preserve. Update it whenever ownership, persistence, remote services, build behavior, or navigation materially changes.

## Runtime overview

```mermaid
flowchart TD
  Entry["main.tsx"] --> App["App.tsx application shell"]
  App --> State["Validated local AppStateSnapshot"]
  App --> Screens["Lazy-loaded screens"]
  App --> Hooks["Focused orchestration hooks"]
  Hooks --> Supabase["Supabase service boundary"]
  Screens --> Content["Static content and domain services"]
  State --> Storage["localStorage"]
  Hooks --> State
  RemoteSync[Cloudflare Worker + D1] --> State
  App --> PWA["Service worker and update lifecycle"]
```

`App.tsx` owns the current view, shared preference state, profile/session state, and screen composition. `AppModalHost.tsx` owns application-level share/review overlays and confirmation dialogs so modal lifecycle code does not remain interleaved with route composition. Screens receive explicit typed props. Hooks isolate multi-step behaviors such as authentication, remote synchronization, audio, reminders, and reading sessions.

## Startup and state lifecycle

1. `main.tsx` mounts the React application and global styles.
2. `App.tsx` calls `loadAppState()` once and uses the normalized snapshot to initialize React state.
3. `normalizeAppState()` validates every persisted field, applies defaults, repairs legacy values, and drops unsafe collection entries.
4. `appStateSnapshot` recomposes the authoritative serializable state from React values.
5. `useAppStatePersistence` writes through `saveAppState()`. Changed partial zikr counts (including reset/completion removal) save synchronously in the layout effect before the updated tally paints, so reload durability does not depend on lifecycle-event delivery. Other snapshot changes coalesce over 400 ms. Pending changes flush synchronously on hidden visibility, `pagehide`, `beforeunload` (reload fallback without a confirmation prompt), and unmount. The pending flag deduplicates lifecycle events. Storage failures retain the existing retry/dismiss feedback.
6. When authenticated sync returns remote data, `mergeAppStates()` applies deterministic merge rules and the result is normalized again before rendering.

Never render untrusted persisted or remote data directly.

## State ownership

| Concern                                             | Owner                                                        |
| --------------------------------------------------- | ------------------------------------------------------------ |
| Navigation/view and application shell               | `src/app/App.tsx`                                            |
| Serializable types                                  | `src/app/types.ts`                                           |
| Defaults, migration, validation, merge, persistence | `src/app/state.ts`                                           |
| Completion-day calculations                         | `src/app/progress.ts`                                        |
| Screen-local form and transient UI state            | Owning screen/panel                                          |
| Remote account synchronization                      | `src/app/hooks/useRemoteAccountSync.ts`                      |
| Authentication operations                           | `src/app/hooks/useAuthHandlers.ts` and `src/lib/supabase.ts` |
| Reading-session mutations                           | `src/app/hooks/useSessionHandlers.ts`                        |
| Private on-device prayer calculation                | `src/app/content/prayerCalculation.ts`                       |

When adding a persisted field:

1. Add it to the relevant type in `types.ts`.
2. Add a safe default in `DEFAULT_APP_STATE`.
3. Normalize it in `normalizeAppState()`.
4. Define merge behavior in `mergeAppStates()`.
5. Include it in `App.tsx`'s serialized snapshot and remote-state application.
6. Add corruption, round-trip, and merge tests in `state.test.ts`.
7. Document user-visible or operational effects.

## Navigation and screen loading

The application uses a typed `View` state and browser history rather than a route framework. `push`, `pop`, and pop-state handling keep browser navigation synchronized with the displayed screen. Major screens are lazy loaded through `React.lazy` and wrapped by the shared suspense fallback.

`src/app/routing.ts` maps `View` and route-owned substate to a hash route such as `#/home`, `#/azkar/morning`, `#/azkar/before-sleep/5`, `#/azkar/saved`, `#/progress/month`, `#/settings/audio`, or `#/search/<query>`. Hash routes are used because GitHub Pages cannot rewrite arbitrary paths to `index.html`. The reader index is one-based in the URL so it matches the position shown on screen, and zero-based in state.

`useAppRouting` is the address-bar boundary. Its synchronization effect uses `replaceState` for the currently rendered route, while `push`, `replace`, and the typed secondary-route helpers create or replace history entries before updating view state. Library section, Progress period, and Settings panel changes therefore support reload, sharing, and browser Back without making screen components write the URL. Reading back is handled by `parseLocation`, wired to both `popstate` and `hashchange` — the latter is what makes a hand-typed or shared URL work. Direct routes to lazy collections register their content before rendering, and an out-of-range reader position falls back to the collection instead of mounting an undefined zikr.

Onboarding and auth steps have no hash route on purpose: they are flow states gated by stored progress, not destinations, and `routeToHash` returns null so the URL is left untouched. The single exception is the OAuth return, which arrives as `?view=auth-callback` because `getAuthCallbackUrl` configures the provider redirect that way. Legacy `?view=` links still resolve, so older bookmarks keep working.

A second, narrower `activeTab` state (`home | quran | azkar | progress | settings`) drives which top-level destination the navigation highlights. It is derived from `View` and kept in sync in `App.tsx`; `View` remains the source of truth for what renders. All layout tiers present the five primary destinations (`home`, `quran`, `azkar`, `progress`, and `settings`). Qibla shortcuts appear only in compact/medium layouts (below 900px); expanded/large layouts omit them from Home, More and the sidebar. App owns this visibility through optional callbacks. Existing Qibla URLs remain usable at every tier, including after resizing an open Qibla screen. Masbaha remains available throughout.

The shell is adaptive. `useLayoutMode` returns one of four width-only tiers — `compact` (≤599px), `medium` (600–899px), `expanded` (900–1199px), `large` (≥1200px) — and `App.tsx` mounts exactly one navigation component per tier: `BottomNav` for compact and medium, `NavRail` for expanded, `NavSidebar` for large. The corresponding grid areas live in `src/styles/theme/layout.css`; the JS boundaries and the CSS media queries must stay in agreement.

Rules:

- New top-level destinations require a `View` member and an `App.tsx` rendering branch.
- Back actions must preserve predictable browser behavior. `pop()` uses an in-app history depth counter rather than `window.history.length`, so Back can never navigate out of the app.
- Primary shell destinations and collection cards are semantic links with real hash destinations. Ordinary activation stays in the typed routing boundary; modified activation keeps native open-in-new-tab behavior.
- Route transitions receive the app-level Reduce Motion preference as well as the operating-system preference.
- Navigation is hidden on splash, onboarding and auth views at every tier, via a single shared view whitelist.
- `App.tsx` owns the one `#main-content` landmark; screens must not render their own `<main>`.
- Focus moves to `#main-content` on every view change (`useViewFocus`), skipping initial load.
- Settings subsections use `SettingsSubScreen` within `SettingsScreen`.
- The Azkar tab always opens the collection index, not an implicit prior category.
- Qibla calculation is local and deterministic from coordinates. Its primary surface always renders one visual Kaaba target on a north-referenced dial plus an equivalent numeric bearing, cardinal direction, and distance; the useful direction is never hidden behind sensor controls. Live compass rotation is progressive enhancement: it is requested from a user action, requests absolute orientation permission when the browser supports the standards-based argument and retries Safari's earlier no-argument method only for a compatibility TypeError. A denied permission or other rejection is never bypassed. The dial accepts only an absolute-orientation event or a nonnegative WebKit compass heading, rejects relative gyroscope headings, rotates both the north marks and Qibla arrow from valid headings, smooths across the north seam without delaying deliberate large turns, and leaves the clearly labelled north-relative visual usable when sensor permission or hardware is unavailable. Fine-pointer large screens keep the same visual bearing and add a static prayer-space alignment method instead of offering a sensor control that is normally unavailable; this is presentation-only and introduces no second bearing calculation or persisted state.

## Presentation boundaries

Prayer-location simplicity (local 2026-11-27): PrayerLocationPanel owns GPS, catalogue, timezone and minute-choice callbacks through the existing normalized App boundary. Reusable PrayerCitySearch accepts optional labels while other callers retain their defaults; this panel supplies the whole offline catalogue for no-typing browsing. PrayerMinuteAdjustments owns presentation only: labelled bounded Earlier/Later buttons and a Reset callback, with no persistence/network calls. SelectField owns the existing protected timezone popup. The current custom zone is retained in options, existing saved coordinates are never rewritten on mount, and every newer explicit choice cancels pending GPS. Manual-entry draft/validation/Save state is removed. Calculation, reminder and storage contracts are unchanged.

Shared Select/DropdownMenu and AccessibleCombobox declare `data-dropdown-surface` for opaque theme-aware text protection. AccessibleCombobox reuses the installed Radix Popover for portal ownership, collision handling, available dimensions and outside interaction; it retains local search/selection and explicit keyboard focus recovery. Its list scrolls inside the popup and borrows that surface rather than creating a second material root. Dropdowns must escape card stacking/overflow contexts and cannot rely on blur to obscure underlying form text.

The owner's source-option follow-up overrides the prior mandatory sharing-source policy: `ShareContentOptions.source` defaults to included and can explicitly omit sources. Image measurement retains the original source in `text`, adds its first-reference summary in `displayText`, and bounds visible lines to two. Long names abbreviate visibly with retained reference numbers; the renderer and semantic image alternative use those same measured lines. Source-enabled Text/ZIP retain the complete reviewed citation. Canonical content, glossary attribution and reminder QR/reading URLs are unaffected.

Combined-share geometry and digit presentation are owned by `shareLayout.ts`: sources wrap within the measured space left by the inline repetition label, and section/panel geometry is shared with the canvas renderer. Display-only language-aware digit mapping participates in width measurement without rewriting raw reviewed strings; readable HTML mirrors that presentation while Text/ZIP retain exact source payloads and URLs. Collection subtitles are transient opt-in export content; no persistence or synchronization changes. Plain website text replaces the exported footer badge.

Share items now carry optional reviewed Arabic word explanations separately from the English translation. The sharing boundary obtains only entries anchored to the shared excerpt through the existing Quran glossary helpers, includes their source, and excludes them from English exports and long-surah reminders. Both image and text/ZIP outputs use the same section policy. Content presets and language changes remain transient; contextual single-zikr titles never change collection routes or item identity.

Sharing stays in the screen/share boundary. Collection and single-zikr previews share one transient modal. `shareLayout.ts` measures actual font metrics at fixed readable sizes, preserves raw text and Arabic grapheme boundaries, groups up to four short items, and keeps every zikr and its selected supporting sections on one card. Incompatible sizes are disabled and explicitly recover through a compatible size, Text or Link. Arabic direction is independent of export-label language. Available reviewed citations are mandatory. Reviewed multi-page surahs become standalone reminders with their localized name, exact reviewed benefit and citation, and a mandatory QR to the first reviewed Mushaf page; their verses, meaning and pronunciation never enter image, text or ZIP exports. Reading content stays unchanged.

The renderer creates Story, Square, Portrait and Tall PNGs with local fonts, controlled olive/gold/lavender palettes and optional exact-route QR links. Preview generation is sequential, publishes the first image promptly, yields between images and supports cancellation. The preview owner releases object URLs on regeneration and close. Parent clock renders do not restart generation. Selected meaning, pronunciation and benefit text is complete; no export silently ellipsizes sacred or supporting text. Legacy direct single-card generation rejects overflow explicitly.

Native sharing is invoked directly from an action after preview generation, preserving transient activation. Actions serialize concurrent submissions. Unsupported image sharing is labelled Save; rejected share/copy actions remain visible without silently changing their meaning. Cancellation does not download. Bulk saving creates one uncompressed ZIP (PNGs are already compressed), containing the current, selected or complete set of numbered images plus matching text and citations, without runtime dependencies. Text and link sharing remain available, and links use the existing hash routes beneath the deployment base. Sharing never persists or synchronizes settings, content selections or images. The dialog keeps its close control and action footer outside the scrolling body, with its heading, method, explanatory text and customization inside. Theme changes preserve the active item; export-label language and optional English meaning are independent. Native capability checks use the actual selected payload and completion reports only device handoff.

- `screens/` composes pages and coordinates user interaction.
- `components/` owns reusable visual and behavioral patterns.
- `components/ui/` contains vendored or low-level primitives.
- `content/` owns static azkar/category data and domain computations.
- `i18n/` owns translated product copy.
- `styles/` owns semantic tokens, offline system typography, Tailwind integration, safe areas, and global RTL behavior.
- `lib/` owns external SDK boundaries.

Do not place `localStorage`, Supabase, or raw network calls inside reusable visual components.

## Localization and direction

The selected `AppLanguage` controls document language and layout direction. Arabic is RTL; English is LTR unless the accessibility force-RTL preference is active.

- Use logical CSS positioning where possible.
- Preserve semantic DOM and keyboard order.
- Isolate mixed-direction values with `dir="ltr"`, `dir="rtl"`, or `dir="auto"`.
- Zikr text uses the `zikr-text` contract even when embedded in non-reader screens.
- Product copy should be added to `i18n`; tightly scoped domain diagnostics may be bilingual inline until promoted to shared copy.

See `DESIGN_SYSTEM.md` for the authoritative typography, icon, geometry, and motion contracts.

## Local persistence and privacy

The versioned local state key is `azkarapp.state.v1`. Additional narrow caches use their own namespaced keys. Local session history retains the newest 500 entries to keep persistence bounded. Failed writes are surfaced in the application with retry and dismiss actions instead of failing silently.

The active practice day has one fixed boundary: local 00:00. `App.tsx` schedules the rollover and reconciles again when a backgrounded app becomes visible. A rollover clears partial and complete state for Morning, Evening, Before Sleep, Waking Up, and After Prayer while retaining immutable daily-completion history, streaks, saved items, sessions, and resumable situational collections. Legacy 02:00/04:00/06:00 preferences normalize to midnight. The shared minute clock advances Home and Progress to the new local date; prayer times are recalculated synchronously on the device for that date.

Quran persistence deliberately separates the page currently open, one intentional continue-reading bookmark, completed-page history, whole-page bookmarks, and verse bookmarks. A forward reader turn records only newly read visible pages and keeps the last event for spread-aware Undo. Adaptive plans persist their inclusive start/target range, while per-day goal snapshots keep historical weekly comparisons stable. These fields pass through the same local normalization, private-data clearing, and deterministic remote merge boundaries as other account-owned progress; reusable Mushaf components receive callbacks and never write storage directly.

Entering the Quran Wird overview is treated as high-confidence reading intent. Unless the browser reports Data Saver or a 2G-class connection, the application begins loading the Mushaf route, exact continuation-page JSON, and matching QCF page font concurrently while the overview remains interactive. The same warm-up begins immediately before direct Home continuation. It shares the existing in-flight and Cache Storage promises, so the reader never issues duplicate page/font work and offline behavior remains unchanged.

Visible facing pages resolve as one unit. The reader never mixes QCF and fallback metrics across a spread; if a page font finishes after the initial timeout, the visible pair is resolved again together. Spread page frames retain equal physical dimensions while the line fitter scales text inside each frame.

Private-data clearing preserves device preferences while removing account-owned profile, saved, session, and completion data. Sign-out also sweeps private search and retired coordinate-cache namespaces without touching downloads or device preferences. Full local erasure first attempts Supabase sign-out, then removes the Supabase session-token namespace even if that network request fails. Any new account-owned field must participate in `clearPrivateAppData()` and any dependency-owned local token must participate in the explicit erasure boundary.

Home Qur’an vocabulary answers and Learn review attempts stay in separate private, device-local namespaces. Learn replays accepted attempts only when they match the first exposure and current meaning revision. An exclusive Web Lock guards validation and writing across tabs. Where the lock or durable storage is unavailable, attempts remain in the current tab with a visible notice. Both records participate in private-data and full local erasure. Learn reads them on entry and when they change, and uses the existing bounded clock for civil-day rollover. Reviews never enter account or device-sync snapshots.

Local backup export uses a versioned `azkarapp-backup` JSON envelope containing a normalized state snapshot and export timestamp. Restore accepts that envelope plus the earlier raw-state export shape, normalizes every field through `normalizeAppState()`, rejects unrelated or unsupported files, requires explicit confirmation, and only then replaces the local snapshot. Imported data never bypasses the normal persistence boundary.

Geolocation is requested only after a user action. Precise coordinates remain device-local, are never synchronized to Supabase, and are not sent to a prayer-time service. No service-role Supabase credential belongs in the browser.

## Remote synchronization

### Review remediation (Phase 59)

Cloudflare snapshot writes compare and advance revisions atomically in D1, including
the first insert. Device creation, pairing/claim, QR generation, and visitor endpoints
use hashed-IP minute buckets; migration `0002_request_limits.sql` is required before
deploying this Worker. Its hourly scheduled handler removes expired buckets and pairing
tokens. Snapshot sanitization excludes `settings.location`, but permits prayer attendance
records whose `location` is `home` or `mosque`.

Partial zikr counts stay local. After-prayer entries use the same prayer-prefixed keys as
completed progress. Explicit collection resets clear the matching partial entries; local
midnight clears daily collections only, retaining situational progress. The mounted reader
receives a reset identity so its in-memory counter follows these changes.

Mushaf downloads estimate remaining storage conservatively (224 KiB per unfinished page
plus 15% headroom). Estimates are advisory, not reservations; unsupported estimates fall
back to normal cache-write error handling. A failed job aborts and drains sibling requests
before exposing retry/removal controls. Cached page JSON and its font must both exist for
a page to be reported ready.

Cloudflare is the production sync boundary for device pairing and anonymous active-visitor
presence. While Home is visible, the client refreshes its anonymous presence every 30 seconds;
the Worker counts identifiers seen within the last 90 seconds and removes expired rows after
24 hours. The result is a resilient rolling estimate of people currently using the app, not an
all-time visitor total or an exact connection count. The Worker at
`azkarapp-api.amahdy59.workers.dev` uses D1 tables for
device credentials, one-time five-minute pairing tokens, progress snapshots, and
privacy-safe visitor identifiers. Device secrets are stored only as SHA-256 hashes
in D1; the QR contains a short-lived pairing token and never contains progress or
credentials. Core reading remains local when the Worker is unavailable.

The existing Supabase adapter remains available during the migration window for
previously configured deployments. Public email OTP is disabled until Cloudflare
Email Service is enabled on a paid plan; QR device pairing is the active
cross-device path on the free tier.

Worker releases are automated: pushes to `main` that touch `cloudflare/**` or
`wrangler.jsonc` run `.github/workflows/deploy-worker.yml`, which applies D1
migrations to `azkarapp-production`, deploys the Worker, and checks
`/v1/health`. The workflow needs `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` repository secrets and skips without them, in which
case deploy manually with wrangler as described in the README.

Supabase is optional. Without its environment variables, guest/local mode remains functional.

The Cloudflare browser boundary is `src/lib/cloudflareSync.ts`. It owns the API origin,
credential and anonymous-visitor storage, request parsing, device creation, pairing,
unlinking, snapshot calls, and presence heartbeats. Settings and Home presentation code
must not call `fetch` or read these storage keys directly; it consumes the typed client
through focused component hooks/effects and continues to fail quietly when presence is
unavailable.

Startup state normalization uses the lightweight, contract-tested identity index in
`src/app/content/azkarIds.ts`. This keeps the reviewed devotional corpus out of the static
entry graph while preserving saved-id validation, legacy numeric progress migration, and
daily reset behavior. The corpus test must prove both membership and category order match
`azkar.ts`; content changes update both in the same reviewed change.

`ScreenContainer` owns screen titles for ordinary routes. Full-surface routes that cannot
use that container, currently Search and Settings, call `useScreenFocus` directly. Every
navigable screen must therefore update `document.title` without adding a second landmark
or live region.

Authentication is provider-neutral:

- Google and Apple use Supabase OAuth with PKCE and the query-string callback view.
- Email uses a six-digit OTP; no password or SMS path exists.
- Provider buttons are compiled behind `VITE_*_AUTH_ENABLED` flags and remain hidden by default.
- The callback removes temporary OAuth query/hash material after session restoration.
- Profile metadata is normalized from `full_name`, `name`, `display_name`, `avatar_url`, `picture`, then the email prefix.
- If no usable name exists (notably possible with Apple), a profile-completion view is required.

The sync layer:

- Treats local state as the immediate UI source
- Uses the authenticated account ID for ownership
- Serializes uploads so state changes cannot create overlapping remote writes
- Debounces updates, retries recoverable failures, and resumes after the browser returns online
- Records the last successful sync time without making local reading depend on remote success
- Never uploads precise location coordinates
- Merges settings and ledgers deterministically
- Deduplicates saved IDs and completion records; saved-zikr additions use conflict-ignore inserts so they never require update permission
- Surfaces recoverable sync state without blocking local reading
- Loads the Supabase SDK on demand so guest/offline startup does not pay the account-client cost
- Reads the newest 100 sessions through `(user_id, completed_at desc)` and sends at most the same bounded page
- Reads the append-only completion ledger with keyset pagination over its `(user_id, day_key, category)` primary key
- Uses atomic upserts; completion rows conflict on `(user_id, day_key, category)` and are idempotent
- Caches known completion keys per authenticated user to avoid resending already-synchronized ledger rows

All account tables enable RLS. Policies compare `(select auth.uid())` with the indexed owner column so identity is evaluated once per query. `user_settings`, `user_progress`, `daily_collection_completions`, and `saved_zikr` use owner-prefixed primary keys; `session_history` uses `session_history_user_completed_idx` for owner filtering, newest-first reads, and cascade performance. Anonymous privileges are explicitly revoked, and authenticated grants are limited to the operations the browser performs.

For production query review, run representative authenticated plans in Supabase:

```sql
explain (analyze, buffers)
select id, category, completed_at
from public.session_history
where user_id = '<test-user-uuid>'
order by completed_at desc
limit 100;

explain (analyze, buffers)
select day_key, category, time_zone
from public.daily_collection_completions
where user_id = '<test-user-uuid>'
  and (day_key, category) > (date '2026-01-01', 'evening')
order by day_key, category
limit 500;
```

Expected evidence is an index scan using `session_history_user_completed_idx` and the completion-ledger primary key, with no material rows removed by filtering. Save plan output with release evidence when realistic production-sized data is available.

Database schema changes require an ordered migration and corresponding application/tests in the same change. The ordered files in `supabase/migrations/` are the deployment source of truth. `supabase/schema.sql` is a generated current-state review snapshot and must not be applied as a parallel setup path.

## Offline and PWA behavior

The production service worker precaches the core application shell. Larger optional screen and content chunks are cached at runtime after first use, which keeps installation lean while preserving repeat offline access. The app exposes install/update UI and quick actions for common collections. Opt-in routine and prayer reminders use one timer for the next exact due instant and reconcile again on focus or visibility, avoiding continuous polling. The active service worker displays notifications where supported and carries deployment-aware notification identity. This local scheduler can operate while the PWA is open or backgrounded; reliable delivery after the PWA is fully closed requires a server-backed Push API boundary and is disclosed in Settings.

When a waiting service worker is detected, the running client fetches `public/release-notes.json` without cache and shows its 3–4 validated highlights in the selected language. Registration checks for a newer worker immediately on startup, then again on visibility, connectivity restoration, and the bounded hourly interval. This deployed manifest is necessary because the update prompt runs in the older client bundle; unavailable notes fall back to the generic localized update message, and applying the update remains the user's choice. A manifest that is served but malformed also falls back, and additionally reports to observability — that failure is invisible to every reader, so nothing else would surface it.

The manifest carries a `release` stamp, and the app records the last stamp it showed. Because applying an update reloads the app, notes shown before an update are otherwise lost to anyone who did not read them in the moment; on startup the client compares the deployed stamp with the recorded one and recaps the notes when they differ. Applying the update from the prompt records the stamp immediately, so notes just read are not repeated, and a first run records it silently rather than greeting a new reader with a changelog. Settings › About › What's new reads the same manifest on demand, which is the only place these notes are readable after the update. `scripts/check-release-notes.mjs` keeps the manifest describing the release being shipped: it fails the pre-push gate when user-facing commits have landed since the notes last changed, when the stamp was not bumped alongside rewritten notes, or when the shape would silently fall back. Applying an update is awaited with a bounded timeout and an actionable failure state; the app does not reload on a blind timer.

Core reading, counting, local progress, settings, and astronomical prayer-time calculation must work without a network. Features that require remote services—account sync, email OTP, or OAuth—must fail safely and retain local behavior.

## System-state and recovery boundaries

- `StatePanel` owns stable full-surface empty and recovery anatomy. Static empty states have no live-region role; newly occurring failures use an alert, and blocking recovery may focus its heading.
- `retryableScreen` owns screen-chunk loading. A rejected chunk offers an in-place retry and a route back to Azkar while preserving local state. Refresh appears only after the explicit retry also fails.
- Lazy collection hydration uses the same recovery policy and never silently redirects or automatically reloads. Friday supplemental-dua loading fails locally inside Friday rather than removing the rest of that screen.
- `NetworkStatus` announces an offline transition, collapses to an expandable indicator after five seconds, and briefly confirms reconnection. `SyncStatus` remains a separate account concern and never exposes backend messages.
- Authentication and synchronization branch on stable service error codes where available. User copy is localized and safe; privacy-limited observability receives only error class/name and source.
- Async actions disable duplicate submission while pending. Success and cancellation use narrow polite status regions; failures use narrow alerts. The crash boundary remains reserved for unrecoverable application errors.

Shared azkar routes may carry validated `mode=core|complete` and, for after-prayer collections, `prayer=<name>` inside the hash query. Routing applies this reading context transiently, including on reload, so a sender's numeric position has the same meaning for a recipient with different saved preferences. An explicit routine-mode change or leaving the reading flow clears the override. Existing context-free routes retain their behavior; sharing never rewrites the recipient's persisted routine preferences.

The active reading mode also reaches `useSessionHandlers`, so completion identity, advance/reset behavior and collection completion levels use the same list as the reader. The saved routine remains the default for other categories and ordinary navigation.

## Testing strategy

| Layer                          | Expected coverage                              |
| ------------------------------ | ---------------------------------------------- |
| Pure domain functions          | Colocated Vitest tests                         |
| Persistence and merge behavior | `src/app/state.test.ts`                        |
| React behavior                 | Testing Library where DOM interaction matters  |
| Complete user flows            | Playwright in `e2e/`                           |
| Accessibility                  | axe-core plus keyboard/touch-target assertions |
| Production constraints         | Vite build and bundle-budget script            |

`pnpm check` must remain deterministic and network-independent. Tests for network services mock parsing/boundary behavior; a live API smoke test is operational evidence, not a unit-test dependency.

## Extension checklist

Phase 78 adds presentation-only situational links and guided after-prayer access through existing routing/session callbacks. Reading focus is screen-local. Character-shortcut preferences live in a visit-local external store (`keyboardShortcuts.ts`) and never enter persistence or sync. Shared keyboard help uses the existing Modal boundary; counting screens share native-control/modal/modifier guards.

`audio/travelPreparation.ts` coordinates independent Mushaf and audio jobs without owning cache/storage access. `audioOfflineCache.ts` verifies cached selected-voice bytes before reporting readiness or skipping them on retry. Downloads lazily loads Al-Kahf, displays advisory storage estimates, and preserves completed jobs after failure/cancellation. No new dependencies, reviewed content, synchronized fields, or prayer calculations are introduced.

Before adding a feature:

- Identify its owning layer and state owner.
- Reuse existing primitives, tokens, icon exports, and localization patterns.
- Define offline and failure behavior.
- Avoid introducing a runtime dependency when a platform API or existing utility is sufficient.
- Add automated coverage proportional to risk.
- Update the README and relevant domain document.
- Run `pnpm check` and relevant Playwright specs.

### Essential audio validation gate

Local pnpm check validates audio catalog metadata and content identity without network access. Quality CI requires complete hosted recording validation through pnpm validate:audio before browser verification and deployment. Every approved URL, HTTP/MIME requirement and bounded retry remains enforced.

ReadingTextTransition owns presentation-only directional entry changes for Reader and expanded audio text. It tracks entry identity/index transiently, keeps one text entry present, and never owns navigation, counting, content or persistence. Shared SheetHeader centralizes wrapped dialog headings and close controls; callers retain scroll-body ownership.

Counter guidance follows the same boundary: `CounterGuidance` owns presentation and disclosure while `useCounterGuidance` owns the small device-local dismissal marker. A first count collapses the explanation, and reopening it never changes counter state. The shared `Header` keeps an opaque semantic background and contrast-safe border so optional decoration cannot become the contrast surface for interactive content.
`content/searchCatalog.ts` shares the Library and Search inventory and resolves lazy dua results by stable ID. Search edits replace the current query route. Lookup reading uses visit-local complete-list context, preserving the saved routine preference; global shortcuts push history and defer to modal/menu ownership.

## Quran listening presentation and alignment

The shared Mushaf canvas appears in expanded playback with display-only page state and no progress/bookmark writes. Playback plans carry reviewed page/range metadata and resolved recording checksums. Exact-file annotations must pass runtime identity validation and the semantic authoring check. Phase 91 enables owner-accepted generated previews with honest estimated provenance; independently reviewed annotations retain their strict review contract. See [word alignment](audio/WORD_ALIGNMENT.md) and [timing authoring](audio/QURAN_TIMING_AUTHORING.md).

### Lasting release history

Settings › About › What's new is the bilingual release notes page. It displays the newest summary and earlier recorded summaries with native keyboard-operable details/summary controls and batches of twenty entries. src/app/releaseHistory.data.json is the authoring archive. The lossless gzip asset groups the stamps and the two languages into aligned arrays for better compression. The precached app reconstructs the original entries offline and also reads earlier archives. The current summary remains readable if decoding is unavailable. The latest deployed manifest remains fetched on demand; failure leaves the cached history readable. History is backfilled from actual stamped bilingual manifests in Git, with identical summaries deduplicated. Earlier missing or undocumented changes are not invented, and archived stamps are not independent proof of deployment.

After rewriting the newest-only public/release-notes.json, pnpm archive:release-notes prepends it to the archive while retaining prior entries. The pre-push freshness check additionally requires the current bilingual notes to be archived verbatim and the preceding release to be preserved. The update prompt continues to show only the latest 3–4 highlights.

### Ayah image presentation

AyahInteractionSheet opens a lazy AyahShareStudio inside the existing sheet. Arabic text comes from the canonical selected verse, while optional English text is extracted only at explicit numbered boundaries in existing reviewed content. Stored Pickthall and Saheeh International sources remain distinct. The existing reviewed glossary supplies optional Arabic word meanings. Unsupported optional content is explained and disabled. Canvas export reuses share utilities and the embedded Amiri Quran font; pure measured pagination preserves complete text at fixed readable sizes across portrait/square cards. Transient previews own and revoke their object URLs. No remote content request, new dependency, persisted preference or religious-text edit is introduced.
Phase 88 reuses the shared Mushaf canvas in the expanded player with display-only page state and no progress/bookmark writes. Playback plans carry reviewed page/range metadata and resolved recording checksums. Exact-file annotations must pass runtime review/identity validation and the semantic authoring check before following is enabled. The shipped timing catalog contains reviewed entries; availability is decided per recording identity and annotation provenance, never by assuming the entire catalog is empty. See [timing authoring](audio/QURAN_TIMING_AUTHORING.md).

## Settings and recording coverage — 2026-10-09

Settings has independent `#/settings/location` and `#/settings/notifications` routes. PrayerLocationPanel owns transient city/manual drafts, geolocation request identity and calculation preferences; it saves through the existing onLocationChange callback. NotificationsPanel owns permission, scheduling and test delivery. Reading owns text size, zikr font, translation and transliteration, with an Accessibility navigation shortcut. Shared subsection headings receive focus in both compact and two-pane layouts. Existing notification links remain valid. No state shape, synchronization or prayer calculation changes.

Prayer coverage clamps the selected Gregorian/Hijri period to the local date through getElapsedPeriod. It counts all elapsed calendar days, including unrecorded days, and never interprets missing data as missed worship. Historical periods keep their full length; future periods have no rate. Friday totals similarly exclude future Fridays. Month/year routine coverage uses the three canonical main categories counted by its numerator, excluding future restored records without modifying stored history. Quran remains independent.

Reader footer tool visibility is transient screen-owned state in ReaderScreen. ReaderFooterTools is controlled presentation with native disclosure semantics and no persistence/network access. Item changes preserve the mounted Reader's choice; leaving the Reader resets it. The existing audio dock owns active playback and focus-mode CSS removes the tool disclosure and hidden actions from layout/accessibility order.

Owner follow-up: ReaderFooterTools and CounterTapHint reserve hidden-content dimensions instead of removing those rows from layout. Visibility and hidden semantics exclude undisclosed actions/instructions while preserving Reader text geometry. This supersedes the earlier normal-disclosure layout-removal behavior; focus mode remains separate.

### Local Mushaf magnification

Reading screens own session-local magnification; MushafMagnificationControl is controlled presentation with native input semantics and no persistence/network calls. MushafPageViewer enlarges its canvas inside the native paper scroll viewport. KhatmahReaderScreen and MushafImmersiveReader yield gestures and scroll keys to magnified reading. QuranListeningReader passes the same scale to read-only MushafListeningPage. Existing stored textScale and reviewed content remain unchanged.

### Offline resource management

DownloadsPanel coordinates controlled OfflineResourceRow and native DownloadProgress presentation. Audio services own verified grouped readiness, scoped removal and the existing normalized registry; visual components do not access storage or network. Grouped checks deduplicate selected variants and verify one cached recording at a time. The existing single active-job rule prevents bundle, individual download and removal races. Estimated remaining sizes subtract verified cached resources. FloatingAudioPlayer measures its actual compact overlap with main-content and publishes --floating-audio-clearance; the Downloads scroll area consumes it without adding bottom navigation or safe-area space a second time. Keyboard focus scrolling accounts for that overlap.

### Shared Quran snippet presentation

The pure quranTypography policy separates Quran text from selectable zikr typography. applyAppAppearance sets the root scalable Quran size atomically with the existing text-size preference. Reader and short listening passages share font metrics; canonical excerpt metadata validates word mapping without imposing printed line fitting. AyahMarker is a lightweight shared presentation export, and QuranVerseText changes only explicit numeric boundary presentation while retaining accessible original text. Share sections carry an explicit Quran flag from reviewed Zikr metadata; measurement and drawing use the same regular Amiri font. No new runtime dependency, content source, state field or migration.

### Expanded player hierarchy — local owner refinement, 2026-10-11

Full-surah listening controls render through a presentation portal into the fixed expanded-header slot. QuranListeningReader retains transient page/follow ownership; the header owns no audio or reading state. Reading is bounded separately from navigation and transport. The owner's follow-up centers the labelled Audio options trigger between Stop and Minimize in the fixed header, above the text. Audio options and full-surah page navigation share a centered group, side by side where they fit, with a full-width utility row below the corner buttons on narrow surfaces. QuranListeningReader portals following and word-emphasis preferences into the existing options panel while retaining their state; the separate Info action is removed. Reciter selection and repetition controls live in the existing options popover; repetition/mode feedback stays in the dock. The duplicate recording-position label is removed because the surrounding progress bar already provides that context. Locale-aware native seeking, controller/persistence ownership, canonical page geometry and flowing-snippet typography are unchanged. Standalone listening retains a concise title without duplicating the Reader's title. See docs/agent/phases/EXPANDED_PLAYER_REFINEMENT_2026_10_11.md.

Expanded full-surah following observes reading/page geometry so text resizing keeps the current cue reachable. Before the first aligned cue, the printed surah boundary (or first page word) is used, without estimating playback timestamps. Manual browsing disconnects this geometry recovery.

## Historical Progress visualization — 2026-10-14

Progress analytics derive historical-only buckets in progressTrend.ts. Each bucket retains only elapsed progress dates, canonical routine counts and its existing today-inclusive denominator. Month labels are clipped by the calendar adapter; future and empty buckets are omitted, while elapsed zero-record buckets remain. Chart presentation filters unavailable inputs defensively and resets selection when bucket identities change. Shared page navigation continues owning the overall period; point selection owns only local detail and explicit month exploration.

prayerPeriodStats.ts derives five chronological prayer rows from the existing mergePrayerTracking and trackedLocation boundaries without persisting anything. Mosque and home are disjoint recorded locations; no-location records do not infer obligatory prayer. Rawatib and after-prayer adhkar remain independent records. RecordedComparisonBar accepts derived segments and provides the reusable visual pattern without storage, remote services or network calls. All unchanged normalization, synchronization, calendar and Quran contracts continue to apply.

## Stationary Progress controls — 2026-10-14

ProgressScreen owns a transient ResizeObserver for its controls and screen scrollport. CSS geometry variables reserve the visible sticky surface and cap short-screen controls against the actual reading viewport, without persisting UI state. The full content wrapper has flex-shrink disabled so sticky bounds include all records. Shared header/period components remain unchanged. Focus recovery applies only to DOM descendants; React-bubbling events from portaled selects/dialogs never move the underlying screen. Title, period tabs and date navigation share one opaque sticky surface; supporting reflection remains in normal document flow.

## Home clarity — 2026-10-14

HomeWirdSection derives presentation only from existing routine/Quran progress. Its independent homeWirdImages boolean defaults false and passes through normalization, state merge, restore and the existing optional account settings snapshot. Transparency continues to use the existing reduceTransparency setting; Appearance exposes its inverse alongside images, while Accessibility retains the same underlying preference. Current/next prayer disclosure reuses prayerCardModels and shared recording boundaries; expanding all retains chronological prayer order. Today’s path is visible only in the existing 900px expanded desktop shell; streak/palm text remains on narrow screens. Home glass and image captions share tinted materials and system/app reduced-transparency fallbacks.

## Android local-service boundary — 2026-10-15

The approved Capacitor host composes the same React application. `native/` owns platform detection, reminder-plan projection, queued native scheduling, widget projection, file export and the self-hosted live-update boundary; `useNativeServices` connects normalized app state to those boundaries. Native plugins own RemoteViews, user-selected documents and binary-compatible web bundle staging. Screens retain no direct storage/remote service orchestration for device pairing or updates. See [Android](ANDROID.md) for contracts and acceptance limits. Synchronous application persistence remains authoritative; widget publication is a separate read-only projection. Native startup calls the live-update readiness acknowledgement before any update check, and a static checksum-verified manifest published alongside GitHub Pages can stage a new Android-mode web bundle for a later reload. Native code and plugin contracts remain store-release-only.

### Ruqyah identity compatibility — 2026-10-15

The former combined Three Quls ID ir-ref-5 expands to ir-ref-5a, ir-ref-5b and ir-ref-5c when saved/completed data enters normalization or merging. Legacy numeric Ruqyah indexes resolve through the pre-split identity order. Partial repetitions expand to each surah, with explicit new-surah tallies taking precedence within a snapshot. Session history is unchanged; repeated normalization and older sync merges deduplicate the expanded identities.

## Local automatic path and Home refinement — 2026-10-16

See `docs/agent/phases/AUTOMATIC_PATH_AND_HOME_POLISH_2026_10_16.md`. Derived policy 3 applies from 2026-10-16 only to policy-activated days. All three timed groups plus a completed Quran wird earn a regular palm; three/five distinct mosque prayers upgrade it to gold/oasis. No configured mosque target, manual habit shortcut or after-prayer prerequisite. Earlier policies/awards and persisted record shapes are preserved. Home and Progress read the same tier; the sheet is read-only. Current changes remain local under explicit owner instruction.

## Independent App and Home appearance — 2026-10-17

The owner now requires genuine App/Home independence: choosing or reselecting App appearance must not write Home's preference. Both Glass/Opaque groups are directly visible in Settings → Appearance. Same as app remains optional; inherited Home resolves to App while explicit Home overrides survive every App change. Glass interface pages reuse the existing current Home scene; reading and playback protection, legacy values, contrast fallbacks and chrome-only blur remain unchanged. See docs/agent/phases/INDEPENDENT_GLASS_CONTROLS_2026_10_17.md.

## Home glass across all layouts — 2026-10-17

The owner rejects the dense Library/interface material shown beside Home and explicitly requests Home's translucency and glassmorphism for all Glass-mode screens, cards and layouts. This supersedes the 88% interface fill, extra 78% scene veil, chrome-only blur and exclusion of reading layouts. Share Home's scene/scrim, 18% ordinary tint, 28% long-reading tint and 16px/135% frost with directional sheen and inset edges; avoid nested blur. Preserve printed Mushaf glyphs/geometry, semantic contrast, independent App/Home choices, Solid/high-contrast/forced-color/unsupported-filter and failed-photo fallbacks. See docs/agent/phases/UNIFIED_HOME_GLASS_2026_10_17.md.

## Calm prayer and overlay separation — 2026-10-17

The owner's screenshot review supersedes the icon divider, bright blue/white summary outlines, next-prayer interval bar and 28% overlay tint. Prayer summaries use quieter boundaries and a text countdown, without vertical dividers or a progress bar. Keep current/next initial visibility, native free scrolling, recorded-state descriptions, full-card targets and stable name/time geometry through collapse. Expanded actions precede supporting evidence on phone; desktop retains separate evidence and tracking columns. Reviewed sources and tracking/calculation behavior are unchanged.

Text-over-text overlays require a denser material than cards: dialogs, menus, listboxes and expanded audio use 80% navy with stationary 28px/135% frost. Ordinary cards and reading tint retain their existing values. Expanded AudioPlayerSurface visually hides its covered main-canvas siblings using a reversible attribute, in addition to inert/aria-hidden, and restores them on collapse. The shared shell scene remains visible; transparent backgrounds cannot reveal duplicate Reader text. Native focus, Escape, touch lock, Solid/high-contrast/forced-color recovery and offline state remain. See docs/agent/phases/CALM_PRAYER_AND_OVERLAY_SEPARATION_2026_10_17.md.

## Frost clarity and compact headers — 2026-10-17

The owner's eight-screenshot review supersedes the earlier 18% ordinary/28% reading material. Shared ordinary cards now use 36% navy and long reading surfaces 48%, with stationary 22px/135% frost; overlays retain 80%/28px. Sticky page headers and the whole Progress tab/date group use lighter 42% slate/36px frost with directional sheen to soften passing text. Nested controls borrow outer frost; no blur animation is added. App/Home choices and opaque/high-contrast/forced-color fallbacks remain independent.

Glass palettes set light success ink with matching dark foreground for filled status marks, rather than inheriting light-theme dark green. Home sharing uses explicit on-media ink and a stable button ground. Shared headers omit decorative border/shadow; Settings rows omit separators by default. Reader and standalone-counter desktop titles share their control row (96px Reader hero versus127px before); compact headers retain56px and may grow for wrapped/enlarged text. Remove standalone bottom instruction banners while preserving phone introductory guidance and header keyboard help. Religious text/counts, state and audio ownership remain unchanged. See agent/phases/FROST_CLARITY_COMPACT_HEADERS_2026_10_17.md.

## Compact Progress records — 2026-10-18

ProgressScreen composes PrayerProgressSummary from saved records filtered by the selected progress day. trackedLocation retains the legacy mosque fallback. The component has no mutation callback, prayer clock, route or service access. TodayRoutineGarden passes an opt-in readOnly flag to ProgressDayView: Progress renders native description lists while Home retains its existing interactive view. FridayProgressCard similarly supports read-only rows; its cycle is resolved from the selected date, not today. The optional prayer breakdown uses one native table in a named keyboard-scrollable region. Calendar, storage, sync, normalization and historical analytics remain unchanged.

## Local prayer card composition — 2026-10-18

PrayerActionsCard keeps independent onToggle and onOpenAdhkar callbacks, with a native checkbox/label and separate sibling reading button in the adhkar list item. PrayerMomentPanel owns only transient evidence disclosure state; CSS container queries handle card-width reflow without adding a viewport observer. Existing HomeCard owns material and theme behavior; persistence, calculation, normalization and sync ownership remain unchanged. See docs/agent/phases/PRAYER_ACTIONS_ADJACENT_READING_2026_10_18.md.

## Progress timeline composition — 2026-10-18, local only

progressInsights owns shared calendar-aware complete-day buckets; routine analysis preserves devotional rollover while prayer uses civil dates and existing getPrayerPeriodStats normalization. RecordingTimeline is a reusable visual component receiving prepared series, with transient selected-series/date state only and no persistence/services. RoutineInsights and PrayerTrackerStats compose prominent timelines before retained RecordingInsights comparisons. Overall routine rates weight three daily routines equally; prayer practice rates remain separate, with four Rawatib-applicable prayers excluding Asr. Adjacent bucket rate changes use percentage points only when both buckets contain at least three complete days; partial buckets remain explicit. JSON includes bucket boundaries and counts. No history/schema/sync or reviewed-content change. See agent/phases/PROGRESS_TIME_SERIES_2026_10_18.md.

## Observed individual-zikr history and matched comparisons — 2026-10-18

Owner-approved local Progress refinements add optional zikrHistory to AppStateSnapshot: day/category records with valid offeredIds/completedIds, normalized and deterministically unioned by zikrHistory.ts. useSessionHandlers records actual timed-routine scope on reader entry and explicit completion, excluding editorial introductions; App owns serialization/application. Core-only scope never generates opportunities for complete-only items. Each day/item counts once; tally resets retain the recorded-at-least-once fact. Old totals are never backfilled. Backups, guest migration/private clearing and Cloudflare/Supabase payloads preserve a 120-observed-day window and merge on load; Supabase uses existing settings_json. No schema/RLS migration. ZikrInsights requires three observed days per item, preserves ties and links to reviewed text. The earlier no-item-history limitation applies to older records only.

getMatchedInsightPeriods provides equal elapsed complete-day windows for adjacent Week/Month/Year periods in the selected calendar and correct prayer/devotional day boundary. PeriodComparison describes those exact windows independently of chart bucket length. RecordingTimeline owns only transient point/series state and exposes pointer/keyboard exploration; explanations use native disclosures. See agent/phases/PROGRESS_REFINEMENTS_2026_10_18.md.

## Home complete-reading package — 2026-10-18, R2 delivery

Home defers `content/reminderReadings.ts` after paint. Its owner-authorized immutable R2 package contains 186 deduplicated reading/meaning records, all 185 fallback mappings, the unchanged 71-source schedule and the original 18 Quran records. The build-time packer reads authoritative source modules and omits duplicate obsolete hadith excerpts from delivery; authoring modules remain unchanged. Only the tiny URL/size/SHA-256 manifest enters the application bundle; the binary stays out of site output. The loader verifies compressed bytes before decoding and before storing them in its dedicated CacheStorage cache, and verifies cached reads again. The matching Workbox NetworkOnly route prevents the broad R2/audio cache from owning unverified catalogue bytes. The package is independent of core service-worker installation, so R2 failure cannot block core offline setup/update. Previously loaded reminders work offline; a first uncached reminder load requires connectivity. Cache denial is recoverable for online reading. The screen owns loading and selection; the shared visual reading component has no storage or network access. Do not display legacy excerpts before the reviewed catalogue is ready. Late cancelled loads cannot overwrite current selection. Reading/focus holds are visit-local and never persisted.

## Devotional footer and retired counting guidance — 2026-10-18, local only

ReaderFooterTools owns one wrapping-free support row shared by Reader and StandaloneCounterFooter. Intrinsic labelled controls become 44px named icons according to the actual footer container width; screens retain action and counting ownership. The owner removes CounterGuidance, CounterTapHint and useCounterGuidance, including every Reader/Masbaha/Salawat mount. The old device-only guidance marker is harmlessly unused; no stored snapshot is rewritten. Native counter accessible instructions and independently owned header keyboard-help dialogs remain. This supersedes the earlier first-use/reopen guidance contract.

## Stationary Library image header — 2026-10-18, local only

The owner supersedes scroll-elevated frost for the pictured Azkar Library. Its title/search/filter header is outside a bounded native collection-list viewport, so moving cards never pass behind it. Glass remains transparent over the existing stationary scene with no elevation listener. Controls have an independent 65% maximum-height scroll recovery for short windows and enlarged text. Other screens retain their existing scroll ownership. No content, persistence or release changes.

## Compact Reader material boundary — 2026-10-18

ReaderScreen applies the existing glass-reading presentation once to the compact non-Mushaf screen instead of only its reading body. Header, progress and text therefore share a continuous protected ground. Desktop cards retain their material; Mushaf retains its edge-to-edge surface. Shared compact progress chrome uses the muted track token. No content, counting, persistence, audio or service boundaries change.

## Anchored Quran word overlays — 2026-10-18

QuranWordPopover renders through a body portal, retaining the nearest page theme. A single layout measurement places it in viewport coordinates and clamps/flips within the viewport; scrolling dismisses rather than continually repositioning it. This avoids transformed/size-contained Mushaf canvases changing fixed-coordinate behavior across engines. The gloss has an opaque navy ground plus the shared Glass sheen/frost when Glass is resolved, so underlying verse shapes cannot compete even when blur compositing differs. Quick/full Mushaf settings and gesture feedback describe active Glass separately from page color, using the root resolved-material selector with no new persistence state.

Final Firefox inspection also found competing verse shapes through the Mushaf quick/full settings panels. These two named reading overlays share the opaque navy text-protection ground with the gloss, retaining the existing sheen/frost; other application overlays retain the approved 80% tint. Both panels now have explicit cross-engine background assertions.

## Sharing step navigation and content capability boundary — 2026-10-19

SharingSteps provides presentation-only ordered navigation shared by CollectionShareModal and AyahShareStudio. Each owning studio keeps transient choices, step state, async export ownership and error recovery; changing a step does not regenerate images or persist anything. Collection previews retain their last complete result while generating replacements, but rendered request identity gates exports so old choices cannot be saved as current. Replaced and unmounted blob URLs are released.

shareAvailability derives addition counts and presets from the same nonempty content, reminder and language eligibility as the section renderer. It never authors or fetches translations. Benefits and Wird pass their existing English text as optional meaning when Arabic is primary; Quran meaning remains available in both interface languages. The verified Home catalogue exposes translationForSharing separately from its existing reading translation; reminderSharing maps that reviewed English quotation into the optional export section without changing Home reading presentation or the R2 package. Native network/storage boundaries, reviewed content, persistence and offline caching remain unchanged.

SharingArrow uses physical icons selected by the dialog language so an outer RTL container cannot mirror an English control. Preview navigation is an intrinsic-width group adjacent to its card; its keyboard handler updates the active generated or approved-artwork collection.

The completed preview snapshot is presentation-only. If the selected later replacement has not streamed yet, the studio keeps its prior image and count visible, with navigation and exports disabled. Current-request pages alone determine export readiness and payloads, including when the replacement sequence becomes shorter.

## Image captions — 2026-10-19

shareCaption owns pure image attribution formatting and meaningful reading-link filtering. shareDispatcher delegates to the same caption formatter so preview and actual image payload agree. SharingCaption receives prepared text and callbacks; it owns only transient presentation/pending/manual-copy state and has no services or persistence. Collection/Ayah studios own clipboard/download operations, selected-reading text and opt-in caption state outside image-generation keys. Normal sharing remains image-first; failed image-fit recovery retains explicit full text. Approved artwork uses metadata captions without source interpretation. No saved-data/schema/network dependency change.

## Compact Quran wird plan editing — 2026-10-19

QuranWirdScreen derives four presentation modes from existing plan kinds. Scheduled mode reveals hijriMonth/gregorianMonth/custom without persisting a new kind; existing createPlan and normalization/calculation boundaries remain authoritative. SelectField composes labelled existing Radix select primitives with prepared values/options and contains no persistence/network/domain logic. The screen owns draft state, submission/cancellation and focus return. A small atomic status announces only the derived summary. Month-plan dates use their explicit calendar for display; other estimates retain the application calendar. No saved-history/schema changes.

## Sharing board layout adaptation — 2026-10-19

Named inline-size containers own collection/Ayah column reflow instead of coupling it to the navigation shell tier. Grid areas place settings/preview according to application direction, preserving existing semantic DOM and phone order. SharingStepNavigation accepts an optional skip callback; studios retain all design/export ownership and move to Share without regenerating. Collection operation status now lives visibly in the existing footer and is cleared by stage changes; errors retain alert semantics. No generation, persisted-state, network, caption or content capability boundary changes.

SharingArtworkChoice is pure presentation: the studio provides its existing icon, label, description, selected/disabled state and callback. It owns only a unique description ID, using aria-pressed/aria-describedby without storage or export logic. The Share-step device-capability explanation remains associated with its action while scrolling with settings, allowing the persistent footer to fit at 200% text.

## Footer preferences and transient reading language — 2026-10-20, local only

readerToolLabels defaults to true for absent/invalid values and passes through normalization, partial merges, App snapshot/reset, root appearance application and existing remote settings serializers/loaders. Legacy remote rows retain the on-device choice. Reading settings owns updates; footer presentation consumes only the root data attribute. No storage call enters a visual component or database/schema change.

useControlFeedback adds one delegated keyboard lifecycle to the App: Enter/Space marks the enabled semantic control, and keyup/focusout/blur/cancellation/visibility/unmount releases it. It never dispatches clicks, prevents keys or stores state; native controls retain ownership. Reader's translation-only choice is ephemeral screen state using the existing translation, with explicit English direction and fallback to Arabic if unavailable. Count, entry identity, audio, reviewed source text and full Mushaf are unchanged.

## Remembered device reading language and footer preview — 2026-10-20

The owner supersedes ephemeral-only meaning selection. readerMeaningOnly is an optional settings boolean normalized to false when absent/invalid, owned by App and stored through the existing snapshot boundary. mergeAppStates always retains the safe local value; remote settings serializers omit it and remoteSyncSnapshot forbids it. It never changes translation content, count, selected item or full Mushaf state. Explicit local preference reset restores the default. Reader receives controlled state/callback with a local fallback for standalone composition.

The language action is a flex sibling above each ordinary text viewport. It controls that viewport's ID, reserves both labels' geometry and resets only its text scroll on switching. No sticky overlay or scroll measurement is added. Short ordinary mobile Reader windows gain native whole-screen overflow recovery; full Mushaf remains excluded. ReaderFooterPreview composes disabled, aria-hidden examples of DevotionalAction with the real footer container rules. A labelled explanation remains accessible; no storage/counter/audio/export behavior enters the sample. Shared action appearance moves from counter-specific CSS into devotional-controls.css so cold Settings and Reader render the same controls.

Progress time-series source arrays retain ascending date order. RecordingTimeline derives language-directed x coordinates: Arabic earliest on the right, English earliest on the left. Pointer normalization and physical left/right stepping use the same direction, native range direction follows it, and Home/End mean first/last chronological point. CSS logical alignment places the axis and labels consistently. Comparison bars use explicit language direction without altering their numeric denominators. No data mutation or export reversal occurs.

## Device-only Mushaf colour shortcut — 2026-10-20

`mushafColorGestures` is an optional normalized local snapshot field, defaulting to enabled for existing readers. App owns and persists the choice and supplies it to both Mushaf hosts. Incoming account snapshots preserve the local value; the explicit remote payload allowlist omits it. Disabling removes the vertical colour callbacks and fitting-paper gesture override, preserving horizontal turns, explicit colours and native scrolling. No remote schema or reviewed content changes.

## Visit-local listening focus — 2026-11-02

FloatingAudioPlayer owns ephemeral focus state independently of persisted settings/progress and playback. AudioPlayerSurface retains the same portal host and text subtree while expanding to the viewport; focus does not pause/stop or rebuild the plan. It temporarily makes covered shell siblings inert/aria-hidden, restores their previous attributes on exit/unmount, and bounds Tab recovery within the visible reading surface. Escape first exits focus and restores its trigger; a later Escape collapses the ordinary player. Playback errors reveal controls again. Shared ResponsiveFilters adds an optional compact icon trigger while retaining its existing sheet, controlled values and focus return. No new dependency, persistence or synchronization boundary is introduced.

## Responsive navigation utility composition — 2026-11-02

BottomNav and NavRail receive prepared Qibla/Masbaha callbacks and an exclusive activeUtility from App; visual navigation does not mutate persisted activeTab or add route types. Existing native hrefs preserve modified-click behavior. Primary NavTab remains unchanged. A CSS container query controls Masbaha visibility without listeners or state churn. App's existing push and primary Progress handler preserve URL/back/audio-lock behavior. Home exposes More via a callback; More composes a Progress ToolCard using existing routes and localized copy. No persisted state or network changes.

### Audio focus and Mushaf downloads

Focus mode retains its exit and accidental-touch lock actions. The footer shows compact queue and repetition context, a fixed Play next switch and an active timer indicator. Repeat settings open from the repetition control. The shared lock overlay returns focus to the lock button after unlocking.

Mushaf requests share a priority queue that reserves foreground capacity. Queued speculation can be discarded when the reader moves. Explicit downloads retain their cancellation and resume path. Mounted page renderers retain their decoded fonts, with a twelve-face target for the remaining pool. Eviction preserves Cache Storage. Downloads publishes Mushaf and audio status independently, revalidates cached bodies in cancellable batches, and displays a versioned session hint while checking. Actual byte totals count validated payloads. Remaining sizes use known bundled pairs and a conservative estimate for remote pairs.

## Stable Quran font settlement and measured Mushaf sizes — local

Visible Quran pages and identified snippets choose their typeface after page/font preparation, bounded by the existing 1.2-second font wait. They retain that choice until navigation or explicit retry. The decoded font/cache may finish in the background for the next visit. The shared page resolver and snippet hook retain warm-cache first renders and foreground priority. Late-font subscriptions no longer replace visible word boxes. Identified inline passages expose a short preparation status before exact glyphs or readable Unicode. This supersedes the earlier automatic late-font recovery presentation.

The generated mushafAssetSizes catalog records the 604 shipped JSON lengths and remote WOFF2 Content-Length values. A content-derived version invalidates old status summaries. Download status sums missing page/font resources separately and reports verified stored bytes independently. Generation records remote ETags in ignored output evidence. CI tests compare all shipped page lengths and bundled font lengths against the catalog. Refresh the catalog when the source or shipped resources change. Quota preflight retains its 15% overhead allowance and actual transfer notifications use received bytes.

## Local Mushaf listening recovery — 2026-11-04

FloatingAudioPlayer owns a stable footer recovery host beside Focus/Lock. Both Quran listening readers portal ListeningResumeButton there and restore focus to the reading region on resuming. The paged selector stays in the existing Audio options preferences portal. Recovery changes following only; audio position, controller, recording/timing identity, persisted progress and offline boundaries are unchanged. Page sizing no longer reserves header controls or an overlaid recovery button. Playback verse attributes remain available for scroll fallback and accessible semantics while listening paint is restricted to the timed word (or the existing marker without a word cue).

Progress keeps one outer sticky controls owner for its shared Header and date/view actions. That owner now follows the ordinary header's resolved material rules; the nested Header does not add a second frosted layer. Removing the local background-variable override does not change progress state, date filtering, scroll measurements or persisted settings. The standard icon token owns filter sizing.

## Shared configuration actions — 2026-11-04

Button exposes a pill variant backed by PILL_ACTION and the existing choice-pill CSS family. The default pill size is a 54px minimum with flexible label height. ProgressDashboard, Quran plan editing and relevant Settings navigation compose it without altering data/state responsibilities. Progress's filter uses the same pure paint recipe inside its content-sized action frame. Primary/secondary/ghost confirmation roles use shared Button variants; domain transport/counter, Settings rows and protected menu primitives retain their established geometry/semantics. No state/network/storage calls are added to reusable visual components.

The listening queue now composes the existing Radix popover in the actual queue trigger's root, rather than an independently centered Modal. The protected portalled surface remains a named dialog with a separate header and bounded scrolling body. A local ResizeObserver reveals the current recording after the positioning primitive resolves available height; cleanup cancels its frame/observer. Queue selection, media state, persistence and content remain owned by the existing controller. Settings row hover is local paint only; dividers remain stable and enabled rows do not fade on press.

## Balanced Mushaf presentation — 2026-11-04

MushafThemeNotice is pure presentation of an already-applied theme. Both reader owners keep their existing cycle timer/state and pass the notice into MushafPageViewer chrome; no new storage/gesture owner is introduced. The shared viewer scopes bounded desktop canvas sizing to interactive readers, leaving audio excerpts and original line fitting unchanged. Paper/ink tokens explicitly protect the applied reading theme from app Glass overrides. NavigationModal retains Radix focus/history semantics and only changes dialog/card/tab presentation. Reviewed page data, identifiers, offline preparation, word geometry and controller boundaries remain unchanged.

## Approved Mushaf chrome — local 2026-11-05

MushafReadingChrome provides pure header, footer and compact Focus presentation. Both reader owners compose these into MushafPageViewer and retain ownership of navigation, focus, fullscreen and index state. The shared viewer places desktop chrome around its existing paper and rail, hides redundant Arabic spread furniture, preserves matching furniture for paired translation, and renders tablet page turns only when navigation callbacks exist. Reading-presentation attributes scope tablet framing away from readonly listening views. MushafToolRail omits navigation duplicated in the header. No new timers, observers, persisted fields, dependencies or content transformations are introduced. NavigationModal directs Surah/search entry to its existing search input while preserving portalled focus recovery.

## Relevant dated notification delivery

The approved notification catalogue supplies exact Arabic excerpts, faithful English meanings, captions and named references in notificationEvidence.json. notificationCopy selects within the relevant prayer/group by scheduled civil date. Dhuhr advance reminders exclude the after-zawal quotation. Phase 3's owner-approved concise bodies use a lead-plus-scheduled-clock title; complete source text and attribution remain in bundled evidence and are disclosed in-app on demand. The existing destination may carry a destination-bound allowlisted evidence ID so a delayed/offline tap opens the delivered source rather than recalculating the current rotation. No source text is copied into the notification URL.

reminderOccurrences supplies selected-location prayer instants, device-local routine clocks, completion suppression, deterministic keys, routes and bounded browser expiry. useNativeServices owns the Android queue. The former foreground native scheduler is now a read-only compatibility diagnostic. Replacement also cancels the old scheduler's marked alarms. Browser delivery uses Web Locks across tabs and dated storage/session claims. The protected same-origin notification tap path works through the imported worker script and desktop constructor fallback.

### Notification settings and shared source previews

Settings derives the next and following reminder names, delivery times and source previews from the same dated plan used for delivery. The selected prayer-location clock applies to prayer and contextual reminders. Routine clock fields use the device timezone. Android permission details query owned pending IDs and exact-alarm access, and request a rebuild through the existing native scheduling owner. Browser permission stays in a compact disclosure with its own delivery guidance. The save message uses the existing application persistence status.

Home evidence, prayer virtues and notification previews share the portalled evidence sheet. Each caller supplies its reviewed quotation, reference, direction and optional direct source link. The sheet supports keyboard dismissal and focus return. Its protected surface keeps underlying lettering out of the reading area in Glass mode.

### Surah cover delivery

The Reader selects between a 416px same-origin WebP and the existing 768px versioned hosted WebP. The visible cover has high fetch priority. The compact versions ship in the offline precache, while larger immutable versions are cached on demand. The error path first tries the compact matching cover and then the packaged generic Quran artwork. Friday's small and expanded photo slots select responsive sizes. Progress card photos share the existing image variants, and authored sharing exports retain their original files.

## Combined offline download selection — 2026-11-24

DownloadsPanel composes the shared DownloadOverview, native selection/management disclosures, existing page/juz picker and individual download controls. The presentation has no storage/network calls. downloadBatch runs selected category tasks sequentially and aggregates group failures while preserving successful groups. The existing audio/Mushaf services remain the only acquisition and integrity boundaries; retries recheck and reuse complete verified resources.

The document-owned downloadSession keeps selected categories, page ranges and current group alongside exact progress. Cancellation remains busy while owned work drains, overlapping starts are rejected and a returning panel uses the current snapshot. Visible updates remain bounded to one per 80ms; hidden subscriber updates pause. Group progress uses the current resource's actual bytes or page count with explicit group context, never a mixed-unit overall percentage. Management rows mount only on disclosure; voice resolution is memoized. No cache/storage schema or synchronization changes.

## Qibla direction clarity — 2026-11-24

Owner follow-up in the isolated 2026-11-26 candidate supersedes explicit Start/Stop presentation: compact/touch Qibla opts into automatic sensor listening. Listening cannot open a prompt; a requestPermission browser that already delivers authorized readings needs no action. Otherwise the named Allow compass access action owns requestPermission(true), with the existing legacy TypeError fallback. Permission prompts never run in an effect. Denial stops listening and retains explicit Retry plus complete recovery in Details. Concurrent consent requests coalesce; stale/unmounted replies are ignored. Hidden/return/unmount cleanup, five-second expiry, true-north conversion, unknown/poor accuracy and confirmation/haptic thresholds remain unchanged. Fine-pointer desktop retains static alignment guidance.

The phone main view is a grid of intrinsic location, bounded compact status, remaining-space dial, direction and action slots. Empty/recovery action slots retain ordinary geometry; short/narrow/enlarged layouts keep intrinsic reflow and the existing scroll owner. Timestamp and repeated static/accuracy instructions move to Details. Fresh fixes are named from their own coordinates through displayLocationName with an explicit approximate match, never the old saved city. Prayer settings and stored state are untouched by Qibla. Orientation permission semantics were checked against [MDN](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static) and the [W3C specification](https://www.w3.org/TR/orientation-event/) on 2026-11-26.

QiblaScreen composes the existing Header/Button and opaque ResponsiveSheet; QiblaCompassDial is presentation only. useQiblaCompass owns explicit permission, magnetic-to-true heading correction, accuracy filtering, five-second stale detection and visibility cleanup. Relative/invalid/steeply tilted samples cannot replace a usable heading. Unknown heading accuracy permits approximate guidance but never the confirmed alignment/haptic. Known accuracy of at most 10 degrees plus raw and smoothed turns within three degrees for 350ms permits one confirmation; leaving five degrees re-arms it.

The screen requests fresh coordinates explicitly through detectUserCoordinates({ maximumAge: 0 }); its optional accuracy/acquisition/altitude metadata is transient. Saved city labels are never borrowed after a fresh fix. No geocoder, network request, storage field, Home/navigation edit or prayer-profile mutation is introduced. Local WMM2025 correction is evaluated per coordinate/day, outside sensor callbacks, and remains confined to the lazy Qibla graph.

### Qibla explicit recovery follow-up — 2026-11-24

useQiblaCompass.retry restarts one active sensor effect via an attempt identity; cleanup removes listeners and expiry before replacement. When disabled, retry goes through the ordinary user-initiated permission boundary. No added loop, polling or persistence. Device-location accuracy above 100m produces a screen-owned approximation warning. The WMM model metadata owns epoch, validity and review date; the ordinary geomagnetic unit suite deliberately fails from 2029-07-01 until a reviewed successor is installed and independently validated. Hardware execution is recorded separately in agent/DEVICE_ACCEPTANCE.md.

Final downloads refinements derive the overview Resume label from verified saved counts after every new status scan, including reload; there is no new persisted history. Category readiness remains visible with checking/partial/ready/unavailable states. The current-group progress context applies to both visible and accessible values. Mushaf acquisition errors distinguish network/timeout, server (OperationError), and invalid file (DataError) at the existing acquisition boundary. Pointer focus never triggers the custom dock-clearance scroll before click; keyboard focus retains the clearance adjustment.

## Surah entry delivery and deferred navigator — 2026-11-24

`SurahArtwork` always starts with the existing bundled 416px cover (or the generic local fallback). It has no remote-first `srcset` or source-switch timeout. After the local image loads, wide screens may load a low-priority, lazy 768px detail layer; that layer is invisible until successful loading and never removes the local image. Phone entry has no hosted-cover dependency. The named artwork key resets per-surah image state. No cache, service-worker, storage or content format changes.

Reader entry uses the shared Button and existing header/menu primitives. Long-surah collection navigation mounts on explicit opening instead of constructing its hidden reading/glossary DOM on arrival; screen-owned selection, expansion and scroll state remain. Ordinary reader mounting is unchanged. Single-surah collection percentages are omitted without changing completion or page persistence. Canonical Mushaf and audio ownership remain unchanged. See [approved phase](agent/phases/SURAH_ENTRY_CLARITY_2026_11_24.md).

## Local prayer-settings presentation — 2026-11-24

PrayerLocationPanel continues owning location/method/adjustment callbacks and request-generation cancellation. Opening a manual city flow supersedes pending GPS work; late/unmounted responses cannot save or open a notice. PrayerCalculationPicker owns transient overlay presentation only and passes the selected numeric ID to the existing normalized application boundary. Shared ResponsiveSheet/Modal expose an opt-in protectedSurface flag that places the existing opaque-dropdown marker on the actual dialog/drawer root. Escape distinguishes a protected root from a nested popup; default callers retain their existing behavior.

The panel reuses useNow's minute/foreground/hidden lifecycle. Timezone status is memoized by device civil date and selected IANA zone, so city search and method changes do not reconstruct twelve seasonal Intl samples plus the current offset. A new date or zone recomputes status; astronomical calculation, selected-location date rules, reminders, storage and remote schemas remain unchanged. No cache is persisted and no new network request or dependency is introduced.

## Desktop prayer information composition — 2026-11-24

PrayerActionsCard uses the existing useMediaQuery shell boundary to mount either presentation-only PrayerSunnahDetails inside the card or the existing compact information dialog. Both consume unchanged getPrayerInfoData results. PrayerMomentPanel supplies one native recording-date time element directly, preserving its supplied dayKey and selected-calendar formatting, and retains the complete virtue/reference without a source-preview link. CSS card containment owns internal columns; no layout observer, new storage, network boundary, clock, dependency or persisted schema is introduced. Compact-to-desktop dialog teardown clears transient open state and uses Modal's existing focus-recovery callback.

Approved final prayer finish uses the same presentation-only PrayerEvidenceQuote for the main virtue, Sunnah and Rawatib, keeping the complete model strings and separate passive source footer. CSS reserves the Collapse control's desktop width only when that control exists and the card has enough available width; enlarged/narrow layouts retain in-flow controls. There is no new measurement listener, timer or data boundary.

## Consolidated release build-copy sharing — 2026-11-24

The existing build-only string-literal compactor also processes the two interface dictionaries. It shares repeated property-value strings in emitted code without modifying either source dictionary or adding a runtime decoder. Actual Arabic/English dictionaries are deep-equal before/after transformation, and tests compare their actual minified byte sizes. This recovers total-output headroom while retaining every translation and the unchanged 12MiB ceiling. The release records measured stylesheet, initial-route and Home-startup sizes in the existing baseline file; no ceiling or growth tolerance changes.

## Settings summaries — 2026-11-25 (local)

SettingsScreen composes passive localized summaries from current audio preferences, normalized reminder/goal props and the document-owned download store. AudioSettingsPanel reports local preference edits through a callback; an active AudioController remains authoritative. SettingsRootPanel renders supplied strings without storage or cache access. The desktop Downloads route highlights its own row.

The download session store retains only the last completed status scan's aggregate category readiness, selected voice IDs and approximate origin usage in memory. DownloadsPanel publishes after both audio and Mushaf checks complete. Starting a scan, transfer, removal or private-data clear invalidates the previous result; active transfers expose a stable busy summary without menu rerenders for each progress chunk. Voice changes hide mismatched readiness. Reload starts unchecked. No new persistence, remote schema, verification scan, acquisition or timer is introduced by opening the menu. “Last check” describes historical verification; origin usage includes app storage and is not device free space or downloaded audio size.

## Notification-first welcome — 2026-11-26, local

FirstUseSetup composes the shared protected ResponsiveSheet, explicit notification service and existing App location callback. One benefit/preview and collapsed actual reminder selections precede Enable/Later; permission grant proceeds directly or offers optional city confirmation for location-dependent reminders. Fresh-install fallback coordinates are not treated as reader-confirmed. PrayerCitySearch shares prepared offline results with prayer Settings, with a separate fixed search field and scrolling choices. StorageProtection now lives beside Account & data saving/backup and is requested only by gesture. Existing reminders, overnight opt-in, ordinary saving, source content and persistence schemas are unchanged. Denial, dismissal, unsupported capability and iOS installation guidance preserve reading and explain actual browser delivery limits. Verify Arabic/English keyboard focus, Escape/Back, narrow/enlarged scrolling, opaque surfaces and permission/location refusal; native OS delivery and human assistive-technology acceptance remain separate. See agent/phases/FIRST_USE_CLARITY_LOCAL_2026_11_26.md.

# Local books/listening follow-up — 2026-11-27

Corrected books retain explicit earlier-pack metadata for cache-only offline upgrade recovery. Both checksum and the normal resource/language/safe-node boundary must pass. A previous-edition notice distinguishes this state from a fully saved current version; removal remains explicit and saved reading state is not erased. Additional timing partitions use the same strict local optional-asset serving boundary as publications and a separate immutable raw asset path, keeping future acoustic data outside installation-size budgets.

Source-bound book corrections live in explicit authoring ledgers, checked against original page fingerprints before HTML/PDF/native-pack regeneration. Stable edition/unit/storage identities and old immutable assets are retained. Native reading presentation stays in shared components/CSS and does not rewrite source strings. See [the source ledger](learning/SOURCE_REPAIR_2026_11_27.md).

Optional owner timing partitions extend the earlier immutable pack with a recording index, exact-byte identity and unchanged bounded decompression/annotation validation. Loading remains confined to the listening boundary; no startup model or bulk download is introduced. `AudioOptionsSurface` reuses the same settings body as a named non-modal desktop landmark or protected Radix popup, selected by actual canvas space; canonical Quran keeps its centered overlay behavior. Global chrome insets use shared semantic spacing tokens and preserve safe-area ownership.

## Bounded modal geometry — local 2026-11-27

The shared overlay stylesheet derives available modal height from the normalized physical safe insets plus a fixed 16px gutter at both ends. Collection/ayah sharing reuse this bound for their stable editor area without phone fullscreen overrides. Modal Quran enlargement lets its hidden full-text measure participate in intrinsic sizing while the displayed portion overlays that measure; temporary pagination probes remain absolute. Short excerpts therefore shrink naturally, and long excerpts retain the existing exact-word portion algorithm. Canonical inline enlargement and native safe-area delivery keep their existing owners. No content, stored state, prayer or audio-controller changes.

## Shared Mushaf control presentation — local 2026-11-28

MushafReadingChrome exports a ref-forwarding native MushafChromeButton and localized MushafLocationLabel. KhatmahReaderScreen, MushafImmersiveReader, Focus exit, floating folio and inline QuranReadingZoom compose them while retaining their existing state, handlers and focus ownership. The viewer's scoped edge token compacts phone bars without changing global chrome spacing or native inset ownership. No new state, service, dependency, listener or canonical text transformation is introduced.

## Native notification presentation and counter handoff — local 2026-11-29

AzkarNotifications decorates the already scheduled Capacitor alarm payload using a system-decorated RemoteViews layout; it does not own another queue. Boot restoration reapplies presentation to restored future alarms. Native text/direction uses explicit app language, with semantic light/dark resources and standard-template enlarged-font recovery. Delivered reminder bodies retain exact reviewed caption/quotation bytes; attribution remains in the catalogue and in-app evidence.

AzkarCounter and its private explicit receiver own one device-only native counting journal. Native actions are synchronized, validated and committed before repainting. Session-specific immutable PendingIntents reject old actions. A take call deactivates input without deleting the journal; the hook applies the result through normalizeMasbahaState and saveAppState, writes the local nativeSessionId receipt, updates App and only then acknowledges removal. Receipts are retained locally through merge/daily reset and are not in remote payloads. Other dhikr items are preserved, goal/round conflicts retain the journal for recovery, and previous-day counts never enter today's tally. Returning to the app ends the handoff and remounts the counter with restored state. Browser bundles use an unavailable adapter and older binaries hide missing native functionality. There is no background loop, extra runtime dependency or schema migration.

## Quran meaning card refinement — local 2026-11-29

QuranWordPopover retains one body portal, the existing reviewed meaning model, material protection, safe-area collision measurement and dismissal/focus boundary. Its Arabic heading has its own RTL direction in both interface languages, while the outer dialog retains application direction. The close target sits outside the bounded explanation scroller. The existing ResizeObserver measures overflow too; only an overflowing body becomes a named keyboard-focusable region with a visible focus outline. All card text consumes the existing --font-zikr token and follows the Reading font setting, per the latest owner decision. Root-level preference changes reach the body portal without new props, persistence or font resources. No canonical text, storage, network, offline, playback or dependency boundary changes. See [the approved local scope](agent/phases/QURAN_MEANING_CARD_LOCAL_2026_11_29.md).

### Completion route recovery

Completion receives the finished category, prayer, routine mode and frozen start/end times from the reader's completed history entry. Ordinary sessions must also match a complete stored session. Repeat readings can finish without adding another history record. Bare completion links recover to Home. Entries expire at the next configured progress day.

A random URL token can recover the most recent entry from the same tab's session storage when an offline Firefox reload drops history state. Token recovery requires an exact match and uses the same validation. Private-data erasure clears the tab copy. No synchronized schema is added.

Prayer-scoped after-prayer completion IDs pass through the same existing normalization boundary as their unscoped counterparts. A scoped ID must contain one known prayer and one known after-prayer item. Unknown/nested identities are rejected. Save, restore and additive merge retain valid scopes without a persisted schema change. Counts dropped by earlier normalization cannot be reconstructed from absent data.

## Continuous book presentation and endnotes — 2026-12-03

LearningReaderScreen renders one native continuous book article with unchanged source-unit fragments. `useLearningFlowPosition` records the visible original unit plus a fragment-local offset through the existing normalized learning state; passive unit transitions replace the existing route without stealing focus or replaying a chapter/search jump. Fresh numbered continuation visits can reveal the preceding reading's beginning; explicit source-page jumps remain exact. Original packs, correction paths, edition identities and bookmark schemas stay unchanged. An IntersectionObserver loads illustrations near the viewport and releases requests/object URLs on replacement.

LearningContentsToggle belongs to the desktop index sidebar and remains mounted in its collapsed edge rail. Phone index access remains in LearningReaderHeader and opens the protected sheet. LearningContent receives a presentation plan for complete English source-edition annotations: exact `aside.note` objects project to LearningEndnotes, with compact passage markers and focus-return callbacks. Cover notices and abridgement notes remain in place. Citation styling preserves every original character. No religious source inference, network boundary, new persistence format or PDF regeneration is introduced.

## Concurrent device tabs and account uploads — 2026-12-03

The mount-owned app-state writer compares the latest storage bytes before saving. When another tab changed them, it applies this tab's edits since its previous input to that latest normalized snapshot. This local three-way boundary preserves disjoint progress and explicit deletions/resets; it is separate from the additive remote merge. Keyed records retain their existing session, verse, prayer/day, habit/day and collection/day/subcategory identities. Explicit local scalar edits win concurrent scalar conflicts. A changed stored account or erased primary key supersedes stale private data; deliberate local authentication transitions retain the sanitized authentication boundary. The persisted key and schema remain unchanged.

The persistence hook listens for primary-key storage events and applies reconciled state through App's existing snapshot callback, including counter recovery. Immediate count writes and lifecycle flushing use the same writer. Normalization continues to own daily rollover and malformed input. No reusable visual component accesses storage.

Queued Supabase uploads capture their snapshot owner and authentication generation. Each session lookup/retry must still match that owner and active generation before uploading; stale completion feedback is ignored. Guest-migration consent compares normalized state with the existing private-data-cleared state, so newly supported private progress cannot silently bypass the migration choice. Device preferences alone remain outside that choice.

## Coordinated overlay dependencies — local 2026-12-04

Dialog, Select, DropdownMenu, Popover and Vaul must resolve the same Radix dismissable-layer and focus-scope modules. These modules own shared runtime registries; independent copies can treat a nested portal as an outside interaction or compete for focus. Keep the existing Popover release pinned with the other overlay primitives and verify upgrades together. `scripts/overlay-dependency-coordination.test.mjs` checks actual installed module identities, and `audio-options-library.spec.ts` exercises nested pointer and keyboard interactions in compact modal and expanded popup presentations.

## Home icon progress presentation — local 2026-12-05

The owner's follow-up adds `wirdProgressStyle` (`ring` default, or `line`) to the existing App-owned device preferences. Normalization validates it, snapshot save/reload/reset handles it, foreign merges preserve the base value and the remote allowlist omits/rejects it. Settings → Appearance uses the shared radio group. HomeWirdSection changes only decorative presentation: either IconProgressRing or a logical-direction horizontal fill using progressFillStyle; readable counts and screen-derived data stay identical. No new storage API, remote schema or devotional record is introduced.

HomeScreen derives the three selected-mode routine counts through existing getRoutineProgress and passes plain values to HomeWirdSection. Quran continues to use dailyPath's goal/history result; free reading has no progress surface. IconProgressRing is decorative presentation only, adds no timer/storage/network/state owner and pairs with each card's readable status. ReminderReading keeps unchanged meaning/source/reflection inside its existing native disclosure, preserving its reading-change callback and source identity. Persistence, normalization, daily reset and synchronization boundaries are unchanged.

## Quran viewport refinement — 2026-12-05

`EnlargedQuran` shares measured complete-word pagination between excerpt dialogs, inline Mushaf enlargement and enlarged listening. It retains source glyphs, font palettes, filters and verse markers, keeps a word anchor across geometry changes and preserves the original printed canvas. Reader settings request the same fitted view after closing; Page view restores 100%. Listening supplies the current cue without stealing focus, and manual portion/page browsing pauses following. The default listening reader loads one original page, filtering only adjacent source verses outside the existing recording range; exact timing, translation and audio ownership stay unchanged. Expanded Quran time labels and page numbers are visually omitted; seek semantics and an unobtrusive page status remain accessible. See [the scoped phase](agent/phases/QURAN_VIEWPORT_REFINEMENT_2026_12_05.md).

### Quran navigation direction override — 6 December 2026

The owner requires Previous ← and Next → in both Arabic and English. Quran page and fitted-portion buttons use physical left/right icons without RTL mirroring, and horizontal groups place Previous on the left. Arrow Left goes previous and Arrow Right goes next; help must match. This supersedes earlier page-button and keyboard direction references in this document. Touch swipe behavior and source order are unchanged. Work remains local with no push.

## Mushaf edge chrome composition — local 6 December 2026

MushafReadingChrome retains pure native presentation and shared control sizes. Both reader hosts connect header settings directly to their existing Mushaf settings state; there is no global settings navigation or new persistence/service boundary. MushafDesktopFooter names each source page and passes its number to the owner's existing jump flow. MushafNavigationModal accepts an optional initialJumpPage for the input only; currentPage, source order and persisted reading position remain unchanged until an explicit selection.

MushafPageViewer reuses its existing paper ResizeObserver to expose actual source-canvas width to footer layout, observing the canvas as well as the paper. Footer alignment does not feed back into scripture measurement. Header spans the reader grid at the top and footer stays at the bottom. Canvas navigation shares the paper's track outside the animated paper element, keeping arrows stationary. Floating tools share that row with protected side clearance; docking uses a separate column. Shared mushafRailSpace includes the unchanged rail width plus two 12px margins for shell fitting/settings placement. This clearance remains fixed across menu states. Protected page-theme ink/surface prevent light Glass from inheriting white enlargement text. No canonical content, cache, sync or audio-controller boundary changes. See [the local phase](agent/phases/MUSHAF_EDGE_CHROME_LOCAL_2026_12_06.md).

MushafPageViewer owns visit-local collapsed/docked presentation only, reserving the same shared rail width/outer clearance in every mode. The controlled region stays mounted but hidden/inert while collapsed. Both screen owners render MushafRecitationButton outside that region through railPlayback, using their existing SurahAudioControl callback/status; MushafToolRail omits its duplicate playback action. Expanded Play/enlargement retain the rail's existing full-width 44px faces; header/footer text faces remain 36px. No new player, persistence field or merge boundary. Header search is removed; the index retains its search field. Footer keyboard hints have an explicit positioned containing block/inset so hidden metadata cannot create Firefox horizontal overflow.

The zoom follow-up introduces pure MushafPageTurns shared by normal/enlarged page navigation. QuranReadingZoom reports its visit-local open state to both screen owners so their existing spread gate and page step become single-page while enlarged. Source text and fonts still pass through the existing resolver, fitter and complete-word portioning. InlineQuranZoomHeader owns a stable host for EnlargedReadingToolbar's explicitly named inline text-part controls through a React portal; the measured reading viewport excludes that header. Page arrows/Left/Right call the owner's existing source-page callbacks; text-part controls/Page Up/Down change only EnlargedQuran's local word anchor. New pages reset the part anchor while retaining scale. The redundant outer bottom band is omitted in enlarged mode. Other enlarged excerpt/listening compositions omit the header-host prop and retain their existing footer. No persistence, content or audio-controller changes.

## Inline Mushaf continuous enlargement — local 6 December 2026

InlineQuranReading selects EnlargedQuran's explicit continuous mode. The complete source-page word list renders once; native scrolling replaces portion measurement/navigation only in that mode. Width fitting constrains individually oversized words, never page height. Canvas page turns are siblings of the scrolling region, retaining separate source-page callbacks. QuranReadingZoom passes existing surah/juz metadata into InlineQuranZoomHeader; its unused portion-header portal is removed. No storage, content, network or playback ownership changes.

## Compact prayer status — local 2026-12-07

The owner's latest top-edge correction places ProgressBar inside the status card as an absolute, pointer-transparent child clipped by that card's radius. Its former separate layout row/gap is removed; existing interval data and accessible value ownership are unchanged. The compact compass clears its own surface/texture/frost in every state, using concise visible prompts while retaining complete accessible names and announcements.

HomeScreen retains the minute clock, dated prayer timeline, disclosure, location and compass orchestration. HomePrayerSummary consumes the existing models, elapsed interval and optional compact Qiblah presentation. It reuses PRAYER_ICON and ProgressBar with mount/interval animation disabled. The model's optional countdownCompact is derived from the same remaining minutes; countdown retains the full localized accessible description. Qiblah is mounted once in the summary through the existing below-900px App callback boundary, sharing its host surface. A host-owned IntersectionObserver pauses guidance when the actual status leaves view in short/enlarged layouts and disconnects on unmount. No persistence, calculation, remote, source-content or dependency changes. [Scope](agent/phases/HOME_COMPACT_PRAYER_STATUS_LOCAL_2026_12_07.md).

## Connected Mushaf study — local 7 December 2026

Both hosts compose MushafStudyPanel through the existing facingContent slot and MushafStudySheet through ResponsiveSheet when a readable split cannot fit. useMushafStudy owns visit-local mode, canonical selection, linking and independent study type sizes; original screen/page/persistence and playback owners remain authoritative. Explicit selection pauses page following without pausing audio. Playback and study highlighting use separate word-level attributes with verified verse IDs. Translation retains its existing same-origin cache and Tafsir retains useTafsir/offlineTafsir. Source/loading boundaries reject stale responses. New controls live inside the contextual study panel and existing More/Ayah entry points, without global mode tabs or relocated reader controls. [Scope](agent/phases/MUSHAF_CONNECTED_STUDY_LOCAL_2026_12_07.md).

## Compact Home sharing ownership — local 7 December 2026

HomeAppShareSection owns inline clipboard access, one in-flight copy, transient confirmation and unmount/timer cleanup. HomeAppShareCard is a labelled passive presentation panel with independent shared Buttons, focused/selectable failure recovery and the unchanged bundled QR; it does not access storage/network or the clipboard. Share still lazily opens the existing protected sheet and retains opener focus. No persisted/remote state, dependency or native sharing adapter changes. [Phase](agent/phases/HOME_SHARING_COMPACT_LOCAL_2026_12_07.md). No publication.

## Aligned Home location header — local 2026-12-07

HomeScreen owns the existing 600px media selection and mounts exactly one unchanged HomeLocationRow: beside HomePrayerSummary in the sticky header on tablet/desktop, below the timetable on phones. The ref boundary retargets existing location-result focus recovery and preserves the focused change/refresh action across layout changes. Presentation uses a wrapping flex row and a named inline-size container for enlarged-text recovery; no new location provider, persistence, service, timer or dependency is introduced. Existing sticky ResizeObserver measures the resulting header. [Phase](agent/phases/HOME_ALIGNED_LOCATION_LOCAL_2026_12_07.md).

## Reading toolbar icon and geometry follow-up — 7 December 2026

The scoped mushafToolbarIcons presentation layer wraps Lucide without moving existing action/state ownership. MushafToolbarMoveHandle stores bounded visit-local offsets only, resets on resize/unmount and supports arrow/Home keys; no storage or service calls. Collapse retains action DOM and callbacks while CSS switches to icon-only presentation. MushafReaderOptions uses one viewport-bounded frame and a flex body scroller so switching tabs preserves height. Translation/Tafsir presentation stays outside this follow-up.

## Reading tooltip palette and header follow-up

ControlTooltip captures the nearest reading owner's computed palette only when help opens and carries it into the protected portal. One named window event dismisses other open help surfaces and pending hover timers; it carries no user data. The component remains noninteractive and preserves trigger semantics/focus, now including input switches. MushafChromeButton resolves help from explicit tooltip/title/accessible label with a stable wrapper across modes. Shared selected cues are tiny dots; no overlapping SVG badges. Resource header actions reuse shared chrome, and Tafsir verse identity occupies the existing subtitle. Source prose/state/linking/download owners remain intact.

## Notification settings and first-use selection — 9 December 2026

All ten reminder types and all five prayers are enabled in DEFAULT_APP_STATE and selected through recommendedReminders. Missing normalized reminder fields inherit the enabled defaults. Explicit stored opt-outs retain their meaning. Existing persisted settings continue through their existing normalization and merge boundaries. Settings bulk selection is permission-aware and preserves timing/audio/completion preferences. First-use setup exposes a direct before-Fajr checkbox. ReminderTimePicker edits local draft HH:mm values through the shared protected sheet and Select controls, applying only on confirmation. [Approved scope](agent/phases/NOTIFICATION_SETTINGS_POLISH_2026_12_09.md).

## Reading-plan presentation — 9 December 2026

ReadingPlanChoices composes the existing ChoiceRadioItem and Radix radio group; QuranWirdScreen owns its visit-local draft and existing normalized plan callback. KhatmahReaderScreen keeps the existing progress/recording owners, presents compact totals and hides manual recording for the existing free kind. Its existing options owner hands off to the plan dialog even when no progress control is rendered. No schema, source, storage/sync or progress-calculation change. [Scope](agent/phases/MUSHAF_READING_PLAN_SIMPLICITY_2026_12_09.md).

## Enlarged Mushaf control recovery — 9 December 2026

Both Mushaf hosts supply their existing fullscreen callbacks and tool presentation to MushafPageViewer. QuranReadingZoom passes those visit-local controls into InlineQuranZoomHeader. MushafZoomTools reuses the protected Radix popover, safe-area collision bounds, outside dismissal and Back/focus ownership. Playback and bookmarking retain enlargement; source-page/study/settings actions recover the canonical view before their existing panels are presented. No storage, source content, font fitting, network or audio-controller owner changes. See [scope](agent/phases/MUSHAF_ENLARGED_CONTROLS_2026_12_09.md).

## Masbaha completed-round history — local 12 December 2026

Masbaha saves completion events under masbahaState.completions using stable round identities. Each event records the devotional day, dhikr identity and exact repetitions in the completed round. Normalization validates the fields, daily reset retains historical events, import and sync merge identities once, and undo keeps a tombstone so an older remote copy cannot revive a reversed completion. Recounting after undo starts a new identity. Legacy counts remain intact without inferred history. Native handoff retains history and records one goal completion using the existing handoff receipt. Physical Android acceptance remains part of device review. The screen derives daily totals, the seven-day chart and resumable partial rounds from this state. Other situational-group occasion tracking remains in planned Phase 7.

## Phase 8 integration candidate — 14 December 2026

The local candidate combines the reviewed UX, Library recovery, player and Mushaf owners on current main. Optional card imagery has one live App-owned preference; normalization retains both historical image booleans consistently and an explicit legacy opt-out wins disagreement. Occasion records use normalized immutable completion identities and undo tombstones through backup and additive sync; a later partial round remains device-local and survives undo. The released Forty Hadith route and source assets remain public. Shared playback retains its existing controller and native seek semantics; the dock uses the concise localized Timer label while its accessible name remains Sleep timer. Source/state/network ownership is unchanged. See [Phase 8](agent/phases/PHASE_8_CANDIDATE_2026_12_14.md).

## Phase 8 privacy follow-up — 14 December 2026

UserProfileState no longer contains an unused phone field. normalizeAppState discards both phone and lastPhoneNumber from legacy state and backups; mergeAppStates, the mount-owned writer and backup serialization continue through the same normalization boundary. The React state owner and account-profile adapter omit phone values so authentication hydration cannot restore them. The existing Supabase profile select and upsert omit that column; no live database schema, stored account record or provider identity is modified. Display name, email, avatar, account ownership and progress retain their existing contracts. The owner explicitly approved removal of the unused local value.

Phase 8 hosted follow-up: Masbaha normalization rejects the reserved prototype-related keys `__proto__`, `constructor` and `prototype` before collecting validated entries in a temporary Map and restoring the null-prototype dictionary used for persistence. Ordinary catalogue and custom-counter IDs retain their saved values. The optional RTL override is normalized by comparison with literal true, so storage receives a boolean. Build-owned JavaScript literals use JSON serialization with escaped HTML-opening delimiters and Unicode line separators; source strings and numeric literals are re-emitted from their parsed values. Authored devotional files remain unchanged.

## Widget SVG resources and pin variations

WidgetArtwork selects static VectorDrawables converted from the owner SVGs at build time with the Android SDK importer. It does not decode raster files or regenerate decorative images during refreshes. The source/hash manifest is checked alongside native widget source tests. Gallery previews use per-preview theme/artwork preferences that are removed after rendering. An explicit, one-shot pin callback validates the newly bound provider and allowed values before recording the selected design; a configured-instance guard prevents late callbacks overwriting newer settings.

Private vocabulary milestones are a read-only projection of the durable Home quiz days and review ledger. ProgressScreen owns subscriptions and the clock; QuranWordMilestones receives presentation data and navigation callbacks. Practice uses civil-day adjacency and historical best. Recall replays only current meaning identities whose original exposure timestamp matches. Future records and temporary answers cannot earn recognition. There is no separate award store, migration, sync field or backfill announcement. Removing evidence immediately reconciles the projection.
