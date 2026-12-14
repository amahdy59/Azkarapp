# Phase 5A — local backup, account and settings recovery

## Authority and scope

On 13 December 2026 the owner requests the remaining 5A backup, account and settings work, checking other chats first, avoiding overlap and keeping the result local for review. No commit, push, deployment, live account mutation or integration into another chat's checkout is included.

## Coordination and implementation plan

Read the latest turns of the Hadith inventory, phased UX acceptance and earlier 5A backup chats. Hadith/Learn presentation remains owned by its chat; Mushaf acceptance and its local main integration remain in phase1-reader-acceptance. The earlier backup chat is idle and its four local files are preserved there.

Use the new codex/ux-5a-account-settings-20261213 worktree based on UX checkpoint 66862515. Carry forward only the backup parser, its unit tests, backup browser case and checkpoint report from ux-backup-recovery. Do not change App.tsx, shared reader/player components, learning download controls, persistence schemas, sync merging or remote services. This is a separate local candidate; it does not contain the other chats' uncommitted work.

1. Inspect existing backup, settings, authentication and pairing recovery. Reuse fixes already present for localized verification digits, resend failures, unavailable sign-in and unlink focus.
2. Preserve backup recognition and legacy export support. Verify export, invalid import, cancellation, failed save, same-file retry and durable restoration.
3. Stop preference reset when resetStoredSettings reports failure. Use the existing confirmation error/retry contract and localized copy; reload only after successful persistence.
4. Make unreadable backup feedback localized. Expose a busy file action, allow retry, and ignore file-read results after leaving the panel or after a newer selection.
5. Run meaningful unit and three-engine browser checks plus the full non-browser quality gate. Capture actual error/recovery evidence, record results and leave a local preview for owner review.

## Acceptance and remaining boundaries

Cancel and failed writes retain previous preferences and saved items. Retry commits defaults or restored data through the existing storage owner and survives reload. File-read failures do not expose technical messages or open a late confirmation after navigation. Existing account availability, OTP and pairing regressions pass.

Physical screen-reader/device, live provider delivery, authenticated multi-device synchronization and release acceptance remain separate. Use the consolidated UX plan for subsequent phase ordering.

## Owner-authorized learning-download continuation

Later on 13 December the owner requests checking whether learning-download work has settled and completing remaining 5A recovery if overlap can be avoided, keeping everything local. The reading/learning chat has completed its integration at 66862515. The Hadith chat is idle after reader-only finishing work. Dirty-file inspection shows no changes to learningDownloads, learningAssets, LearningOfflineActions or learning i18n in those checkouts. Continue these owners in this isolated 5A checkout; do not edit LearnScreen, App.tsx, shared reading tools, learningState, catalogue/content or the other chats' files.

Inspect verified cached files before resuming, estimate only missing bytes, keep progress truthful during the initial check and resume from retained files. Use existing recovery controls and cache verification, distinguish insufficient space and failed storage writes, and retain the online-reading fallback. Test cancellation before/during transfer, network/storage failure and retry, navigation to Settings, reloading partial downloads and installed offline reopening with bookmarks preserved. Add bilingual narrow/enlarged-text evidence and run targeted tests plus the full non-browser quality gate before reporting engineering completion.
