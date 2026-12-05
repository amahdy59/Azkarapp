# Phase report — Concise Tafsir integration (1C)

## Objective

Implement the owner's approved replacement concise Tafsir in the existing ayah experience, preserving the reviewed Quran renderer and every reading/progress/bookmark/audio boundary. This is local application implementation; application deployment is separate.

## Scope completed

- Selected the official QuranEnc Al-Tafsir Al-Muyassar digital edition, version 1.0.1 dated 9 November 2026, after the owner explicitly requests another clearly permitted source. Recorded the provider's explicit Tafsir copying/republication grant, conditions, source/version information and maintainer update process.
- Acquired and independently re-fetched all 114 chapters / 6,236 ayahs, checking every original response hash, exact source ID/key and projected complete Tafsir/footnote string. Compared six rendered source-page samples; preserved first/last and basmala boundaries without inventing ayah zero.
- Published 114 immutable compressed chapter objects and their pinned manifest through the existing R2 origin. Verified production-origin GET/checksum/MIME/CORS. Compressed chapters total 708,710 bytes and are not added to the app install bundle or service-worker precache.
- Added complete Arabic Tafsir, visible source/version, full publisher detail, footnotes, retry and panel-only previous/next ayah selection. Canonical Quran, bookmark/copy/share selection and the selected ayah title change together. Underlying page/progress/audio stay unchanged.
- Implemented the owner's four side-by-side actions with compact phone labels and descriptive matching accessible names. Tafsir remains reading-only; clipboard/text/image payloads exclude it. No reviewed religious string is abbreviated or rewritten.

## Files changed

- `src/app/content/tafsir.ts`, `tafsirAnchor.ts`, `ayahNavigation.ts` — bounded, pinned resources, exact validation and canonical adjacent-page lookup.
- `src/app/hooks/useTafsir.ts`, `src/app/components/AyahTafsir.tsx`, `AyahInteractionSheet.tsx`, `MushafImmersiveReader.tsx`, `src/app/screens/KhatmahReaderScreen.tsx` — integration and selection ownership.
- `src/app/i18n/tafsir.ts`; compact action copy in `src/app/i18n/ar.ts` and `en.ts`.
- `scripts/prepare-tafsir-resources.mjs`, `verify-tafsir-source.mjs`, `upload-tafsir-resources.mjs`; `scripts/learning-assets-plugin.ts`, `vite.config.ts` for same-origin local resources with unchanged production origin/CSP.
- `docs/external-sources/tafsir-muyassar/` — exact original archives, delivery resources, trust history and source/permission/hosting evidence; source contract and phase/decision/index/architecture/authoring/quality records.

The [1D report](TAFSIR_OFFLINE_1D_2026_12_04_REPORT.md) owns the subsequent resource database, download/update controls and nested-removal correction. Independent book/audio/worship work is preserved.

## Components added or modified

Added AyahTafsir and useTafsir; extended the existing ayah sheet and its two host owners. Reused existing Button, ResponsiveSheet, ConfirmDialog and DownloadProgress. No runtime dependency or alternative overlay system.

## User-visible changes

Click an ayah number or hold its text to read its complete attributed concise Arabic Tafsir. Previous/next changes the sheet's ayah without turning the underlying Mushaf. Source detail is available in either interface language. Existing sharing/copying still excludes Tafsir.

## Accessibility work

Arabic body language/direction remain explicit within either UI language. Controls retain 44px targets, keyboard activation, native focus return, reduced-motion behavior, bounded scrolling and text enlargement. Busy navigation uses guarded `aria-disabled` instead of removing the focused button from keyboard interaction. Targeted status announces loading/selected readiness without making the entire panel live. Short visible action labels remain in their full accessible names; saved state has `aria-pressed`.

## Tests added or updated

Source fidelity/negative importer tests; pinned manifest/chapter integrity, malformed keys, HTTP/size/cancellation rejection and canonical navigation boundary tests. Real browser tests cover both languages, every engine, stable persisted reading state, keyboard/focus/geometry, enlarged text and scoped axe. Existing ayah interaction/sharing tests use the updated descriptive names.

## Commands run

| Command/check                                                    | Result                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/prepare-tafsir-resources.mjs`                      | 114 chapters, 6,236 ayahs, 708,710 compressed chapter bytes.                                                                                                                                                                                                                                                                                                          |
| `node scripts/verify-tafsir-source.mjs`                          | All 114 independent source-response comparisons and six rendered samples pass; current version check passes.                                                                                                                                                                                                                                                          |
| `node scripts/upload-tafsir-resources.mjs --env-file .env.local` | Final verification includes both production origins and the Android HTTPS localhost origin; credentials are never printed or committed. An initial localhost CORS check failed; local resources now use the existing same-origin middleware rather than broadening development origins. A separately recorded read-only HTTPS localhost rule repairs native delivery. |
| Focused source/service/sheet unit run                            | Initial 14 tests passed. Final combined results are recorded in the 1D report.                                                                                                                                                                                                                                                                                        |
| `e2e/tafsir.spec.ts` plus real storage-boundary cases            | 15 passed across Chromium/Firefox/WebKit; six are bilingual Tafsir UI cases and nine are the subsequent real IDB cases. Final regression results follow in the 1D report.                                                                                                                                                                                             |
| TypeScript and scoped lint                                       | Passed at the integration checkpoint; final whole-checkout results follow in the 1D report.                                                                                                                                                                                                                                                                           |

Exact initial/final logs are under ignored `output/tafsir-1c*` and `output/tafsir-1d*`. No historical result is presented as a passing final release gate.

## Visual/manual evidence

[Actual-app Tafsir/compact-action gallery](../evidence/tafsir-1c-1d-2026-12-04/README.md) includes desktop, tablet/phone, Arabic/English and 320px/200% checks. Local browser resources are the exact checksum-bound authoring bytes; separate live R2 verification is in the source evidence directory. No physical-device, human screen-reader or independent scholarly certification is claimed.

## Documentation updated

New source contract, source/permission/fidelity/hosting records, phase briefs, this report and gallery; architecture, authoring, quality and working index/decisions identify the new source/resource boundaries. Historical Al-Mukhtasar discovery is unchanged and does not receive inferred clearance.

## Decisions recorded

The owner approves 1B–1D, selects a permitted replacement and requests compact single-line action labels. Application/source versions are separate, older anchors remain trusted until expressly withdrawn, and R2 is optional delivery rather than an application state store. No content interpretation, source shortening, API fallback, dependency, budget increase or source notification is introduced.

## Known limitations or remaining risks

Whole-checkout acceptance remains blocked by independent book/PDF/source evidence, formatting/test-isolation and bundle-budget findings. Final exact results are in the 1D report. QuranEnc's Arabic API catalogue omission requires the documented explicit maintainer update process; no automatic correction feed is invented. Current digital source fidelity is verified, not complete printed-edition or scholarly acceptance.

## Out-of-scope findings

Tajweed annotation/rendering, other content, native-device certification and integrated release phase 5 remain separate. No application commit/push/deployment was performed; only the approved optional immutable source resources were published.

## Recommended next step

The 1D implementation is present; resolve its WebKit disconnected-reload acceptance failure and the coordinated whole-checkout blockers before an integrated release. Tajweed remains the next feature milestone after this Tafsir batch.
