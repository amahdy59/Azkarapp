# Phase Report — Phase 4B quiet mobile Mushaf controls

Status: Phase 4B complete and committed; 62 production browser regressions passed. Full assembled-candidate gates remain coordinator-owned.

Implementation commit: `e7b7f94f726f8650a53be1ee316d2eff1cebc216` on `codex/parallel-readers-20261227`, based on `bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6`. Phase 5D has not started. No push or deployment.

## Objective

Refine phone Mushaf controls in isolation while preserving reader behavior, and provide Arabic/English actual-app evidence and test results.

## Scope completed

Both screen hosts opt into one D-owned stylesheet, scoped to the viewer's existing phone-controls flag and ordinary control bars. Resting faces are transparent over the unchanged opaque bars; ordinary glyphs use reading-theme ink and a consistent 20px/1.75 stroke. Existing 24px toolbar-icon slots are retained with two-pixel inline margins, preserving target widths. Selected states retain a restrained neutral fill, border, bookmark fill and non-colour dot. Hover/pressed feedback remains finite and native keyboard focus remains unchanged. High-contrast and forced-colour paint retain their established rules.

No shared primitive, route, dictionary, theme token, state, storage, source, audio or counting logic changed. Desktop/tablet rails remain outside the opt-in phone scope. This is Phase 4B only.

## Files changed

- `src/app/screens/KhatmahReaderScreen.tsx`: stylesheet import and host scope class.
- `src/app/screens/ReaderScreen.tsx`: stylesheet import and host scope class for the embedded Mushaf.
- `src/app/components/reader-quiet-mobile-controls.css`: phone-only control presentation.
- `e2e/mushaf-touch-states.spec.ts`: four bilingual/host regression cases in the existing suite.
- D-owned briefs, integration request, report and evidence under this directory. The earlier setup plan/reference files are planning documentation, not Phase 5D implementation.

## Components added or modified

KhatmahReaderScreen and ReaderScreen retain their existing component trees, handlers and props. No runtime component or dependency was added. Existing MushafChromeButton, ControlTooltip, MushafPageViewer, MushafImmersiveReader, options, focus, audio and source owners are reused unchanged.

## User-visible changes

Phone controls have consistent smaller glyphs, quieter reading-ink presentation and no repeated resting button enclosure. Explicit controls, their order and hit targets remain available. Selected/bookmarked controls remain identifiable. Sacred text, source-page space and existing full evidence are unchanged.

## Accessibility work

Preserved native button/switch semantics, full accessible names, at least 44px targets, hit testing, state dots and keyboard focus. New checks cover selected and unselected geometry, Escape recovery, explicit Hide/Show, 320px/200% text, supported palette classes, reduced transparency, high contrast, forced colors and scoped axe. No new motion, loop, timer or live announcement was introduced. Automated checks do not certify physical-device or human assistive-technology acceptance.

## Tests added or updated

Four cases in mushaf-touch-states cover canonical/embedded readers in Arabic and English. The test compares the same mounted source, bars and target rectangles with the opt-in scope enabled/disabled; checks exact dimensions, native selection state, dots and still geometry; verifies centre-tap visibility, sheet protection and Escape-to-trigger, explicit Hide/Show, enlarged recovery and palette/accessibility fallbacks.

During development, this caught a four-pixel target shrink from the smaller glyph. The stylesheet now preserves the original icon slot. Test fixtures were corrected to respect the existing canonical `aria-checked` versus embedded `aria-pressed` bookmark contracts, genuine keyboard focus modality, and the existing ayah-selected Share action when comparing Hide/Show. Assertions and thresholds were retained.

## Commands run

Commands use `pnpm dlx pnpm@11.19.0` to execute the repository-pinned pnpm version; the installed environment otherwise offers pnpm 11.25.0. Active Node is v24.24.0, within the repository's enforced Node 24.x contract; `.nvmrc` records the CI patch 24.15.0. No package/lockfile edits.

| Command                                                                                                                          | Result                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dlx pnpm@11.19.0 install --frozen-lockfile`                                                                                | Exit 0; 742 packages restored from local store; tracked hooks configured                                                     |
| `pnpm ... test:run src/app/screens/KhatmahReaderScreen.test.tsx src/app/screens/ReaderScreen.mushafParity.test.tsx` before edits | Exit 0; 2 files, 93 tests passed, 38.15s                                                                                     |
| Same targeted unit command after final runtime edits                                                                             | Exit 0; 2 files, 93 tests passed, 39.17s                                                                                     |
| Development new canonical cases                                                                                                  | 2 passed after geometry correction                                                                                           |
| Development new embedded-surah cases                                                                                             | Exit 0; 2 passed, 25.9s                                                                                                      |
| `pnpm ... exec tsc --noEmit -p tsconfig.e2e.json`                                                                                | Exit 0                                                                                                                       |
| Focused Prettier check                                                                                                           | Exit 0; all matched source/test files formatted                                                                              |
| `pnpm ... test:e2e:affected --base HEAD --list`                                                                                  | Exit 0; Quran and Reader selected; 1,167 cases in 126 files, CSS currently also selects shared smoke pending central mapping |
| Default affected list against origin/main                                                                                        | Exit 0; 2,170 cases in 227 files; includes preexisting baseline Home/Learn/Progress changes                                  |
| `pnpm ... exec playwright install firefox webkit`                                                                                | Browser downloads completed; host validation warned about missing WebKit system libraries                                    |
| Direct browser launch probes                                                                                                     | Firefox passed; WebKit blocked by missing libevent-2.1-7t64, libavif16, libmanette-0.2-0 and libwoff1                        |
| Production browser regression command                                                                                            | In progress; exact outcome to be recorded before handoff                                                                     |
| `pnpm check` and `pnpm build:pages`                                                                                              | Pending final verification                                                                                                   |
| `git diff --check`                                                                                                               | Exit 0 at current checkpoint                                                                                                 |

Development iterations retained failure artifacts under `output/playwright/chat-d-4b/`. Final claims will use final-result runs, not those intermediate failures.

## Visual/manual evidence

Baseline captures were taken from the isolated running app before edits in both locales and hosts. [Final production screenshots and gallery](evidence-4b/README.md) include both locales/hosts, resting and selected states, 320px/200%, Light and Glass. Measured icon ink/paper contrast is 15.74:1 in Light and 16.38:1 in Midnight under Glass. No concept images or generated religious content are used. Records are synthetic browser fixtures; they are not a reader's personal worship history.

## Documentation updated

Canonical `PHASE_4B_BRIEF.md`, short alias `4B_BRIEF.md`, this report and `4B_INTEGRATION.md`. Central Architecture/Design/Quality/INDEX/decision and test mapping edits remain coordinator-owned; precise wording and mapping instructions are provided in the integration handoff.

## Decisions recorded

Follow the owner-commissioned Phase 4B only. Keep neutral selected styling and explicit Hide/Show. Preserve original icon slots instead of shrinking target geometry. Keep ordinary bar paint separate from protected overlay paint. No religious-content change or new acceptance is needed for this presentation-only phase.

## Known limitations or remaining risks

The repository-wide format check is blocked by the inherited untracked registry copy, which is outside D scope and remains untouched. WebKit execution is unavailable until host libraries are installed; no WebKit pass is claimed. Physical pinch/touch, native OEM status/navigation insets, and TalkBack/VoiceOver acceptance remain separate. The assembled candidate must verify the coordinator's mapping and integration. No release readiness or complete accessibility compliance is claimed from local feature tests. The coordinator reports correcting the registry formatting centrally; D did not alter its inherited copy. Final full `pnpm check`, Pages build and exact-commit CI remain required on the assembled candidate. No successful gate receipt was fabricated or reused.

## Out-of-scope findings

The inherited setup/worktree files remain untouched. Phase 5D, Learn/achievement/prayer work, content interpretation and source changes remain outside this implementation. The default affected selector sees earlier baseline work relative to origin/main; use the phase base when reviewing D scope.

## Recommended next step

Review the final Arabic/English evidence and exact results, then integrate Phase 4B with the central mapping. Phase 5D requires a separate commission and its content-applicability review; do not activate it through this handoff.

## Final handoff and exact verification scope

All 62 selected browser cases passed: **31 Chromium and 31 Firefox**, with zero skipped, unexpected or flaky cases. This was **two engines**, not three; WebKit remained unavailable. The production source checksum check matches the committed runtime/test files. No application changes followed those passing runs. The complete report JSON, command log, unit results and source hashes are summarized in `evidence-4b/verification-summary.json`.

The coordinator requested that D finish its scoped commit/report and release the heavy browser/build slot rather than repeat checks. Both ports 4194/4195 are released and D has no running tests/builds. Read `4B_INTEGRATION.md` for the exact CSS source-owner mapping request and central domain-document wording. The report is separate from the implementation commit so the verified code SHA is explicit. Earlier D setup/reference and Phase 5D planning placeholders are documentation only; no Phase 5D application work was performed.
