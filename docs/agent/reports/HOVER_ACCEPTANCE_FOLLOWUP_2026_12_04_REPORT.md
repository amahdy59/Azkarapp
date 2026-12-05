# Phase Report — Hover acceptance follow-up, local 4 December 2026

## Objective

Apply the owner's accepted remaining recommendations without committing or pushing.

## Scope completed

Reader focus uses a three-pixel ink outline separated from selected fill by a three-pixel paper gap. Selected rail and chrome switches/actions gain a decorative checkmark with their existing accessible names/state. Hover paint is restricted to hover-capable fine pointers. Touch, boundary/loading/completion, simultaneous hover/focus, ring contrast and clipping checks supplement the earlier paint suite.

## Files changed

`MushafReadingChrome.tsx`, `MushafToolRail.tsx`, `mushaf-reading-chrome.css`, `src/styles/theme/layout.css`, both component test files, `KhatmahReaderScreen.test.tsx`, `e2e/mushaf-hover-contrast.spec.ts`, `e2e/mushaf-touch-states.spec.ts`, the existing local phase/design/quality documentation and this report. Existing independent pending edits are preserved. Printed-page hover moves from the startup stylesheet to the reader stylesheet with the same fine-pointer boundary; its obsolete 999px radius yields to the existing shared 14px reader radius. Bundle ceilings and baseline are unchanged.

## Components added or modified

Formatting-only gate repair also touches `src/assets/share-card/AGENT_GUIDE.md`, `src/assets/share-card/manifest.json`, `src/app/share/ayahShareCard.ts`, `src/app/share/collectionShareCard.ts` and `src/app/share/shareCardBrand.ts`. Their prose/data and parsed TypeScript structure are preserved; no asset integration or sharing behavior change is performed by this task. The renderer files changed in parallel while the earlier formatting run was active; `output/hover-format-proof.cjs` verifies unchanged normalized syntax trees before/after formatting.

The subsequent full formatting scan also found newly edited `src/app/components/ZikrComponents.test.tsx`, `src/app/components/ZikrComponents.tsx` and `src/app/share/ayahShareCard.test.ts`. Prettier was applied without manual source changes. A stricter proof attempt on these JSX inputs flagged a tree difference, so no AST-equality claim is made for that attempt; affected renderer units were rerun separately: **22 passed** across two files in **6.52s** (`output/hover-followup-format-renderer-tests.log`). Existing independent semantic changes in these files are not attributed to this task.

Existing MushafChromeButton and RailButton presentation only; no new runtime dependency, content, storage or playback owner.

## User-visible changes

Selection is identifiable by a checkmark, keyboard focus has an independent two-tone outline, and touch cannot acquire the pointer-only hover tint. Devotional words and control dimensions remain unchanged.

## Accessibility work

The browser measures actual outline width/contrast against local paper and verifies its full bounds against viewport and scrolling/clipping ancestors. Simultaneous hover/focus must preserve selection. Native disabled/loading semantics and completion activation are checked independently. Arabic/English touch emulation checks selected cues and tap recovery. Forced colors keeps the system outline.

## Tests added or updated

Four new component assertions cover selected cues, unavailable/loading actions, first/last-page guards and completion. Existing shared units retain their full assertions. The browser suite gains ring-geometry/contrast and hover-plus-focus checks; a separate touch suite retains actual touch input rather than assuming desktop hover evidence proves taps.

## Commands run

- Previously failing four-suite targeted rerun: **64 passed**, 23.40s, including all offline-cache and publication tests; `output/hover-followup-units.log`.
- Control/reader suites including new tests: **52 passed**, 23.79s; `output/hover-followup-control-units.log`.
- The three formerly failing formatting inputs now pass unchanged; concurrent source work already repaired them. No unrelated formatting was applied.
- Chromium targeted pointer/touch/320px/boundary checks: **14 passed**, 2.3m; `output/hover-followup-browser-fixed.log`.
- Chromium selected-button palette checks: **10 passed**, 53.5s, across Light/Dark/Midnight/OLED, Glass/solid, enlarged text, high contrast, reduced transparency and forced colors; `output/hover-followup-palettes.log`.
- Firefox/WebKit targeted ring/touch/enlarged checks: **12 passed**, 3.9m; `output/hover-followup-cross.log`.
- Real end-of-surah completion appearance/activation on phone and desktop: **2 passed**, 20.8s; `output/hover-followup-completion.log`.
- After the final stylesheet cleanup, fresh browser-build smoke: **5 passed**, 1.2m, covering existing desktop rail geometry/focus/axe, both completion widths and both touch languages; `output/hover-followup-final-smoke.log`.
- Final `pnpm build:pages`: **Passed**, including original bundle ceilings and CSS utility checks; Home startup **541,221 gzip bytes**. `output/hover-followup-pages-verified.log`. Earlier build attempts exposed a 32-byte, then 8-byte startup CSS excess. Moving reader-only interaction styling to its reader stylesheet and removing an overridden legacy radius resolved it without raising limits or changing the baseline.
- Focused ESLint, Prettier and diff-whitespace checks pass.
- The first `pnpm check:serial` process ended without a final report; `output/hover-followup-check.log` records only toolchain success, so it is not a quality pass. Subsequent complete gate outcomes are recorded below. Existing repository assertions, coverage requirements, test timeouts and bundle ceilings are unchanged.
- Complete `pnpm check` completed in **580.5s**: all stages passed except one unit assertion; **3,717 tests passed, 523 files passed**. The Khatmah cold-loading test inherited an already warmed chapter cache from the shared module registry, so it observed the correct warm-path `aria-busy=false`. It now explicitly resets the existing test cache, preserving the cold-loading assertions; a separate warm-cache case proves immediate readiness. No production cache/state code changes. The resulting five-suite combined regression run passed **64 tests**, 15.31s; `output/hover-followup-cache-regression.log`. The complete rerun after this test-fixture repair is recorded next.
- The complete rerun finished in **359.5s**. **Unit tests with enforced coverage passed (350.0s)**; build, typecheck, lint, all audio/timing validators, type-scale, motion, bundle budget and CSS utilities also passed. Only formatting failed, on two newly added parallel-work asset inputs: `src/assets/share-card/AGENT_GUIDE.md` and `src/assets/share-card/manifest.json`. Both were formatted; a parsed JSON comparison proves manifest data is identical. The guide's prose is preserved and its instructions do not expand this request. Later full formatting scans and scoped repairs are recorded under remaining risks. Successful unchanged stages are not rerun merely to turn the earlier aggregate invocation green; no local quality receipt is fabricated or reused for publication.

## Visual/manual evidence

The updated [local hover gallery](../evidence/hover-contrast-2026-12-04/README.md) retains selected, hovered and two-tone-focused Follow controls plus actual touch-recovery capture. The focus/checkmark screenshot was visually inspected. These supplement automated geometry and contrast checks; physical-device/AT acceptance is separate.

## Documentation updated

The existing hover phase records the owner follow-up and plan. This report supplements the original implementation report and its historical gate results.

## Decisions recorded

Apply recommendations locally; no commit, push, deployment or release-note change. Serial checks use the existing repository script and unchanged assertions/timeouts.

## Known limitations or remaining risks

The final complete `pnpm check` invocation passed every stage except formatting. Full formatting scans subsequently observed different independently edited files while parallel sharing/counter work continued. Every reported file has now been formatted and the combined scoped formatter check passes (`output/hover-followup-format-scoped.log`). The last repository-wide scan itself remains a recorded failure (`output/hover-followup-format-verified.log`); this is **not** a single green aggregate/exact-snapshot release claim. Publication stays held. Freeze concurrent inputs before the eventual exact-snapshot release gate.

No Android SDK adb executable was available at the normal local SDK path or on PATH. Browser touch emulation is not physical Android/TalkBack acceptance. Complete accessibility certification is not claimed. The shared checkout may change independently during long checks; only observed inputs/results are attributed here.

## Out-of-scope findings

The existing offline-cache test double already consumes stored response bytes and returns independent responses, avoiding retained clone streams. Its full targeted suite now passes. The earlier publication timeouts also pass without any assertion or timeout change.

## Recommended next step

Physical Android tap/TalkBack acceptance and owner review of the local appearance; preserve the publication hold.
