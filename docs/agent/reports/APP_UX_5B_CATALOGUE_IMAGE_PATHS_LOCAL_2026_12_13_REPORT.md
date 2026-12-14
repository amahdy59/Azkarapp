# Phase Report — Phase 5B logical catalogue and image delivery

## Objective

Resolve the two image-path findings and create a logical media catalogue over existing immutable assets, avoiding the other chats' work. Keep all changes local and leave live CORS unchanged.

## Scope completed

Rechecked project chats, the latest Hadith turn and dirty file lists for the Hadith/Mushaf/5A checkouts. The Hadith chat is active on its reader divider. Its shared components, styles and source files were not edited here. Work remains in codex/ux-5b-media-audit-20261213 at base 66862515 plus this phase's local tooling/evidence.

Tracing WorshipLessonScene, useReaderImage and worshipArtworkUrl corrected the earlier audit finding. The legacy owner-standing and owner-raised-hands images have no mime field; the renderer already uses worshipArtworkUrl with the GitHub learning-assets base. Verified mime-bearing reader images use useReaderImage with the separate R2 base. The prior audit incorrectly classified both legacy stills under R2. No production URL fix or duplicate upload is needed. This report supersedes the two-image ambiguity in the initial inventory report; historical evidence remains intact.

The corrected reconciliation reports 1,489 R2 reference metadata matches with zero missing paths or size mismatches among the enumerated references. The two legacy stills are correctly listed as external GitHub resources. Previous live checks already matched both originals' complete bytes and SHA-256.

Created a logical engineering catalogue of 2,187 expected byte identities, 2,193 existing locations and 2,237 content uses. It groups by SHA-256 while preserving separate uses and URLs, content/variant IDs, language, voice, source registry, rights/source pointers, timing classification, review state, expected MIME/dimensions where available and observed R2 metadata. It rejects conflicting hashes for a URL or sizes for a hash. Unknown rights/review details stay explicitly inherited or unresolved. Existing media locations are retained; the catalogue is not imported by the application.

The generator records 707 local source-file fingerprints and the external Hadith review snapshot identity. The source checkout can continue evolving; catalogue results describe this recorded snapshot. Full-source books and non-enumerated historical/runtime-generated resources remain outside complete coverage. Grouped expected hashes do not establish remote identity or safe deletion.

## Files changed

- scripts/audit-phase5b-media.mjs and its tests: classify image delivery by the actual renderer contract; add language fields and an optional output path so the historical observation is retained.
- scripts/build-logical-media-catalogue.mjs and its tests: conflict-safe logical catalogue and JSON/CSV exports.
- src/app/components/WorshipArtworkDelivery.test.tsx: production-base regression for both legacy images without changing the component.
- e2e/book-artwork-delivery.spec.ts: real image loading and natural dimensions for both legacy stills and one verified blob-backed reader asset.
- docs/agent/evidence/phase5b-media-2026-12-13/media-reconciliation-corrected.json, logical-media-catalogue.json and logical-media-catalogue.csv.
- The scoped phase brief, evidence README and this report.

## Components added or modified

No runtime component changed. Added a component regression test; existing source bytes, visual composition, labels and delivery behavior remain intact.

## User-visible changes

None required after tracing actual image delivery. The corrected catalogue prevents future tooling from reporting or migrating these working images to the wrong host.

## Accessibility work

Existing bilingual image descriptions, source framing and dimensions are preserved. The browser regression checks visible image identity and English alt text; no additional screen-reader or complete accessibility certification is claimed.

## Tests added or updated

The tooling tests cover real legacy and reader manifest delivery, alias grouping, separate review/content uses, missing R2 metadata and conflicting URL/hash or hash/size identities. Component tests assert both legacy images resolve to the original production learning-assets URL without calling the verified reader fetch path. Browser checks load p01/p02 prayer images, then w02's verified hands image. An initial test mistakenly used text-only w01 as its control and failed; it was corrected to w02 without weakening the image assertions.

## Commands run

| Command                                                                                                | Result                                                                                                                             |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| node scripts/audit-phase5b-media.mjs <Hadith-worktree> <corrected-output>                              | 1,489 matching R2 references; zero missing or wrong-sized enumerated paths                                                         |
| node scripts/build-logical-media-catalogue.mjs <Hadith-worktree>                                       | 2,187 assets, 2,193 locations, 2,237 uses and 707 local input fingerprints                                                         |
| Focused pnpm test:run over catalogue/audit/feature mapping and image component/hook/source regressions | 32 tests passed across six files                                                                                                   |
| Scoped ESLint                                                                                          | Passed                                                                                                                             |
| pnpm typecheck:e2e                                                                                     | Passed                                                                                                                             |
| Three-engine image-delivery browser regression                                                         | All three passed in 38 seconds (Chromium, Firefox and mobile WebKit); final log: output/phase5b/artwork-delivery-browser-final.log |

No product code, runtime registry, build configuration, remote service or dependency changed. Focused unit/tooling, real browser, type, lint and format checks are appropriate for this bounded evidence/classification correction. No new full application quality-gate result is claimed.

## Visual/manual evidence

Per-engine browser screenshots show owner-standing and owner-raised-hands at 390px, under test-results/book-artwork-delivery-*/. The existing image dimensions and alt text remain unchanged. Local route requests validate rendering; existing hosted evidence validates the original production bytes. The browser-test build maps both owners to local fixture assets, so the production-host distinction is also asserted by the component/tooling tests.

## Documentation updated

The phase brief records the owner's continuation and the traced correction. This report supersedes the historical path ambiguity. Evidence README describes catalogue generation and limits. Other chats' roadmap/decision documents remain untouched.

## Decisions recorded

Preserve working URLs and objects. Correct the inventory, do not relocate images. Keep the catalogue as a local engineering artifact; preserve private Hadith review status. Do not apply the proposed CORS policy. No commit, push, deployment, upload, copy or deletion was performed.

## Known limitations or remaining risks

Phase 5B playback/listening, full-library remote-byte/decode, native/offline upgrade and source/rights review remain open as previously reported. The CORS preflight issue remains observed and unapplied. The catalogue covers enumerated registries and records inherited rights where no explicit source ID exists; it does not certify licensing, religious content or runtime playback availability. Pending changes in other chats are not integrated.

## Out-of-scope findings

The legacy/private bucket retention questions and full image/asset reachability outside enumerated manifests remain open. Unenumerated objects are not deletion candidates.

## Recommended next step

Review the catalogue and corrected image-delivery evidence. Continue Phase 5B with per-reciter playback/timing and offline-upgrade acceptance, preserving current URLs. Any live CORS correction remains a separately authorized action.
