# Phase Report — Local sharing appearance and radar concept

## Objective

Apply the approved sharing design locally and provide actual screenshot evidence. Explore a more modern Masbaha counter without changing its implementation. No commit, push, deployment or release-note edit.

## Scope completed

Individual generated sharing and ayah cards use an edge-to-edge canvas without a nested frame. Single-item reading width grows from 848 to 936px. English supporting text uses at least 48 export pixels. Existing exact-text continuation/source/QCF boundaries remain. Story reserves brand/body/footer/QR space and is the default for Home reminders and implicit studio selection. Explicit Square/Portrait/Long chat formats remain; destination tags are visible beside the selector. Prepared artwork is unchanged.

## Files changed

- src/app/share/shareLayout.ts and its tests: measured width, English minimum, Story insets, exact continuation regressions.
- src/app/share/collectionShareCard.ts and its tests: single-card frame removal, actual ink positioning, QR/footer geometry and matching font preparation.
- src/app/share/ayahShareCard.ts and its tests: matching full-canvas presentation, wider measure, English minimum and Story capacity.
- src/app/components/CollectionShareModal.tsx: implicit Story default only, retaining pre-existing independent changes.
- src/app/components/CollectionShareModal.test.tsx: expected format/copy updates.
- src/app/components/HomeCards.tsx: Home reminder Story initial format.
- src/app/components/ShareFormatSelect.tsx and its tests: always-visible destination tags.
- src/app/i18n/ar.ts and en.ts: size guidance and chat-format name only, retaining independent copy changes.
- e2e/sharing-full-bleed.spec.ts: actual exports/screenshots, body-font/ink/footer checks, native keyboard format selection, 320px/200% picker geometry and focus recovery.
- The scoped phase, decision/index/architecture/design/quality documentation and evidence gallery.

## Components added or modified

No new runtime component or dependency. Existing sharing owners and protected Select remain authoritative. No Masbaha implementation changes.

## User-visible changes

The canvas fills the selected image dimensions; short bilingual readings stay together and longer readings retain measured continuation cards. English has a larger readable minimum. Status sharing starts on 9:16 and feed/chat choices remain explicit. Target applications still own final crop, scale and overlays.

## Accessibility work

Preserved semantic controls, native keyboard selection, Arabic/English direction, focus recovery, protected opaque picker and complete text. Added enlarged-text geometry evidence and visible format destination guidance. Browser checks do not certify physical WhatsApp/TalkBack/VoiceOver behavior.

## Tests added or updated

Exact long Arabic/English reconstruction at Story/Portrait/Square/Tall, per-part citation preservation, >=48px English, Story-safe geometry, frame-free single exports, unchanged footer under balancing and visible destination tags. Existing QCF identity and source tests remain intact.

## Commands run

| Command                                                                                                | Exact result                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm test:run [five sharing unit suites]                                                               | 5 files, 106 tests passed; final run 62.97s.                                                                                                                                                                                                                                                                                                                                                                         |
| pnpm test:e2e [ayah-image-sharing, sharing-benefits-home, new sharing spec] --project=desktop-chromium | 10 existing feature tests passed; 2 new evidence tests initially failed on CSP-blocked fetch of preview blob. Capture now uses decoded image/canvas, without relaxing security.                                                                                                                                                                                                                                      |
| New export spec, Chromium + Firefox + WebKit                                                           | Chromium and Firefox: 4 passed. WebKit: 2 pointer stability timeouts, retained in logs; separate native-keyboard reproduction recorded below.                                                                                                                                                                                                                                                                        |
| New 320px/200% spec, Chromium + Firefox + WebKit                                                       | 6 passed in 4.9m, Arabic and English.                                                                                                                                                                                                                                                                                                                                                                                |
| pnpm typecheck after redundant-condition repair                                                        | Passed (session 88137, exit 0). Final repeated typecheck also passed (session 91083, exit 0).                                                                                                                                                                                                                                                                                                                        |
| Scoped eslint --max-warnings 0                                                                         | Passed, empty lint.log.                                                                                                                                                                                                                                                                                                                                                                                              |
| Scoped Prettier                                                                                        | Initial warnings corrected only in affected files; final scoped check passed: all matched files use Prettier code style.                                                                                                                                                                                                                                                                                             |
| pnpm check                                                                                             | Not green. Initial typecheck caught the redundant condition repaired above; build, lint, toolchain, audio/timing/type-scale/motion stages passed. Coverage stage exposed a failing independent scripts/source-english-editions.test.mjs test and stalled under simultaneous whole-checkout runs. This agent terminated only its own run tree (PID 22060), so complete coverage/format/budget success is not claimed. |
| pnpm build:pages                                                                                       | Vite/PWA build completed. Bundle gate failed: initialRouteGzip 197465 versus recorded 193043 (+2.3%). Shared checkout includes extensive independent changes; causality is not established. No ceiling/baseline change or unrelated remediation was made.                                                                                                                                                            |

Logs: output/sharing-full-bleed-2026-12-04/. Browser build 4362 is isolated, with production mutations redirected to the test backend. Final browser reproduction reuses that immutable local snapshot on port 4364.

## Visual/manual evidence

[Actual screenshots and PNG export gallery](../evidence/sharing-full-bleed-2026-12-04/README.md): dark/light Story, Portrait/Square, Arabic phone/English desktop studio and 320px/200% opaque picker. Inspected actual export body/source bounds and enlarged picker screenshots. These are application captures, not generated artwork.

The separately displayed Masbaha boards are generated concepts. The latest owner steering asks for a radar look; the recommendation uses fine concentric rings, a central stable count and a progress sector that advances with accepted taps. No ambient scanning loop, persistence change or counter-code modification is included. Concept lettering is illustrative; reviewed source strings remain authoritative.

## Documentation updated

ARCHITECTURE.md, DESIGN_SYSTEM.md, QUALITY_CHECKLIST.md, agent DECISION_LOG.md/INDEX.md, scoped phase, this report and actual evidence gallery.

## Decisions recorded

Sharing approved locally; screenshot evidence required; publication explicitly held. Masbaha remains a separate selection/implementation scope.

## Known limitations or remaining risks

- Combined repository release gates are incomplete/blocked; this is a local implementation checkpoint, not release acceptance.
- WebKit pointer stability timeouts in the longer export journey remain distinct from passing narrow picker checks. Do not treat keyboard success as physical-touch acceptance.
- No on-device WhatsApp/Instagram or independent assistive-technology acceptance.
- Existing source-summary behavior and prepared artwork are preserved. Shared screenshot religious content is not edited.
- This agent did not commit, push, upload content, dispatch workflows, deploy or alter release notes.

## Out-of-scope findings

Shared-checkout bundle growth and independent book-tooling coverage failure require their own integrated release owner. Preserve all unrelated pending work.

## Recommended next step

Review the actual sharing evidence and choose the preferred radar counter treatment before a separate bounded Masbaha implementation. Resolve combined gates before any authorized future publication.

## Final verification follow-up

The longer WebKit journey exceeded its 90-second case limit while capturing multiple formats; it also exposed a test setup issue where pointer opening did not focus the button before asserting keyboard restoration. Cases now focus/activate the opener with Enter and verify each image format independently, keeping the same assertions and timeout. The initial WebKit Arabic keyboard run completed its image assertions before its focus mismatch; the English run timed out during screenshot capture. Pointer stability limits remain documented as separate from the passing 320px/200% picker test and are not interpreted as physical-device acceptance. Final per-format outcomes are recorded in webkit-formats.log.
