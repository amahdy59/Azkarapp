# Recorded audio availability audit — 4 December 2026

## Objective and inspected cause

The owner reports previously uploaded audio appearing unavailable and requests an audit across reciters plus prevention documentation. The screenshot is `friday-dua-18`. Its hosted recording is present, but the 24 November source correction removed a closing clause from the displayed reading; the recording still contains that clause. The dated source-review ledger intentionally suspended eight assignments. Existing exact-transcript, approval, immutable-file, offline and timing contracts remain authoritative.

## Plan before editing

1. Audit every current collection assignment and all approved collection/Mushaf voices, including hosted availability. Compare suspended entries with their historical assets and identify exact matching candidates without automatically assigning them.
2. Repair the coverage report: include the separate Friday collection, expose validation failures, distinguish local metadata from live probes, show per-voice coverage and explicitly document suspensions/orphaned recordings.
3. Strengthen local and hosted validation with Mushaf 114-surah metadata checks, cross-registry path/checksum consistency, voice/Android policy parity, optional runtime pack byte-ceiling checks (250 KB compressed / 2 MB decoded), worship-clip text bindings, production/custom/Android CORS checks, exact file-size and byte-range checks, plus Android `VITE_AUDIO_BASE_URL` and Mushaf default-voice hardening. Preserve concurrency, timeouts, retries, all variants and response cleanup. Add focused unit/tooling regressions.
4. Correct stale audio documentation and provide a concrete restoration/replacement runbook and dated evidence. Do not alter devotional text, approval status, recording identity, timing or saved data to hide a mismatch.
5. Run targeted tooling/audio checks, the existing corrected-dua browser regression and available aggregate quality gates. Preserve independent checkout changes and report unrelated failures separately.

## Decision and publication boundaries

The accepted restoration increases the combined emitted build beyond the existing ceiling. Reuse the existing recording-metadata build transform to pool repeated long string values only in `additionalAudio.data.json`, preserving every decoded field and byte identity. Add actual-catalogue round-trip, sentinel-array collision and minified-size regressions. Keep budgets and source metadata unchanged; no runtime dependency or persisted format changes.

The owner now accepts all four exact-hash local trim candidates and explicitly includes both audio-UI integration failures. Plan before editing: bind the acceptance and unchanged current transcripts to immutable v2 metadata; restore explicit shared assignments only after hosting verification; guard delayed Settings heading autofocus against intervening user focus; correct the ornamental-badge test's unrelated canonical-key fixture while retaining every text/number assertion. Add a deterministic delayed-focus regression, run both complete affected suites and the relevant browser checks. Do not change the documented identified-Quran preparation behavior to satisfy a synthetic fixture. Keep the application release hold and independent Tajweed scope intact.

Continuation verifies the latest default-voice/native-host/readiness improvements, adds a checked-in CORS-policy regression, confirms the four recordings' original/output hashes and full decode, and records exact aggregate-gate limits. Unknown R2 checksums are not treated as proof of a transcript mismatch. Both audio-UI failures are now explicitly included and repaired; independent Tajweed work remains outside this phase.

The owner accepts all four exact recordings and authorizes their immutable R2 upload/reuse plus local activation. Hosted verification precedes installation. No transcript/hash is relabelled to match the screen. The application publication hold remains; no commit, push, application deployment or live bucket-policy change is included. Physical listening, device/background and assistive-technology acceptance cannot be inferred from automated tests.
