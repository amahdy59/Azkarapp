# Phase Report — Isolated zoom presentation follow-up

Candidate implementation SHA: `a153067a583f6d0b1db6f1fe2011af1064be32ed` on `codex/parallel-readers-20261227`.

Status: initial arrow-preserving zoom candidate verified; the later owner screenshot feedback requests a broader mobile redesign, documented separately in MOBILE_EXPANDED_REDESIGN.md. This separately commissioned follow-up is not Phase 5D. No push or deployment.

## Objective

Apply the four reviewed zoom improvements with Arabic/English evidence, preserving reader behavior and keeping the work isolated.

## Scope completed

A local reader stylesheet narrows phone arrow gutters from 56px to 48px per side, reclaiming 16px of reading width while retaining 44px targets with 2px text clearance. It prioritizes wrapping surah/page context, keeps secondary Juz text available to assistive technology, restores the existing localized Page view label on phone/tablet, and aligns zoom header/arrows with quiet reading-theme controls. Compact UI metadata line spacing and grouping recover vertical space without reducing Quran reading size or clipping large labels.

All changes are opt-in through the two D-owned reader screens. Shared zoom, audio, scrolling, page navigation, limits/reset, focus, source and state owners remain unchanged. Desktop geometry is preserved; phone/tablet visible Page view labels retain natural reflow.

## Files changed

- `src/app/screens/KhatmahReaderScreen.tsx` and `ReaderScreen.tsx`: local stylesheet imports only.
- `src/app/components/reader-quiet-zoom.css`: scoped presentation.
- `e2e/mushaf-zoom-page-navigation.spec.ts`: four additional cases in the existing zoom suite.
- D-owned zoom brief, review, report, integration request and actual screenshots.

## Components added or modified

No new runtime component or dependency. Existing QuranReadingZoom, InlineQuranZoomHeader, EnlargedQuran, MushafPageTurns, MushafChromeButton, MushafZoomTools and native event handlers are reused unchanged. No shared primitive or dictionary edits.

## User-visible changes

More phone reading width, a calmer header with an explicit Page view action, less vertical metadata stacking, consistent 20px header glyphs and neutral state/interaction feedback. Current surah/page stays visible and the Juz remains available to assistive technology. Scripture, original-page identity, text size, audio and progress retain their existing behavior.

## Accessibility work

Full visible localized Page view label; semantic accessible context retained without ellipsis; 44px targets and separate arrow gutters; header reflow at 320px/200%; high-contrast and forced-color fallbacks retained; existing visible focus and native Escape/Back recovery. No motion, timers or new announcements. New checks assert target bounds/hit testing, arrow/text separation, protected tools bounds and focus, scoped axe, word inventory and scrolling.

## Tests added or updated

Four bilingual cases cover canonical and embedded readers, default and 250% reading size, source-word identity across enlargement, maximum-size disabled state, native End/Home, next original page, retained scale, 320px/200% reflow, tools overlay without moving reading geometry, Escape-to-tools, forced-color focus, Page view reset and focus recovery. Existing exact-source, keyboard/page arrows and ordinary phone regressions remain intact.

Development caught an English metadata wrap needing more vertical space. The fix adjusts only UI metadata line rhythm/group gaps; it keeps labels complete and Quran typography unchanged. No thresholds or existing tests were weakened. Firefox reports a native 44px target as 43.999998px; the new test normalizes numerical noise to 1/64 CSS px while retaining the 44px threshold. The forced-color focus check explicitly enters keyboard modality rather than assuming programmatic focus after pointer activation should paint a focus-visible ring.

## Commands run

All pnpm commands use `pnpm dlx pnpm@11.19.0` to retain the pinned pnpm release. Existing installed frozen graph remains unchanged; no manifest/lockfile changes.

| Command                                                            | Result                                    |
| ------------------------------------------------------------------ | ----------------------------------------- |
| `pnpm ... test:run src/app/components/InlineQuranReading.test.tsx` | Exit 0; 5 tests passed, 1 file, 4.98s     |
| New cases on isolated development preview                          | 4 passed after metadata correction, 42.9s |
| `pnpm ... exec tsc --noEmit -p tsconfig.e2e.json`                  | Exit 0                                    |
| Feature Prettier check                                             | Exit 0                                    |
| `pnpm ... lint`                                                    | Pending final collection                  |
| Fresh production Chromium/Firefox zoom and touch suites            | In progress; final outcome to be recorded |
| Production bundle budget and CSS utility check                     | Pending fresh production snapshot         |
| `git diff --check`                                                 | Exit 0 at current checkpoint              |

Prior 93 reader unit cases from Phase 4B cover unchanged reader logic; no new success for those cases is asserted on this follow-up. Whole-repository quality/Pages and complete exact-commit CI remain required on the coordinator's assembled candidate. The inherited untracked registry formatting was previously reported and resolved centrally; it is preserved untouched in this worktree. No successful full-check receipt is claimed or fabricated here.

## Visual/manual evidence

Before captures and analysis are in [zoom-review/REVIEW.md](zoom-review/REVIEW.md). [Final production evidence](zoom-evidence/README.md) records the ordinary 390px zoom header reducing from 104px to 77.6px in both locales, and the Arabic 320px/200% sample reducing from 194px to 148.4px. English 320px/200% naturally wraps to 189.6px; its complete surah name and page remain visible. Reading widths are 294px at 390px and 224px at 320px, gaining 16px. Landscape/desktop headers retain 56px. No document overflow appeared in the seven captured scenarios. Final captures/measurements, rather than a hard fixed-height requirement, govern the report. No Quran text or source font was altered for the screenshots.

## Documentation updated

ZOOM_BRIEF, this report, zoom review/evidence and ZOOM_INTEGRATION. Coordinator receives the exact new CSS mapping and central domain-document wording; reserved shared documents were not edited.

## Decisions recorded

The owner separately approved the reviewed zoom improvements. Preserve original-page side-arrow navigation and text clearance, rather than move arrows over scripture or introduce another footer. Keep existing Page view wording and recover space through layout, not smaller religious text. Juz is secondary visual context but remains in accessible DOM. Phase 5D remains held.

## Known limitations or remaining risks

WebKit is unavailable on this host because of missing system libraries, as recorded in 4B; Chromium/Firefox results are the available engine evidence. Physical pinch/touch, native OEM safe areas and human assistive-technology acceptance remain separate. Narrowing gutters yields a deliberate modest width gain while preserving safe 44px targets. Very large text still naturally requires scrolling; no reading content is truncated.

## Out-of-scope findings

No new religious interpretation, copy, content review, counting behavior, persistence migration, achievement event, audio mapping, shared component/API, route or release change. Inherited untracked work remains preserved.

## Recommended next step

Review bilingual screenshots and exact final results, integrate this separate zoom commit with the coordinator's CSS mapping, and verify the assembled candidate. Do not activate Phase 5D or deploy through this handoff.

## Later owner feedback and candidate boundary

While verification ran, the owner supplied the current phone screenshot and asked for further improvement to symmetry, space, usability, accessibility and visual appeal, suggesting removing side arrows. [MOBILE_EXPANDED_REDESIGN.md](MOBILE_EXPANDED_REDESIGN.md) recommends removing the arrows and gutters together, a centered header with equal edge groups, and explicit on-demand page/size controls. That design is **not implemented by this CSS candidate**. Replacing navigation safely needs coordinator-owned shared header/tools work; do not hide the only pointer page actions through CSS or treat these candidate tests as evidence for unimplemented navigation.

This candidate and its evidence stay isolated as a reviewable checkpoint. Phase 5D is unstarted; no push/deployment. Original source/reading behavior remains tested. Revised-design implementation requires its own bounded shared ownership and acceptance evidence.

Final distinct coverage after targeted reruns: **30 successful cases** across Chromium and Firefox. The initial whole run was not all-green: 26 passed / 4 test-setup failures; both final four-case reruns passed. Exact stats and input hashes are in [verification-summary.json](zoom-evidence/verification-summary.json). No runtime source edits occurred after the production build.
