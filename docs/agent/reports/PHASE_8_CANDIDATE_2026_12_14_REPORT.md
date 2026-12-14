# Phase Report — Phase 8 combined release candidate

## Objective

Review the player and imagery previews, preserve current-main Forty Hadith activation, and assemble one local candidate for combined acceptance. Merge to main and publication remain held.

## Scope completed

Candidate worktree: `C:/Users/AhmedMahdy/.codex/worktrees/phase8-candidate-20261214/Azkarapp`, branch `codex/phase8-candidate-20261214`, starting at refreshed `origin/main` `79213fb1`. The prerequisite UX history through `66862515` is integrated locally. Completion, unified image preference, final player, independent Mushaf and media authoring handoffs are combined without modifying source worktrees.

Source chats were contacted at the owner's request. Existing source runs were retained; duplicate aggregate reruns were stopped by their owners. Their logs are source evidence and are not reused as combined-candidate receipts.

## Files changed

The candidate includes the previously reviewed UX files and their tests. `output/phase8/completion.patch`, `completion-additions.json`, `final-review-delta.json` and `mushaf.patch` preserve assembly evidence. The media-only patch comes from `media-organization-20261214/output/media-organization/media-organization.patch`.

Additional integration fixes affect App imports, duplicate localization keys, the playback settings row and stylesheet, the player browser regression, and the existing metadata compaction utility/tests. Main's public Hadith route and all reviewed Hadith source assets are preserved. The completion owner's current Library exact-chunk injection and separate viewport cases take precedence over older copies in final-review.

## Components added or modified

Existing shared FloatingAudioPlayer, AudioPlaybackSettingsRow and NawawiPlayer are integrated with category photography, occasion tracking/history, Library recovery, image settings and Mushaf presentation. The current implementation owners retain their original reports. No runtime dependency is added.

## User-visible changes

One card-image preference drives optional imagery consistently. Current replacement crops and photographic reader headers are retained. Occasion undo preserves a newer unfinished round. The reviewed player retains five transport actions, the seek spacing/divider correction, Lock priority, Focus recovery and anchored options.

The owner additionally requests single-line utility labels. The timer trigger displays Timer / المؤقت or the active deadline, while its accessible name remains Sleep timer / مؤقت النوم. Dock utility controls use nonshrinking single-line labels; existing compact/enlarged disclosure through Options is retained.

## Accessibility work

Preserve native controls, full accessible names, 44px targets, protected overlays, keyboard focus recovery, RTL/LTR and enlarged-text alternatives. The new browser regression checks line geometry, clipping and target dimensions after selecting an active timer. Automated checks do not establish complete accessibility or physical TalkBack/VoiceOver acceptance.

## Tests added or updated

The player browser suite covers Arabic/English utility labels and active timer geometry. Metadata-transform round-trip coverage now includes all five Hadith data resources; every decoded field, array order and string must match the untouched source exactly. Existing occasion backup/merge/undo, image migration, Library failure injection and Mushaf tests are retained.

## Commands run

| Command                                    | Result                                                                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `git fetch origin`                         | Refreshed main to `79213fb1`, including public Forty Hadith.                                                                                                                                                  |
| `pnpm install --offline --frozen-lockfile` | Passed; 749 packages reused, zero downloaded.                                                                                                                                                                 |
| First application typecheck                | Failed on two identical localization keys introduced by integration; duplicates removed.                                                                                                                      |
| Final application typecheck                | Passed.                                                                                                                                                                                                       |
| Eight focused unit suites                  | 127 passed, including occasion backup/merge/undo, image preference, player, Mushaf cache and tooltips.                                                                                                        |
| First `pnpm check`                         | Unit coverage, formatting, content, types, media and remaining stages passed; lint found one unused review-only import, and total output exceeded the fixed ceiling by 13,223 bytes. This run remains failed. |
| Compaction regression                      | Four tests passed; production transform restores every Hadith source value and order exactly.                                                                                                                 |
| `pnpm build:pages` after compaction        | Passed, including the unchanged bundle and CSS ceilings. Home startup payload: 573,026 gzip bytes.                                                                                                            |
| Focused final lint/format                  | Passed.                                                                                                                                                                                                       |
| Combined browser suites                    | 51 passed initially; seven test-measurement failures corrected. Player labels then passed all engines; final tooltip recovery 9/9 and offline listening 3/3 pass. See retained intermediate runs below.       |
| Final full quality gate                    | Passed in 437.3 seconds; all stages including full coverage, lint, formatting and unchanged bundle budgets. Log: output/phase8/check-final.log.                                                               |

The existing build-only metadata transform now handles the five Hadith JSON resources. No reviewed text, source identities, cache URLs, budgets or baseline is changed to address the total-output failure.

## Visual/manual evidence

Actual source previews were visited at ports 5197 and 5189. Desktop and phone expanded-player captures show the revised seek/header spacing. The shared Lock and Focus names were checked in Options; Focus exposes an explicit Exit action. Candidate captures show Timer / المؤقت on one line.

The occasion sequence was repeated in the original preview: three completed occasions, a partially counted fourth, reload and one undo. The final UI reports two completions, two partial counts (1/1 and 0/1), disabled Finish, and two remaining history entries. This is the expected result; the incomplete fourth does not add a completion.

Captures are under `output/playwright/phase8-*` in the original workspace and copied to the candidate evidence directory at closeout. Community and Natural Events subjects remain visible with opaque captions; Arabic/English Home reader-header captures retain clear title/actions. These observations are engineering recommendations, not a substitute for owner aesthetic acceptance.

Local development preview: `http://127.0.0.1:5201/`.

## Documentation updated

Phase brief, this report, current index, decision log, architecture and design system. Existing source reports and media authoring catalogue/receipts are retained with their original qualifications.

## Decisions recorded

Hold main merge and publication until combined acceptance. No application push/deployment, release-note rewrite or new media publication is performed in this phase. The media handoff records an independently authorized Range CORS update; this chat does not modify live delivery. The owner separately prohibits media downloads; mandatory release CI's full hosted-audio validation requires resolving that publication constraint before triggering it.

## Known limitations or remaining risks

Physical Safari/PWA/Android listening, background and interruption recovery, real storage pressure, in-place upgrade retention, Arabic/English TalkBack/VoiceOver and human audible alignment remain open. Exact candidate/build identity must be recorded when those checks are performed. The independent Mushaf report's broader WebKit failures and source-font fallback qualifications remain explicit until combined focused verification resolves them.

## Out-of-scope findings

No reviewed religious content or media URLs are changed. Media authoring organization does not cut over runtime delivery. Four large Al-Baqarah remote-verification holds remain with the media owner. No hosted workflows or production smoke are claimed for an unpublished candidate.

## Recommended next step

Finish combined automated gates, freeze and identify the candidate build, then perform the physical-device and assistive-technology checklist on that same build. Keep merge held until the combined evidence and owner acceptance are complete.

## Integration verification continuation

The first browser collection required an explicit Node JSON import attribute in occasions.ts. This changes module loading compatibility only. The next combined run passed 51 cases; the remaining seven failures were CSS numeric serialization and inline bidi-wrapper measurement in new player checks. Corrections preserve exact numeric cue values and measure actual text-node lines. The next run passed 33 cases and reproduced the existing WebKit 200% Arabic sidebar obstruction. A fullscreen tooltip intercepted clicks on the rail. The shared tooltip now recognizes the desktop header and reserves the rail edge within its collision bounds, including dialog-relative bounds, while retaining hoverable help. A new Arabic/English regression checks rail overlap and normal pointer activation without forced clicks. Initial attempted collision correction missed the desktop header selector; its failed run is retained. Final tooltip recovery results follow.

Android adb devices -l returned an empty device list. No physical acceptance is claimed. Main was refreshed again during verification and remained 79213fb1.

The final tooltip run passed all nine cases across Chromium, Firefox and WebKit, including Arabic 200% sidebar recovery. Forty Hadith index/position in Arabic/English and installed offline reopening passed three Chromium cases. The older listening suite initially counted hidden responsive header shortcuts; it now measures visible targets and the reviewed dock while retaining every geometry, source, keyboard and offline assertion. Its final three-engine result follows in output/phase8/offline-listening-final.log. Physical audible decoder/device acceptance remains separate from its controlled Audio fixture.

## Final candidate verification

- `pnpm check`: passed all stages in 437.3 seconds.
- `pnpm test:e2e:fast`: 28 passed in 2.0 minutes.
- `pnpm build:pages`: passed with unchanged bundle/CSS ceilings; Home startup payload 573,218 gzip bytes.
- Final tooltip/rail recovery: nine cases passed across all three engines.
- Final offline listening/source/seek/viewport regression: three cases passed across all three engines using the controlled audio fixture.
- Forty Hadith index/position in Arabic and English plus installed offline reopen: three passed.
- Forty Hadith authored data: unchanged from origin/main.
- Final application/test/tooling input snapshot: `e4afc2c518a7dba2ba453a39956c970fa072617914c35215b61d7ff37f812467`; verification after final build found zero file drift. Full ledger: output/phase8/candidate-inputs.json.

Final evidence is retained under docs/agent/evidence/phase8-2026-12-14. The production artifact is dist; output/phase8/build-receipt.json binds its exact files to the input snapshot. Physical checks remain pending in output/phase8/PHYSICAL_ACCEPTANCE.md. The final report/evidence closeout adds documentation after the automated gate; no application, test or tooling input changed afterward and no reusable full-check receipt is claimed for the documentation closeout. Main merge, push and publication remain held.

The final production-style artifact opened successfully at http://127.0.0.1:5202/Azkarapp/ (HTTP 200) and the public Forty Hadith route displayed its full 42-entry index. The local checkpoint contains the verified application snapshot plus final report/evidence documentation. This is a candidate branch checkpoint, not a merge to main or a published release.

## Owner acceptance and release preparation — 14 December 2026

The owner reports completing physical-device listening, interruption/upgrade retention and TalkBack/VoiceOver checks and accepts the candidate. This is owner-reported acceptance; no device models or per-case observations were supplied to this chat. The owner permits mandatory hosted CI audio verification only; local media downloads remain prohibited.

Final recommendations are applied: retained reviewed crops/player spacing, concise single-line Timer labels, correct repeated-occasion undo and preserved partial progress, and protected Mushaf tooltip recovery. Release notes are rewritten for this release alone with four matching bilingual outcomes and a fresh stamp; the previous published Forty Hadith notes remain in the offline history. Current production and remote main were independently observed at 79213fb1, with successful Quality and Cloudflare deployment. GitHub Pages publication remains disabled.

Prepare the final release commit and let the normal hooks and exact-commit hosted Quality decide readiness. Do not claim deployment or merge from local validation alone. Keep mandatory tests, assertions, coverage and budgets intact.

## Completeness audit and final card-hover inclusion

The owner's question about all UX improvements prompted an audit beyond the original four Phase 8 inputs. The primary checkout retained an independently reviewed, uncommitted card-hover consistency slice. It is now integrated through a scoped patch, preserving the newer photographic Library grid and all state/source boundaries. Its 41 focused unit tests pass; final browser/full-gate results follow in output/phase8/card-hover-* and final-inclusive-* logs. Source worktrees retain their original uncommitted copies. Unrelated primary workflow/tooling changes, deletions and regenerated historical screenshots remain excluded. The pushed fc950979 revision predates this final hover inclusion; only the subsequent verified commit is the complete intended UX candidate.

## Final-inclusive follow-up and hosted findings

The card-hover addition passed 24 browser cases across Chromium, Firefox and WebKit, with 41 focused unit cases. The two responsive CI failures were reproduced and corrected: onboarding measures both gaps around its offline explanation, and settings target sizing waits for the Accessibility heading and excludes controls hidden during the outgoing route transition. All four targeted phone/tablet cases pass, retaining the 44px requirement.

The first hosted `checks` job passed the full unit stage but exceeded the unchanged total bundle ceiling by 3,640 bytes on Linux. The existing lossless tuple transform now also packs Al-Kahf verse fields and Al-Baqarah page fields in build output. Eighteen transform tests pass, including exact exported JSON bytes/property order and minified-size checks; authored Qur'anic strings and files remain unchanged.

CodeQL reported findings requiring review. Three narrow corrections are included: exact parsed URL checks in the source-link test and media probe, plus a null-prototype map at the existing Masbaha normalization boundary. The latter preserves arbitrary saved keys and JSON round trips; 71 related unit cases pass. The Arabic/English source-link browser cases also pass. No media probe or downloader was run locally. Other CodeQL reports include pre-existing persisted account/settings state and intentional authoring file/network operations; these are not dismissed or presented as resolved without individual review. Security assertions and workflow configuration remain intact.

The earlier local-only and pending-acceptance paragraphs above describe their dated checkpoints. Owner acceptance and the draft branch push supersede those statuses. The earlier snapshot and build receipt identify the earlier checkpoint, not this follow-up. Main has not been merged and production remains on the existing release.

The first inclusive quality invocation also caught a missing readonly tuple annotation in the revised onboarding geometry test. The annotation is corrected and the complete browser-test typecheck passes. Its browser assertions and spacing bounds are unchanged. The tracked pre-push hook must prove the final committed contents before the branch is updated; the earlier failed invocation is retained in output/phase8/final-inclusive-check.log.

## Approved phone-data removal

The owner explicitly approved removing the unused stored phone number. App profile types, normalization, merge, React persistence and account hydration now omit it. Legacy raw/versioned backups discard both phone and lastPhoneNumber. No live database or provider account records were deleted. All 126 focused state, backup, account and synchronization cases pass, including unchanged progress/preferences, saved-state persistence, source-session phone omission and account select/upsert assertions. Application typecheck also passes. The earlier push hook was deliberately stopped before remote update when this new scope was approved; its interrupted unit-stage result is not a completed gate.

Source-chat confirmation established that no additional approved card-hover work remains beyond the integrated slice. First-candidate CI subsequently exposed additional WebKit failures in existing progress/header/reading specs. These remain under focused reproduction; publication and merge are held pending final exact-commit results. No security alerts have been dismissed.

## Full-matrix remediation

First-candidate hosted CI exercised older broad regression suites omitted by the focused preview runs. Failures were retained and diagnosed with read-only assistance from the player, Mushaf and testing chats; they ran no duplicate suites or edits. The corrected browser cases keep exact responsive columns, 44px targets, full source coverage, offline edition retention, focus recovery and accessibility assertions.

Product corrections address measured defects: grouped beads now include their radius in the counter bounds; Masbaha sizes from ResizeObserver's content box to reserve audio clearance once in Firefox and WebKit; the Mushaf Share hover pairs accent fill/ink; compact and expanded audio inherit the same semantic palette; short word definitions restore the documented 1.5 line-height; narrow worship padding preserves reading width at 200%; shortcut grid rows are equal; phone disclosure gains a 48px vertical hit target while retaining the corner glyph. A rapid Focus exit can race an Options close callback; the callback now resolves its focus target using the current mode.

Test corrections exercise the actual reviewed controls: modal-scoped duplicate utility controls, native expanded seek, portalled image options, unified image switch, visible Reading view menu actions, themed index scrollbar palette, tonal progress fill, current Qibla guidance, four-column Progress layout, two-row enlarged Masbaha tools and settled responsive image sources. The paper-texture hit test scrolls its button into the viewport. Shared book assets may leave the second edition partly saved, so the offline journey activates its truthful Resume saving action as needed.

Focused results so far: 160 unit cases pass. The first remediation browser run passed 34/36; both remaining failures identified a second obsolete hidden Reading view target, now corrected. The next layout/player run passed 21/22, with the remaining rapid Focus-return race corrected for its final rerun. Original failed runs are retained in output/phase8/ci-remediation-*.log. No full final pass is claimed until the normal hook proves the final committed tree. Hadith playback readiness was corrected without running local hosted-audio downloads; mandatory CI owns that verification.

[CodeQL review](PHASE_8_CODEQL_REVIEW_2026_12_14.md) records the actual state/privacy corrections and individual authoring/test finding review. The source worktrees remain unchanged. No main merge or production deployment has occurred.

The final focused Focus-return regression passes 4/4 across Firefox and WebKit. The actual defect was a header portal replacing the newly focused Options trigger: restoration now follows the connected trigger after remount. A failure attachment records the active element and ancestor inert/hidden state without removing the focus assertion. Intermediate candidate failures and diagnostics remain under output/phase8/focus-return-*.log. Scoped final focus lint passes. Regenerated player and Quran word-meaning images were inspected and preserved in [follow-up evidence](../evidence/phase8-2026-12-14/release-followup/README.md).

Final focused follow-ups: image opt-out and Chromium Focus recovery passed in the three-case run; full Umrah initially exposed navigation before Learn had hydrated after reload. The test now waits for its visible Continue reading action before going offline, retaining the real offline deep link, reload and saved-record assertions; its final rerun passes. Browser-test TypeScript passes. Focus return passes all four final Firefox/WebKit cases and the Chromium case. Popup anchor spacing passes both English enlarged/tablet profiles in both engines. The normal tracked push hook owns the final full quality, fast-browser and production-build evidence; PR #24 will record its exact resulting head and hosted verdict. All later changes in this report supersede earlier checkpoint-only pending statuses without rewriting the retained failures.
