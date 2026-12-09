# Phase Report — Approved sharing table, footer and title clearance

## Objective

Implement the owner-approved ivory/emerald concepts locally: compact QR footer spacing, existing symbol-only branding, concise image attribution, measured word-meaning tables and title/ornament clearance. No commit, push or deployment.

## Scope completed

- Both export engines retain final-card-only QR footers, actual QR generation and complete reviewed content.
- Ordinary footer containers are 192px high with 14px vertical padding around the unchanged 164px QR. Paired QR footers retain 216px to accommodate their independent labels. All text lines have 12px clear gaps measured from actual glyph bounds.
- The symbol uses the exact existing app-icon paths without its square background or text, in the card's palette accent, centered between QR and copy.
- Arabic term/definition tables use 28%/72% columns, fine rules, quiet alternating theme surfaces and rounded outer corners. Long definitions retain every character; continuation cards repeat table headings, concise attribution and term context where needed.
- The native semantic ayah preview uses an HTML table with column/row headers and full attribution. Original caption/text payloads retain complete source names and definitions.
- At narrow/enlarged sizes the native preview stacks the term above its definition, preserving complete Arabic words and semantic headers instead of squeezing them into a narrow column.
- Continuous header arches remain above the title buffer instead of cutting a rectangular hole. Title-adjacent stars are removed; compact localized middle-card cues stay inside the reading margins.

## Files changed

This report describes this follow-up within a checkout containing independent changes. It does not attribute the entire repository diff to this phase.

- `src/app/share/shareCardLayout.ts`, `shareCardBrand.ts`, `shareBrandSymbol.ts`, `shareGlossaryTable.ts`, `shareLayout.ts`, `shareCardOrnaments.ts`, `ayahShareCard.ts`, `collectionShareCard.ts`.
- `src/app/components/AyahShareStudio.tsx`, its `ayah-share-studio.css`, `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`.
- Focused tests: `shareGlossaryTable.test.ts`, `shareCardOrnaments.test.ts`, `shareCardBrand.test.ts`, `shareBrandSymbol.test.ts`; browser tests `e2e/sharing-glossary-footer.spec.ts`, `sharing-glossary-collection.spec.ts` and the exact-preview measurement repair in `ayah-image-sharing.spec.ts`.
- Architecture/design/quality guidance, approved phase, decision log, index and this report/evidence gallery.

## Components added or modified

Shared canvas glossary measurement/painting, exact logo-symbol painting, existing canvas footer and decorative frame, both existing export engines and the ayah studio's semantic text preview. No runtime dependency or persisted schema change.

## User-visible changes

Less footer padding, separated supporting text, theme-adapted symbol-only branding, clear two-column meanings, shorter image-only source attribution and titles clear of ornamental curves. The app/passage QR area remains only on the final generated card, including single-card shares.

## Accessibility work

Native semantic table headers, unchanged full text/captions, stable reading margins and minimum type, theme-aware table contrast, keyboard-accessible existing studio controls and enlarged-text recovery. Browser geometry/axe and export decoding are automated evidence; physical camera, messaging-app recompression and assistive-technology acceptance remain separate.

## Tests added or updated

Exact logo-path parity, byte-preserving glossary pagination/combining marks, repeated headings/term context, all four ayah formats, collection glossary continuity, continuous arch clearance and reduced ordinary footer padding. Browser instrumentation binds measured ink to the exact displayed Blob URL so cancelled/superseded renders cannot pollute assertions. Tests retain their layout assertions.

## Commands run

| Command                                                | Result                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused sharing Vitest suite                           | PASS: 274 tests in 26 files (`output/sharing-table-acceptance-units.log`).                                                                                                                                                                                                                                                                                                                                                               |
| `pnpm typecheck`                                       | Passed after correcting the new numeric width parameter; earlier concurrent Khatmah header typing mismatch is recorded in the initial log.                                                                                                                                                                                                                                                                                               |
| `pnpm typecheck:e2e`                                   | PASS after explicit missing-measurement guards (`output/sharing-table-e2e-types-final.log`).                                                                                                                                                                                                                                                                                                                                             |
| Focused ESLint                                         | PASS, zero warnings (`output/sharing-table-lint-final.log`).                                                                                                                                                                                                                                                                                                                                                                             |
| Chromium glossary/footer browser checks                | 2 passed; 12 language/palette/format combinations exported.                                                                                                                                                                                                                                                                                                                                                                              |
| Cross-engine browser checks                            | PASS: 15/15 across Chromium, Firefox and WebKit (`output/sharing-table-verified-browser.log`).                                                                                                                                                                                                                                                                                                                                           |
| QR decoding of saved PNG / 360px PNG / JPEG quality 75 | 705/708 checks pass across 177 exports: all originals, 360px PNGs and 720px JPEG quality 75 pass; the 3 failures are paired-QR 360px JPEG quality 75. See qr-validation.json.                                                                                                                                                                                                                                                            |
| `pnpm check`                                           | FAIL on its earlier changing snapshot: browser-test typing and two new QR-fixture assertions were corrected and pass targeted reruns; two Mushaf-cache timeouts, one completion-sharing timeout, 19 unrelated formatting files and bundle budgets also failed. App typing, build, lint, source/timing/motion validators and CSS checks passed. Completion sharing subsequently passes its focused rerun. Full gate is not claimed green. |
| `pnpm build:pages`                                     | Production build/PWA generation succeeded; budget check FAILED: output 12,703,065 > 12,582,912 bytes; initial route gzip 201,521 vs baseline 197,465; Home startup gzip 554,395 vs 538,204. Budgets and baselines unchanged.                                                                                                                                                                                                             |
| Completion sharing / ayah studio recheck               | PASS: 30/30, two files (`output/sharing-table-completion-recheck.log`).                                                                                                                                                                                                                                                                                                                                                                  |
| Scoped formatting                                      | PASS for all sharing implementation/tests in `output/sharing-table-format-final.log`; latest documentation/preview formatting checked separately.                                                                                                                                                                                                                                                                                        |

## Visual/manual evidence

Actual PNG exports, captured native studios and measured ink are in [the evidence gallery](../evidence/sharing-table-2026-12-06/README.md). No generated concept pixels or QR codes are application assets. Captures are from isolated built application previews.

## Documentation updated

`docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/DECISION_LOG.md`, the approved sharing phase and evidence/report links in `docs/agent/INDEX.md`.

## Decisions recorded

Owner concept approval, reduced ordinary footer padding, exact symbol-only branding, concise image-only attribution, source-preserving tables, continuous title clearance and continued no-push authority.

## Known limitations or remaining risks

The complete checkout is not release-ready: its full quality/build budgets remain failed. Independent pending changes were preserved, budgets were not raised and tests were not disabled. Do not interpret passing feature checks as a clean release gate. Real-device QR and assistive-technology acceptance remain independent. Formats that cannot retain complete content at the established minimum reading sizes remain unavailable rather than clipping or shrinking text.

QR decoding identifies a concrete delivery limit: original exports and 360px PNGs decode correctly, while the paired QR footer can lose one or both codes at 360px JPEG quality 75. The larger passage code repairs the 360px PNG failure without enlarging the ordinary footer. Preserve original-resolution images when sharing; no camera guarantee is inferred from a software decoder.

Earlier failed browser attempts remain in the output logs: cancelled-render instrumentation was replaced with exact-Blob measurement, compact English continuation labels and mixed Arabic/Latin footer runs were corrected, Quran overhanging ink is now included in wrapping/optical centering, and overloaded parallel navigation timeouts were rerun with a single worker and unchanged assertions/deadlines. Narrow semantic-table preview rows stack term/definition without splitting Arabic terms into characters.

## Out-of-scope findings

Independent pending reader, audio, learning, Home, Qibla and tooling work is preserved. No source corpus, religious wording, synchronization boundary, deployment configuration or release notes are changed by this follow-up.

## Recommended next step

Review the actual-app evidence; retain the local publication hold. Resolve any independent full-check failures in their owning scopes before release approval.

## Subsequent identity review

The owner approves adding a small centered native Arabic `وَذَكِّرْ` wordmark below the crescent/star, as one compact theme-adapted group. The shared footer now paints it at 26px (smaller than the 30px download headline), optically centered under the symbol with at least 8px clear space. The group remains inside the existing footer height and independent QR/copy columns. This supersedes symbol-only branding. Targeted geometry tests pass (22/22); the complete focused sharing suite passes 275/275 in 27 files. All 14 Chromium/Firefox identity/table cases pass; WebKit interaction/capture timeouts remain a known verification limitation. No commit or push.

Identity-follow-up validation: `pnpm typecheck:e2e`, scoped ESLint and scoped Prettier pass. `pnpm typecheck` reports two independent `HizbInfo.number` errors in `src/app/components/MushafJuzIndex.tsx` (lines 101 and 107); no sharing typing error is reported. That file is outside this phase and is preserved. The full merge gate remains failed as documented above; passing feature evidence is not release approval.

The preceding semantic-preview reflow/offline follow-up completed 6/7 cases; its last English WebKit case timed out during multi-palette card navigation. The current browser suite splits palette journeys into independent cases while retaining every format, language, enlarged-text, geometry and axe assertion and the existing deadlines.

The identity capture run passed all 14 Chromium/Firefox cases. Three WebKit journeys timed out (including screenshot/font or browser interaction waits); the remaining superseded capture work was cancelled. Its failure evidence is retained in `output/sharing-footer-name-browser.log` and `output/browser-runs/49672-6fc59d3c/`. `e2e/sharing-footer-identity.spec.ts` separately checks the exact displayed export's two native wordmarks, clear separation from promotional copy and footer containment for Arabic/English across all three palettes, without the longer glossary navigation or screenshot journey. The broader tests remain enabled and their assertions/deadlines remain intact.

The focused WebKit journey saved the first Emerald export after its geometry assertions, then its Arabic case timed out on the next Midnight palette button while Playwright waited for the button to become visible/enabled/stable. This is not recorded as a passing WebKit suite. Its artifacts are in `output/browser-runs/40240-ebc7a793/` and the partial checked export is `identity/mobile-webkit-smoke/emerald-ar.png` in the evidence directory. No assertion was removed and no timeout was raised. The remaining engine interaction investigation belongs before release acceptance.

Final focused WebKit result: 0/2 cases completed; both hit the unchanged 90-second deadline. Arabic timed out on the Midnight palette action; English saved Emerald and Midnight exports with passing geometry, then timed out during preview image decoding. The partial exports are retained as diagnostic evidence, not suite acceptance. Latest browser-test typing, scoped lint, implementation/test/documentation formatting and `git diff --check` pass. This completes the approved local implementation and screenshot handoff with the remaining WebKit and whole-checkout gate limitations explicitly open. No commit, push or deployment was performed.
