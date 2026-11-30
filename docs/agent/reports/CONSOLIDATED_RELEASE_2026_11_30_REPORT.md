# Phase Report — Consolidated release, 2026-11-30

## Objective

Consolidate the main-checkout changes, preserve already-deployed fixes, push through the complete release pipeline and verify production. Inventory started but unfinished work without treating deployment as content or device acceptance.

## Scope completed

- Inventoried all registered worktrees. Only the main checkout and the separate learn-worship prototype were dirty. Historical branch dispositions remain in CONSOLIDATION_BRANCH_AUDIT_2026_11_26.md; no historical draft was replayed over newer main.
- Preserved the complete main batch in the named codex-consolidation-20261130-before-main-sync stash. Fast-forwarded cf217f45 to deployed c49c5044, then reapplied the batch and resolved five overlaps.
- Retained the newer compact/safe book header, continuous listening paper and explicit offline fixture typing; retained deployed Escape/focus/route checks with options reopened before its next action. Preserved deployed sharing fixes and all independent local native/audio/book work.
- Preserved two temporary diagnostic helpers and the empty accidental scratch file under ignored output/consolidation-local-helpers rather than releasing them.
- Removed unnecessary padding from existing build-generated pooled-string calls. Required keyword separation, hoisted getters/import-cycle safety, exact strings and public URLs remain covered by VM regressions. No budget ceiling/baseline or assertion was relaxed.
- Updated two stale browser journeys: visible edition recovery is scoped separately from its screen-reader status, and full-source Umrah coverage is opened from Reading options with the current explicit pending-review/separate-record notices and focus recovery asserted.
- Replaced and archived all four release notes in both languages, with stamp 2026-11-30. Full-source Umrah remains review-only.

## Files changed

The staged consolidated batch contains 1,704 files across android/ (33), docs/ (1,448), e2e/ (28), scripts/ (35), src/ (151), media/haram-reciter-fixtures (4), public/release-notes.json, README.md and the three existing build/test configurations. It includes immutable source/timing assets and actual screenshot evidence. The exact committed file inventory is available through git show --stat for the release commit; historic assets are preserved for installed clients. The local complete list is output/consolidation-20261130/changed-files.txt.

Release-specific changes: public/release-notes.json; src/app/releaseHistory.data.json and release-history.bin; scripts/compact-chunk-strings.ts and its test; the five integration-conflict files; docs/agent/INDEX.md, DECISION_LOG.md, the current phase, this report and REMAINING_WORK_2026_11_30.md.

## Components added or modified

Existing phase reports retain detailed ownership: AudioProvider/native service and bridge, FloatingAudioPlayer/AudioPlayerSurface, temporary Reader counter, Mushaf controls/meaning card, LearningReaderHeader/LearningContents/source notes, reciter download boundaries and native notification/counter bridges. Visual components retain existing normalized state/service boundaries.

## User-visible changes

Compact/plain audio controls, surah navigation/following, three optional reciters with verified offline choices, a temporary Reader count while displaced, clearer Quran meaning controls and compact book navigation/source notes. Rebuilt Android hosts add native system playback and opt-in awake lock-screen tasbih. An OTA/browser deployment cannot install Java bridges into an older APK.

## Accessibility work

Preserved named native controls, visible focus, 44px targets, RTL/LTR, enlarged text, protected opaque overlays, app/OS motion alternatives and existing browser axe/geometry/keyboard assertions. Historical feature galleries remain actual evidence. Physical TalkBack/VoiceOver, OEM behavior and complete accessibility acceptance remain open.

## Tests added or updated

The consolidated changes include their existing feature unit/browser/native regressions. The release adds a VM regression for compact emitted token boundaries and retains all 20 focused compactor assertions. Integration preserves deployed audio focus/route assertions and offline asset typing. No tests, coverage floors, inventory, budgets or hooks are disabled.

## Commands run

| Command / evidence                                       | Observed result                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| git fetch origin; GitHub run/Pages inspection            | origin/main c49c5044; preceding Quality and Pages succeeded; Pages source is Actions.                                                                                                                                                                                           |
| pnpm install --frozen-lockfile                           | Passed; Node 24.15.0 and pnpm 11.19.0.                                                                                                                                                                                                                                          |
| Initial pnpm check                                       | Failed in 195.4s: unit tests, build, typecheck and validators passed; lint found two local diagnostic helpers, format raced the moved scratch file, total output exceeded 12 MiB by 2,843 bytes. Retained .cache/consolidation-check-1.log; this is not final release evidence. |
| Initial merged pnpm build:pages                          | Failed only the unchanged total-output ceiling by 913 bytes. Retained .cache/consolidation-pages-1.log.                                                                                                                                                                         |
| Focused compactor tests                                  | Passed: 2 files / 20 tests, 2.55s; .cache/consolidation-compaction.log.                                                                                                                                                                                                         |
| pnpm archive:release-notes; pnpm run check:release-notes | Passed; 359 archived releases and fresh bilingual notes.                                                                                                                                                                                                                        |

Additional observed results:

- Consolidated pnpm check: **passed in 170.2s**, including enforced coverage, all validators, formatting, lint, types, build and bundle/CSS budgets; .cache/consolidation-check-2.log.
- pnpm test:e2e:inventory: **passed**, 5,326 tests assigned exactly once across all nine CI shards; .cache/consolidation-browser-inventory.log.
- pnpm audit:prod: **passed**, no known vulnerabilities found; .cache/consolidation-audit.log.
- Initial affected Chromium browser run (12 specs): **106 passed / 2 failed / 2 serial cases did not run, 5.2m**. Failures were an ambiguous visible/status locator and an edition notice moved into Reading options. Original traces preserved under output/consolidation-20261130; .cache/consolidation-browser-features.log.
- Production-learning and Umrah repair run: **10 passed / 1 failed, 1.2m**. Production-learning recovery, complete offline/removal and PDF cases pass. Umrah reached the disclosure but expected its former short summary instead of the current full coverage notice; updated assertions now explicitly require all 138 comparison records, pending independent review and separate saved identity. .cache/consolidation-browser-production-repair.log.
- Final Umrah regression: **8 passed across Chromium, Firefox and WebKit, 2.0m**, including explicit coverage/focus, legacy records, responsive keyboard recovery, offline removal and PDF recovery; .cache/consolidation-browser-umrah-final.log. An earlier runner invocation named an unavailable project and ran no tests; the argument was corrected to the existing mobile-webkit-smoke project, with its error retained under output/consolidation-20261130/project-selection-error.log.

- Final targeted audio/compact-dock/book-toolbar/meaning-card sweep: **58 passed across Firefox and WebKit, 11.4m**, with the original deadlines and assertions; .cache/consolidation-browser-cross-engine.log. Combined with the corrected production-learning and eight-case Umrah runs, every affected identity from the initial 110-case selection has a passing result. The original mixed run and both remediation attempts remain recorded separately; a single green 110-case rerun is not claimed.

Release continuation observed on 2026-11-30:

- The intact pre-push hook passed frozen install, complete `pnpm check` (185.8s), core browser smoke (28 passed, 1.5m) and Pages build. The push log is `.cache/consolidation-push.log`.
- Release commit `5b544fa9af5a3ee04765d79ad3932a9a05e338b2` was pushed to `origin/main`.
- [Quality run 46352434355](https://github.com/amahdy59/Azkarapp/actions/runs/46352434355) passed `checks`: complete `pnpm check` (169.2s), hosted-audio probes (257 zikr instances, 196 assets, 223 approved mappings), complete browser inventory, Pages build and production audit (no known vulnerabilities).
- The same run passed Android compilation, lint, native unit tests and release bundle build. Its responsive browser shard passed all 156 cases in 4.6m.

The complete first CI run finished with **5,191 expected passes, 129 failed cases, six cases passed on retry and zero skipped**, covering all 5,326 identities. Eight browser shards and the dependent verify job failed; Pages run 46360722846 was correctly skipped. This candidate is not a verified GitHub Pages release. Every failed job's log is preserved in .cache/consolidation-ci-failed-all.log, and the complete merged report and deduplicated findings are under output/consolidation-20261130/ci-complete and ci-failure-summary.json.

### Complete-matrix remediation

The 129 failures reduce to 19 groups across engines. Repair preserves the complete inventory, deadlines, assertions for unchanged behavior, coverage and hard budgets:

- Updated superseded appearance/spacing expectations to the approved opaque image-free player, 6px book chrome and 14px Mushaf control radius.
- Updated exact optional-reciter counts, preserving original/default identities, rejected-source checks and dua/Quran preference separation. Scope native voice counts to the actual listbox, excluding an unrelated page selector.
- Exclude the checksum-bound waveform pack from the word-timing request inventory; retain exact timing checksum, on-demand acquisition, silence-gap and no-refetch checks.
- Follow the visible Show Arabic disclosure after English/desktop presentation remounts; retain every exact font, size, weight, line-height and overflow assertion.
- Exercise deliberate manual browsing before independent canonical-page journeys while recitation is active; preserve route, playback and page-identity checks.
- Align source-order test text with the already committed fingerprinted corrections. No content/source data are edited by this remediation.
- **Product repair:** reserve a 44px timeline recovery slot so Return to current verse does not add a row or change listening-page geometry.
- **Product repair:** keep the phone-control spacing marker independent of index visibility, including the compact translation toolbar. All six RTL/LTR/width restoration cases pass the unchanged one-pixel limit.
- **Measurement repair:** retain fractional line/slot heights and six-decimal fitting precision. Canonical line counts, text and containment rules remain unchanged. Keep the original 90% opening-page readability assertion; split opening-page and glossary journeys so each independent behavior has the existing deadline.
- Normalize Firefox bounding-box representation to 0.001 CSS px for exact 44px/200px minimums, retaining the original thresholds rather than rejecting 43.999996 or 199.999969 floating-point representations.

Local remediation evidence: first focused run **37 passed / four failed**; second **23 passed / one failed**; isolated corrected English typography **one passed**; third **53 passed / nine failed**; final source/audio/translation run **21 passed**. The intermediate failures informed the next correction and remain in .cache/consolidation-ci-remediation-{1,2,3,4}.log. The engine geometry run had **17 passed / one desktop WebKit journey timeout** after its opening-size assertions; its later glossary interaction exhausted the unchanged deadline. Separate opening/glossary cases subsequently passed across all three engines without removing either behavior.

The six first-run retry identities (source-note arrival, warm Quran glyph return, two motion endpoints, Glass header scroll ownership and a wide prayer disclosure) are retained as timing/retry evidence, not described as proven fixed by this remediation. Final exact-commit CI and production outcomes are appended after observation.

Final local remediation evidence:

- Source ordering, real audio-library playback and compact translation restoration: **21 passed**, 1.0m; .cache/consolidation-ci-remediation-4.log.
- Separate opening/glossary journeys with fractional fitting: **12 passed across all three engines**, 2.3m; .cache/consolidation-opening-final.log. The 90% readability and glyph containment assertions remain unchanged.
- Continuous Arabic/English listening recovery: **four passed across Firefox/WebKit**, 1.9m; .cache/consolidation-recovery-cross-engine.log. The existing unchanged page/header/footer geometry checks pass. An earlier anchored grep selected no tests; its runner error is retained separately in output/consolidation-20261130/recovery-selection-error.log.
- Initial targeted units: 116 passed / one failed because the old jsdom layout fixture provided integer dimensions but no rectangles. Updated fractional geometry fixture and its ink/slot regression: **26 passed**, 6.51s; .cache/consolidation-fractional-fit-units.log. Other targeted player/reader unit files passed in the initial run.
- Updated complete inventory: **5,332 cases, exactly one shard each**, including the separate glossary cases; .cache/consolidation-inventory-remediation.log.
- Default build and unchanged hard budgets: **passed**, 12,582,443 total bytes / 469 bytes below the 12 MiB ceiling; .cache/consolidation-remediation-budget.log. No additional optimization or ceiling increase was needed.
- Release notes rewritten to **2026-11-30.1**, three current entries in each language, with archive retention. This summary covers the consolidated work since the previous verified GitHub Pages deployment, including the geometry repairs; no old published notes are reused.

The remediation preserves every first-run result and still requires the intact final hook, successful exact-commit full CI and production verification.

## Visual/manual evidence

Existing actual-app/native galleries under docs/agent/evidence/ cover the consolidated feature checkpoints. A new production smoke must verify the actual deployed candidate; historical screenshots do not establish its release identity. Emulator captures do not establish physical acceptance.

## Documentation updated

Current phase and authority pointer, release decision, release manifest/history, this report and the [full remaining-work ledger](../REMAINING_WORK_2026_11_30.md). Historical local reports are retained with their original failures/limits.

## Decisions recorded

The current owner request lifts main-checkout publication holds. Review-only source editions and the separately isolated unfinished teaching prototype retain their activation/media boundaries. No rejected image or independently unaccepted religious interpretation is activated by this consolidation.

## Known limitations or remaining risks

See the remaining-work ledger for explicit closure requirements: exhaustive book/source review, full English editions, full-source Umrah activation, separate prayer/ablution teaching media/narration, physical Android/audio/notifications/safe areas, persistent native downloads, listening/timing review, Qibla hardware and assistive-technology/performance acceptance.

The measured remediation default build is 12,582,443 bytes, only 469 bytes below the unchanged 12 MiB backstop. Future feature work needs further size reduction; this release does not increase the ceiling or baseline.

## Out-of-scope findings

The separate codex/learn-worship worktree contains newer script approval, prototype code and rejected-image/video-frame decisions absent from main's older script-first narrative. The owner explicitly chooses to preserve it separately and report its remaining work; no files are overwritten or generation resumed. All other registered extant worktrees were clean at inventory.

## Recommended next step

Complete exact-commit release verification, then continue the bounded three-book reference audit and independent review. Validate the rebuilt Android candidate on the owner's actual device. Advance teaching media and complete translations as separate controlled workstreams.
