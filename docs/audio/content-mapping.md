# Audio content mapping

The current catalogue has explicit production assignments, shared recordings and several voices. `audioAssignments.ts` plus `additionalAudioAssignments.json` own the collection mappings. `mushafAudio.data.json` owns separate complete-surah recordings. The generated report below is the current inventory; old zero-coverage descriptions are obsolete. Recording approval and source-specific automatic verification remain distinct; see [architecture](architecture.md) and [expansion evidence](expanded-library/README.md).

`audioReviewCandidates.ts` records required complete Qur'anic ranges. It is review input, not a production manifest. Identical Arabic across groups can share one asset through explicit assignments. Similar titles, references, filenames, partial phrases or an old recording's presence in R2 cannot establish a match.

Generate the exhaustive current report with:

```sh
pnpm report:audio -- --write
```

The committed [generated report](generated-mapping-report.md) lists every unmatched instance, shared canonical group, per-voice coverage, historical suspension and exact unassigned candidate. It includes Friday's separate collection. Reported coverage is local metadata, not a network result; run `pnpm validate:audio` for hosted checks. Local validation failures make report generation exit unsuccessfully.

## Recorded does not always mean currently playable

On 24 November, source-supported text corrections suspended eight old assignments while preserving their files. `ne-ref-1` later acquired an exact OpenDua replacement. On 4 December the owner listened to and accepted four exact-hash v2 recordings, restoring `friday-dua-18` and shared `m-hm-85` / `e-hm-85` / `s-hm-109` in the local candidate, in both Arabic and English. The three remaining suspensions are `ne-ref-5`, `friday-dua-13` and `friday-dua-31`. Both languages of a withdrawn asset require matching review; an English file is not automatically cleared by an Arabic-only comparison.

The original `friday-dua-18` file remains in R2. Its historical transcript ends with «إنك أنت علام الغيوب», while the corrected displayed reading ends at «وأستغفرك لما تعلم». The accepted shorter v2 is a separate immutable file; the shared formula likewise uses a new exact ending. [Acceptance and installed metadata](accepted-restoration-2026-12-04.json) and [hosted byte proofs](../agent/evidence/audio-v2-hosted-verification-2026-12-04.json) bind the four recordings. Restoring the old mapping would violate exact-text validation. Do not change displayed religious text or relabel file metadata to enable playback. The application is not deployed under the current hold; see the [dated audit](../agent/reports/AUDIO_AVAILABILITY_AUDIT_2026_12_04_REPORT.md).

## Preventing silent coverage loss

`scripts/audio-coverage-baseline.json` records minimum accepted collection voices and Mushaf surahs. Both `pnpm validate:audio:local` and `pnpm validate:audio` reject a lost mapping/voice or rejected/missing previously available surah. The local gate is part of `pnpm check`; CI retains hosted validation. Add newly accepted coverage to the baseline. An intentional withdrawal must document its exact entry, voice, cause, source/review decision and restoration path before an explicit baseline adjustment; never update it merely to make a failure disappear.

Preserve shared cache identities and independently reviewed timings during replacement. New bytes require a new immutable path, checksum and review record; old timings do not transfer automatically. Morning/evening wording variants remain separate whenever their Arabic differs.
