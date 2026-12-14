# Phase Report — Forty Hadith reader redesign

## Objective

Refine the private Forty Hadith reader using the owner reference layouts, balance bilingual reading, and add recording-specific playback cues.

## Scope completed

All 42 lessons have Arabic topics, English titles, source references, vocabulary, bookmarks, resume, and individual commentary links. Desktop has two reading columns with the player below the Arabic passage. Mobile stacks the sections and offers a compact player. Both scripts share the saved learning text-size preference.

## Files changed

- Reader and styles in `src/app/screens/NawawiScreen.tsx` and `nawawi.css`.
- Playback in `src/app/components/NawawiPlayer.tsx`.
- Word renderer prop narrowed to the offsets it actually consumes in `ListeningWordText.tsx`.
- Localized copy in `src/app/i18n/nawawi.ts`.
- Private vocabulary, commentary and 42 timing packs in `src/app/learning/`.
- Reproducible timing exporter in `scripts/export-nawawi-review-timings.mjs`.
- Regression checks in `nawawi.test.ts` and `e2e/nawawi-review.spec.ts`.

## Components added or modified

Reused Header, ScreenContainer, Button, SelectField, AudioTimeline, AudioVolumeControl, ListeningWordText, the shared icon layer, learning storage and asset verification boundaries.

## User-visible changes

Arabic and English reading surfaces, independent vocabulary disclosures, a bookmarked filter, recording selection, compact/expanded playback, optional estimated highlights and optional following. Following pauses after wheel/touch movement. Arabic topics derive from the linked commentary catalogue. The 210 Arabic learner glosses and English definitions come from WordPix.

## Accessibility work

Semantic sections, headings, native disclosures, bookmark pressed states, labeled controls, keyboard pickers and focus recovery. Six sampled article scans covered Arabic/English across light, dark and midnight with zero axe violations. Four rendered viewport checks at 320, 390, 768 and 1280 pixels had zero horizontal overflow, including 200% root text at 320. Physical screen-reader and device acceptance remain open.

## Tests added or updated

Transcript offsets and timing order, WordPix vocabulary digest, 42 individual commentary links, bookmark persistence, text-size persistence and player collapse.

## Commands run

- Targeted unit run passed four tests before the final vocabulary test was added.
- Application and browser-test TypeScript checks passed.
- Targeted ESLint passed after importing Node URL in the exporter.
- Built Chromium reader suite passed all five tests, including offline reopening.
- Final development Chromium regression suite passed four tests after the latest controls and filters.
- All 126 cached, SHA-256-verified recordings passed browser playback/highlight activation and pause-clearing checks. Hadith 1 also exercised a forward seek.
- The full `pnpm check` result is recorded in the inventory report once the run completes.

## Visual/manual evidence

Evidence is under `C:/Users/AhmedMahdy/.codex/visualizations/2026/12/12/01a26c7d-9f96-7f12-bacf-78e9408a8f53/nawawi`. Working logs and rendered screenshots are also under `output/nawawi-alignment`.

## Documentation updated

The Phase 4B source inventory records vocabulary provenance, commentary sources and timing generation. This report records the redesign evidence.

## Decisions recorded

The private reader uses acoustic timing estimates with visible estimated-highlight wording. Authoring retained 9,712 intervals and omitted 843 flagged/unresolved word occurrences across all 126 recordings. Lesson packs load on demand. Clock-driven lookups use binary search and schedule updates at word boundaries.

## Known limitations or remaining risks

Acoustic timing estimates still need human listening review. Playback tests confirm clock-driven activation and recovery, without establishing audible alignment accuracy for every word. Source edition/translation permissions and independent content review remain open. Sunnah.com rejected automated direct requests with HTTP 403. The research browser successfully opened the collection and Hadith 42. Individual commentary anchors were matched against all 42 catalogue entries.

## Out-of-scope findings

Other pre-existing UX work in the shared worktree remains present.

## Recommended next step

Owner visual and listening acceptance of the private reader, followed by the established content-review process before public activation.

## Final gate result

`pnpm check` passed every stage except unit tests. The full run reported 585 passing test files and two failing files, with 4,275 passing tests and three failures. Two Mushaf cache tests timed out. Both passed when rerun in isolation. A worship curriculum active-clause assertion failed again in isolation at `src/app/screens/WorshipCurriculumScreen.test.tsx:261`. That screen and its tests had existing edits before this task started.

The isolated run passed all five Hadith tests and all Mushaf cache tests, with 101 passing tests and the one worship assertion failure. Broader worship repair is pending a scope decision. The local review remains available at http://127.0.0.1:4897/#/learn/nawawi.

## Design-system correction following owner review

The owner identified inconsistent colors, header styling and search alignment. Removed reader-specific navy gradients, mixed navy surfaces, gold frame overrides and shared-header CSS overrides. The screen now uses the Learn Header configuration, semantic card/muted/border/control tokens, and a search/filter grid. The search label and input have identical measured left/right edges in Arabic mobile and English desktop, with zero horizontal overflow. All four reader/menu Chromium regressions passed. Screenshots are in `output/nawawi-alignment/theme-index-ar.png` and `theme-index-en.png`.

## Current private preview after the index, player and scrolling-header revision

The Read, Vocabulary, Explanation and Resources tabs now share a persistent player. Read supports three language modes. Vocabulary provides bilingual definition popovers. Explanation opens the corresponding Arabic commentary and English article. Resources also includes the individual lecture and collection reference. The source transcript and vocabulary digest checks pass.

The index and the protected in-reader modal use NawawiIndex. The search field and bookmark filter stay above the independently scrolling bilingual results. The reader header condenses at the collection-heading boundary. On phones it keeps the localized lesson title, bookmark and index. The desktop bar also retains the Hadith number and reading settings. Returning to the top restores the bilingual heading. AudioTransportControls shares the playback button and ten-second glyphs between the Hadith and floating players, including standalone pause bars and distinct cancel and retry states.

The built Chromium suite passed all six index, interaction, overlay and offline tests before the scrolling-header addition. Two subsequent Chromium header regressions passed on the development preview at 390px Arabic and 1280px English. They check pinned position, height, localized title, modal access and restoration. The 24 reader section and theme axe scans had zero reported violations before the compact-header change. Six content integrity tests passed. The preceding combined floating-player and content run passed 72 tests. The recording sweep reached Hadith 42 using cached verified audio. Audible alignment and physical-device assistive technology still need human acceptance. The earlier full-gate findings above remain on record.

Visual evidence includes output/nawawi-alignment/compact-ar.png, compact-en.png, modal-ar.png, theme-index-en.png and theme-reader-en.png. The private preview is http://127.0.0.1:4897/#/learn/nawawi.

## Closure validation and owner review on 13 December 2026

The owner reports completing the requested manual checks. This acceptance is recorded in DECISION_LOG.md. Subsequent visual feedback corrected the header's rectangular fill. The expanded heading now blends into the canvas. The compact header uses the card token, rounded overlay radius and inset padding. Index selection rows have rounded edges, inactive tabs have transparent fills, and the player has rounded upper corners.

The closure content and shared-player unit run passed 73 tests in two files. Application and E2E TypeScript checks passed. Scoped ESLint and formatting passed before the final surface correction. The 24 reader theme and section axe scans reported zero violations. The built review app passed all eight Chromium regressions, including offline reopening, modal access, search, keyboard navigation and the compact header.

A concurrent development run passed six checks and timed out on the English page-load event before its first reader assertion. A capture script encountered the same full-load wait. Navigation now waits for DOMContentLoaded and retains the visible UI assertions. Subsequent runs use their own artifact output to avoid parallel trace-file collisions. The older full pnpm check worship-curriculum failure remains recorded above. A fresh full release gate has not been claimed for this local handoff.

The next approved sequence item is Phase 5A, Account, settings and downloads. Its next-chat prompt is PHASE_5A_NEXT_CHAT_PROMPT_2026_12_13.md. Public activation continues to require the established source and permissions evidence. The owner's general acceptance message supplies no separate licensing document.
The final header refinement uses compact shared Header spacing and places desktop progress inline with the lesson title and actions. The reading panel now has a visible shared SegmentedControl for Arabic, English and Bilingual modes, with keyboard radio semantics. The player has increased top/bottom padding while retaining one desktop row and two phone rows. Only nawawi-scroll owns the reader scrollbar. Eight final development browser regressions passed, including the new language-selector and fixed-dock check at 320px. The geometry sweep completed at 320, 390, 768 and 1280px. Screenshots were refreshed. The prior full built-app run passed eight tests, including offline. The final build-wide release gate remains outstanding.

## Reduced controls and reference presentation

Following owner feedback, the reader has one visible language selector and text size alone in reading settings. The collection header omits its repeated subtitle while the lesson keeps meaningful bilingual titles. The lower navigation has previous and next actions, with index access in the header. Source labels show collection names and retain their original destination. Numeric index queries match a single exact Hadith, with normalized Arabic/Persian digits and diacritics-insensitive bilingual title matching.

Eight development Chromium tests passed after this refinement. The 320, 390, 768 and 1280px geometry sweep completed without horizontal page overflow, including 200% root text at 320px. New phone and desktop screenshots are theme-reader-ar.png and theme-reader-en.png under output/nawawi-alignment. The source text and citation data remain in the reviewed edition.

## Numbered index picker and sharing

Removed the collection progress bar and its separate count. The Hadith number now opens the searchable index, replacing the standalone list button. A shared-layer Share icon beside Bookmark invokes the native Android or browser share chooser with the current reading language, lesson title and source citation. Browsers without a chooser offer selectable text and Copy in the protected app modal. Nine Chromium regressions passed, including the fallback at 390, 768 and 1280px. The four-width layout sweep found zero horizontal page overflow. Live Android chooser delivery was not tested.

## Enlarged-text reflow verification

At 320 CSS pixels and 200% root text, the previous document-width check passed while the right edge of each passage reached 452px. The reader now constrains its grid column to the available width and wraps language choices. Both passage boxes end at 262px in the same fixture. Updated nawawi.css and the existing phone regression in e2e/nawawi-review.spec.ts. The test measures both passage boxes and the three language choices against the viewport.

Nine targeted Chromium tests passed in 29.0s with the offline case excluded on the development server. The geometry sweep refreshed the 320, 390, 768 and 1280px captures under output/nawawi-alignment. The full release gate and physical Android share chooser remain outstanding.

## Reference-led reader toolbar and title

Rebuilt the local review reader around the supplied Arabic layout. The language picker and three common actions occupy the top row. The bilingual lesson heading, collection return and outlined Hadith picker occupy a separate row that condenses on scroll. Four icon-and-label tabs use the theme's primary accent for selection. Narrow containers accommodate enlarged text by wrapping tools, reducing the compact picker to the number and arranging tabs in two columns.

Changed NawawiScreen.tsx, nawawi.css, nawawi.ts and nawawi-review.spec.ts. Reused SelectField, TabList, Button and ReaderControlPopover. Focus moves to the bilingual heading on lesson navigation. Sharing continues to use the selected passage language. The design retains the owner's decision to omit the progress bar.

Nine development Chromium cases passed in 14.5s. Application and E2E typechecks and scoped ESLint passed. Refreshed phone, tablet, desktop and 320px enlarged-text screenshots in output/nawawi-alignment. The development run excluded the installed offline case. Physical device and release-wide gates remain outstanding. The reader remains in local review.

## Two-row reader, graphical sharing and source-based study material

### Objective and user-visible changes

The index and reader now share the same Back control, title origin, typography and inline gutter. The index omits the private-review subtitle. Arabic and English index titles keep the interface's common alignment edge even when the secondary line wraps. The reader groups its title picker and actions in one row and its four section tabs in the next. Enlarged tabs scroll horizontally. On phones the reader tools group bookmark, language and text size. Share remains directly accessible. The compact audio dock expands by request or when playback begins. Bilingual passages use the available width and reader's text scale to determine whether two columns fit.

The reader opens CollectionShareModal with the selected passage, source and language, including both text sections when bilingual mode is selected. Generated artwork uses the existing preview, customization, pagination and export pipeline. Development or review links are excluded from sharing. The external link points to the individual Sunnah.com entry.

### Content and source boundary

All 42 lessons have short Arabic and English editorial summaries in nawawi-commentary.review.json. Each explanation ends with the existing lesson-specific Shaykh Ibn Uthaymeen audio and Hadith Commentary article links. The text is an original study draft. It is not a transcription, translation of a scholar's lecture or independent scholarly approval. The Hadith Commentary numbered articles were consulted for this revision. For example, see [Hadith 17](https://hadithcommentary.com/nawawi/hadith17/) and the [Forty Nawawi index](https://hadithcommentary.com/nawawi/).

The new nawawi-glossary.review.json holds 178 language-specific entries. Each term is taken from the corresponding Arabic passage or English translation. Definitions are editorial glosses. No quota or cross-language pairing is imposed. Six language/lesson combinations show a localized empty state. The source inventory and edition digest remain available separately, including the original WordPix vocabulary fixture. Glossary entries render as semantic definition lists with aligned, wrapping rows. Commentary, definitions and source/translation permissions still need independent review before public activation.

### Implementation, accessibility and verification

Changed NawawiScreen, NawawiIndex styling, NawawiVocabulary, NawawiPlayer, CollectionShareModal, the local review data, locale strings and targeted tests. App.tsx passes the current theme into the studio. The shared modal accepts an opt-in initial translation setting. Existing callers retain their defaults.

The title and Back coordinates matched in eight rendered transitions covering 320px with 200% root text, 390px, 768px and 1280px in RTL and LTR. The bilingual title can grow vertically when a longer title wraps. Keyboard focus, protected overlays, tab navigation, collapse and return paths were exercised. The 24 automated axe scans across four sections, two languages and three themes reported zero violations. Physical-device screen reader and native sharing checks remain open.

Evidence is under output/nawawi-alignment, including selection-_, reader-_, vocabulary*, explanation*, share-card* and accessibility.json. The application and E2E typechecks and scoped ESLint passed. Two focused unit files passed 42 tests including exact passage/glossary membership, edition integrity and share layout. Full release gates and publication remain outside this local review handoff.
The fresh built review application passed all 11 Chromium cases in 2.5 minutes, including offline reopening, long-title navigation, the image studio, customization access and a PNG download. The two dedicated index-to-reader coordinate checks also passed on the development server.

## Publisher-authored explanations

The local Explanation tab now reproduces the complete explanation field for each of the 42 matching entries in HadeethEnc's official Arabic and English CSV downloads. This supersedes the editorial summaries described above. The two languages were imported independently from the publisher's language editions. Lesson 27 uses entry 66540, which includes both narrations. Users see the encyclopedia name above the text and the edition and language-specific source link below it. The explanations are bundled for offline reading.

The Arabic release is v1.8.0 and the English release is v1.25.0. The publisher notices, version-specific download links, update-check URLs and file digests are recorded in nawawi-explanation-editions.json. Before publishing or updating, check both publisher versions, compare the numbered narrations, import the exact explanation fields and verify the source IDs and text digest. See the [publisher's republication terms](https://hadeethenc.com/en#downloads). Additional listening and study resources remain at the end of each explanation. Independent source-match review and the full release gate remain pending for public activation.
Publisher-import validation completed. All 84 explanation fields exactly match the downloaded publisher records. Eight focused unit tests passed. All 11 built-app Chromium tests passed in 2.0 minutes, including the language-specific attribution links and source text. Application and E2E typechecks, scoped ESLint and final test-file formatting passed. Refreshed explanation390.png and explanation1280.png show the imported text.

## Final pre-test recommendations applied

The selected Hadith number is visible below the title on phones and beside it on wider screens. The index search and bookmarked-only filter now remain in screen state when a lesson opens. Returning restores focus to the selected index row and the result-list scroll offset. The two-row reader arrangement is preserved.

Enlarged section tabs retain horizontal scrolling and expose part of the following choice. Keyboard selection explicitly brings the focused tab fully into view. Chromium scroll snapping caused the last tab to remain clipped, so the tab strip now scrolls freely.

The source mapping was checked against all 42 publisher record titles and recorded in PHASE_4B_SOURCE_MAPPING_2026_12_13.md. HadeethEnc entry 66540 covers both narrations of lesson 27. This is an agent source-match review. Independent scholarly review, physical-device screen-reader use and native share-chooser delivery require their respective reviewers/devices. Earlier owner acceptance precedes these imported explanation texts.

### Verification outcome for final recommendations

- Fresh built review application, pnpm exec playwright test e2e/nawawi-review.spec.ts --project=desktop-chromium --workers=2, passed all 15 cases in 2.0 minutes, including installed offline reopening.
- The final enlarged-text/index-return matrix passed six cases across Chromium, Firefox and WebKit in 35.1 seconds.
- Scoped ESLint and formatting passed. pnpm typecheck:e2e passed.
- pnpm check exited 1 after 537.3 seconds. The unit stage passed 4,280 tests and failed one pre-existing WorshipCurriculumScreen assertion at line 261, expecting data-active-clause=true after changing the reading view. This failure was already documented earlier in this phase report. The full formatting stage flagged DECISION_LOG.md, this phase report and PHASE_5A_NEXT_CHAT_PROMPT_2026_12_13.md. This phase report has since been formatted. The other two concurrently modified documents were preserved.
- Typecheck, browser-test types, build, repository lint, audio manifest, Quran/listening/provider timing checks, type scale, motion rules, bundle budget and CSS utilities passed within that gate. The gate began before the final focused tab-scroll correction, so it is diagnostic evidence and does not establish a release receipt for the final tree.
- All browser regression failures introduced while investigating the clipping were resolved without weakening viewport assertions. The release gate remains blocked by the worship assertion and unrelated document formatting. No release or public activation occurred.

## Final visual finishing pass

Softened both publisher explanation panels with a neutral border, rounded corners and a small heading accent. Source links now use concise publisher names, one external-link icon each and quieter edition metadata. The selected Hadith number uses secondary ink. Share and Reader tools use matching 44px targets and 20px icons. Vocabulary panels use shared term columns on wider layouts and place each term immediately above its meaning on narrow containers, with a larger gap between entries. Source destinations and the complete publisher explanation text are preserved.

Changed NawawiScreen.tsx, nawawi.css, nawawi.ts and the existing e2e/nawawi-review.spec.ts. Added Arabic and English geometry regressions checking every source row and vocabulary entry at 320px/200% root text, 390px, 768px and 1280px. The tests verify source-label bounds, viewport bounds, one external icon and minimum 44px source targets.

The development-server browser run passed 18 cases in 51.3 seconds, including Chromium reader interactions and focused Firefox/WebKit navigation checks. The two new responsive study-surface cases passed in 6.9 seconds. The offline case was excluded from this visual-only development run. All 24 section/language/theme axe scans reported zero violations. Application TypeScript passed. Scoped ESLint and formatting passed after removing an unused icon import.

Refreshed vocabulary390.png, vocabulary1280.png, explanation390.png and explanation1280.png under output/nawawi-alignment. The earlier full-gate worship assertion and concurrent-document formatting blockers remain recorded. Full release verification and physical assistive-technology acceptance are outstanding. The next step is owner visual acceptance of these finishing touches.

## Tab overflow finishing cue

Added theme-token scroll shadows to the section strip in nawawi.css. Local background covers hide the cue at each reached edge, supporting RTL and LTR without event handlers or extra controls. Existing tab focus and scrolling behavior remains covered by the index-return and enlarged-text browser cases. Responsive study-panel checks cover 320px with 200% text, phone, tablet and desktop widths. Physical-device rotation and screen-reader acceptance remain pending. The previously documented full-gate blockers still apply.

## Fixed reading viewport and index highlights

Moved the active section and Previous/Next navigation into one bounded content scroller. Header, section tabs and player remain outside it. Added softly tinted rounded index hover/current surfaces, a directional active accent and explicit keyboard focus outline. Modified NawawiScreen.tsx, nawawi.css and nawawi-review.spec.ts.

Fourteen existing Chromium cases passed. Two former collapsing-header cases required updating for the requested fixed-header behavior and both passed after that update. One new independent-scroll regression passed at phone portrait, short landscape and desktop sizes. Physical-device and assistive-technology checks and previously recorded release blockers remain open.

## Compact sizing and grouped Hadith selector

Index items now use the shared card radius, individual borders and gaps so highlights have visible rounded corners. Titles use the shared headline token. Tabs and navigation use 44px minimum controls and standard padding; navigation retains equal compact widths. The Hadith picker is grouped with toolbar actions and shows a compact number plus chevron on phones with its full accessible label. Changed NawawiScreen.tsx, nawawi.css and the browser assertions for control sizing and the relocated selector. Fifteen reader cases passed in the broad Chromium run; the two stale selector assertions were updated to target the relocated control. Focused menu checks passed in Arabic and English. Physical acceptance and existing release blockers remain outstanding.

## Learn shortcut and phase handoff

LearnScreen.tsx now places the localized Hadith shortcut beside Books whenever the private collection is available. Activation scrolls to the Hadith heading and transfers keyboard focus. learn.css uses a theme accent at the heading and a tinted card border and surface. The card retains the shared library action row. Screenshot evidence is in output/nawawi-alignment/learn-hadith-final.png.

The bilingual entry tests in e2e/nawawi-review.spec.ts now exercise keyboard activation and check heading focus and viewport visibility before opening the collection. The focused development-server matrix passed 21 cases in 46.3 seconds across Chromium and the selected Firefox and mobile WebKit cases. Offline was excluded from this run. Application typecheck and scoped ESLint passed. The Hadith unit file passed all eight tests. The separate worship curriculum suite reproduced its previously recorded active-clause assertion failure at line 261 (87 passed, one failed).

Proceed with the existing Phase 5A account, settings and download recovery handoff. Physical-device and assistive-technology acceptance, source review and full release clearance remain open. All changes are local.

## Phase 4B closed for local implementation

Reading and Explanation expose A+ in the toolbar. A↺ appears alongside it when a custom reader size is active. One press restores the app default through the existing saved reader preference and returns keyboard focus to A+. Updated NawawiScreen.tsx, the bilingual labels in i18n/nawawi.ts, and the reader browser spec.

The final development-server reader run passed 24 browser cases in 43.5 seconds, including both reset flows at 320px and 1280px in Arabic and English. The development run excluded the production offline case. Application and browser-test TypeScript checks and scoped ESLint passed. The phase remains local. Physical-device and screen-reader acceptance, independent source review, and the previously recorded repository release blockers carry forward.

Next phase: Phase 5A, account, settings and download recovery. Use PHASE_5A_NEXT_CHAT_PROMPT_2026_12_13.md.

## Final closeout after 320px acceptance

The owner accepted the 320px correction. At narrow widths the toolbar uses two 44px columns. When reset is available its slot replaces the numbered selector; the title continues to open the index. Tab labels retain complete words in the horizontal strip. The regression checks whole-word wrapping before and after increasing text size.

The latest fresh production browser build passed all 22 Chromium reader cases in 1.0 minute, including service-worker installation and offline reopening. Command: E2E_PORT=4898 pnpm exec playwright test e2e/nawawi-review.spec.ts --project=desktop-chromium --workers=2. Scoped ESLint passed across the reader, glossary, player, index, Learn entry, localization and browser spec. All eight nawawi.test.ts tests passed. Prettier corrected the final CSS formatting and the scoped formatting check passed. Application and E2E typechecks passed in the prior closeout; changes since then were CSS plus the 320px browser regression.

Phase 4B local implementation and automated feature verification are complete. Proceed to Phase 5A using the existing handoff. Release acceptance still requires physical-device and screen-reader checks, independent review of the imported source explanations and generated audio timings, and resolution of the documented worship active-clause and concurrent-document full-gate blockers. The successful feature suite does not clear those release items. Work remains local with the private content activation boundary.

## Single-language content cards and publisher benefits

The owner requested the reference site's content features and then explicitly changed the default from simultaneous bilingual content to one visible language per card. Reading, Vocabulary, Meaning, Benefits and publisher resources now use independent Arabic/English choices. Native radio inputs with labeled language icons support keyboard operation and visible focus. Reading uses the interface language initially. The four main tabs remain the category structure. Meaning and Benefits are separate cards inside Explanation.

Imported the complete benefits fields for all 42 mapped source IDs from the same official Arabic and English HadeethEnc CSV editions already used for explanations. nawawi-benefits.review.json retains the exact field strings. Individual nonempty source lines render as numbered rows. Existing nawawi-explanation-editions.json contains publisher notices, edition URLs, versions and SHA256 checksums. The benefits integrity regression checks all 42 bilingual records and their SHA256 snapshot. Independent content review remains part of activation acceptance.

Text controls are inside their cards. Reading has language, Copy, Listen, Share, A+ and conditional Reset. Meaning has its language choice, Copy and shared text-size controls. Benefits has its own language choice and Copy. Copy includes citation or publisher/version/language-specific URL and announces success or failure. The share button opens the existing Hadith image studio. Resources filters the Arabic audio/video and English article destinations by the selected language.

Files changed include NawawiScreen.tsx, NawawiVocabulary.tsx, NawawiLanguageSwitch.tsx, nawawi.css, i18n/nawawi.ts, nawawi-benefits.review.json, nawawi.test.ts and e2e/nawawi-review.spec.ts. Category-specific card headers wrap at narrow/enlarged widths. All ordinary controls retain at least 44px targets. Cards retain one shared content scroller.

Validation: nine Hadith unit tests passed. Application TypeScript and scoped ESLint passed. The broad development Chromium run passed 21 of 23 cases. Two regressions were diagnosed and corrected: a stale English resource destination assertion and enlarged-text language-switch overflow. Each failed case passed on focused rerun, with source-language copy and bounds checked at 320px/200% text, 390px, 768px and 1280px. All 24 language/theme/section axe scans reported zero violations. These checks do not establish full assistive-technology compliance. Updated phone evidence is in output/nawawi-alignment/card-controls-phone.png and card-meaning-phone.png. The prior built offline result predates these additions; fresh offline/release and physical acceptance remain open.

Guidance reviewed: Carbon tile/card hierarchy, GOV.UK button action labels and restrained action emphasis, W3C reflow, and hover/focus content guidance. Sources: https://carbondesignsystem.com/components/tile/usage/ ; https://design-system.service.gov.uk/components/button/ ; https://www.w3.org/WAI/WCAG22/Understanding/reflow.html .

### Card alignment and compact actions

The passage, toolbar and source now share a reading width. The card uses spacing and a quiet surface with fewer separators. The language switch marks its selection with a check. Listen stays visible, with secondary actions under More at widths up to 360 CSS px. The size control groups decrease, current percentage, increase and reset. Closing the share studio restores focus to More or Share according to the layout.

Changed NawawiScreen.tsx, nawawi.css, NawawiLanguageSwitch.tsx, i18n/nawawi.ts and e2e/nawawi-review.spec.ts. Checked the Arabic layout visually at 320 and 1280 CSS px. Evidence is in output/nawawi-alignment/card-refined-320.png and card-refined-1280.png.

Local validation: pnpm typecheck and scoped ESLint passed. The nine Nawawi unit tests passed. The desktop Chromium reader suite against the development server, excluding offline, initially passed 22 of 23. After repairing compact sharing focus, both affected sharing cases passed in 22.1 seconds. Production offline, physical screen reader and full release acceptance were outside this validation.

## Final acceptance record, 2026-12-13

### Objective and scope completed

Close Phase 4B local implementation after the requested final consistency, responsive, keyboard, audio and offline checks. The final design uses one visible language per card, controls within the content surfaces, a shared reading width, compact secondary actions and fewer decorative separators. Source review and release acceptance remain tracked separately.

### Files and components

The final implementation affects NawawiScreen, NawawiVocabulary, NawawiLanguageSwitch, NawawiPassageText, NawawiPlayer, NawawiIndex, ReaderControlPopover, the Nawawi stylesheet and dictionary, Learn entry, publisher review data and the Hadith browser/unit specs. Earlier sections identify individual changes. This closing pass updates this report and PHASE_5A_NEXT_CHAT_PROMPT_2026_12_13.md.

### Accessibility and behavior verification

The reader suite covers Arabic/English entry, keyboard index navigation and focus recovery, language selection, size increase and reset, inline definitions, sharing, contextual listening controls, independent content scrolling, aligned navigation, 320px whole-word wrapping, enlarged text and card control geometry. Automated scans cover both interface languages, all four sections and light, dark and midnight themes. The installed offline case reopens a long passage after the service worker takes control.

### Commands and results

| Command or check                                               | Result                                                |
| -------------------------------------------------------------- | ----------------------------------------------------- |
| Fresh production reader suite, desktop Chromium, E2E_PORT=4902 | 24 passed in 4.3 minutes, including offline reopening |
| Selected cross-browser reader cases, Firefox and mobile WebKit | 4 passed in 1.1 minutes                               |
| Axe WCAG A/AA scans of the reader                              | 24 scans, zero violations                             |
| pnpm typecheck:e2e                                             | Passed                                                |
| Scoped source/spec Prettier check                              | Passed                                                |
| Nine Hadith unit tests                                         | Passed in the preceding final refinement              |
| pnpm check                                                     | See final repository gate result below                |

### Evidence

The browser and quality logs are output/nawawi-phase-close-browser.log, output/nawawi-phase-close-engines.log and output/nawawi-phase-close-quality.log. Scan details are output/nawawi-close-axe.json. Screenshots of all four sections in both languages are output/nawawi-alignment/close-ar-0.png through close-ar-3.png and close-en-0.png through close-en-3.png. The 320px and desktop reading evidence remains card-refined-320.png and card-refined-1280.png. The Arabic meaning screenshot was visually inspected.

### Decisions and remaining acceptance

Phase 4B is closed for local implementation and automated feature acceptance. The design and controls follow the owner's latest one-language-per-card and compact-header instructions. Earlier owner-reported manual acceptance predates the final language-card and imported-benefits changes. Independent review of the newly imported benefits and source mapping, audible generated timing acceptance and physical-device/screen-reader acceptance of the latest controls remain release items. Automated scans establish the reported scan result only.

The work remains in the private review flow. The next phase is 5A, Account, settings and download recovery, using the updated handoff and coordinating the existing backup-recovery worktree.

### Final repository gate result

The full pnpm check completed with exit 1 in 792.5 seconds. The unit suite reported 4,279 passed and three failed across 587 files. The existing WorshipCurriculumScreen.test.tsx:261 active-clause assertion failed. Two mushafOfflineCache.test.ts cases exceeded their 45-second limit during the concurrent gate. A focused rerun of the unchanged cache suite passed all nine tests in 19.60 seconds. The timeouts did not reproduce in that isolated run.

Toolchain, application and browser-test types, production build, repository lint, audio manifest, Quran/listening/owner/provider timing validators, type-scale and motion rules, bundle budget and CSS utilities all passed.

Formatting initially flagged this report, the next-phase handoff and the concurrently edited DECISION_LOG.md. This report and the handoff were formatted and their focused formatting check passed. The decision log remains outside this change. The complete gate remains failed; no release clearance is claimed.

Local Phase 4B implementation and automated feature acceptance are closed. Carry the worship assertion, complete-gate clearance, independent source review, audible timing review and final physical-device/assistive-technology acceptance into the release checklist. Phase 5A may proceed from the updated handoff.
