# Phase 4B quiet mobile Mushaf controls

## Authority and status

The owner commissioned Phase 4B only with Arabic/English screenshots and test results. Phase 5D remains separate. No push or deployment.

Follow [the live coordinator registry](/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md), [the repository rules](../../../../../AGENTS.md), [the V5 development plan](../../../../../docs/agent/WA_ZAKER_DEVELOPMENT_PLAN.md) and [this chat's reference manifest](REFERENCES.md). This brief makes the existing plan discoverable and does not supply new source approval or expand the owner's requested phase.

## Objective and scope

Refine the resting decoration and consistency of phone Mushaf controls using the existing reader hosts and semantic tokens.

## Inspected implementation and ownership

Use the ownership manifest and implementation findings in [PLAN.md](PLAN.md). The detailed sequence is in its “Phase 4B — Quiet mobile Mushaf controls” section. Keep existing reusable owners and reserved shared-file handoffs. Record any newly discovered overlap before editing that area.

## Implementation sequence

Capture the current baseline, apply scoped presentation changes, preserve state/focus indicators and hit geometry, then verify canonical and embedded Mushaf behavior. Respect later neutral-toolbar and explicit Hide/Show contracts.

Finish one reviewable slice at a time, with its tests and behavior documentation. Preserve existing offline, localization, progress and source-integrity contracts.

## Acceptance and evidence

Reader parity units and relevant touch/header/toolbar browser cases. Verify page bounds, navigation, selection, zoom, audio, hide/show, focus and 44px targets across RTL/LTR, themes and enlarged text. Record actual bilingual captures and physical-device limitations.

Run the relevant repository gates and record exact results. Identify pending manual, device, assistive-technology and source checks honestly. No completed implementation or validation is asserted by this brief.

## Reporting and integration

The planned report is `4B_REPORT.md` in this chat directory, following [the required report template](../../../../../docs/agent/templates/PHASE_REPORT.md). Include files/components, user-visible outcomes, accessibility, exact commands/results, screenshots or applicable nonvisual evidence, documentation, decisions, known limitations and the next slice. Include the phase commit and shared integration requests. The coordinator verifies the assembled candidate before any authorized release.

## Commissioned implementation detail and QA inventory

Follow the previously reviewed D/PLAN.md. Opt both D-owned screen hosts into a uniquely named stylesheet. Use the viewer's existing `data-phone-controls` boundary; do not change shared components, breakpoints, routes, state, audio, content or dictionaries. Ordinary native targets and source/bar geometry stay unchanged. Align ordinary icons to 20px/1.75 strokes while retaining the original 24px toolbar-icon layout slots. Keep 14px corners and 44px targets. Remove ordinary resting face paint and outlines; use semantic reading ink and neutral selected/hover/pressed fills. Keep existing dots, bookmark fill, keyboard focus and opaque bars. High contrast and forced colors retain established paint.

Existing controls already have quiet resting surfaces in most cases; the remaining Play enclosure and inconsistent glyph sizes are the concrete visual changes. This phase does not reintroduce the superseded gold Play recipe or page-centre hiding.

## QA inventory

| Claim                                                       | Verification                                                                                                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Both hosts, Arabic/English, same source/bar/target geometry | New cases in existing mushaf-touch-states suite compare opt-in enabled/disabled on the same mounted reader, selected state and Hide/Show recovery |
| Native control semantics, targets and focus preserved       | Bookmark checked/pressed contracts, dots, 44px bounds, hit testing, Escape-to-trigger, keyboard focus and forced colors                           |
| Small/enlarged and palette recovery                         | 320px/200% captures, no horizontal overflow, palette paint checks, high contrast/reduced transparency and scoped axe                              |
| Existing navigation/zoom/rail behavior                      | Existing phone-header, compact-toolbar, zoom-page-navigation and keyboard-navigation suites; reader unit suites                                   |
| Protected options remain separate                           | Native options sheet title/surface/focus plus existing options regressions                                                                        |
| Source integrity                                            | No content, glyph/source data, audio assignment, count or storage changes in diff                                                                 |
| Live UI evidence                                            | Actual resting/selected/enlarged screenshots for both hosts and locales; baseline before captures                                                 |

Exploratory cases include first/last page disabled controls, centre-tap ayah selection before Hide/Show, keyboard recovery after touch, and switching from phone to wider rail layouts. Physical pinch/OEM safe-area behavior and human assistive-technology acceptance remain separate.

## Coordination and integration

Development preview uses port 4194 in this worktree; production browser runs use a separate port and unique output paths. Run expensive phase checks sequentially. No subagents, shared-file edits, other feature merges, push or deployment. Shared-document/mapping requests and exact evidence/results belong in 4B_REPORT.md. Preserve all inherited untracked files.
