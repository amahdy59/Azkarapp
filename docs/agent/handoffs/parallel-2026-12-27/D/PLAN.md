# Chat D — Reader refinements: setup and implementation plan

Documentation audit, 27 December 2026. Read [REFERENCES.md](REFERENCES.md) for the required repository Markdown, domain contracts, visual assets and phase briefs. The setup status below is historical. Later owner commissioning governs the active slice, as recorded in its brief. Use the [live coordination registry](/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md) for current ownership.

Phase briefs follow the existing sequence.

- [Phase 4B quiet mobile Mushaf controls](PHASE_4B_BRIEF.md)
- [Phase 5D zikr benefit and optional meaning](PHASE_5D_BRIEF.md)

Date: 2026-12-27. Status: planning complete; application implementation has not started.

## Authority and checkout manifest

The authoritative coordination registry is `/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md`, read from the original checkout without editing it. The owner commissioned this setup turn only. Chat D implements only when subsequently commissioned, in the order **4B, then 5D**, with separate phase commits, reports and evidence. The original coordinator owns assembly and release; Chat D does not merge other chats, push main or deploy. This narrower assignment governs over the general autonomous release authority in AGENTS.md.

| Item                          | Observed value                                                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Worktree                      | `/home/ahmed-mahdy/.codex/worktrees/6601/wa-zaker`                                                                                                        |
| Starting and final setup HEAD | `bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6`                                                                                                                |
| Required baseline ancestry    | `git merge-base --is-ancestor bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6 HEAD` exited 0; HEAD is the baseline itself                                        |
| Branch                        | `codex/parallel-readers-20261227` (initial inspection returned an empty branch name; later symbolic-ref and worktree inventory confirm this named branch) |
| Tracked changes on arrival    | None                                                                                                                                                      |
| Toolchain contract            | `.nvmrc`: Node 24.15.0; package.json: Node >=24, pnpm 11.19.0. No install or toolchain mutation during setup                                              |
| Setup writes                  | This file only                                                                                                                                            |

Inherited untracked files, all preserved and excluded from future scoped staging:

```text
docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md
docs/agent/phases/PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md
docs/agent/phases/widget-language-cases.csv
docs/agent/visuals/art/emblems.png
docs/agent/visuals/art/midnight-badges.png
docs/agent/visuals/badge-events.png
docs/agent/visuals/midnight-milestones.png
docs/agent/visuals/midnight-sizes.png
docs/agent/visuals/milestone-reference.html
docs/agent/visuals/review-milestones.png
docs/agent/visuals/simple-milestones.png
docs/agent/visuals/simple-sizes.png
```

## References and current implementation

Required repository references consulted: AGENTS.md; README.md; docs/ARCHITECTURE.md; docs/DESIGN_SYSTEM.md; docs/QUALITY_CHECKLIST.md; docs/CONTENT_AUTHORING.md; docs/agent/INDEX.md; the indexed active `VOCABULARY_MILESTONES_2026_12_27.md` brief and its latest report; the consolidated V5 `WA_ZAKER_DEVELOPMENT_PLAN.md` (especially 4B and 5D); applicable owner decisions in DECISION_LOG.md. Domain references include MOTION_SYSTEM.md, DESIGN_SPEC_COVERAGE.md, audio/content-mapping.md and audio/testing-and-qa.md; the toolbar/options, stable Reader disclosures, contextual Reader menus and visible benefits phase records; and the existing meaning editorial ledger. Historical documents describe superseded states: apply the later decisions and current implementation, not every historical recipe simultaneously.

The baseline already includes the Home quiz, Learn scheduled reviews and vocabulary milestones. These remain existing features; Chat D does not recreate them.

Inspected implementation and reusable boundaries:

- `KhatmahReaderScreen.tsx` composes native `MushafChromeButton` actions, mobile location/page controls, bookmarks, independent difficult-word meanings, study access, `MushafPageViewer`, the toolbar, options and existing audio controls. Page/source loading, recording pages, highlight context and playback stay with their existing owners.
- `MushafReadingChrome.tsx` renders one native button target, an inner furniture face, the existing finite press layer, small state dot and `ControlTooltip`. Its CSS defines 44px minimum targets, 14px corners, 20px ordinary glyphs, local reader palettes and reduced-motion/forced-color alternatives. It is shared by both canonical reader hosts.
- `mushaf-toolbar-approved.css` also styles desktop rail geometry. A global selector change here could unintentionally alter docked/floating/collapsed desktop behavior. Prefer a reader-local phone scope over editing that file.
- `ReaderScreen.tsx` owns the full-canvas counting interaction, swipe, current item, focus/immersive states, audio integration, lazy `ReaderReferenceSheet`, and explicit focus return. Its non-counting control boundaries are essential: adding a button with only visual styling is insufficient.
- `ReaderReferenceSheet.tsx` already uses `ResponsiveSheet`, `SheetHeader`, localized benefit/source helpers and `ReferenceCard`; it preserves full evidence and language-aware narration fallback. Reuse it for full evidence.
- `Zikr` has reviewed `benefit`/`benefitArabic`, translation and evidence fields, but **no separate bilingual explanatory-meaning field**. `translation` is not an Arabic explanation, and word-level Quran glosses are a separate feature.
- `localizedZikr.ts` owns benefit/source localization. Its Arabic generic fallback is not a pilot-specific concise benefit. Surface only explicit reviewed pilot coverage, not generic text produced by a fallback.
- Existing bilingual explanations live in `homeReminderReadings.json`, with source identities and `homeReminderFallbacks.json` mappings. `reminderReadings.ts` explicitly describes its enrichment as Home-only and can replace narration context. Do not apply that enrichment wholesale to Reader entries.

## Ownership manifest and conflict prevention

This table is a planning reservation proposal under the registry's reader scope. Recheck registry and changed-file overlap before each implementation edit. Shared primitives remain coordinator-owned even when a filename contains “Mushaf” or “Reader”.

| Ownership                                                         | Files / boundary                                                                                                                                                                                                                 | Intended use                                                                                                                                                        |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D existing screen owners                                          | `src/app/screens/KhatmahReaderScreen.tsx`, `ReaderScreen.tsx`, `ReaderScreen.css`                                                                                                                                                | 4B local presentation scope; 5D benefit/meaning composition. Sequential commits                                                                                     |
| D existing focused units                                          | `KhatmahReaderScreen.test.tsx`, ReaderScreen audio/readingLanguage/temporaryCounter/surah/mushafParity test files                                                                                                                | Add only cases exercising the affected reader behavior                                                                                                              |
| D feature-owned existing browser suites                           | `e2e/mushaf-touch-states.spec.ts`, `mushaf-phone-header.spec.ts`, `mushaf-compact-toolbar.spec.ts`, `reader-benefits.spec.ts`, `reader-focus-intent.spec.ts`                                                                     | Put new cases in existing relevant suites; avoid changes to unrelated assertions                                                                                    |
| D new uniquely named presentation                                 | Proposed `src/app/components/ReaderZikrContext.tsx` and `.test.tsx`; `reader-quiet-mobile-controls.css`                                                                                                                          | Benefit/meaning presentation; phone-only decoration rules, imported by owned screen hosts                                                                           |
| D new feature dictionaries                                        | Proposed `src/app/i18n/readerZikrContext.ts` and, only if 4B needs new copy, `readerQuietControls.ts`                                                                                                                            | Follow the existing typed `translateDictionary` feature pattern; direct feature imports avoid central dictionary edits                                              |
| D proposed ownership extension: static pilot projection           | Proposed `src/app/content/readerZikrMeaningPilot.ts` and `.test.ts`                                                                                                                                                              | Small exact-bound subset of existing reviewed explanations; requires applicability/content acceptance recorded before activation. No changes to shared source packs |
| D handoffs, reports and evidence                                  | `docs/agent/handoffs/parallel-2026-12-27/D/**`                                                                                                                                                                                   | Unique briefs, reports, bilingual screenshots, source applicability ledger, integration requests                                                                    |
| Shared reader components: read/reuse, coordinator edits if needed | `MushafReadingChrome.tsx`, `mushaf-reading-chrome.css`, `mushaf-toolbar-approved.css`, `MushafPageViewer.tsx`, `MushafImmersiveReader.tsx`, `MushafToolRail.tsx`, `ReaderReferenceSheet.tsx`                                     | No uncoordinated structural/API or global styling changes. Record a precise patch request if a local screen scope cannot solve the feature                          |
| Other shared controls: read/reuse only                            | `ResponsiveSheet`, `ControlTooltip`, dropdown/Modal/SidePanel primitives, icon export layers, motion/back/focus hooks, counting/audio/state owners                                                                               | Preserve their contracts and APIs                                                                                                                                   |
| Coordinator only                                                  | App.tsx, routes, shared types/state/normalization/backup, ar.ts/en.ts/index.ts, shared i18n inventories, test feature maps/configuration, theme tokens, central/domain docs, release notes, manifests/lockfiles, hooks/workflows | Submit integration instructions and proposed cases under D; do not edit directly                                                                                    |
| Other chats: read-only                                            | A achievements/Progress, B prayer/timetable/reminders, C LearnScreen/LearningReaderScreen/daily-learning modules and packs                                                                                                       | No edits; coordinate through handoffs                                                                                                                               |

Do not claim broad ownership of every `reader-*` suite: book/artwork/learning tests and cross-feature suites remain with their actual owners. Before touching any file not explicitly listed above, record the ownership extension or send a concrete shared-file request to the coordinator. Never use broad `git add .`; stage explicit phase paths and inspect staged diff against the manifest. Preserve inherited files even if a future lint/format scan notices them.

## Phase 4B — Quiet mobile Mushaf controls

### Objective and boundaries

Make ordinary phone controls less visually repetitive while preserving the page area, existing actions and all established interactions. This phase changes presentation only: no new route, preference, persisted data, content, source font, audio mapping, gesture or timing behavior.

Owner decision reconciliation: V5 requests quieter resting outlines and restrained active fill. Later documented contracts retain neutral reading-theme controls, semantic selected state/dots, 14px corners and stable hit geometry. Use a restrained **neutral** selected wash and existing dots. Do not restore superseded gold Play/selected fills. High-contrast/forced-color essential boundaries remain visible. Repeated page-centre taps must **not** hide chrome; explicit Hide and the named Show recovery remain authoritative.

### Planned change, in order

1. Capture baseline phone controls in both canonical hosts from the commissioned build, including ordinary, selected, disabled, focus, audio and zoom states. Confirm actual phone-mode boundaries from `mushafShell`/viewer attributes rather than inventing a new shell breakpoint.
2. Add a local opt-in presentation scope in the D-owned screen hosts and a uniquely named stylesheet. Remove repeated resting inner strokes/shadows around ordinary icon faces only where the host scope applies; retain the opaque bars and their separators. Keep target size, DOM order, bar heights, insets, 14px radius and icon identity unchanged. Reuse existing ordinary glyph sizes; do not confuse the separate 16px desktop utility exception with phone reading actions.
3. Preserve native pressed/checked/expanded/disabled/busy semantics, state dot/bookmark fill, keyboard focus and existing finite press feedback. Keep pointer targets stationary. Use existing semantic paper/ink tokens, not literal mockup colors. Avoid edits to shared rail selectors or protected overlay fills.
4. Verify the same local scope in Reader's embedded Mushaf without changing its progress or immersive lifecycle. If parity requires a shared-host hook, stop that edit and provide the exact coordinator integration request; do not fork shared controls.
5. Add targeted presentation/interaction regressions and capture actual before/after Arabic/English evidence. Report and commit 4B independently before beginning 5D.

### Acceptance and verification

- Geometry: same source-page bounds and header/footer bounds through normal/hidden/restored/selected states; all ordinary targets >=44×44 CSS px, visible hit-testable recovery, no overlap or horizontal spill.
- Interaction: page turns and first/last disabled actions, physical left/ArrowLeft advances and right/ArrowRight goes back in both locales; centre taps keep controls; explicit Hide/Show, bookmark, separate meanings/study access, options, browser/native Back and focus recovery unchanged.
- Content gestures: word/ayah selection, text selection, swipes and pinch zoom retain ownership; no new touch interception. Zoom reset restores the exact original page; audio dock/following and source page identity remain stable.
- Layout/material matrix: 320px with 200% text, 390px phone, phone landscape/short height, 768px tablet and 1280/1440px desktop control regressions; RTL/LTR; Light/Dark/Midnight/Glass plus reader palettes, high contrast, reduced transparency/no backdrop, forced colors, app/OS reduced motion and simulated safe areas.
- Manual keyboard and actual screenshots supplement axe. Physical touch/pinch, native system bars and assistive-technology acceptance remain explicitly pending when no device/tester is available.

## Phase 5D — Concise benefit and optional Meaning

### Objective and content acceptance

Pilot a reviewed concise benefit above the zikr and an optional **المعنى / Meaning** trigger below it, before the action region, without changing devotional wording, repetitions, translation, evidence, source references, audio position or counting behavior. No persistence or milestone event is added.

Initial candidate mappings found during inspection (not newly approved religious explanations):

| Existing entry | Existing meaning record | Existing evidence identity | Applicability status                                                                                |
| -------------- | ----------------------- | -------------------------- | --------------------------------------------------------------------------------------------------- |
| `m-hm-79`      | `H08`                   | `bukhari:6306`             | Non-replacement Home mapping; candidate pending exact effective-entry/source check                  |
| `m-hm-77m`     | `L:muslim:2723b`        | `muslim:2723b`             | Non-replacement Home mapping; check morning/evening wording and original report scope               |
| `m-hm-86`      | `L:abudawud:5088`       | `abudawud:5088`            | Non-replacement Home mapping; check quotation, conditions, grading and narrator-context explanation |

Use the existing exact bilingual wording only after recording its current source identity, effective canonical/entry identity and fingerprint, source-review evidence and applicability. Do not automatically apply it to evening/sleep or duplicate canonical instances. A Home mapping marked `replacement: true` is expressly excluded from automatic reuse. Existing review/source comparison does not establish independent scholarly certification.

Start benefits with `getLocalizedZikrBenefit` and explicit reviewed fields. If an existing benefit is already concise, reuse it whole. If it is too long or loses a condition when shortened, omit the pilot label for that entry until a concise alternate passes the established content-review process. Never truncate away religious qualifiers or invent benefit text. Do not reuse general Benefits catalogue text solely because a title looks similar.

### Planned change, in order

1. Produce `D/5D_CONTENT_APPLICABILITY.md` with exact candidate/source bindings and dispositions before enabling entries. The current Home-only enrichment contract must remain unchanged. Prefer a tiny D-owned immutable projection of the accepted existing strings with exact-source parity tests, rather than importing the whole Home JSON into the reader, calling the replacement-enrichment path, or changing shared `Zikr` types. Record the narrow projection and documentation request with the coordinator before implementing it. If reuse needs new religious interpretation, pause that entry for the existing review process.
2. Build `ReaderZikrContext` as presentation-only with explicit localized strings, optional accepted benefit/meaning and callbacks. Render no placeholder for absent coverage. Keep the zikr visually dominant. A benefit linked to evidence is a native button opening the existing reference sheet with its existing title and focus return; noninteractive text is not styled as an action.
3. Place Meaning below the reading text and above counting/actions. Plan an on-demand labeled explanation in the existing protected `ResponsiveSheet` pattern so expansion does not resize the reading canvas. The trigger exposes dialog/expanded state; full explanation and source remain selectable and scrollable. Reuse shared Back/Escape and focus restoration. No second sheet implementation or alternate overlay history. A final inline alternative would require stable-layout and Back/focus evidence before selection.
4. In `ReaderScreen`, make benefit/meaning clicks and their pointer/keyboard events explicitly non-counting and non-swiping through the existing control guards. Maintain one explanation state keyed to the current entry; clear stale selection when advancing. Close the topmost disclosure on Back/Escape and restore its visible trigger, falling back to the established reading target if it no longer exists.
5. Preserve separate translation-only display, difficult-word glosses, collection navigator, saved state, focus mode, enlarged reading and audio ownership. Opening/closing explanation must not remount scripture or the player, seek audio, reset/complete counts, advance the item or record worship progress. Long-surah Benefits access stays in existing options; do not add a competing Quran-footer control.
6. Add content-binding, component and reader regressions; capture actual bilingual evidence; submit a separate 5D report/commit after 4B.

### Acceptance and verification

- All four combinations: no benefit/no meaning, benefit only, meaning only, both; empty/whitespace coverage omitted; unsupported source/entry binding fails closed.
- Render exact accepted Arabic/English explanations and attribution. Check source projection parity against the existing reviewed authoring data, including preserved conditions; unchanged devotional text, IDs, counts, references and audio assignments.
- Tap, pointer drag/cancellation, Enter and Space on either action produce zero extra counts, no swipe and no completion. Counter still increments exactly once on its intended surface.
- Back/Escape/outside-close behavior, nested foreground overlays, visible focus return, keyboard scrolling, full source access and no focus on hidden controls.
- Current item/count/scroll position and playing/paused nonzero audio timestamp remain stable while opening/closing; navigation cancels stale context and reopening does not leak a previous entry's explanation.
- Normal, focus/immersive, English translation-only and long/enlarged reading; offline reload; source entry without coverage; 320px/200%, phone/tablet/desktop, RTL/LTR, supported themes and accessibility fallbacks. Preserve ordinary text layout and hidden-tools geometry.

## Verification commands for later commissioned work

No install, dev server, browser, unit, lint, build or full gate was run during setup. These are planned commands, not results. Confirm tools/dependencies when implementation starts; do not install merely to approve the plan.

4B targeted units and browsers:

```sh
pnpm test:run src/app/screens/KhatmahReaderScreen.test.tsx src/app/screens/ReaderScreen.mushafParity.test.tsx
E2E_PORT=4194 E2E_REPORT_PATH=output/chat-d/4b/report.json E2E_OUTPUT_DIR=output/chat-d/4b/tests pnpm test:e2e e2e/mushaf-touch-states.spec.ts e2e/mushaf-phone-header.spec.ts e2e/mushaf-compact-toolbar.spec.ts --project=desktop-chromium
```

Add focused zoom/gesture/study coverage via the existing `mushaf-zoom-page-navigation`, `mushaf-selection-gestures`, `mushaf-reader-options` suites without editing their shared owners unless coordinated. Exact quiz return is an integration regression in `home-learning-entry.spec.ts`; send proposed assertions to its owner/coordinator. Run the changed responsive cases in Firefox/WebKit and applicable mobile/tablet projects; inspect selection with `--list` rather than assuming all specs belong to every project.

5D targeted units and browsers:

```sh
pnpm test:run src/app/components/ReaderZikrContext.test.tsx src/app/content/readerZikrMeaningPilot.test.ts src/app/screens/ReaderScreen.audio.test.tsx src/app/screens/ReaderScreen.readingLanguage.test.tsx src/app/screens/ReaderScreen.temporaryCounter.test.tsx
E2E_PORT=4194 E2E_REPORT_PATH=output/chat-d/5d/report.json E2E_OUTPUT_DIR=output/chat-d/5d/tests pnpm test:e2e e2e/reader-benefits.spec.ts e2e/reader-focus-intent.spec.ts --project=desktop-chromium
```

Extend existing reader-owned suites with new cases. Add focused counting/swipe/keyboard/audio/temporary-counter/offline regressions from the feature inventory as affected; request shared-suite edits centrally. Reserve port 4194 with the coordinator before use and select another unused port if occupied. Use separate 4B/5D output paths and avoid concurrent heavy gates with other chats.

After each phase's code/tests/handoff are complete, coordinate an intact `pnpm check`, affected browser cases and `pnpm build:pages`; record exact command, exit code, test totals and failures. Run `pnpm test:e2e:affected --list` after the coordinator applies suite mapping. Feature-local success does not verify missing integration wiring. Do not repeat successful unchanged checks without changed inputs or an unresolved concern. The coordinator's assembled candidate retains frozen install, check, fast browser smoke, affected tests, Pages build, full exact-commit CI and production release verification. No hook or assertion reductions.

## Coordinator and Chat C integration requests

1. **Shared styling/host boundary:** reserve D's phone-only opt-in scope across the canonical and embedded reader hosts. D first attempts imports/markers entirely in owned screens. Any necessary shared primitive/host API change is supplied as a precise patch request; the coordinator applies it. Desktop rail/resting geometry, protected menus and global tokens stay outside 4B.
2. **Feature inventory:** add the unique context component, dictionary and pilot projection to the existing reader feature mapping if needed; preserve current Mushaf/Reader mappings and complete CI inventory. D supplies exact paths and tests in each phase handoff.
3. **Content/domain docs:** centrally document the accepted 5D pilot projection, source applicability/coverage, missing-meaning omission and disclosure behavior. No new persisted `Zikr` meaning field is required by this plan. If the coordinator prefers a shared content accessor, integrate it centrally and keep D's UI pending that accessor rather than duplicating state.
4. **Exact ayah from Chat C:** C supplies canonical `{ page, verseKey }`, e.g. through the existing Home quiz callback shape `onOpenAyah(page, verseKey)`. Current App wiring records `quizVerseKey`, sets the page/surah selection and opens the canonical Mushaf with `initialHighlightedVerseKey`. Ask the coordinator to connect C's callback through this existing route/highlight owner and preserve return-to-origin behavior. D tests the destination; D does not edit Learn, App, routing, quiz or source-pack files. No page-only substitute or new router.
5. **Cross-feature regressions:** coordinator/C own exact-source launch, return and answer-concealment tests. Opening ayah/Meaning or viewing benefits is never an achievement/completion event. A needs no new event from these presentation phases.
6. **Release and central records:** coordinator updates INDEX, DECISION_LOG, development plan, Architecture/Design/Quality/content docs as warranted and release notes for the actual assembled range. D submits proposed wording with the phase handoff and never edits those reserved files or deploys independently.

## Per-phase handoff and rollback

Create `D/4B_REPORT.md` and `D/5D_REPORT.md` using `docs/agent/templates/PHASE_REPORT.md`, with corresponding unique evidence directories under D. Include objective, completed scope, actual files/components, visible behavior, accessibility work, tests/results, bilingual screenshots, decisions, content acceptance, known limits, documentation requests, next phase and exact commit SHA. List dependency/shared-file requests separately from completed local work. Screenshots must come from the running app, with fixtures identified; mockups are not verification.

Commit 4B and 5D separately on this branch only after commissioning and appropriate verification. Integration proceeds one completed phase at a time. 4B can be reverted independently of 5D's content/presentation. Both changes avoid storage migrations, so rollback removes presentation without rewriting user history, count, bookmarks, reading position or downloaded resources.

## Setup phase report

- **Objective completed:** inspect Chat D scope and prepare sequential plans, ownership manifest and coordinator handoffs.
- **Files changed:** this `D/PLAN.md` only; no application component changed.
- **User-visible application behavior / accessibility changes:** none on this setup turn; planned acceptance is specified above.
- **Tests added/updated:** none; no implementation commissioned.
- **Commands and observed results:** read-only `pwd`, git status/branch/rev-parse/worktree/symbolic-ref/log and ancestor check succeeded; source/document inspection via cat/sed/rg and a read-only JSON mapping query succeeded. No heavy install/test/build/release commands ran. The initial empty branch output was reconciled against the subsequent named-branch inventory.
- **Screenshots/evidence:** none produced; live baseline/evidence capture belongs to commissioned implementation. Baseline SHA and inherited-file inventory recorded above.
- **Remaining risks:** local visual design still needs running-app baseline verification; shared primitive edits need coordinator integration; candidate meaning applicability is not accepted by this plan; automated evidence cannot establish physical-device/AT or independent scholarly certification. The latest vocabulary report contains an historical in-progress check row alongside a later passed-gate statement; this plan does not treat either as fresh verification of D's future changes.
- **Documentation updated:** this uniquely owned planning/handoff file only.
- **Final setup checks:** `git diff --check` exited 0 with no output; tracked diff/stat remained empty; handoff inventory contained only this file. A read-only Python whitespace check exited 0 with zero violations. `git diff --no-index --check /dev/null <PLAN.md>` emitted no whitespace diagnostics and exited 1 because this is a new file. Final HEAD and branch match the manifest; all 12 inherited untracked paths remain present. No commit or push was made.
- **Recommended next phase:** commission **4B only**, then review its independent report/evidence before 5D activation and content acceptance.
