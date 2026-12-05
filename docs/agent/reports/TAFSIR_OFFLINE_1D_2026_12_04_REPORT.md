## Local integration closure — 4 December 2026

The previously open WebKit disconnected-document check is now verified with an actual stopped test-owned HTTP origin and a service-worker reload. The browser's generic offline emulation was not a reliable substitute in this environment (Playwright upstream issue #42775); the stronger stopped-origin test retains the offline document and verified saved-content assertions. Arabic and English pass in Chromium, Firefox and WebKit: **6 passed**. Separate WebKit corrupt-copy recovery and full-114-surah cancel/resume checks also pass. Logs are retained under `output/tajweed-phase4/tafsir-*-origin-stopped.log`, `tafsir-webkit-corruption.log` and `tafsir-webkit-full-pack.log`.

This closes the recorded feature-specific 1D engineering blocker. The older report below remains a historical checkpoint; its old missing-WebKit/bundle/test counts do not describe the latest checkout. Current whole-checkout release findings, publication hold and screenshot evidence are in [the integrated Phase 5 report](TAFSIR_TAJWEED_INTEGRATION_5_2026_12_04_REPORT.md). Physical-device/assistive-technology or independent scholarly certification is not claimed.

---

# Phase report — Tafsir offline acceptance (1D)

## Objective

Add and verify explicit offline management for the approved concise Tafsir while preserving existing Quran pages, bookmarks, reading position, progress, audio and optional account synchronization.

## Scope completed

- Separate `azkar-tafsir-resources-v1` IndexedDB storage owns only verified Tafsir manifests/chapters and one small control record. No application/account schema or other cache is migrated or cleared.
- Explicit current-surah and full-114-surah saving, verified readiness/counts, bounded progress, cancel/resume, update and confirmed removal. Opening an ayah requests one chapter; full download requires an explicit action. Closing the panel interrupts its transfer; verified partial chapters can be resumed.
- Stored manifests must match application-approved hashes. Each saved chapter is rechecked before offline display; corrupt or untrusted data is unavailable. Validated visit-only reading stays available under denial/quota without a false saved claim. Corrupt records remain explicitly removable.
- Updates stage all previously saved chapters, retain the previous active edition on interruption, then atomically change the active pointer. Persistent mutation generations reject stale writes/activation after cancellation, removal and other-tab changes; concurrent saved-set changes abort an older update rather than lose a new chapter.
- Added read-only HTTPS localhost CORS delivery for the existing Android host, preserving the original bucket rules. HTTP/checksum evidence is recorded without claiming physical-device acceptance. Unknown saved editions are withheld and cannot be downgraded by an older app; cancellation also clears inactive staged rows.
- Fixed nested confirmation ownership and English enlarged-text wrapping. Reused protected native primitives, retained focus, bounded scrolling and hit-testing rather than raising a global z-index.

## Files changed

- `src/app/content/tafsirStore.ts`, `tafsirOffline.ts`, `tafsirOffline.test.ts` — resource transaction, lifecycle and orchestration.
- `src/app/content/tafsir.ts`, `tafsirAnchor.ts`, source packer/trust-history record — preserved approved older manifests and exact byte decoding.
- `src/app/hooks/useTafsir.ts`, `src/app/components/AyahTafsir.tsx`, `src/app/i18n/tafsir.ts` — offline state/controls and localized recovery.
- `src/app/components/ConfirmDialog.tsx` — optional owning portal container, bounded single-column tracks and enlarged-word wrapping; existing callers retain their default portal behavior.
- `e2e/tafsir-storage.spec.ts`, `tafsir-offline.spec.ts`, `tafsir-overlay-geometry.spec.ts`; scoped unit/source/local-middleware regressions and existing ayah/sharing selectors.
- This report, source/phase contracts, evidence gallery and architecture/quality/authoring/index records.

## Components added or modified

Extended AyahTafsir/useTafsir and existing ConfirmDialog. Reused Button and DownloadProgress. Storage/network remain in resource services/hooks, not reusable presentation. No runtime dependency.

## User-visible changes

Save this surah or the complete Tafsir, continue after an interrupted download, read saved content after reload without a connection, and remove only Tafsir downloads. Source/version remains explicit. New approved editions replace saved content only after verification; existing Quran copy/share/bookmarks remain independent.

## Accessibility work

Keyboard focus survives guarded busy controls and returns from nested confirmation to Remove, then to the original ayah opener. Pointer hit-tests cover the confirmation's two actions above the sheet scrim. Opaque protected surfaces, semantic themes, native scroll, 44px targets, Arabic/English, text enlargement and reduced-motion controls are preserved. Progress/readiness/errors are announced locally. Automated axe/geometry checks do not establish complete WCAG or physical-device/AT acceptance.

## Tests added or updated

- Full digital-source equality and negative parsing/integrity tests.
- Offline orchestration tests: fresh-reader offline load, corrupted bytes, interrupted atomic update, deletion during a pending transfer, quota/denial and forged/withdrawn manifests.
- Exact production adapter transpiled into real Chromium/Firefox/WebKit: reload persistence, multi-tab mutation generations, incomplete staging, atomic activation, concurrent additions and pre-aborted writes. No fake IndexedDB dependency or weakened production trust anchor.
- Actual app: bilingual save/reload/remove with disconnected browser, denied/quota storage, corruption/retry/repair, cancel after two verified chapters then resume all 114, source-reading/navigation/bookmark/sharing regressions.
- Four viewports across both languages and eight theme/material/accessibility combinations: confirmation geometry, opacity, 44px actions, hit-testing and focus recovery. 320px/200% is included.

## Commands run

| Check                                                                                                                                                                 | Exact result                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused current application/source tests (AyahInteractionSheet, AyahShareStudio, ayahShareCard, tafsir including canonical navigation, tafsirOffline, source tooling) | **43 passed / 6 files**; includes the two source-tooling cases below. The requested nonexistent standalone ayahNavigation.test.ts filter matched no extra file; canonical navigation is covered in tafsir.test.ts and browser cases. `output/tafsir-current-unit.log`.                                                                            |
| Source fidelity tooling                                                                                                                                               | **2 passed / 1 file**, all 114 archived/projected chapter strings and negative parsing cases; `output/tafsir-current-source-test.log`.                                                                                                                                                                                                            |
| Scoped formatting                                                                                                                                                     | All 33 existing feature/report files pass Prettier; `output/tafsir-current-format.log`.                                                                                                                                                                                                                                                           |
| Current TypeScript and repository ESLint                                                                                                                              | Both commands exit **0**; `output/tafsir-current-typecheck.log`, `output/tafsir-current-lint.log`.                                                                                                                                                                                                                                                |
| Combined source/sharing/interaction/offline/browser run before the last action-row refinement                                                                         | **101 passed, 1 failed, 14 not run**. The failure is WebKit’s fully disconnected document reload (`WebKit encountered an internal error`), before Tafsir assertions. Chromium/Firefox bilingual disconnected reload/removal pass. `output/tafsir-acceptance-final-browser.log` and JSON/trace directory `output/tafsir-acceptance-final/`.        |
| WebKit native-reload diagnostic                                                                                                                                       | **1 failed, 1 not run**: calling actual `location.reload()` also fails to produce a new document time origin offline. No catch-and-ignore or skipped assertion was retained; production tests keep the real reload assertion. `output/tafsir-webkit-reload-browser.log`. This is an unresolved acceptance issue, not a proven engine-only defect. |
| Final horizontal-action/sharing/geometry regressions                                                                                                                  | **28 passed**, no retries/skips: six source UI/navigation cases and six sharing cases across Chromium/Firefox/WebKit, plus 16 geometry cases exercising 64 theme/viewport combinations. `output/ayah-actions-final-browser.log`, JSON `output/ayah-actions-final/browser.json`.                                                                   |
| Follow-up WebKit storage/scroll checks                                                                                                                                | **11 passed**, no retries/skips: 4 scroll-access, 4 offline-management cases and 3 real IndexedDB transaction cases. This targeted command selects the remaining cases; it does not replace or waive the failed disconnected reload. `output/tafsir-webkit-remaining-browser.log`.                                                                |
| Local resource middleware tooling                                                                                                                                     | **1 passed / 1 file**; strict local resource paths and traversal/source-archive denial remain intact. `output/tafsir-current-middleware-test.log`.                                                                                                                                                                                                |
| `pnpm check` at the integrated feature checkpoint                                                                                                                     | **Failed**: 3 unrelated format files; **12 failed / 3,420 passed** tests across **11 failed / 487 passed** files; total bundle **12,615,291 > 12,582,912** bytes. Typecheck, lint, production build and other integrity stages pass. `output/tafsir-acceptance-final-check.log`.                                                                  |
| `pnpm build:pages` at that checkpoint                                                                                                                                 | Production build succeeds; unchanged total budget fails: **12,612,331 > 12,582,912** bytes. Home startup **537,833 gzip bytes**, 348 precache entries / 7,334.71 KiB. `output/tafsir-acceptance-final-pages.log`.                                                                                                                                 |

The complete gate predates only the final scoped action-row/copy refinement. Current focused tests, typecheck, lint and browser builds verify that refinement; they do not turn the failed repository gate into a passing receipt. No local-gate receipt, coverage waiver, budget increase or deployment is produced.

The 12 independent unit failures cover book references/translations/current readings/content, corrected PDFs (two), citation inventory, learning books/source-note/publication review, Umrah final PDFs and the readerArtworkPart2 isolation registration. Format findings are `docs/agent/evidence/app-review-reliability-2026-12-03/visual-checks.json`, `e2e/worship-instruction-first.spec.ts`, and `scripts/build-corrected-arabic-pdfs.mjs`. They were present in the pre-1C baseline. Their unrelated source/religious evidence was not rewritten.

## Visual/manual evidence

[Actual-app evidence gallery](../evidence/tafsir-1c-1d-2026-12-04/README.md). It distinguishes selected app screenshots from transaction-only browser evidence. Source metadata/hosted-byte verification are under `docs/external-sources/tafsir-muyassar/`. No real-device TalkBack/VoiceOver, native-Android rebuild or independent scholarly certification is claimed.

## Documentation updated

This report, the 1C report, controlled phase briefs, source/update contract, gallery, architecture, content authoring, quality checklist and working index/decision records.

## Decisions recorded

Owner-approved 1B–1D and permitted replacement Tafsir; explicit optional downloads; separate resource identity/storage; trusted history rather than arbitrary remote manifests; no live source mixing, reviewed-text rewriting or bundle-ceiling increase. Application publication belongs to the separate integrated release checkpoint.

## Known limitations or remaining risks

Implementation is present, but full 1D acceptance remains open because WebKit cannot complete the disconnected document reload in this environment. The complete gate also fails the same 12 pre-existing tests, three independent formatting files and unchanged total-output budget. No assertions, coverage limits or bundle ceilings are reduced. Browser/OS storage eviction remains possible; actual saved bytes are revalidated. A future source update needs the documented maintainer review, immutable publication and application trust-anchor release.

## Out-of-scope findings

Independent book/audio/worship work, content certification, physical-device acceptance, Tajweed and integrated phase-5 deployment. No application commit, push, release-note rewrite or deployment is claimed.

## Recommended next step

Resolve the WebKit disconnected reload acceptance issue and coordinated integration blockers before publication. Continue with the separately approved Tajweed source/annotation milestone when requested.
