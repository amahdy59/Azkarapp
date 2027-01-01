# Wa-Zaker responsive UX, Tajweed, and release master plan

**Status:** Home follow-up for Phases 3 and 8. Integrated release remains local, 31 December 2026
**Scope:** Consolidate the owner’s screenshots, pasted prayer proposal, full-screen Qur’an player brief, Tajweed concerns, and release recommendations into one phased delivery plan.  
**Implementation status:** The owner approved the reversible Phase 0 scaffold and Phase 2 foundations. Classic is the phone default following review. The latest desktop instruction uses one row for icon, prayer name, scheduled time, remaining duration and disclosure.  
**Release baseline:** `19b2ea47` is reported live on `wa-zaker.com`, with 16 browser shards, Arabic and English production smoke checks, and no CI failures. Preserve that commit as the comparison baseline while planning the next candidate.

## 1. Product decisions that govern the plan

### Keep the prayer redesign reversible

The mobile prayer strip is the only area with an explicit rollback concern. Implement it as a versioned presentation choice rather than replacing the current layout in place.

- Keep the current renderer as `classic`.
- Add a separate `refined` renderer that consumes the same prayer model, calculation output, location state, disclosure state, and accessible labels.
- Store the choice through the existing settings normalization boundary. Do not write directly from visual components.
- Default local review builds to `classic` until the refined layout passes the responsive and accessibility gates. The owner can switch to `refined` in Settings during review.
- When the owner approves the refined layout, flip the default in one small release commit. Keep `classic` available through the next production verification cycle.
- Remove the old renderer only in a later cleanup phase after production evidence, with a documented migration and no persisted-data change.

This gives the owner a visible way back without maintaining two prayer-calculation systems or creating an untracked feature flag.

### Preserve devotional and source contracts

- Do not rewrite reviewed Qur’an, hadith, benefit, translation, transliteration, repetition, or attribution content as a visual shortcut.
- Treat source-linked references and exact identities as data contracts.
- Preserve the King Fahd / QCF Mushaf geometry, line positions, glyph identity, diacritics, and page proportions.
- Keep Tajweed optional, source-bound, offline-safe where downloaded, and recoverable to standard reading.
- Keep existing settings, bookmarks, progress, audio, prayer calculation, location, and synchronization boundaries intact.
- Use existing components, tokens, overlay primitives, icon exports, state stores, and tests before introducing new abstractions or dependencies.

## 2. Quick cross-discipline review

### UX

- The strongest next action is often competing with a secondary utility. Cards should have one primary action and a grouped secondary-action area.
- Home, reader, Masbaha, and audio surfaces need one shared responsive card anatomy. Content should reflow before controls become smaller.
- The prayer strip should disclose prayer times deliberately on phones while remaining a stable summary on larger screens. The refined proposal must not hide the timetable behind a control that users cannot discover.
- The Masbaha ring is the focal object. Its diameter, count, and selected dhikr should not shrink to preserve decorative spacing.
- Immersive audio should hide chrome only when the user can recover it and when playback or accessibility state does not require it.
- Source pills need to communicate identity, reference, and destination without square brackets or unexplained punctuation.
- Seven daily Qur’an questions require a completion model, progress feedback, and an offline resume path before changing the daily streak contract.

### Visual design

- Use shared spacing, radius, border, and material tokens for equivalent cards.
- Use warm accent color for selected or current state with a second cue such as label, icon, shape, or text. Do not use gold as decoration everywhere.
- Make fixed chrome visually recede through a theme-aware edge fade. Keep the protected surface opaque enough for text legibility at enlarged sizes.
- Avoid tall nested containers that create empty bands around Daily Learning and player docks.
- Keep typography consistent across books and responsive cards. Allow Arabic wrapping and line-height to determine height.
- Treat export/share palettes as a separate rendering context and verify them independently from the live theme.

### Accessibility

- Keep native button, switch, tab, radio, disclosure, dialog, status, progress, and link semantics.
- Maintain 44px CSS targets in the application baseline, with 48 logical px as a useful touch-device target where it fits.
- Preserve keyboard order and focus return when indexes, menus, sheets, audio options, and Qiblah states close.
- Hidden immersive controls must be removed from pointer and keyboard interaction and from the accessibility tree.
- Announce loading, errors, saves, downloads, and meaningful progress changes. Do not announce every countdown tick.
- Verify text resizing at 200%, narrow Arabic and English layouts, RTL/LTR, reduced motion, reduced transparency, forced colors, and screen-reader labels.
- Do not claim WCAG completion from automated checks alone. Manual keyboard and assistive-technology review remains required.

### Code efficiency

- Keep prayer time calculations and countdown derivation in their current domain owner. Renderers consume a stable view model.
- Measure overlay geometry with one shared hook or helper. Do not maintain separate hardcoded heights for phone, tablet, and desktop.
- Pause offscreen follow, sensor, timers, and observers. Recompute from actual instants after visibility, resume, resize, rotation, or location changes.
- Avoid whole-screen rerenders for countdown ticks, playback cues, or Tajweed selection.
- Keep browser test inventory explicit so the same case is not run twice in local suites.
- Report bundle size immediately after the configured build completes. Do not wait for later gates to reveal the first failure.

## 3. Phased delivery plan

### Phase 0 — Baseline, inventory, and reversible experiment scaffolding

**Purpose**

Create a reliable comparison point and make the prayer redesign safe to try.

**Work**

- Record the exact candidate commit, route, theme, language, viewport, settings, audio state, and screenshot state for every reported issue.
- Build a shared responsive-card inventory covering Home prayer, adhkar, reminders, Daily Learning, books, Masbaha, sharing, and the audio dock.
- Add the normalized `classic` / `refined` prayer presentation preference and preserve the current layout unchanged as `classic`.
- Confirm the current protected overlay, dropdown, scroll, motion, safe-area, and theme contracts.
- Add a small geometry harness for the target widths 320, 360, 390, 600, 768, 1024, and 1440.

**Gate**

No visual redesign proceeds until the classic renderer passes its existing focused tests, the preference survives reload, and switching variants does not change prayer data or persistence.

### Phase 1 — Release-test efficiency and workspace hygiene

**Purpose**

Shorten feedback loops without weakening any gate.

**Work**

- Emit the bundle budget result immediately after the CI-configured Pages build.
- Compare local core and affected browser inventories, identify the 13 duplicate cases, and run each selected case once against the same verified build.
- Use timing history to rebalance the two slow Chromium shards.
- Triage the nine WebKit flakes first, prioritizing motion, audio, and focus behavior. Keep retries visible and bounded.
- Preview removal of superseded browser artifacts and orphaned build directories in the older Learning worktree. Preserve release evidence and failure traces before deletion.
- Audit worktrees and branches before retiring only merged, clean items. Do not remove branches with commits absent from every remote.
- Review the 39 GitHub Actions cache entries before any removal. Keep recently used caches and remove only identified obsolete entries.

**Gate**

The exact test inventory is recorded, the bundle report appears at build completion, flake causes are named, and cleanup produces a before/after disk report. No assertions, coverage thresholds, bundle ceilings, or browser projects are removed.

### Phase 2 — Shared responsive card and scroll foundation

**Purpose**

Fix the repeated geometry issues once at the shared layer.

**Work**

- Define shared card anatomy for title, metadata, main content, primary action, secondary actions, and optional source/reference.
- Normalize content-width rules, inner padding, radius, border, and responsive gaps through existing semantic tokens.
- Add scroll-edge fades to fixed reader chrome and shared sheets. Fade strength follows scroll position and uses an opaque fallback when transparency is reduced.
- Keep browser-native momentum and avoid global smooth-scroll overrides. Deliberate scroll-to actions use existing motion and reduced-motion rules.
- Remove repeated display headings where the same title is already present in the parent surface.
- Replace bracketed source labels with compact wrapping source/reference pills. External verified links open in a new page with an accessible new-tab indication.

**Gate**

Equivalent cards match across themes and directions at 320px/200%, phone, tablet, and desktop. No text bleeds through overlays, and no source label loses its exact identity.

### Phase 3 — Prayer strip refinement with classic fallback

**Purpose**

Test the new mobile prayer hierarchy without taking away the old design.

**Work**

- Keep date and existing controls stable.
- Use a compact location row and named Qiblah shortcut.
- Let the countdown be a clear summary and disclosure control only where the timetable can be collapsed. Do not add a second disclosure control.
- Use localized wording and numerals. Keep the next prayer, current state, recorded state, and progress semantics distinct through text and icon cues.
- On tablet and desktop, show all five cards when the content width supports them. Remove a nonfunctional disclosure affordance when they are always visible.
- Preserve exact calculation, location, midnight, resume, and session disclosure behavior.
- Keep Qiblah capability, permission, calibration, unavailable, and static north-up fallback states explicit. The unavailable state should be calm and actionable, without a warning triangle that implies danger.
- Measure the countdown and card content rather than hardcoding a 50% height increase.

**Gate**

Compare `classic` and `refined` side by side at every target width, in Arabic and English, with location granted, denied, unavailable, and manual states. The owner can switch back to `classic` without reload or data loss. Production default remains classic until sign-off.

### Phase 4 — Masbaha responsive composition

**Purpose**

Keep the Masbaha visual at its intended size while making the screen fit ordinary mobile and desktop states.

**Work**

- Reserve a stable slot for the ring before laying out secondary controls.
- Keep the selected dhikr, count, target, beads, and progress visible.
- Use a tighter portrait arrangement and a side control column on short, wide layouts when space allows.
- Keep information, listen, share, expand, undo, and reset grouped with labels and 44px targets.
- Keep the mini-player and bottom navigation in the clearance calculation.
- Preserve native scroll recovery at 200% text and exceptional short heights. Do not pretend every extreme configuration can fit without scrolling.

**Gate**

At ordinary text sizes, the ring diameter stays stable when controls move and the core counting flow fits without scrolling. At 200% text, every action remains reachable and the documented overflow recovery is visible and intentional.

### Phase 5 — Immersive full-screen Qur’an audio player

**Purpose**

Increase visible Mushaf reading area while preserving exact page geometry and audio behavior.

**Work**

- Give the reading viewport the full usable height and allow Mushaf content behind the top and bottom overlay bars.
- Keep the existing Mushaf width, line breaks, glyphs, diacritics, aspect ratio, and page layout unchanged.
- Measure actual top and bottom bar geometry, including wrapping and safe-area insets.
- Use subtle gradients that fade toward the page, with a readable reduced-transparency fallback.
- Toggle chrome from an inactive reading area, with a discoverable keyboard and screen-reader route to restore it.
- Keep controls visible while paused, settings are open, or accessibility focus is active.
- Remove hidden controls from interaction and the accessibility tree.
- Use measured unobstructed bounds for playback follow. Preserve manual scrolling until the user explicitly resumes follow.
- Defer automatic hide until manual reveal, focus recovery, and playback-state precedence are accepted.

**Gate**

Show and hide controls without changing page width, line positions, scroll anchor, or text rendering. First and last lines remain readable, active words remain within the unobstructed region, and existing playback, seek, options, lock, selection, and focus recovery pass.

### Phase 6 — Books, references, and Daily Learning hierarchy

**Purpose**

Reduce vertical chrome and make sources trustworthy and scannable.

**Work**

- Keep book headers and footers compact, safe-area aware, and visually flush to the screen edge facing the content.
- Move the index into the toolbar and restore focus to its opener.
- Use one consistent book reading type scale while honoring user size settings.
- Remove duplicated Daily Learning and Daily Hadith headings where they repeat the same context.
- Keep source headings that identify actual reading sections.
- Use source pills with exact source name, reference, and verified external destination.
- Simplify the Daily Learning card so the main action is obvious and nested panels do not create a second competing hierarchy.

**Gate**

Book readers remain usable with the index closed and open, at enlarged text, with source links and keyboard focus. No heading removal changes source identity or content order.

### Phase 7 — Tajweed deep audit and controlled refinement

**Purpose**

Review Tajweed as a source, data, visual, performance, and accessibility system before changing its presentation.

**Workstream A: source and identity**

- Reconfirm the QCF/V4 source edition, page descriptors, font identities, source colour groups, signed manifests, and correction/withdrawal behavior.
- Compare full-page colour rendering, word-level study, and standard Mushaf fallback. Ensure no fuzzy reanchoring, text rewriting, or invented rule labels.
- Verify that optional resources remain dormant on first visit, can be downloaded explicitly, survive offline reload, and fail closed on mismatch or corruption.

**Workstream B: learning and interaction**

- Audit word selection, exact letter focus, stop/join context, unsupported-word disclosure, similar-rule highlighting, and the separation between full-page colours and word-level study.
- Confirm that switching Tajweed never changes Mushaf line geometry, reading position, audio, bookmarks, or sharing identities.
- Keep the existing settings hierarchy discoverable and avoid presenting colour as the only explanation.

**Workstream C: visual and accessibility**

- Re-run the source palette contrast matrix in light, dark, Midnight, Glass, forced colors, high contrast, reduced transparency, RTL, and 200% text.
- Pair each colour group with a text description and a non-colour cue. Check marker numerals and diacritics independently.
- Verify focus indicators, target size, keyboard order, screen-reader names, loading/error/retry announcements, and standard-reading recovery.
- Review animation and page changes for reduced-motion parity.

**Workstream D: performance and release**

- Measure page resolution, font loading, cache reuse, facing-page generation, memory retention, and optional-resource cleanup.
- Keep resource access in hooks/services and avoid re-rendering the full page for preference or study changes.
- Run the actual browser matrix across Chromium, Firefox, and WebKit, then complete manual keyboard, screen-reader, and physical-device review.

**Gate**

No Tajweed visual change is accepted from a screenshot alone. The phase needs source evidence, exact identity checks, contrast results, browser geometry, offline behavior, and manual accessibility notes. Standard Mushaf reading remains the safe fallback in every unavailable or unsupported state.

### Phase 8 — Learning questions and reviewed benefit content

**Purpose**

Expand learning without weakening source integrity.

**Work**

- Define whether one correct answer or all seven answers completes the day before changing streak semantics.
- Expand the reviewed Qur’an question bank before displaying seven questions per day. Preserve per-question identities, earlier answers, offline resume, and review history.
- Prefer objective formats supported by current data, including Qur’an word meaning, surah or ayah identification, and reviewed hadith collection/reference questions.
- Use HadeethEnc or other APIs only through a pinned, reviewed, bilingual offline edition. Do not make live network responses part of the reading path.
- Replace generic benefit descriptions with item-level source records. Start with istighfar and verify each related salawat or benefit claim independently.
- Keep source URLs, grades, attribution, translation versions, and editorial notes intact.

**Gate**

The daily session is deterministic, resumable offline, bilingual, keyboard accessible, and source-auditable. Religious-content review is complete before copy reaches the application.

### Phase 9 — Integrated verification and rollout

**Purpose**

Ship only a candidate that proves the combined behavior.

**Work**

- Run targeted unit and browser tests for every changed phase.
- Run the complete local gates required by the repository and the exact-commit CI matrix.
- Capture paired before/after evidence at 320, 360, 390, 600, 768, 1024, and 1440 CSS px, portrait and landscape, Arabic and English, light/dark/Midnight, Glass/solid, 100%/200% text, reduced motion, and reduced transparency.
- Include screenshots for classic/refined prayer variants, Masbaha with and without audio dock, player chrome shown/hidden, active playback cue, Tajweed on/off, source pills, and index focus return.
- Update the phase report and release notes for only the user-visible changes in the shipped commit.
- Deploy the approved exact Quality commit, verify Cloudflare Pages SHA, run Arabic and English production smoke tests, and monitor all triggered workflows.
- Keep the classic prayer renderer through one successful production verification cycle. Remove it only in a later cleanup phase with a separate evidence record.

**Exit condition**

Quality verification, Pages build checks, Cloudflare deployment verification, production response, and production smoke all succeed. The phase report records remaining risks and the next approved phase.

## 4. Recommended order for owner review

1. Verify Classic as the phone default and the reversible device preference.
2. Complete Phase 2 and verify the single-row desktop prayer summary, with its scheduled time beside the name.
3. Review the Masbaha concept and confirm the ring-size policy.
4. Review the immersive player concept and confirm manual reveal before auto-hide.
5. Review the Tajweed audit scope before any visual change.
6. Define the seven-question completion rule and approve the content-review boundary.
7. Approve the integrated evidence matrix and release sequence.

## 5. Required evidence per phase

Every implementation phase should use the repository phase-report template and record:

- Objective completed
- Files changed
- Components added or modified
- User-visible behavior
- Accessibility work
- Tests added or updated
- Exact commands and results
- Screenshots and measured geometry
- Remaining risks
- Documentation changes
- Recommended next phase

The plan deliberately keeps visual concepts separate from production screenshots. Generated concepts communicate layout direction. Only candidate-build screenshots and measured behavior can close an acceptance gate.

## Current phase ledger and publication gate

The owner requires completing all phases and testing after each phase before releasing this round. Pushes and deployments are held. Local commits may preserve coherent steps. Report completed work, current work, tests and remaining phases after each small phase.

| Phase                                | Current status                                                          | Remaining work                                                                 |
| ------------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 0 — Baseline and reversible scaffold | Implemented and focused checks passed                                   | Preserve comparison evidence                                                   |
| 1 — Test efficiency and hygiene      | Local analysis and tooling complete                                     | Apply cleanup only with an explicit owner-approved destructive step            |
| 2 — Responsive cards and scrolling   | Local verification complete                                             | Retain evidence and carry the shared foundation into final review              |
| 3 — Prayer and Qiblah                | Home card surfaces, order preference and Qiblah fallback implemented    | Final manual acceptance and exact-candidate checks                             |
| 4 — Masbaha                          | Audit complete                                                          | Keep composition redesign separate from the verified baseline                  |
| 5 — Full-screen Quran audio          | Audit complete                                                          | Keep immersive controller redesign separate from the verified baseline         |
| 6 — Books and source hierarchy       | Compact chrome and heading audit complete                               | Final manual acceptance of compact reader chrome                               |
| 7 — Tajweed                          | Visual refinement complete, 93 browser and 20 component tests passed    | Preserve source-bound palette and manual acceptance evidence                   |
| 8 — Learning questions and benefits  | Seven-question progress, per-answer feedback and completion implemented | Final manual acceptance and exact-candidate checks                             |
| 9 — Integrated release               | Automated gate complete, manual acceptance held                         | Physical device/AT evidence, owner release direction, then CI/deployment/smoke |

Current candidate local commits include the phase-scoped audit, quiz, Tajweed, bundle remediation and accessibility records through `7e810e4a`. The complete non-browser quality gate, 28 browser smoke tests and 31-case accessibility proxy suite passed. The remote baseline remains 19b2ea47.

### Phase 3 local audit update

The focused Qiblah audit passed 95 cases across Chromium, Firefox and WebKit. The unavailable state already uses calm compass language and a static-bearing recovery path. No additional warning treatment was introduced. Phase 3 audit work is locally complete. Broader prayer and Qiblah changes remain bounded by the recorded Classic phone decision and final publication hold.

### Phase 4 local baseline audit update

The focused Masbaha suite passed 76 cases across Chromium, Firefox and WebKit. Current counting, appearance, settings, focus, touch, enlarged text and accessibility fallback behavior remain stable. The composition redesign remains a separate implementation step with its own tests.

### Phase 5 local baseline audit update

The focused audio and Mushaf suite passed 139 cases across Chromium, Firefox and WebKit. Existing page geometry, playback continuity, overlay hiding, focus, controller placement and enlarged-text behavior remain stable. The immersive controller redesign remains a separate implementation step with its own measured geometry and tests.

### Phase 6 books and references audit update

The focused books and references suite passed 160/160 cases in 20.3 minutes across Chromium, Firefox and WebKit. It covered responsive reflow, index geometry, scroll stability, exact source pages, source-pill URLs and new-tab descriptions, offline source reading, Reader Benefits, Benefits tabs and sharing. The compact flush-edge book-chrome redesign, toolbar index move, consistent book type scale and duplicate-heading review remain separate implementation work.

### Phase 6 compact book chrome implementation update

The single index opener now lives in the header toolbar. The footer retains navigation and progress with reduced vertical padding. The focused post-change rerun passed 48/48 cases in 20.6 minutes across Chromium, Firefox and WebKit. Remaining Phase 6 review covers shared book typography and repeated heading inventory.

### Phase 6 typography and heading audit update

The compact header now contains the single Contents & search opener. The footer contains navigation and progress only. The reader heading audit found no safe duplicate heading to remove. Existing user-scaled learning typography remains the owner of book text sizing. The post-change suite passed 48/48, final lint passed and browser test types passed.

### Phase 7 Tajweed audit update

The focused Tajweed inventory passed 108/108 across Chromium, Firefox smoke and WebKit smoke, with 35/35 focused unit tests passing. The audit covered signed optional resources, correction and withdrawal, corruption and forgery rejection, revision-guarded IndexedDB storage, offline reload, word-study identity and geometry, themes, forced colors, enlarged text, RTL/LTR, reduced transparency, keyboard recovery and axe checks. The initial WebKit failures were runner-library launch errors and passed after using the verified local browser bundle. No reviewed religious content changed. Tajweed visual refinement remains a separate, evidence-gated implementation step.

### Phase 8 learning questions and benefits audit update

The focused learning inventory passed 91/91 browser cases and 55/55 unit tests. The current reviewed Quran word deck contains 30 unique entries and stores one answer per civil day. Seven daily questions are feasible from existing reviewed entries, but require a versioned multi-answer record, migration of existing `v1` answers, explicit completion semantics, unique daily selection and additional responsive/offline coverage. Existing safe learning formats remain canonical word meaning, exact ayah/reference matching, reviewed Tajweed study and reviewed hadith/source recognition. No benefit or religious claim was rewritten in this audit.

### Phase 9 integrated local gate update

The pre-implementation assembled tree passed `pnpm check` in 655.9 seconds. After the seven-question and Tajweed changes, the fixed total-output budget was resolved by minifying the two static runtime workers without changing behavior. The final default build measured 13,893,551 bytes against the 13,893,632-byte ceiling. The focused worker test passed 18/18. The final `pnpm check` passed in 610.2 seconds, `pnpm test:e2e:fast` passed 28/28, `pnpm build:pages` passed with the bundle budget, and `pnpm audit:prod` found no known vulnerabilities. No push, deployment, production smoke run or release-note rewrite occurred. Physical-device and assistive-technology acceptance remain release evidence requirements.

### Manual accessibility acceptance update

The focused accessibility and responsive proxy inventory passed 31/31 across Chromium, Firefox smoke and WebKit smoke. It covered axe scans, keyboard focus, reduced motion, forced colors, 44px targets, RTL/LTR tab movement, 320px overflow, Arabic large text and overlay geometry. No physical Android/iOS device or live screen-reader browser binding is available in this environment. TalkBack, VoiceOver, NVDA and Orca traversal remain explicitly pending and are documented in `docs/agent/reports/MANUAL_ACCESSIBILITY_ACCEPTANCE_2026_12_31_REPORT.md`.

### Seven-question Quran quiz implementation update

The reviewed 30-entry deck now supports a deterministic seven-question daily session. Version 2 indexed answers preserve legacy single-answer records, storage-blocked visits and review exposures. The Home card announces progress and advances sequentially. Focused unit tests passed 12/12 and the Home browser suite passed 28/28 across Chromium and Firefox smoke.

### Tajweed visual refinement update

The Color Guide now has source-color edge anchors, clearer keyboard focus, selected-tab treatment, narrow-screen action reflow and reduced-motion-aware smooth scrolling. The focused component inventory passed 20/20 and Tajweed browser specs passed 93/93 across Chromium, Firefox smoke and WebKit smoke. Reviewed source and Tajweed content remained unchanged.

### Home prayer and learning follow-up

The timetable uses borderless individual card surfaces across sizes and defaults to below the countdown. Readers can place it above the countdown in Appearance on this device. Existing Classic and Refined phone choices remain available. The city stays in the header with one desktop and tablet calendar. Home now shows Shorouk and approximate Dhuha from Fajr until Dhuhr using the shared timetable, with tighter mobile calendar spacing. The primary quiz action advances the round and the saved seven-answer badge also appears in Progress. Home quiz feedback, source labels and sharing checks are covered in the [local phase report](../reports/HOME_QUIZ_PRAYER_ACCEPTANCE_FOLLOWUP.md). Exact-word Tajweed now has a bounded reviewed interval, while physical-device and screen-reader checks remain pending.

### Consolidated local checkout

The [integrated UX report](../reports/INTEGRATED_UX_LOCAL_REPORT.md) records the assembled worktree, completed Masbaha and standalone player implementation, sharing refinements, and combined verification. The [physical-device checklist](../DEVICE_ACCEPTANCE.md) records release acceptance that requires Android and iOS hardware. Publication remains on hold.
