# Phase 6 — new-chat handoff

## Owner authorization and boundaries

On 13 December 2026 the owner requests closing Phase 5B and starting Phase 6 in a brand-new chat. Phase 5B's local engineering/review checkpoint is closed; physical-device, audible timing and native upgrade acceptance remain carried forward to final integration/release acceptance. They do not block starting Phase 6. This is not a production-release approval.

Keep work local for review. No push, deployment, live CORS change, bucket mutation or content activation. Check other chats and current working trees before editing; preserve their changes. No integration or overwrite of uncommitted work merely to obtain a convenient starting point.

## Phase 6 objective

Cross-app UX and accessibility consistency: theme and protected-overlay surfaces, onboarding, responsive defects, keyboard/focus behavior, accessible names/status, text resizing, RTL/LTR and measured performance. Reconcile the original UX findings register item by item with current implementation. Phase 7 sharing/repeated occasions/optional images remains separate; Phase 8 owns final integration/release acceptance.

## First actions in the new chat

1. Read AGENTS.md, README.md, docs/ARCHITECTURE.md, DESIGN_SYSTEM.md, QUALITY_CHECKLIST.md, CONTENT_AUTHORING.md, docs/agent/INDEX.md, DECISION_LOG.md, the active phase and relevant design/motion/domain contracts. Read the latest consolidated roadmap from its owning checkout; do not trust historical phase statuses without checking their reports.
2. Recheck project chats, git worktrees, branch heads and tracked/untracked diffs. In the last observation Hadith work in app-ux-20261212 was idle after typography changes but still uncommitted; Mushaf acceptance and 5A have separate local work. Chat idle does not mean safe to overwrite. Identify ownership and choose an isolated checkout based on the current relevant code, documenting any missing integration.
3. Find the original APP_EXPERIENCE_FINDINGS_2026_12_12.md and relevant audit reports. Build a Phase 6 finding-to-evidence register: already resolved, reproduce now, fix in this phase, or carried acceptance. Verify the previously recorded English Home card-height issue against current behavior rather than assuming it persists.
4. Produce a scoped Phase 6 brief and implementation plan before editing. Choose the smallest coherent first slice outside active ownership. No planning approval pause is requested, so proceed within the authorized scope after documenting the plan unless a repository stop condition is actually triggered.
5. Use shared components/tokens and protected portalled overlay primitives. Test RTL/LTR, Glass/solid/accessibility fallbacks, 320px and enlarged text, phone/tablet/desktop, keyboard recovery and actual overlay opacity/hit testing. Automated axe cannot certify stacking or complete accessibility.
6. Add meaningful targeted regressions, run the phase-required quality checks, capture actual browser evidence where appropriate and write a structured phase report. Preserve physical screen-reader/device acceptance as explicit when not performed.

## Existing checkout map — verify before use

- Primary: C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp. Historically dirty; verify current branch.
- UX/Hadith: C:/Users/AhmedMahdy/.codex/worktrees/app-ux-20261212/Azkarapp. Owns reader/player/learning/shared component and roadmap changes; inspect current status.
- Mushaf: C:/Users/AhmedMahdy/.codex/worktrees/phase1-reader-acceptance/Azkarapp. Owns independent Mushaf/timing acceptance and integration work.
- 5A: C:/Users/AhmedMahdy/.codex/worktrees/ux-5a-account-settings-20261213/Azkarapp. Local account/settings/backup/download recovery work.
- 5B: C:/Users/AhmedMahdy/.codex/worktrees/ux-5b-media-audit-20261213/Azkarapp, branch codex/ux-5b-media-audit-20261213, base 66862515 plus uncommitted tests/tooling/evidence. Do not treat it as an integrated latest application.

## Phase 5B closeout evidence

All paths below are in the 5B checkout's docs/agent directory:

- phases/APP_UX_5B_MEDIA_INVENTORY_LOCAL_2026_12_13.md: explicit owner closure and scope.
- reports/APP_UX_5B_MEDIA_INVENTORY_LOCAL_2026_12_13_REPORT.md: historical inventory.
- reports/APP_UX_5B_CATALOGUE_IMAGE_PATHS_LOCAL_2026_12_13_REPORT.md: corrected image delivery and logical catalogue. The initial two missing-image findings were an audit classification error; actual renderer paths already worked. No runtime image URL change was needed.
- reports/APP_UX_5B_PLAYBACK_OFFLINE_LOCAL_2026_12_13_REPORT.md: 58 focused unit tests, 36 browser tests and all 16 pnpm check stages passed for that checkpoint.
- reports/APP_UX_5B_WEBKIT_DIAGNOSIS_LOCAL_2026_12_13_REPORT.md: subsequent tooling-only 48-comparison investigation. All six hosted samples play across Chromium/Firefox/local WebKit; correct-byte Blob MP3/WAV playback fails in local Windows WebKit. The diagnostic exits 1 and retains failures. It does not establish a physical Safari defect; the browser/PWA path retains hosted URLs for Workbox handling. Full gate was not rerun after this diagnostic/docs continuation; scoped lint/format/diff checks passed.
- PHASE_5B_DEVICE_ACCEPTANCE_LOCAL_2026_12_13.md: physical Safari/PWA/Android playback, background, offline and in-place upgrade checks, explicitly not run.
- evidence/phase5b-media-2026-12-13/: inventory, catalogue, original/follow-up results and the unapplied CORS proposal. Do not regenerate/overwrite historical evidence incidentally.

## Carried acceptance — remains open

Physical Safari/iOS and Android playback, native/installed upgrades, real storage pressure/background behavior, human audible timing approval and integrated exact-build acceptance remain open. Full-library playback/hashes are not inferred from six sampled files. Private Hadith/source approval is not granted by media tooling. Android Range preflight CORS remains under the owner's explicit hold. Keep these visible for Phase 8; no automatic live policy changes or false passing acceptance.

## Paste into the new chat

Start Phase 6 of the Azkarapp UX implementation plan: cross-app UX and accessibility consistency. Phase 5B's local engineering checkpoint is closed by my instruction; its physical-device and audible acceptance items remain carried forward. First read the handoff at C:/Users/AhmedMahdy/.codex/worktrees/ux-5b-media-audit-20261213/Azkarapp/docs/agent/reports/PHASE_6_NEW_CHAT_HANDOFF_2026_12_13.md. Check the other chats, worktrees and current changes before editing, avoid overlap, reconcile the original findings against current behavior, write a scoped plan and proceed with the smallest coherent Phase 6 slice. Keep everything local for review. Do not push, deploy or apply the live CORS change.
