# Production bundle headroom — 14 December 2026

## Objective

Ship the accepted Phase 8 release with enough room under the existing 13 MiB ceiling and verify its production identity and smoke checks.

## Change and rationale

The production build of 9f629dbc exceeded its ceiling by 477 bytes. The existing string-compaction plugin now also measures fragment sharing after multibyte encoding. This reuses exact repeated substrings across encoded passages. Selection retains the existing minimum raw-byte saving and gzip constraints. Entry chunks continue to exclude multibyte decoding. Runtime source data, public asset URLs and budget ceilings retain their contracts.

## Verification

The initial build totals 13,591,846 bytes, leaving 39,642 bytes below 13 MiB. Home startup totals 575,478 gzip bytes and passes all budget checks. Seventeen compaction tests pass, including a new exact round-trip regression covering Arabic diacritics, emoji surrogate pairs and distinct passage suffixes. The tracked pre-push hook and hosted Quality still have to verify the final commit. The deployment workflow checks production build budgets, verifies an artifact in Chromium, publishes, then verifies HTTP identity and the live Arabic/English browser smoke suite.

## Release acceptance

The owner authorizes repair, deployment and verification. The final handoff records the hosted production build measurements, deployment SHA and production smoke verdict.

## Hosted browser follow-up

The first headroom commit passed non-browser gates and fifteen browser shards. WebKit exposed a delayed audio-options focus restoration overriding a reader's newly focused text. Both restoration paths now act only when focus is on the body or a disconnected element. The existing exact-file timing focus regression and queue recovery each passed three consecutive WebKit runs (six passed). The diagnostic assertion now reports the active element on failure. The bilingual release notes and archive were refreshed for the user-visible fix. Production verification remains required after the new full Quality verdict.
