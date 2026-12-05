# Tafsir source-contract evidence

Phase 1A is source/resource discovery. There is no new user interface to screenshot. The existing overlay screenshots remain unchanged.

- [Observation metadata and SHA-256 record](../../../external-sources/tafsir-mukhtasar-2026-12-03-evidence.json).
- [Source/resource contract and open gates](../../../external-sources/TAFSIR_MUKHTASAR_RESOURCE_CONTRACT_2026_12_03.md).
- [Executed checks and exact results](verification.txt).
- [Bounded diagnostic](probe.mjs): run from the repository root with `node docs/agent/evidence/tafsir-source-contract-2026-12-03/probe.mjs`. This makes live read-only source requests, writes ignored raw evidence and refreshes the observation JSON. It does not install/import/publish a dataset. Source responses may change, so running it produces a new observation rather than reproducing historical remote bytes.

The final successful probe made 16 requests: two catalogues, publisher metadata, API/terms, nine ayah samples, one seven-ayah surah and two invalid-key requests. It read all 604 existing local Mushaf files and checked every one of their 6,236 unique keys against the 114 canonical chapter counts. It did not validate the complete upstream tafsir corpus.

Raw bytes remain under ignored `output/tafsir-source-2026-12-03/raw/`; the committed-intent evidence contains response hashes, metadata and lengths rather than religious content. No files were committed in this phase. Whole-corpus correctness, printed-edition identity, exact-edition permission and human religious/accessibility acceptance are not certified.

Discovery caught three incorrect assumptions before integration: missing catalogue metadata, nullable footnotes, and a `9:0` request silently yielding `9:1` with HTTP 200. The diagnostic was refined to model observed response shapes and verify rejection by canonical/requested-key checks. It does not require the provider to return a particular error status.
