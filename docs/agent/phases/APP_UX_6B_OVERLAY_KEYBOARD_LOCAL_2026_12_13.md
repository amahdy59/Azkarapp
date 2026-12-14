# Phase 6B — protected picker keyboard continuity

## Authority and isolation

Owner request: proceed with the smallest confirmed protected-overlay/focus repair, locally only. No push, deployment, live CORS change, bucket mutation or content activation. Continue in the attached `codex/ux-6-consistency-20261213` checkout at base `66862515`, preserving all uncommitted Phase 6A work.

Fresh chat inventory: Hadith is active; roadmap and testing chats are idle/not loaded. Fresh worktree inventory confirms independent Hadith/shared-player/SelectField changes, Mushaf/material/tooltip changes, account/download changes, media tests and tooling changes. Do not copy or modify those owner files. AccessibleCombobox and its colocated tests are unchanged in all inspected owner diffs. Its consumer, QuranWirdScreen, is also outside their pending runtime diffs. No messages sent to other chats.

The mandatory repository references and active indexed domain phase were read during 6A in this continuous task. The protected-dropdown and global-overlay phase contracts are additionally inspected for 6B. The parallel Tajweed domain phase remains separate.

## Bounded inventory before editing

| Family                       | Current implementation                                                                                                                          | Disposition                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Prayer method/city pickers   | Shared protected Select/ResponsiveSheet, explicit method opener recovery; existing prayer-settings tests cover Escape and responsive switching. | Source inspected; no confirmed defect yet. No runtime change selected.                                        |
| Searchable pickers           | AccessibleCombobox portals protected content, keeps search separate from options, focuses popup on touch and search on keyboard.                | Candidate reproduction: a touch-focused popup has no handler for keyboard navigation on its own focused root. |
| Shared Select/DropdownMenu   | Radix portals, protected marker, collision dimensions and shared surface styles.                                                                | Preserve paint/primitive contracts. No replacement or global restyle.                                         |
| Shared modal/sheet focus     | ResponsiveSheet uses captured opener and focus-scope close events.                                                                              | Existing unit coverage remains relevant; nested combobox recovery will be tested.                             |
| Reader/audio/Hadith overlays | Active independent ownership and pending changes.                                                                                               | Excluded; do not integrate or overwrite.                                                                      |
| Account/recovery overlays    | Separate 5A ownership.                                                                                                                          | Excluded.                                                                                                     |

## Plan before runtime edits

1. Add a regression reproducing touch-open → keyboard navigation while the popup itself owns focus. Confirm it fails on current code. Preserve the intentional no-search-autofocus touch behavior.
2. If confirmed, route navigation keys from the focused popup root to the existing search/active-option owner. Do not process bubbled input keys a second time, change selection callbacks, or alter Tab/Escape/search editing contracts.
3. Add focused component tests for root navigation, input navigation exactly once, unchanged touch opening, selection recovery and nested Escape/Back handling.
4. Exercise the actual reading-plan picker in Arabic/English, 320px/200%, phone/tablet/desktop, Glass/Solid and contrast/transparency/Forced Colors. Measure opaque surface alpha, viewport bounds, text wrapping, search/list separation, hit testing and focus recovery; preserve plan state until deliberate selection.
5. Run targeted units, selected three-engine browsers and full `pnpm check`; capture screenshots/geometry and report exact results. Add Pages build if required by the owning overlay contract. Keep physical device/AT/virtual-keyboard behavior explicitly unverified.

## Boundaries

No prayer calculation, persisted schema, plan normalization, source text, theme token, shared motion, dependency, router or state-owner change. The chosen repair must be a small presentation-event change supported by the regression. Phase 6 remains open; Phase 5B device/audible acceptance stays carried to Phase 8.
