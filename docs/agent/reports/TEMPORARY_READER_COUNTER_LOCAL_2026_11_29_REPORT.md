# Phase Report — Temporary Reader counter, local 2026-11-29

## Objective

Implement the owner-selected compact pill only while audio displaces or covers the normal counter. Resolve the owner's screenshot follow-up showing original tools behind it. All changes remain local and uncommitted; no push, deployment or release-note rewrite.

## Scope completed

The compact Reader dock receives a presentation of the existing tally. For another collection's continuing recording, the global compact player supplies an empty host and ReaderScreen portals the pill only when measured rectangles overlap the ordinary counter. It disappears when coverage ends, the player expands/stops, or Reader unmounts. Pause retains it while needed. Canonical long-surah/Mushaf controls are unchanged.

The original toolbar retains its geometry but becomes hidden, transparent, inert and aria-hidden while displaced. Hiding its parent with visibility alone was insufficient because the existing tools explicitly set child visibility. Parent opacity removes all icon bleed, while visibility and inert also protect keyboard/pointer recovery. No count, progress, recording or reviewed content is duplicated or rewritten.

## Files changed

- `src/app/App.tsx`: pass the Reader slot and global compact counter host.
- `src/app/screens/ReaderScreen.tsx`, `ReaderScreen.css`: reuse counter state, measure coverage, protect covered toolbar, restore focus, allow enlarged-text native scrolling.
- `src/app/components/ZikrComponents.tsx`, `ZikrComponents.css`: temporary pill presentation with semantic teal accent, localized label, isolated tally, plus/check and bottom progress edge.
- `src/app/components/FloatingAudioPlayer.tsx`, `floating-audio-player.css`: compact-only slot/host, separate player card, measured footprint.
- `src/app/i18n/ar.ts`, `en.ts`: short label and explicit accessible action for the displayed dhikr.
- `src/app/screens/ReaderScreen.temporaryCounter.test.tsx`, `src/app/components/ZikrComponents.test.tsx`, `FloatingAudioPlayer.test.tsx`, `e2e/reader-temporary-counter.spec.ts`: regression coverage.
- Phase, decision/index, audio architecture, design system, quality checklist and this report/gallery documentation. Existing concurrent changes in shared files were retained.

## Components added or modified

ReaderScreen, FloatingAudioPlayer and ZikrCounterSurface. No runtime dependency, media owner, persistence schema or new permanent setting.

## User-visible changes

One centered temporary pill above audio controls, with a distinct teal accent. It counts the displayed zikr even when another recording plays. Single-recitation entries retain a Finish action. Normal controls return with the same partial tally. At 320px/200% text the secondary label yields and native scrolling keeps controls reachable.

## Accessibility work

One native button with a complete localized name, existing scoped announcements and shared completion feedback; at least 56px ordinary tally height. Covered original controls are inert/aria-hidden. Stop and coverage recovery restore ordinary controls/focus. Pointer/Enter/Space, reduced motion, forced colors, high contrast, reduced transparency, hit testing, non-overlap and enlarged text are covered. No complete WCAG or physical AT acceptance claim.

## Tests added or updated

Shared-counter tests cover both languages, decorative progress and completion-once. Reader tests cover partial persistence, displayed-entry changes, completion, single action, long-surah omission and geometric coverage/recovery. Player tests cover compact/expanded/paused/non-Reader lifecycle. Ten browser scenarios per engine cover two languages, four responsive sizes plus global other-collection recording, coverage ending, toolbar invisibility/inertness, settings exit/return, pause, expansion, Stop, focus and reload persistence; scoped axe scans and forced-color captures included.

## Commands run

| Command                                                                                | Result                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm test:run` for Reader audio/temporary counter, shared counter and floating player | Initial 81-test run exposed one incorrect expected test label (corrected); expanded run passed 86 tests and exposed a new geometry-fixture error (corrected). Final complete gate passes all affected suites.                                                                              |
| `pnpm test:run src/app/screens/ReaderScreen.temporaryCounter.test.tsx`                 | 4/4 passed after geometry-fixture correction.                                                                                                                                                                                                                                              |
| `pnpm typecheck`                                                                       | Passed; also passes within full gate.                                                                                                                                                                                                                                                      |
| `pnpm test:e2e e2e/reader-temporary-counter.spec.ts` on Chromium, Firefox and WebKit   | Final matrix: 29 passed, one WebKit English phone startup failure before Reader mounted. Fresh exact case passed separately in 2.5m; all 30 identities have passing evidence. Original failure retained.                                                                                   |
| Existing `e2e/audio.spec.ts` individual-listening cases across all three engines       | 12/12 passed in preceding focused matrix; seek, transport and options behavior preserved.                                                                                                                                                                                                  |
| `pnpm check`                                                                           | Exit 1, 503.8s. 438 suites passed; 3038 tests passed, 2 existing `mushafOfflineCache.test.ts` tests timed out at 45s. Format failed on separate `NOTIFICATIONS_TASBIH_LOCAL_2026_11_29_REPORT.md`. Toolchain/typecheck/lint/build/audio/timing/type-scale/motion/bundle/CSS stages passed. |
| `pnpm build:pages`                                                                     | Exit 0. Vite 38.02s; bundle budget passed, startup 538954 gzip bytes.                                                                                                                                                                                                                      |
| Targeted Prettier check of all affected application/test files                         | Passed.                                                                                                                                                                                                                                                                                    |
| `git diff --check`                                                                     | Passed.                                                                                                                                                                                                                                                                                    |
| `pnpm test:e2e:inventory`                                                              | Passed; final shared-checkout inventory contains 5263 identities across nine shards, recorded under `output/temporary-counter-inventory-final.log`.                                                                                                                                        |

## Visual/manual evidence

[Actual-app gallery](../evidence/temporary-reader-counter/README.md): twelve Chromium captures for Arabic/English phone, 320px/200%, tablet, desktop, forced colors and global other-recording case. The global captures show the complete original toolbar absent. No generated mockups are used as implementation evidence.

Logs/JSON/traces remain under ignored `output/temporary-counter-*`. The final matrix report is `output/temporary-counter-final-engines.json`; the separate exact WebKit reproduction is `output/temporary-counter-webkit-recheck.json`. Earlier failing runs remain distinct.

## Documentation updated

Scoped phase/decision/index, audio architecture, design system, quality checklist and screenshot gallery. No release notes changed.

## Decisions recorded

Owner-selected pill is temporary only. Owner rejects background tools peeking through; hide the entire covered toolbar and restore it when coverage ends. No commit/push/publication.

## Known limitations or remaining risks

Physical-phone thumb reach, native safe areas and human screen-reader acceptance remain unperformed. Whole-repository quality is not green due to separate format/cache failures. WebKit's failed English phone attempt showed the existing preferences-recovery screen before Reader; a passing fresh run does not establish its cause or prove it repaired.

## Out-of-scope findings

Concurrent notifications/book/audio work remains untouched beyond the narrow shared-file integration. No tests, timeouts, assertions or budgets were weakened to obtain passing feature evidence.

## Recommended next step

Review the corrected local appearance and verify on the owner's phone. Resolve the independent full-gate findings in their own scope before any later release; publication remains held.
