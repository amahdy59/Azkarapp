# Phase Report — Masbaha circles and unnecessary scrolling, local 5 December 2026

## Objective

Improve desktop Masbaha, replace decorative oval beads with spherical circular progress, inspect unnecessary scrollbars across the application, and provide tested local screenshots. The owner explicitly reiterates no push. No commit, push, workflow dispatch, release-note rewrite or deployment was performed by this task.

## Scope completed

- The bead frame previously borrowed a non-square layout box while its inner counter was 90% wide. Percentage bead positions therefore described an ellipse. The counter and bead positions now share one square surface.
- The former composition stacked an ornament row, several fixed gaps, a large counter, an unconditional bottom margin and an audio-clearance pseudo-element. The reading scrollport now reserves measured audio/safe-area padding first, and its size container supplies the remaining height to the counter and gaps.
- The stage retains its natural height when enlarged content overflows, preserving the bottom padding and keyboard focus clearance. Ordinary screens fit; exceptionally long text, very short windows and enlarged type retain real scrolling.
- Beads mode uses 33 equally spaced goal segments starting at twelve o'clock. Completed segments have an inset mark; the next segment has an outline. The exact count/goal remains authoritative. This does not alter the reviewed repetition count or create a second tally.
- Theme-aware spherical highlights/shadows replace the old flat decorative image beads. The radial track is absent in ordinary Beads mode, including Focus; contrast, reduced-transparency and forced-colour preferences retain its plain fallback.

## Files changed

Product: `src/app/components/MasbahaArtwork.tsx`, `ZikrComponents.tsx`, `masbaha.css`, `masbaha-appearance.css`, and `src/app/screens/CustomCounterScreen.tsx`.

Tests: `src/app/components/ZikrComponents.test.tsx`, `e2e/masbaha-quiet.spec.ts`, `e2e/masbaha-settings.spec.ts`, and the new `e2e/masbaha-scroll-polish.spec.ts`.

Documentation: README, Architecture, Design System, Quality Checklist, agent Index/Decision Log, the bounded phase, this report and the screenshot gallery. Other dirty files in this shared checkout belong to independent work and were preserved.

## Components added or modified

`MasbahaBeads` now accepts count/total as presentation props. `ZikrCounterSurface` selects ring/bead progress without changing counting ownership. `CustomCounterScreen` preserves that choice in Focus and removes the empty ornament row. No runtime dependency, state schema, normalization, audio controller, content, translation or prayer calculation changed.

## User-visible changes

Symmetrical spherical beads form a complete circle and show selected-goal progress. A quieter central tally and equal supporting actions stay centred. Ordinary desktop/phone layouts no longer require scrolling to reach the actions; audio occupies its measured space without covering them. Settings continues to own target and design changes.

## Accessibility work

The exact numeric accessible count and existing live announcements remain. Beads are aria-hidden, noninteractive presentation inside the existing named counting button. Completed/current states add shape cues; numeric progress remains available without interpreting colour. Keyboard counting, undo, End scrolling, focus recovery, protected sheets, 44px targets, RTL/LTR and existing contrast/motion/transparency fallbacks are covered. No comprehensive WCAG, physical-device or assistive-technology certification is claimed.

## Tests added or updated

- Unit checks cover 33 proportional segments, zero, undo, a 33-count goal, completion, accessible names and unchanged counting callbacks.
- Browser geometry checks measure square counter bounds, round bead bounds and equal radial distances. They verify no ordinary overflow at 390×844, 834×1112, 1280×720, 1440×900 and 1680×988, including simulated 120px audio clearance.
- Actual compact audio is opened through the application's existing controls and retained during navigation to Masbaha. Actions must remain above it with unoccluded hit centres. The repository's deterministic audio fixture isolates layout from network/media errors.
- Enlarged-text/keyboard, Focus, undo, forced-colour/contrast and axe checks preserve recovery. The earlier motion test now measures real scrollport padding, action clearance and overflow instead of inspecting the removed pseudo-element.
- A global audit records actual scroll owners, overflow extents and document bounds across main page families in both languages and phone/desktop layouts, with native scrollbars enabled.
- The existing Settings case combined two axe/geometry sweeps with a long save/reload/switch journey. The clean run's WebKit traces showed cumulative operations consuming its 90-second deadline. These now run as separate viewport and persistence cases with all original assertions and the same deadlines. No checks were removed and no timeout increased.

## Commands run

| Command                                                                                                                                                                                    | Result                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/ZikrComponents.test.tsx src/app/screens/CustomCounterScreen.test.tsx`                                                                                    | 2 files, 37 tests passed.                                                                                                                                                                                                                                                                                                                          |
| `pnpm test:run src/app/components/ZikrComponents.test.tsx src/app/screens/CustomCounterScreen.test.tsx src/app/masbahaAppearance.test.ts src/app/components/MasbahaSettingsSheet.test.tsx` | 4 files, 55 tests passed.                                                                                                                                                                                                                                                                                                                          |
| Initial three-engine appearance/quiet/settings/scroll run                                                                                                                                  | 89 passed, 8 failed. Failures included the removed-spacer assertion and an incorrect link selector; both were corrected and passed in focused Chromium reruns. Changing worker options during the original run produced inconsistent-option failures; the clean frozen run is recorded below. All 48 appearance cases passed in that original run. |
| Corrected Chromium scroll/motion run                                                                                                                                                       | 13 passed; deterministic real-player follow-up: 2 passed.                                                                                                                                                                                                                                                                                          |
| Clean three-engine scroll/settings/quiet run                                                                                                                                               | Chromium and Firefox completed successfully (33 cases); WebKit settings reached the cumulative deadline. Settings was split into independent viewport/persistence cases with identical assertions and deadlines. The later managed completion follows below.                                                                                       |
| Final geometry/audit verification                                                                                                                                                          | Managed Chromium/Firefox run: all 40 selected cases passed before interruption. Fresh managed WebKit run: 23/23 passed, exit 0, no retries/skips/flakes; includes 76 route samples and three large-goal examples.                                                                                                                                  |
| Scoped ESLint and Prettier                                                                                                                                                                 | Passed for all modified product/test files and phase documents. Browser TypeScript (`pnpm typecheck:e2e`) also passed.                                                                                                                                                                                                                             |
| `pnpm check`                                                                                                                                                                               | Failed in the shared checkout: lint, format and unit-test stages. The run recorded 531 passing and 6 failing files; 3,781 passing and 4 failing tests, plus three module-load failures. See limitations below. Typecheck, browser-test typing, production build, bundle/CSS, motion, type-scale and audio/timing validations passed.               |
| `pnpm build:pages`                                                                                                                                                                         | Final rerun passed, including bundle budget and CSS utility checks; startup JavaScript/CSS/HTML: 542,286 gzip bytes.                                                                                                                                                                                                                               |

## Visual/manual evidence

Final managed completion command:

```bash
pnpm test:e2e e2e/masbaha-scroll-polish.spec.ts e2e/masbaha-settings.spec.ts --grep 'bead goal evidence|bead progress|global scrollbar audit|mobile Masbaha settings' --project=mobile-webkit-smoke --workers=1
```

This returned exit 0 with 23 passed (14.7 minutes). `output/masbaha-polish-webkit-completion.log` and `output/browser-runs/41452-5f9ab4d3/report.json` retain the run. The preceding managed run used the same two specs, the pre-large-goal grep and all three engine projects with one worker; its log records 40 successful Chromium/Firefox cases before interruption. No successful unchanged product checks were repeated after final documentation-only edits.

The [actual-app gallery](../evidence/masbaha-scroll-polish-2026-12-05/README.md) includes Arabic/English desktop with the actual application dock, desktop without audio, phone, 320px/200% keyboard recovery and Landscape with labelled simulated clearance. Images were inspected directly; screenshots are not generated concepts.

## Global scrollbar findings

The initial audit covered 44 route/language/viewport samples. It found no document horizontal overflow and no forced empty native bars. Reader, Qibla and Masbaha fit their ordinary tested viewports. Long Home, Azkar Library, collections, Progress, Learn and Settings content genuinely exceeds its scrollport. Desktop Settings has intentional independent category/detail panes. These remain scrollable.

The final route-readiness audit covers 19 routes in both languages at 390×844 and 1440×900. Every navigation waits for that route's content and fonts rather than sampling the previous screen's heading. Practice, preferences and reading are independent cases within unchanged deadlines. Chromium and Firefox recorded all 40 selected cases passing before their managed run was interrupted; the fresh WebKit completion finished with all 23 cases passing, including three additional large-goal examples. The [saved audit data](../evidence/masbaha-scroll-polish-2026-12-05/global-scroll-audit.json) contains the 76 final WebKit route/language/viewport samples. No document horizontal/vertical overflow or forced empty native scrollbar was found in these samples.

This is representative page-family coverage, not a claim to have opened every optional popup, every Quran passage or every saved-data variant. Independent pending Quran viewport work was preserved and is not presented as this phase's implementation.

The preferred global fixes are structural: reserve actual dock/safe-area space once, size short compositions against the remaining viewport, preserve intrinsic content height and use `overflow-y: auto`. Do not hide every scrollbar or clip long content. Shared dropdown/sheet/index scroll regions remain needed when their lists exceed bounds; focus/keyboard access and opaque surfaces retain their contracts.

One separate opportunity is Home's fixed `pb-24` (6rem) inside its scrollport in addition to shared screen padding. It can add unnecessary travel at the bottom even though Home still genuinely needs scrolling. A future Home-scoped refinement could replace this blanket allowance with ordinary spacing plus measured audio/safe-area clearance and verify the last action with/without playback. The independently changing Home implementation was not modified in this phase. Long Settings forms can similarly benefit from progressive disclosure, while their category/detail panes should retain independent scroll access.

## Documentation updated

The local phase and Decision Log record the owner's present scope and publication hold. Architecture and Design System replace the decorative-only bead rule for this presentation. Quality Checklist records geometry, native scrolling, actual audio and accessibility verification. README/Index link the local work and gallery.

## Decisions recorded

The owner's request supersedes earlier decorative-only bead presentation and autonomous publication authority for this follow-up. Bead segments describe progress toward the unchanged target. No publication or content decision is inferred from a screenshot.

## Known limitations or remaining risks

The earlier full-check failure is not a green release gate. It found four lint errors in independent Quran/audio test/reading work, formatting in three independent Quran files, Windows module-load failures in three concurrently edited tooling suites, a Mushaf cache timeout, two worship-PDF timeouts and a Reader-settings copy expectation affected by the independent viewport redesign. No checks, assertions, thresholds or budgets were weakened. Detailed output is retained in `output/masbaha-polish-check.log`.

The shared checkout continued changing during broader verification, so that whole-checkout snapshot does not prove newer independent edits. Physical Android/iOS, screen-reader and actual recording/network acceptance remain separate from the browser layout fixtures.

Diagnostic history is retained rather than hidden: one rerun reused a preview after its original server had cleaned its temporary build, causing a 404; this was corrected by using a fresh managed test server. Other interrupted runs encountered worker-shutdown/resource errors. The final WebKit completion is a successful fresh managed run. The large-goal unit follow-up passed all 13 counter tests with exit 0 but printed a worker-termination warning. None of these diagnostics justify increasing timeouts or weakening assertions.

## Out-of-scope findings

Unrelated Quran viewport, Home progress, audio naming and test/deployment work remain in the checkout. No changes to their implementations were made for this phase. No production application or deployment was used as a destination for these local changes.

## Recommended next step

The owner states that they like the new beads and asks about counts beyond 33. The current fixed ring is already proportional to any positive target: 33/100 occupies about a third, 100/100 fills the circle, and 100/1000 occupies about a tenth. A possible later polish is fractional fill of the current bead so each tap changes its appearance even for very large goals; adding hundreds of tiny beads would reduce clarity. That suggestion is not silently implemented by the question.

Owner visual review of the local gallery, followed by independent shared-checkout integration and complete release verification after concurrent work settles. No push until the owner authorizes it.
