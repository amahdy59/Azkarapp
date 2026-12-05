# Phase Report — Resumed remaining work, first checkpoint

## Objective

Resume the owner's four remaining workstreams without changing the pending release candidate. Complete the supplied-image intake and prepare an exact-commit Android device-test handoff first.

## Scope completed

- Visually inspected all ten supplied prayer images and recorded their exact originals, dimensions, bytes and hashes.
- Recorded owner authorship/publication permission and the visible-eyes allowance, superseding that earlier presentation restriction for the supplied candidates.
- Mapped each file to visible lesson content with specific occlusion, posture, duplicate-view and coverage limits. No ablution images or second salam direction are present.
- Retrieved the Android CI artifact for commit 8790382d, prepared a named debug APK and a device acceptance checklist under the main checkout's ignored output directory. The Android job passed; overall Quality/Pages success is not claimed.
- Preserved the isolated dirty teaching prototype, religious text, runtime manifests, existing media and all main release inputs.

## Files changed

In this worktree: docs/learning/worship-artwork/owner-images-2026-11-30.json; OWNER_IMAGE_REVIEW_2026_11_30.md; docs/agent/DECISION_LOG.md; INDEX.md; this report. The main checkout's output/android-device-acceptance-8790382d contains the downloaded Android verification artifact, named APK and DEVICE_TEST_CHECKLIST.md; these are local handoff artifacts, not production inputs.

## Components added or modified

None. This checkpoint changes evidence and authoring guidance only.

## User-visible changes

None published. Image integration and teaching activation remain separate from intake permission.

## Accessibility work

Recorded full-portrait image containment, truthful alternatives, keyboard detail/close/focus recovery, reduced motion and enlarged RTL/LTR requirements for implementation. Device handoff includes TalkBack, 200% text, safe areas and offline/core journeys. No accessibility acceptance is claimed.

## Tests added or updated

No code tests changed. Recomputed every original image's SHA-256 and byte size against the inventory. APK ZIP entries were inspected for manifest, compiled code and packaged application HTML; this does not establish installation or physical behavior.

## Commands run

| Command / operation                                           | Observed result                                                                                                                                                        |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| git status / log; gh run list and view                        | Main clean at 8790382d; latest Quality still running, with chromium-3 failure reported. Android and checks passed. Release monitoring/repair remains separately owned. |
| Open each supplied original with view_image                   | All ten images inspected; 1086×1448 portrait originals.                                                                                                                |
| Generate and recheck image identity inventory                 | PASS: all ten original SHA-256 hashes and byte counts match.                                                                                                           |
| pnpm exec prettier --write on four scoped documentation files | PASS; decision log/index unchanged by formatting.                                                                                                                      |
| git diff --check in isolated worktree                         | PASS.                                                                                                                                                                  |
| gh run download 46389683660 -n android-verification           | PASS. APK 12,303,130 bytes; SHA-256 d3d81bec2f480f6409a81ed2eab82289eb8478fca658ccec64f6617f08b5c8dd.                                                                  |

## Visual/manual evidence

The inventory binds the ten directly viewed originals, with the review table stating what each actually shows. No synthesized anatomy, mirroring, derivative, screenshot or original-image copy is claimed. Device checklist rows remain Pending because the owner selected testing later.

## Documentation updated

Owner decision and active isolated pointer; image inventory and inspection/implementation plan; this report; local Android handoff checklist.

## Decisions recorded

Owner-created images may be published after the remaining teaching/media gates. Visible eyes are permitted. Prepare Android artifacts/checklist for later owner testing. Continue remaining work separately from the pending release.

## Known limitations or remaining risks

Image permission does not resolve teaching correctness. Some key contacts and anatomical sides remain obscured; rising and both salam directions are not established by this set. No ablution visual set is supplied. Existing narration quota/provider and independent teaching/listening reviews remain open. Debug signing may differ from the installed app: never uninstall or clear data to overcome a signature mismatch. The APK is a CI candidate whose overall release still awaits verification.

Books' source dispositions, complete English translations, full-source Umrah review, native permanent-file download implementation, English timing gaps and independent/device acceptance have not been closed by this intake checkpoint. Do not substitute this report for their existing ledgers or infer completion percentages.

## Out-of-scope findings

The pending main release reports a browser failure on its newer repair commit. Preserve its exact verification inputs and avoid concurrent remediation edits from this worktree.

## Recommended next step

Continue source-supported Wird/Umrah dispositions in a separate bounded book checkpoint before translating dependent passages. Implement the inspected image candidates only after resolving their specific lesson-detail questions; retain the separate production gate. Prepare native persistent-download storage as its own copy-first migration phase. Collect the owner's completed physical checklist and qualified independent review evidence before marking those acceptance tasks complete.
