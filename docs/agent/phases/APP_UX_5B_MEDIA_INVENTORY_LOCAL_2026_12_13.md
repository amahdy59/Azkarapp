# Phase 5B — local media inventory checkpoint

## Owner closure — 13 December 2026

The owner explicitly requests closing 5B and moving Phase 6 to a brand-new chat. Close this local engineering/review checkpoint and authorize Phase 6 to begin independently of outstanding manual media acceptance. This is not release acceptance or a claim that physical-device, audible timing, native upgrade or full-library decoding checks passed. Carry those open items into final integration/release acceptance using PHASE_5B_DEVICE_ACCEPTANCE_LOCAL_2026_12_13.md. The Android Range preflight CORS correction remains unapplied and requires separate authorization. All changes remain local and uncommitted; no publication is authorized by this closure.

Completed evidence: inventory and corrected image delivery, logical catalogue, exact-recording timing/offline migration tests, 58 focused unit tests, 36 browser tests, the 16-stage repository gate, and the subsequent 48-comparison delivery diagnosis. All six hosted reciter samples play in all three engines; local Windows WebKit's online/offline Blob failures remain recorded. See APP_UX_5B_PLAYBACK_OFFLINE_LOCAL_2026_12_13_REPORT.md and APP_UX_5B_WEBKIT_DIAGNOSIS_LOCAL_2026_12_13_REPORT.md for limits and exact commands. The subsequent tooling/document-only diagnostic did not rerun the full gate.

Continue from docs/agent/reports/PHASE_6_NEW_CHAT_HANDOFF_2026_12_13.md. The older consolidated roadmap's planned 5B row is historical in this checkout; this owner closure supersedes that status without editing another chat's shared roadmap.

## Authority and scope

On 13 December 2026 the owner requests starting Phase 5B, checking the other chats first, avoiding overlap and keeping everything local for review. The existing R2_MEDIA_AND_RECITER_VALIDATION_PLANNED_2026_12_12.md defines the scope and a review stop after the inventory/proposed structure, before migration. Complete that first checkpoint here. Bucket changes, upload/copy/delete, CORS/domain changes, recording activation, commit, push and deployment are not included in this local checkpoint.

## Coordination

The latest Hadith chat is idle after adding a Learn card and refining its reader. The Mushaf acceptance checkout retains independent timing/presentation changes. Its uncommitted main integration and the Hadith implementation are not merged here. Phase 5A remains uncommitted and preserved in ux-5a-account-settings-20261213.

Create codex/ux-5b-media-audit-20261213 at UX checkpoint 66862515. Read the Hadith review manifest and exact per-recording timing files from the other checkout without editing them; record its manifest hash as snapshot provenance. Do not touch App.tsx, LearnScreen, FloatingAudioPlayer, Quran timing implementation, content, state or downloads. Only new audit scripts, tests, local evidence and this phase's documentation are owned here.

## Plan

1. Read the existing audio architecture, exact timing, mapping, offline, licensing and QA contracts and the explicit-registry ADR.
2. Export all pages of the three Azkar R2 bucket inventories and preserve public-domain/CORS configuration with GET-only API calls.
3. Reconcile registered devotional/Mushaf/Hadith recordings, instruction images, Tafsir/Tajweed and reminder resources. Keep GitHub-hosted timing/book resources separate from R2 references. Distinguish exact hash claims in manifests from verified remote bytes and ETags.
4. Produce per-recording and per-voice timing coverage, including reviewed, owner-preview, provider-estimated and private-review estimates. Run existing structural validators and hosted manifest probes.
5. Verify bounded full-byte samples for every represented voice where feasible and range/preflight behavior for all app origins. Preserve failures and follow-ups; no implied listening or native acceptance.
6. Deliver the inventory, mapping, source/rights pointers, retention cautions, proposed logical structure and migration pilot for owner review before migration. Do not rename hosted resources merely to make the bucket look tidier.

## Acceptance

Inventory pagination must be complete, findings reproducible, fixture tests pass, existing validators remain intact and every sampled failure is visible. Unenumerated objects remain retained. The private Quran-content bucket's lack of public CORS is not itself a defect; its Worker-mediated delivery contract remains separate. Human audible alignment, full-catalogue decoding/hash validation, native/offline upgrade and activation reviews remain later 5B work.

## Authorized catalogue and image-path continuation

The owner subsequently authorizes image-path fixes and a logical media catalogue, requests another overlap check and explicitly prohibits applying the live CORS change. The Hadith chat is active on a reader divider; its shared WorshipLessonScene changes and all other pending work remain untouched.

Trace the actual rendering owner before modifying URLs. Inspection establishes that no-mime legacy worship images already use worshipArtworkUrl and the GitHub learning-assets base; mime-bearing reader assets use useReaderImage with the R2 reader base. Correct the audit classification and regression-test both paths instead of changing working production URLs or uploading copies. Preserve the initial inventory report as historical evidence, and write a separately named corrected reconciliation.

Build a local catalogue over existing registry references, grouping expected byte identities by SHA-256 while retaining all URLs, separate content uses, language/voice, timing, source/rights pointers, owner and review state. Reject conflicting hashes for one URL or sizes for one hash. Export JSON and CSV; do not connect the engineering catalogue to runtime or activate private resources. Verify focused unit/tooling checks, browser delivery for both legacy stills and a verified reader asset across the three engines, types, lint, format and the final diff. No bucket mutation, CORS change, commit, push or deployment.

## Authorized playback, timing and offline continuation

The owner authorizes continuing per-reciter playback, timing and offline upgrade checks, with the same local-only and no-live-CORS boundaries. Another chat inspection finds active Hadith typography/highlighting/popover work in app-ux-20261212 and separate Mushaf integration/acceptance work in phase1-reader-acceptance. Do not edit those checkouts or integrate their pending changes. This checkpoint describes base 66862515 plus this local 5B work, not the other chats' final combined application.

Plan before implementation: extend the existing audio-track-sync browser test from three to all six MP3Quran voices; test exact-recording highlighting, gaps and paused seeking at a changed playback rate. Extend the isolated provider loader test to cache all six Baqarah annotations, restart its modules, disable network and reject wrong identities/durations. Add a separate offline-cache migration test using actual six-voice catalogue identities and distinct sentinel bodies, including partial quota failure and retry. Use a standalone read-only probe to verify complete bytes of the smallest recording per voice and play/seek/resume those exact bytes through real browser media elements while offline. Run related playback regressions, types, lint, format and the complete non-browser gate. Record actual failures without changing runtime behavior or weakening checks.

These test-only changes extend ownership to e2e/audio-track-sync.spec.ts and src/app/audio/providerTimingLoader.test.ts; no reusable player, Quran timing implementation, downloaded-data format or other chat-owned presentation is changed. Browser codec acceptance, mocked cache migration, estimated timing selection and human audible alignment are separate evidence categories. Physical Android/Safari upgrades and human listening remain explicit acceptance work.

## Authorized WebKit investigation and device checklist

The owner approves the recommended immediate follow-up: investigate local WebKit playback with format-support checks, a known-good MP3 control and hosted-versus-Blob comparison; prepare a short physical-device acceptance checklist. Keep live CORS unchanged and all work local. The latest Hadith chat is idle after typography work; its uncommitted files and the separate Mushaf checkout remain outside this work.

Plan: add a standalone diagnostic using the existing approved exact-hash MP3 fixture and generated PCM WAV control, plus a verified reciter sample. Compare same-origin HTTP, online/offline Blob and real hosted media with a button-initiated play gesture; record canPlayType, media errors, byte identity and platform/browser versions. Compare the live media endpoint under the approved web Origin using an intercepted local diagnostic document, clearly labelled as origin simulation rather than the live application. Extend hosted acceptance to the other five sample URLs. Preserve failures and negative controls. Trace the owning browser/native playback paths before recommending a product change. Prepare a device checklist with explicit build identity, separate containers, retained downloads and in-place upgrades. Validate the diagnostic, scoped lint, formatting and diff; the previous complete repository gate remains historical evidence, not a new exact-snapshot pass for this tooling/document-only continuation.
