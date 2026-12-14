# Phase Report — Final local review and unified card images

## Objective

Complete the owner's additional image-setting correction in an isolated checkout, reconcile concurrent work and restore explicit tracking of the supplied audio-player enhancement references. Keep the app local for review.

## Scope completed

The candidate snapshots the local completion worktree without changing its source. The R2 image chat continues to own media replacement, publication evidence and Library recovery corrections. The worship release chat has pushed 79213fb1 and was stopped while waiting for hosted checks. This candidate is not the final combination with current main and the independent Mushaf worktree.

## Files changed

The focused change owns cardImagePreference.ts and its tests; normalization/merge in state.ts; the live image preference in App.tsx; AppearancePanel and its tests; Arabic/English image-setting copy; the settings-card-images browser suite; and image-toggle consumers in the existing photography/occasion browser fixtures. The occasion adapter test now supplies both compatible fields when explicitly enabling the unified preference. Architecture, design, index, decision log, phase brief and audio requirements ledger document the behavior.

Inherited work in this snapshot is not authored by this phase. Preserve its original owners and reports.

## Components added or modified

AppearancePanel uses the existing SettingsToggleRow and CategoryCard preview. The malformed Images/Icons segmented selector and separate Home-image row are replaced by one Card images switch. App uses one live value, while normalization and remote merge retain both historical saved fields with equal values.

## User-visible changes

One setting controls optional category discovery photos, Benefits artwork, category reader headers and Home daily-wird cards. Missing legacy fields default off. If only one old boolean exists it applies; if old values disagree, either explicit opt-out keeps photos off until the combined switch is enabled. Settings, saved content and devotional progress remain independent. Disabling images avoids mounting optional image/source elements.

Local preview: http://127.0.0.1:5197/#/settings/appearance. The completion/image-owner preview at 5189 and Mushaf-owner preview at 5193 remain separate candidates.

## Accessibility work

The existing native-button switch provides a clear localized name, checked state, keyboard activation and visible focus. Description and preview reflow instead of using overlapping radio labels. Browser cases cover Arabic/English, 320px at 200% text, tablet/desktop, target geometry, saved opt-out and scoped axe. Physical speech/device acceptance is not inferred.

## Tests added or updated

Preference tests cover legacy combinations, opt-outs, normalized backups and incoming settings while preserving saved progress. Panel tests verify one switch reaches both compatible callbacks. Existing image browser fixtures now use switch semantics. The older occasion image-request fixture must observe the current category-photography URLs rather than retired assets/categories URLs.

## Commands run

| Command/check                                          | Result                                                                                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| pnpm install --frozen-lockfile --offline               | Passed with Node 24 / pnpm 11.19.0; lockfile unchanged                                                                                     |
| Focused preference/panel/occasion/recovery/state units | 96 passed across five files                                                                                                                |
| pnpm typecheck                                         | Passed                                                                                                                                     |
| pnpm typecheck:e2e                                     | Passed                                                                                                                                     |
| Unified settings and occasion browser runs             | 18 final cases passed across Chromium, Firefox and WebKit in 6.8 minutes; six repeated-occasion workflow cases passed in the preceding run |
| pnpm check --serial                                    | In progress; final result will be recorded below                                                                                           |

## Visual/manual evidence

Final browser screenshots are under output/final-review/browser-final/ and the selected repository gallery is docs/agent/evidence/final-review-card-images-2026-12-13/. The Arabic 320px/200% capture was inspected: localized copy reflows and the single switch remains reachable. Audio reference paths and the requirement-to-evidence table are in AUDIO_PLAYER_REMAINING_REVIEW_2026_12_13.md. Those reference images are design input, not proof that every proposed audio layout was implemented.

## Documentation updated

Architecture and design record the unified preference and legacy compatibility. The decision entry records the owner's later instruction superseding independent image controls. The bounded phase and this report identify ownership, preview and acceptance limits. The audio ledger restores player-specific tracking.

## Decisions recorded

Keep changes local. Preserve source worktrees, the current-main Hadith release, independent Mushaf work, religious content, audio ownership and the CORS hold. The owner subsequently selected five expanded playback controls. The separate audio review records the implementation.

## Known limitations or remaining risks

Final aggregate integration, current-main conflict review, CI/deployment and physical-device/listening acceptance remain separate. Library recovery is being repaired by its existing image/closure owner. Its earlier failure-injection tests did not actually block the opaque built chunk; direct heading/reference cases passed on all three engines in this review. Do not infer product recovery failure or success from an injection that never occurred.

## Out-of-scope findings

The image preference change covers presentation and state migration. See [the expanded player review](AUDIO_PLAYER_REMAINING_REVIEW_2026_12_13.md) for the follow-up player changes.

## Recommended next step

Review the single setting locally, then integrate only the focused patch with the finalized R2/Library candidate and independent Mushaf changes on current main. Run exact combined gates before release. Keep human/device and audio visual acceptance explicit.

## Verification history and focused handoff

The initial focused unit run passed 36 tests and failed one occasion adapter assertion that still enabled only one of the formerly independent fields. Its explicit enable input now sets both fields; the 96-test confirmation passes. The first browser run passed 10 and failed eight: six legacy photo-request fixtures observed a retired URL, one WebKit resize interaction used a detached target, and one combined WebKit journey exceeded the existing deadline during its axe scan. The URL fixture now observes the actual photography path, trial activation handles responsive remounts, and the unchanged full main-region axe scan runs as an independent case at the same viewport. No rule, assertion, coverage threshold or deadline was removed or increased. The final 18-case corrected run passes; the six unchanged three-occasion/partial-round/reload/undo cases passed across all three engines. Original logs remain in output/final-review.

output/final-review/unified-card-images.patch contains the focused runtime, unit and browser changes. git apply --check succeeded against the active completion worktree without applying it. Existing fixture changes in that handoff preserve the image owner's current unrelated edits. Documentation and selected screenshots remain linked in this report; no merge, commit or publication was performed.
