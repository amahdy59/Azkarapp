# Quran Foundation Tajweed operations — 4 December 2026

**Publication is held by the owner.** This runbook is preparation, not authorization to commit, push, provision remote storage, set deployed secrets, dispatch a workflow, upload content or deploy a Worker/site. Local authenticated reads and private verification output are authorized. No production client secret, OAuth token, private signing key or raw snapshot belongs in git, logs, Vite variables, public resources or screenshots.

## Source and delivery contract

Local readiness follow-up (5 December): ordinary production hides the full-page colour switch unless `VITE_TAJWEED_PAGES_ENABLED=true` is explicitly configured. Keep it unset through provisioning/bootstrap; enable it only after signed descriptor/page/font/CORS/correction/outage checks pass from the app origin. Development, authenticated source review and isolated browser fixtures retain access. This is separate from `QF_CONTENT_SYNC_ENABLED`, which controls the backend job. Tafsir and accepted word study remain independently available. No live configuration changes under the publication hold.

Use production Content Sync with the canonical filter `mushafs:4,19;quran_core:1` and `content.sync.read`. [First-party client flow](https://api-docs.quran.foundation/docs/tutorials/content-sync/client-flow/) defines exact returned pagination, resource creation/invalidation/deletion, complete row replacement and final-only checkpoints. [Developer Terms](https://api-docs.quran.foundation/legal/developer-terms/) require ongoing sync at least every seven days when connectivity permits, prompt recovery and source attribution. Previously synced content remains readable through outages. Documented fonts can be cached in an attributed integrated app for an active developer account; do not expose standalone font packages or public source datasets. No QUL licence assumption is used.

The app gateway serves one current signed descriptor or one selected page from a private generation. Original fonts come directly from the documented QF CDN and are hash checked before use. Source snapshots/checkpoints/font metadata are private backend material. A separate ECDSA P-256 manifest key binds backend updates to the app's pinned public key; OAuth credentials are not signing keys. The private signing key is currently only in ignored local configuration. The public CI fixture key has no authority in production builds.

## Local commands

Use the repository's Node 24 and pinned pnpm. These commands make authenticated **read-only** QF requests and write only ignored local output:

```powershell
node --env-file=.env.local scripts/tajweed-rendering/refresh-content-sync.mjs
node --env-file=.env.local scripts/tajweed-rendering/maintain-private-content.mjs
node --env-file=.env.local scripts/tajweed-rendering/project-synced-pages.mjs
```

`refresh-content-sync` owns a private atomic local checkpoint. `maintain-private-content` verifies the same complete sync/projection/signing path without uploading. `project-synced-pages` stages immutable local generation pages before replacing the loopback app gateway pointer. No scripture projection is copied to `public/` or committed.

Font metadata is reproducible with the existing private FontTools environment and exact original files:

```powershell
python scripts/tajweed-rendering/audit-synced-fonts.py
python scripts/tajweed-rendering/build-font-metadata.py
python scripts/tajweed-rendering/audit-filter-contrast.py
```

The metadata bytes must match the reviewed digest in `QF_V4_FONT_METADATA_2026_12_04.json`. A new source font identity requires renewed original-byte/cmap/metrics/palette evidence and a reviewed metadata digest. Never silently generate a matching digest to accept unknown input. Future source corrections outside verified glyph/edition coverage produce a signed unavailable renderer rather than displaying an older edition as current. V2 and independent Tafsir/study remain available.

## Prepared deployment steps — execute only after explicit approval

1. Complete the intact local gates, source evidence and exact-commit CI. Rewrite release notes for the actual deployment range at publication time; no stale-release exception is implied.
2. Provision the dedicated `azkar-quran-content` R2 bucket with **no r2.dev URL and no public custom domain**. The prepared Worker binding is `QURAN_CONTENT`. Do not reuse the public audio bucket or its broad upload keys. Use a bucket-scoped R2 key for this private bucket.
3. Put the exact verified `private-font-metadata.json` into `quran-v4/private-font-metadata.json` through authenticated private storage. Do not publish it as a dataset or app download. Verify its digest against the repository observation. Do not upload source fonts or modified-font experiments.
4. Configure protected GitHub secrets `QF_CLIENT_ID`, `QF_CLIENT_SECRET`, `QF_MANIFEST_SIGNING_KEY_B64`, `QF_R2_ACCESS_KEY_ID`, `QF_R2_SECRET_ACCESS_KEY`, `QF_R2_ENDPOINT`. Preserve the existing signing key whose public half is pinned in the application; never generate a replacement during a maintenance run. Verify private-bucket restriction and environment matching without printing values.
5. Deploy the existing Worker with the new private binding after exact-commit quality succeeds. No OAuth or private signing secret is required by the read-only Worker gateway. Existing database/device/presence routes and cron remain unchanged.
6. Explicitly approve the private initial bootstrap and set repository variable `QF_CONTENT_SYNC_ENABLED=true`. The prepared `Refresh private Quran content` workflow performs a daily refresh at 03:37 UTC. It is off by default and has not been dispatched. Its concurrency group serializes refreshes. A failed job is an operational incident to investigate promptly; do not leave a seven-day obligation dependent on an unmonitored failure.
7. Bootstrap uses Content Sync snapshots, publishes all private generation objects, atomically replaces the signed app pointer, removes obsolete-generation rows through a retry journal, then persists the private final checkpoint. Partial transfer never activates. Withdrawal becomes visible before private cleanup/checkpoint completion. A failed cleanup remains journaled for the next run.
8. Verify from the actual production app origin: descriptor signature, one page hash, source font hash, CORS, retained V2 fallback, online correction, resource outage/reload and explicit removal. Confirm `Quality / verify`, Pages build/deploy and production smoke for the same SHA. Keep source/account/physical-device acceptance separate from engineering checks.

The `--publish-private` command requires `QF_PUBLISH_APPROVED=true`; the current chat has not set it or invoked the publishing path. The workflow, local code, public verification key and binding alone do not establish a deployed sync service.

## Removal and key rotation

The app's Remove action clears only `azkar-tajweed-pages-v1`; mutation generations reject stale other-tab writes. Signed source withdrawal and authorization loss remove or hide the optional edition. The server cleanup journal removes obsolete page generations; private checkpoints are never part of the app response. If developer access ends, stop the job and arrange removal of all provider copies, including private research/server material and device invalidation, according to the provider's terms.

Signing-key rotation requires a planned app trust-key update and continuity review. Never expose or paste the key in chat. Keep the synthetic test private key clearly public/test-only and excluded from production trust. OAuth client-secret rotation is independent and belongs in protected server/workflow secret configuration after approval.

## Incremental row envelope compatibility — 2026-12-12

Production incremental Quran core verse and word payloads omit the snapshot-only row discriminator. The importer obtains a missing record_type from the validated mutation envelope, verifies its numeric row ID against record_key, and replaces the complete stored payload. An explicit conflicting type or ID still fails before checkpointing. Existing snapshots and stored rows retain their discriminator. The authenticated dry run applied 36 mutations and projected all 604 pages with the reviewed font metadata. Source row text is preserved. Provider contract reference follows.

https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/resources-sync/
