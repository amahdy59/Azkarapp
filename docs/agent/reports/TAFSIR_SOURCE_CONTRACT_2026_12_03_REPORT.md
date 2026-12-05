# Phase report — Tafsir source and resource contract (1A)

## Objective

Complete the owner's approved Phase 1A source/resource investigation before application integration. The source and engineering contract are documented, with bounded evidence. Exact-edition clearance and full upstream validation remain open gates; no production resource is certified or published.

## Scope completed

- Identified the QuranEnc `arabic_mokhtasar` candidate, named issuer and HTML-displayed V1.0.0/date.
- Confirmed that live API catalogues omit the resource while direct content endpoints work. An automatic catalogue-based updater is therefore not established.
- Read all 604 local Mushaf files and checked the complete set of 6,236 unique verse keys against the 114 chapter counts.
- Checked nine upstream ayah samples, the seven-entry Al-Fatihah response, two endpoint-parity comparisons and two invalid requests.
- Defined proposed source/manifest/entry fields, unchanged text/nullable footnotes, requested-key validation, safe rendering, delivery choices, trust, offline activation, interruption/removal and reviewed update behavior.
- Preserved exact raw-response hashes and bounded reproducible diagnostic instructions without placing religious source content in a deployed directory.

## Files changed

- `docs/agent/phases/TAFSIR_SOURCE_CONTRACT_2026_12_03.md` — approved scope and acceptance.
- `docs/external-sources/TAFSIR_MUKHTASAR_RESOURCE_CONTRACT_2026_12_03.md` — source, rights, data and offline contract.
- `docs/external-sources/tafsir-mukhtasar-2026-12-03-evidence.json` — timestamped observations, source/key/byte checks and response hashes.
- `docs/agent/evidence/tafsir-source-contract-2026-12-03/README.md` and `probe.mjs` — evidence scope and bounded diagnostic.
- This phase report; appended scope pointer in INDEX and prepended owner approval in DECISION_LOG.

The initial inventory contained 474 dirty/untracked paths. Concurrent curriculum, audio, overlay and book work was preserved. No Git staging/history, worktree or snapshot operation was performed.

## Components added or modified

None. A documentation-side Node diagnostic uses existing platform APIs and no installed dependency. No application component, religious content, persisted state, renderer, CSP, service worker, download implementation or deployment configuration changed.

## User-visible changes

None in the application. The future integration requirements now account for real API behavior: nullable footnotes and a malformed `9:0` request that returns `9:1` with HTTP 200. The proposed gate rejects invalid requested keys and substituted response keys.

## Accessibility work

Documented Arabic `lang`/RTL content within either UI language, existing protected sheets, complete content, visible attribution, 44px targets, enlarged-text recovery and focus/reading-position preservation for later implementation. No accessibility implementation or new compliance claim is made.

## Tests added or updated

The bounded diagnostic asserts source metadata structure, all local canonical keys, nine sample key/type checks, complete Al-Fatihah keys, endpoint parity and invalid-request rejection. An offline evidence check independently re-hashed all 16 archived responses and compared their lengths plus sample string hashes. No runtime unit/browser tests were added because there is no runtime behavior change.

The diagnostic's initial assumptions failed on nullable footnotes and on expecting the provider to reject every malformed key at HTTP level. Those assumptions were corrected to the observed schema and strict local/requested-key acceptance. A first scoped lint identified missing Node/global declarations in the new documentation diagnostic; explicit Buffer import/global access corrected them. Assertions were not removed to accept mismatched tafsir records.

## Commands run

| Command/check                                                                  | Exact result                                                                                                                                                                                          |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node output/tafsir-source-2026-12-03/probe.mjs`                               | Final bounded run exit 0; 16 HTTP requests, nine ayah samples, seven surah records, two parity checks, two invalid requests rejected by the proposed gate, 604 local files/6,236 unique keys checked. |
| `node output/tafsir-source-2026-12-03/verify.mjs`                              | Exit 0; all 16 raw-response SHA-256/byte checks, nine record hashes/keys, seven Fatihah keys, two endpoint comparisons and two negative-request assertions pass.                                      |
| `node --check docs/agent/evidence/tafsir-source-contract-2026-12-03/probe.mjs` | Exit 0.                                                                                                                                                                                               |
| Scoped ESLint on the diagnostic                                                | Final exit 0; no configuration or rule changes.                                                                                                                                                       |
| Scoped Prettier and diff checks                                                | Exit 0 for all eight scoped files; tracked whitespace check exit 0. Nine local document links resolved before adding the verification-record link. See the evidence verification record.              |
| Full application unit/browser/build/release gates                              | Not rerun: this phase changes only documentation/evidence and a non-runtime diagnostic. It makes no integrated-release claim and does not reuse historical results as fresh checks.                   |

The saved diagnostic is the formatted equivalent of the successful scratch probe, with explicit Node/global names for lint. Its syntax is checked and the recorded raw evidence is independently verified offline; this phase did not repeat unchanged network requests merely to refresh timestamps.

## Visual/manual evidence

No new interface exists to capture. [Evidence guide](../evidence/tafsir-source-contract-2026-12-03/README.md) links the diagnostic and observation record. Raw responses remain in ignored local output; the recorded-intent evidence includes metadata, hashes and measurements rather than Quran/tafsir text. Existing overlay/Mushaf screenshot evidence remains unchanged. No scholarly, legal, physical-device or human assistive-technology acceptance is claimed.

## Documentation updated

Added the phase, source/resource contract, observation record, bounded diagnostic/evidence guide and this report. Updated INDEX and DECISION_LOG only for this scope. No unrelated documentation was rewritten.

## Decisions recorded

The owner approved starting the recommended Phase 1A. Preserve v2 rendering and reviewed Quran text. Prefer versioned optional resources through the existing verified-download patterns, with R2 remaining a delivery candidate after clearance. Source version and application byte-set release identity are distinct. No automatic budget increase or live API fallback that mixes editions.

## Known limitations or remaining risks

- The general QuranEnc conditions are verified, but exact-edition offline/mirroring applicability, transcript metadata and authoritative correction/version discovery need resolution before full import/publication. No provider message was sent.
- The displayed version is HTML metadata, not evidence of a complete frozen API release. API catalogue omission prevents a straightforward version feed.
- The complete upstream corpus, non-null footnotes, printed-edition parity and source basmala semantics were not exhaustively validated. Local key completeness and bounded upstream consistency cannot certify them.
- Al-Fatihah's array is 3,352 bytes / 1,283 gzip bytes in the diagnostic serialization. A full-pack size or storage budget cannot responsibly be extrapolated from that sample.
- Manifest trust, runtime limits, storage metadata boundary, update ownership and final hosting/CORS/CSP remain explicit later decisions. No R2 object was created or published.
- Existing integrated formatting, source/PDF, bundle and browser findings from the takeover review were not repaired or recertified. The fresh takeover TypeScript/ESLint pass and 71 focused unit passes remain earlier-check evidence, not new Phase 1A execution.

## Out-of-scope findings

Ayah activation/gesture arbitration, immersive bookmark parity, runtime tafsir UI, full download/import, tajweed, snapshot/worktree setup and release repair remain separate approved milestones. No commit, push, deployment, release-note change or account operation was performed.

## Recommended next step

Phase 1B: approve the isolated ayah-interaction/parity implementation against an approved snapshot of existing work, without importing tafsir yet. In parallel, the owner can resolve the source-clearance questions recorded in the contract. Full source import/publication must wait for those answers and a complete-source validation milestone. The supplied takeover protocol requires explicit approval for the next implementation phase.
