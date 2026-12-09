# Phase Report — Top-centered expanded audio header

## Objective

Apply the owner-approved phone concept locally: surah and reciter share the top row with edge actions, centered on the entire canvas. No commit, push or deployment.

## Scope completed

Complete names use a measured central column with equal side tracks when they fit. Long/enlarged names recover below full-sized controls. Resize, font completion and metadata changes recompute layout without remounting controls or losing focus. Shared Quran/devotional presentation preserves playback and scripture owners.

## Files changed

- `src/app/components/AudioExpandedHeader.tsx` and its colocated test (new).
- `src/app/components/FloatingAudioPlayer.tsx` and `floating-audio-player.css` (integrated measured header and removed fixed-breakpoint conflict).
- `e2e/audio-header-position.spec.ts` (new measured regression and evidence suite).
- `src/app/share/shareGlossaryTable.ts`: explicit `number` width parameter fixes literal-872 inference exposed by the full gate; no rendering behavior change.
- Architecture, design system, quality checklist, audio architecture, decision log, agent index, existing symmetry phase and this evidence/report. Independent dirty-checkout edits remain preserved.

## Components added or modified

AudioExpandedHeader and FloatingAudioPlayer. No new dependency, network, storage or playback mechanism.

## User-visible changes

Ordinary Arabic phone names now sit beside the controls at the top, centered independently of asymmetric actions. Enlarged/long names remain centered in a separate row when necessary.

## Accessibility work

Preserved 44px targets, names, DOM order, keyboard focus and full-size text. Verified geometry, hit testing, Options/Escape, live resizing and long-name recovery. Automated axe checks passed in all new header cases. Physical-device and human assistive-technology acceptance remain independent.

## Tests added or updated

Two component cases cover resize/focus/cleanup and metadata changes. Eight browser scenarios cover Arabic/English, Light/Glass, phone/tablet/desktop/landscape and 320px enlarged text, with all three engines.

## Commands run

| Command                                                                                                                                                                                      | Result                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/components/FloatingAudioPlayer.test.tsx src/app/components/AudioPlayerSurface.test.tsx`                                                                        | 1 matching test file, 64 tests passed                                                                                                                                                                                                                                                                                                         |
| `pnpm exec vitest run src/app/components/AudioExpandedHeader.test.tsx`                                                                                                                       | 2 passed                                                                                                                                                                                                                                                                                                                                      |
| `pnpm exec vitest run src/app/share/shareGlossaryTable.test.ts`                                                                                                                              | 7 passed                                                                                                                                                                                                                                                                                                                                      |
| `pnpm test:e2e e2e/audio-header-position.spec.ts --project=desktop-chromium --workers=1`                                                                                                     | 8 passed; report `output/browser-runs/27768-250a33d6/report.json`                                                                                                                                                                                                                                                                             |
| `pnpm test:e2e e2e/audio-header-position.spec.ts e2e/audio-expanded-layout.spec.ts e2e/audio-compact-dock.spec.ts --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=1` | 51 passed, 1 WebKit compact-tablet timeout; all 16 new header cases passed. Report `output/browser-runs/37496-44964689/report.json`                                                                                                                                                                                                           |
| Targeted ESLint and Prettier checks                                                                                                                                                          | Passed                                                                                                                                                                                                                                                                                                                                        |
| `pnpm typecheck` after the width annotation                                                                                                                                                  | Passed in the first repair run; fresh current-checkout verification recorded below                                                                                                                                                                                                                                                            |
| `pnpm check`                                                                                                                                                                                 | Failed: 549 test files/3,944 tests passed, 4 files/5 tests failed; independent lint/format temporary-cache races and 12 unrelated formatting files; type errors observed during concurrent edits; bundle ceiling/baseline exceeded. Build, browser types, CSS utilities passed. Complete original output: `output/audio-header-top/check.log` |
| `git diff --check`                                                                                                                                                                           | Passed; existing CRLF normalization warnings only                                                                                                                                                                                                                                                                                             |

An initial browser command included a stray `--` and selected the entire inventory. That run was stopped and replaced with explicit scoped commands. No assertions, limits or hooks were weakened.

## Visual/manual evidence

[Actual-app gallery](../evidence/audio-header-top-2026-12-06/README.md) contains preserved phone, enlarged, tablet and desktop captures. Complete engine captures remain under `output/playwright/audio-header-top-2026-12-06/`. Header centres and inline row alignment are measured to ≤1 CSS px. Generated concept images are not source content or acceptance evidence.

## Documentation updated

`docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/QUALITY_CHECKLIST.md`, `docs/audio/architecture.md`, `docs/agent/INDEX.md`, `docs/agent/DECISION_LOG.md`, existing symmetry phase and evidence gallery.

## Decisions recorded

Owner approval supersedes the fixed below-controls phone identity row when complete names fit. Local-only/no-push instruction remains authoritative.

## Known limitations or remaining risks

Complete checkout quality is not green. The failed broader WebKit case timed out while recovering a nested reciter picker in the compact player, before expanded header verification. Its original trace is retained and isolated reproduction is recorded below. Do not claim complete accessibility, release readiness or successful full-checkout validation.

## Out-of-scope findings

Full-gate failures include Completion sharing, Mushaf offline-cache timeouts, LearningContentsGroup state, unmapped `motion-stress-qa.spec.ts`, unrelated formatting, transient files under `tmp/`, and dist/startup bundle ceilings. The obsolete Khatmah header prop disappeared in newer pending edits; the sharing width type was repaired. Preserve all remaining unrelated implementation and all budget limits.

## Recommended next step

Owner visual review of the local result; consolidate and repair the independently changing checkout before any release. No publication is authorized.

## Continuation verification

### Owner-approved recommendations follow-up

The owner approves all recommendations and explicitly chooses to defer physical-phone testing while browser checks continue. Standard Android debugging executable/SDK locations are absent; no physical status-bar, rotation, actual-playback or TalkBack acceptance is claimed.

Compact Audio options now provides an explicit Close focus target in its Modal opening callback. AccessibleCombobox explicitly restores its own trigger on closing the child popup, preserving parent dialog focus ownership. The player unit regression asserts initial Close focus. Existing nested picker Escape/parent-preservation tests remain intact. The first focused run passed 93 component/tooling cases.

The phone header regression additionally exercises existing catalogue names for Al-Minshawi, Al-Hussary and Al-Juhani in Arabic/English with a longer surah label. This is interface-only test data; scripture/recordings are untouched.

Gate repairs: ESLint/Prettier omit generated `tmp/` caches, retaining all source checks; the existing motion stress spec is mapped to a feature. A reproduced LearningContentsGroup failure was repaired by letting the native details element own manual toggles and opening a newly current group once through its ref, avoiding delayed toggle-state races. Its focused regression passed. No thresholds or budgets changed.

Final focused component/tooling rerun: **94 tests passed across four files** (FloatingAudioPlayer, AccessibleCombobox, LearningContentsGroup and feature-map tooling). Targeted formatting/lint passed. Browser-test typechecking passed after concurrent sharing specs added their missing runtime guards.

The repaired WebKit compact-tablet run (`output/browser-runs/43752-11f7b68a/report.json`) passed initial Close focus, nested reciter Escape, trigger focus recovery and parent visibility/geometry assertions, then exceeded its unchanged 90-second limit during screenshot capture. A focused browser regression covers only that complete menu/focus path; no existing test was skipped or weakened.

The first expanded-name browser attempt exposed a test-fixture error: it left the longest English name in place before asserting that the original short Arabic name fitted. The regression now restores original metadata before that assertion; the original failed trace is retained in `output/browser-runs/44488-c515f1a0/`.

The broader independent recheck passed Completion sharing but reproduced two Mushaf offline-cache timeouts; its LearningContentsGroup failure came from the pre-repair test run and the final focused rerun passed. Full-checkout release readiness, remaining bundle growth and physical-device acceptance are still separate from this local audio change.

Final browser results: the expanded actual-name/resize regression passed on Chromium (`output/browser-runs/42560-27644be0/report.json`, 1 passed). The focused WebKit tablet menu regression passed initial Close focus, reciter popup Escape/trigger return/parent preservation, parent Escape and original opener return (`output/browser-runs/46300-2424a37d/report.json`, 1 passed in 2.3 minutes including build; test 33.9 seconds). The earlier broader screenshot timeout remains disclosed rather than relabelled successful. Longer-name screenshots are linked in the evidence gallery. Nothing committed, pushed or deployed.

Fresh targeted ESLint, Prettier, `pnpm typecheck`, and `pnpm typecheck:e2e` all passed. `git diff --check` passed. All 24 new header scenarios passed across Chromium, Firefox and WebKit.

Isolated reproduction: `pnpm test:e2e e2e/audio-compact-dock.spec.ts --project=mobile-webkit-smoke --grep 'tablet-ar-dark' --workers=1` failed at the existing compact dialog's initial Close focus assertion, before expanding the player. The original broader failure was later in the same compact-menu sequence. Report/trace: `output/browser-runs/14120-c924a2b8/`. This confirms a separate compact-menu/device verification issue remains; no timeout, focus assertion or test coverage was weakened. This phase does not claim a green complete checkout or a resolved compact-menu defect. The owner's no-push/no-publication hold remains in force.
