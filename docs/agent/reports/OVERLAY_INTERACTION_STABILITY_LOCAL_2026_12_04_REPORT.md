# Phase Report — Local overlay interaction stability

## Objective

Repair disappearing nested menus/modals and unusable volume controls, and verify locally as requested by the owner.

## Scope completed

The installed Popover dependency previously used separate Radix focus-scope and dismissable-layer registries from Dialog, Select, DropdownMenu and Vaul. The corrected before-build browser regression reproduced modal interception of the volume range's real pointer input. Pin the existing Popover to compatible 1.1.6, sharing focus-scope 1.1.2 and dismissable-layer 1.1.5 with the other overlay primitives. Remove the redundant transitive copies through the lockfile; no new dependency or overlay replacement is introduced.

## Files changed

- `package.json`, `pnpm-lock.yaml`: compatible exact Popover pin and resolved dependency graph.
- `scripts/overlay-dependency-coordination.test.mjs`: installed-module identity regressions.
- `e2e/audio-options-library.spec.ts`: nested interaction matrix and exact direct-child disclosure locator.
- `docs/ARCHITECTURE.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/INDEX.md`: coordination contract and local verification pointer.
- The scoped phase, this report and the four-image evidence gallery.

Existing independent work in the shared dirty checkout was preserved.

## Components added or modified

AudioVolumeControl adds explicit Home/End volume endpoints. FloatingAudioPlayer commits the follow-pause layout before Home/End scrolling, so newly revealed recovery controls cannot leave the final lines below the viewport. AudioOptionsSurface, shared Modal and Select/DropdownMenu retain their APIs; their underlying overlay registries now coordinate. The separately requested centering change is documented in the linked centering report.

## User-visible changes

Nested volume controls accept real pointer adjustment without the parent modal intercepting the interaction. Internal menu hover and selection, mute/unmute and keyboard adjustment retain their parent surface. Escape closes the foremost control and restores its opener, and an outside press within options closes volume without closing options.

## Accessibility work

Preserve modal focus containment, one-layer Escape ownership, focus restoration, protected portal surfaces, vertical native range semantics and existing iOS hardware-volume behavior. Add real-pointer, keyboard and RTL/LTR regressions at 320px/200% text, phone, tablet and desktop, Glass/solid. Existing hierarchy tests retain opacity, bounds, hit-testing and axe assertions. No claim of complete WCAG or physical assistive-technology acceptance is made.

## Tests added or updated

Three tooling tests require identical resolved focus/layer modules across Dialog/Popover/Select/Menu and identical Dialog implementations in Vaul/AlertDialog. Eight browser scenarios each exercise compact-modal and expanded-popup controls in three engines. The existing reading-settings disclosure locator now selects its direct summary, preserving all assertions after a nested timing-details disclosure was added by prior work.

Test diagnostics corrected expected accessibility-tree hiding during modal Select use and explicitly selected Playback after testing Queue. Those harness issues were not treated as product dismissals. The corrected before-build test fails on actual pointer interception; the after-build test exercises that same input successfully.

## Commands run

Final verification supersedes the provisional entries in the table below: 79 focused unit tests passed after the runtime repairs; TypeScript and scoped ESLint passed. The final reading/keyboard matrix passed all 16 cases across three engines (`output/audio-centering-final-reading.json`). The three failures in `output/overlay-centering-final-matrix.json` were resolved: Firefox enlarged reading passed in the final 16-case run, and WebKit desktop Arabic/English compact/expanded volume cases passed after splitting the two independent presentations into their own unchanged-timeout tests (`output/overlay-centering-end-repair.json`, `output/audio-overlay-final-webkit-desktop.json`). The latter has 2/2 passes; the former retains one superseded Firefox test traversal failure alongside 5 passes. The final Pages build passed with 540,273 gzip bytes of Home startup assets (`output/audio-overlay-final-pages.log`).

The complete `pnpm check` ran all stages: unit tests with coverage, build, typecheck, lint, timing/content-related validators, motion/type rules, bundle budget and CSS utilities passed. Formatting alone failed on `docs/ARCHITECTURE.md` and the unrelated `docs/agent/evidence/books-worship-implementation-2026-12-04/active-pdf-identities.json`. Architecture formatting was corrected and scoped formatting passes; the unrelated evidence file was preserved. A complete gate has not been claimed green or rerun after the final small runtime repairs; those repairs have focused units, three-engine browser coverage, static checks and final Pages verification. No release receipt, CI or deployment acceptance is claimed.

| Command                                                                                                                                                                                                                                                        | Result                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                                                                                                                                                                                                               | PASS; supply-chain policies and tracked hook setup passed.                                                                                   |
| `pnpm why @radix-ui/react-dismissable-layer` / `pnpm why @radix-ui/react-focus-scope`                                                                                                                                                                          | One resolved version of each after repair; two before.                                                                                       |
| `pnpm test:run scripts/overlay-dependency-coordination.test.mjs src/app/components/FloatingAudioPlayer.test.tsx src/app/components/ResponsiveSheet.test.tsx src/app/components/ResponsiveSheet.focus.test.tsx src/app/components/ProgressSelectField.test.tsx` | PASS: 5 files, 79 tests.                                                                                                                     |
| Corrected before-build phone regression                                                                                                                                                                                                                        | Expected failure: the modal intercepts the real volume range click. Trace/report retained in `output/overlay-interaction-before-corrected*`. |
| Corrected after-build Arabic/English phone regressions                                                                                                                                                                                                         | PASS: 2 tests, both presentations per test.                                                                                                  |
| Three-engine nested interaction and existing hierarchy matrix                                                                                                                                                                                                  | Completed; see final verification above for per-run results and resolved failures.                                                           |
| Shared top-sheet/anchored-menu regression, three engines                                                                                                                                                                                                       | PASS: 3 tests.                                                                                                                               |
| Scoped Prettier check                                                                                                                                                                                                                                          | PASS for changed application/test/tooling/contract files.                                                                                    |
| `pnpm build:pages`                                                                                                                                                                                                                                             | PASS; production Pages build, bundle budget and CSS utility checks. Final Home startup 540,273 gzip bytes.                                   |
| `pnpm check`                                                                                                                                                                                                                                                   | Completed; see final verification above for per-run results and resolved failures.                                                           |

## Visual/manual evidence

The [four actual-app captures](../evidence/overlay-interactions-2026-12-04/README.md) cover Arabic phone/tablet/desktop and English 320px/200%, compact/expanded surfaces and volume controls. Reviewed the Arabic expanded phone capture for legible stacking and stable layout. Full browser outputs remain under the task-specific `output/overlay-*` paths; previews use immutable before/after build directories.

## Documentation updated

Architecture, quality checklist, working index, scoped plan, this report and evidence gallery. Religious content, audio provenance, persistence, synchronization and release notes were not changed by this phase.

## Decisions recorded

The owner's latest request scopes this work to a local fix. No commit, push, deployment or release-note rewrite is performed. Future overlay dependency updates must preserve shared module identities and pass the interaction regressions. [Radix's Popover documentation](https://www.radix-ui.com/primitives/docs/components/popover) documents its managed focus and portal behavior; the duplicated-module cause here is established from the local installed graph and browser comparison.

## Known limitations or remaining risks

Physical Android/iOS, hardware volume keys, OEM behavior and TalkBack/VoiceOver acceptance remain independent. Software-volume WebKit regressions override only test navigator identity; the application's real iOS policy is preserved. Local verification is not production release evidence.

## Out-of-scope findings

The shared checkout contains substantial independent application/content/document changes. Complete-gate findings are recorded after the run; no unrelated source correction, budget increase or assertion weakening is part of this repair.

## Final local status

Requested audio interaction repairs and the subsequent centering follow-up are complete locally with no known unresolved defect in the exercised scope. Physical-device/assistive-technology checks and a green complete integration gate remain prerequisites for any later release. The owner explicitly reiterates no push or publication.

## Recommended next step

Review the local fix in the owner's normal browser/device. Coordinate any later publication with the complete pending-work release and its intact gates.
