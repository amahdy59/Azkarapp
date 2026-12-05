# Audio troubleshooting

Start with the controller error code and the logged asset/variant IDs; do not inspect or log private profile data.

## Previously uploaded or shared recordings appear unavailable

1. Identify the exact current `Zikr.id`, displayed text, requested language/voice and build. Use `pnpm report:audio -- --write` to inspect all groups and voices, historical suspensions and exact matching assets. The report does not contact R2.
2. Check both assignment files, the asset's complete ordered transcript, variant approval and platform source policy. Shared content is reusable only through explicit exact-text assignments; never guess a path from an entry ID. Arabic and English coverage can differ.
3. Check the full paginated R2 object inventory when a replacement or misplaced upload is suspected. Compare complete SHA-256 identities with current/archived metadata; filenames and byte size alone cannot identify the spoken words. Retain rejected/unknown objects for review without activating them.
4. Run `pnpm validate:audio`: every approved collection and Mushaf recording must pass exact MIME/size, a real one-byte HTTP 206 range response and CORS across `https://amahdy59.github.io`, `https://wa-zaker.com` and `https://localhost`. Local checks also verify `mushafAudio.data.json` completeness, cross-registry path/checksum consistency, `audioVoices.ts` labels, `ANDROID_ALLOWED_AUDIO_SOURCES` parity, `worshipContent.json` clip text bindings and `optionalAudioResource.ts` pack bounds (250 KB compressed / 2 MB decoded, which otherwise silently drop Haram reciters back to the 338-recording base pack). This is not full-file checksum or listening verification. Use `pnpm audit:english-audio` for the complete English byte/signature/checksum audit and the immutable-upload runbook for replacement media.
5. If source text changed, keep the old recording suspended until an exact existing replacement is verified or a new/edited recording completes the applicable review. Inspect both languages and every shared instance. No fuzzy match, altered checksum, restored old wording, silent voice/language change or fabricated timing may bypass this boundary.

Example: `friday-dua-18` retained Arabic/English v1 files in R2 after the 24 November source correction shortened its displayed reading. Its reported unavailable button reflected that suspension, not a deleted file. Owner-accepted v2 replacements now restore this reading and the shared morning/evening/sleep formula in the local candidate. Until that application release is deployed, older builds still show the old state; uploaded files alone cannot update their bundled assignments. The current [mapping guide](content-mapping.md) and [audit report](../agent/reports/AUDIO_AVAILABILITY_AUDIT_2026_12_04_REPORT.md) identify the three remaining suspensions and documented reciter gaps.

## Controller and delivery errors

- `unassigned` / not found: confirm the exact zikr assignment and approved asset exist. Do not add a fallback.
- `text-mismatch`: compare display text and the manifest transcript using the review screen. Religious text is not changed to fit a recording.
- `playback-blocked`: retry from an explicit user Play action.
- `offline-not-cached`: verify the complete asset/version is present in the download registry and cache.
- network/CORS: check HTTPS, public access, CORS, correct MIME type, and byte-range support at `VITE_AUDIO_BASE_URL`.
- unsupported/decode: verify exported bytes, declared MIME, checksum, and browser codec support.
- metadata timeout: inspect response latency, range behavior, and whether a proxy buffers the file.

Run `pnpm validate:audio` after every manifest change. On suspected content risk, remove the exact production assignment; reading and counting continue without audio.
