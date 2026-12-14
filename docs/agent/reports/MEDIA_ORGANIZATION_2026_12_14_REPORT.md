# Phase Report — Media organization

## Objective

Apply the owner-approved catalogue, naming, immutability, shared-use, lifecycle and validation recommendations in sequence, preserving the owner's no-media-download instruction.

## Scope completed

Created an isolated current-main checkout at `C:/Users/AhmedMahdy/.codex/worktrees/media-organization-20261214/Azkarapp`, branch `codex/media-organization-20261214`, base `79213fb1`. The catalogue records 3,164 immutable identities, 4,678 locations and 3,949 distinct uses after deduplicating ten identical audit rows. Source/review and rights pointers, six source-backed Quran recording sets and exact timing associations are retained. The local UX candidate's extra asset registrations are identified as audit inputs, with current-main recording coverage checked separately.

Executed 1,444 bounded R2 copies into canonical audio, images and data prefixes. R2 enforced complete SHA-256 during each write. Source ETags, sizes and MIME were pinned, source metadata preserved, existing conflicting destinations refused and successful retries reused by checksum. Durable receipts are in `docs/media/migration-2026-12-14.json`. The refreshed inventory has 4,555 objects. All 3,111 original object keys retained their original size and ETag. Four incompletely verified recordings remain held; 773 external delivery references remain with their current owners. Retained metadata covers 740 other objects with unresolved consumer or archive ownership.

Applied the exact Android-origin CORS change through the Cloudflare API. The existing rule gained allowed header Range. Other origins, methods, exposed headers and age values were preserved. OPTIONS now returns 204 for Android Range, a HEAD Range request returns 206, web Range preflight returns 204 and Android PUT preflight remains 403. Verification used no media response bodies.

The temporary authenticated Worker accepted only a fixed copy-job allowlist and streamed bytes within Cloudflare. It was removed and its absence confirmed by API 404. The ignored local authentication token was removed. The first batch created thirteen provisional image copies under data/instruction-image. Their correct images/learning replacements were verified, then only those thirteen task-owned provisional copies were removed after checking their job metadata and absence from the original inventory. No original media was removed. An early transient HTML error was retained in the journal; the corrected final plan completed without failures.

## Files changed

- `docs/media/catalogue.json`, `docs/media/migration-2026-12-14.json`, `docs/media/README.md` hold ownership, canonical locations, lifecycle, retained inventory, receipts and authoring instructions.
- `scripts/media-catalogue.mjs` and tests implement validation, deterministic import, current audio coverage, registration and bounded copy-plan generation.
- `cloudflare/media-copy.mjs` and its tests implement pinned, immutable copies within R2.
- `scripts/run-media-copies.mjs` and tests implement bounded execution, retries and a plan-bound journal.
- `scripts/media-cors.mjs` and tests preserve the existing policy while adding Android Range.
- `scripts/upload-opendua-audio.mjs` and tests require naming, format and source/rights metadata for new canonical audio publications.
- `package.json` exposes media commands, and `scripts/run-checks.mjs` includes the media catalogue in the normal quality gate.
- `docs/audio/r2-cors.json` matches the observed applied policy. Phase brief, decision log and agent index record authority and scope.

## Components added or modified

Authoring tooling and the temporary copy helper. Existing app manifests and UI components keep their established delivery paths. The catalogue stays outside app installation assets.

## User-visible changes

Android-origin Range requests are now allowed by the audio bucket policy. Public app URLs continue to resolve through their established owners. Canonical copied locations are available for future registrations and a tested future URL cutover.

## Accessibility work

This phase changes no visual or interaction semantics. Existing assistive-technology acceptance remains with the final integration candidate.

## Tests added or updated

Focused tests cover shared-use preservation, URL/source/destination conflicts, immutable naming, WAV format, orphan timing references, source ETag guards, checksum-verified destination reuse, interrupted and concurrent copies, journal resume and changed-plan behavior, registration receipts, CORS preservation and existing upload compatibility. Existing native-store tests verify checksum storage and legacy-copy preservation.

## Commands run

| Command or verification                                    | Result                                                                                                                                                                                               |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --offline --frozen-lockfile`                 | Passed, 749 packages reused, zero packages downloaded.                                                                                                                                               |
| Focused seven-file Vitest run                              | 47 tests passed.                                                                                                                                                                                     |
| Focused ESLint across changed scripts/helper               | Passed.                                                                                                                                                                                              |
| Prettier check across changed implementation and catalogue | Passed at the recorded checkpoint; final documentation recheck follows.                                                                                                                              |
| `node scripts/media-catalogue.mjs check`                   | Passed, 3,164 assets, 4,678 locations, 3,949 uses, 1,076 devotional/Mushaf registrations and 42 Hadith lessons.                                                                                      |
| Final-plan R2 copy journal                                 | 1,444/1,444 verified completions, zero final-plan failures.                                                                                                                                          |
| Before/after object inventory                              | All 3,111 original object keys, sizes and ETags preserved; 4,555 total after organization.                                                                                                           |
| Helper cleanup                                             | Worker API returns 404; private token removed.                                                                                                                                                       |
| `pnpm check --serial`                                      | Unit stage finished with 4,291 passes and one existing English source-edition 45-second timeout. Remaining stages interrupted for Phase 8 combined-gate ownership. No full pass or reusable receipt. |
| `pnpm build:pages`                                         | Passed, including bundle and CSS checks. Log `output/media-organization/build-pages.log`.                                                                                                            |
| `pnpm typecheck`                                           | Passed. Log `output/media-organization/typecheck.log`.                                                                                                                                               |

The timed-out English source-edition case passed unchanged in isolation in 3.97 seconds. Its focused reproduction selected one test and left nine unselected tests skipped through the CLI filter. Log output/media-organization/source-english-isolated.log. Full unit coverage is not claimed as passing. The serial run began before the final metadata refinements, so Phase 8 owns exact-candidate validation.

## Visual/manual evidence

No interface redesign requires new screenshots. HTTP header captures and inventory/copy evidence are retained under `output/media-organization/`. Durable copy receipts are tracked under docs/media. No media download, range acquisition or external-source intake was performed to this computer during implementation. Cloudflare-internal copy streams perform integrity checks without returning file bodies locally.

## Documentation updated

Authoring README, catalogue, migration receipts, current CORS policy, phase brief, agent index, decision log and this report.

## Decisions recorded

The owner approved applying all recommendations after reviewing the migration plan. The no-media-download instruction remains effective. The authoring catalogue and additive organization precede app URL cutover. Existing canonical category photography, private Quran generation keys and packaged offline delivery are retained. Public Hadith main and local audit data were previously reconciled as equal.

## Known limitations or remaining risks

Four large Al-Baqarah files remain at their old keys with incomplete fresh verification. They can continue through existing app links. Browser/PWA cache storage is URL-based; switching app URLs requires explicit verified old-cache reuse and service-worker/offline upgrade acceptance. Native checksum identity is already covered by existing tests. No runtime URL cutover was performed in this phase.

The full application release remains pending. The existing mandatory Quality workflow runs `pnpm validate:audio`, which downloads every hosted recording. Triggering it conflicts with the owner's current no-download instruction. No CI assertion was weakened, no release workflow dispatched and no push/deployment performed. The Phase 8 integration owner should carry this exact conflict into release planning.

The six Surah image derivatives have current remote fingerprints and code/history consumer evidence. Their original export checksum ledger was unavailable. Media ownership and identity evidence do not grant new source, religious-content or audible alignment approval. Metadata for retained unresolved objects requires future owner/source tracing before any deletion.

## Out-of-scope findings

Independent pending UX, Mushaf, backup and learning worktrees were preserved. Phase 8 owns integration of their final snapshots. This checkout supplies the media-only handoff and existing check logs.

## Recommended next step

Review the final validation results and integrate the media-only patch into the Phase 8 candidate. Preserve the live R2 organization and applied CORS policy. Keep app URL cutover as a tested follow-up after browser offline upgrade compatibility is implemented. Resolve the no-download versus mandatory release-CI conflict before publication.
