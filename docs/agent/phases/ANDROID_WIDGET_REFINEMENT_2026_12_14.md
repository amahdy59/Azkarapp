# Android widget refinement — approved 14 December 2026

## Authority and isolation

The owner approves all recommendations from the pre-implementation review, retaining supplied mockups/artwork as references and requiring UX, visual-design and efficiency best practices. Work in `codex/android-widget-refinement-20261214` from fetched `origin/main` `79213fb1`. Preserve all other worktrees. Integration into main and production publication are outside this side-branch task.

## Approved decisions

- Reuse Java RemoteViews, generated semantic colors/product icons, scalable native typography and existing calculation, source, route and normalized state owners. Preserve existing provider identities and the separate original overview/rail.
- Night maps to Midnight. Light/Dark/Night share geometry. No new green/teal palettes. Solid/Glass and accessibility fallbacks remain.
- New responsive prayer variants may use a metadata header, superseding the physical bottom-left date rule for those variants only.
- Dynamic text, times, progress and controls remain native. At most one illustration; omit it at constrained sizes/enlarged text, from expanded timetables and from TalkBack.
- Direct Tasbih/Undo requires a dedicated durable-action phase. The presentation snapshot never becomes the authoritative count store.
- Sunrise/Dhuha are supporting entries, never obligatory prayer identities or attendance. A reviewed Dhuha timing definition is required before claiming an exact time.

## Plan before code changes

1. W0: retain references/checksums, record contracts, capture baseline and map requirements.
2. W1: add a responsive prayer provider alongside existing providers: compact, focused, five-prayer strip, overview and expanded native templates; host-driven countdown, timezone-correct formatting, optional location/artwork, native configuration and source-bounded supporting entries. Add projection/policy/native geometry tests and actual screenshots.
3. W2: real routine progress/continuation, contextual Dhikr and Quran/Hadith refinements through existing reviewed data owners.
4. W3: durable native Tasbih command recording/reconciliation, then explicitly started after-prayer sessions. Test concurrency, process death, Undo, account changes and multiple instances before activation.
5. W4: stable adaptive companion, gallery/pinning/reconfiguration and final integration evidence.

Each stage is separately reviewable. Run focused tests, native compilation/lint/unit/instrumentation, repository check and applicable browser checks. Do not claim device/TalkBack, power or memory acceptance without measurements. Full gates and fresh-main reconciliation precede any future merge.

## Current checkpoint

### Owner continuation approval

The owner now explicitly requests extending the current timing engine for Dhuha/other important timings and completing all widget refinement. Proceed through the already-approved stages sequentially without another planning gate. The supporting engine exposes approximate Dhuha opening (sunrise +20m), closing (Dhuhr -10m), a mid-morning suggestion and dated sunset/next-Fajr night midpoint/last-third instants. The five obligatory prayer times, prayer identities and tracking rules are unchanged. Source evidence and approximate labels are mandatory. This supersedes leaving Dhuha unavailable in W1.

W0 references and W1 native prayer-family implementation/verification are recorded in the [phase report](../reports/ANDROID_WIDGET_REFINEMENT_W1_2026_12_14_REPORT.md) and [requirement ledger](../evidence/widget-program-2026-12-14/REQUIREMENTS.md). The W1 report is historical; its unavailable-Dhuha checkpoint is superseded by the documented approximate timing engine. The subsequent [ecosystem continuation](../reports/ANDROID_WIDGET_ECOSYSTEM_2026_12_14_REPORT.md) implements the remaining provider families, actual progress, native counter actions and gallery, with in-app sequence/counting and device-validation limits recorded explicitly.

## Reference integrity

All six owner boards are retained under `../evidence/widget-program-2026-12-14/references`, with original names and SHA-256 in `manifest.json`. They are reference-only, never runtime widget backgrounds. The artwork pack README calls its palettes screenshot-derived and native runtime untested. Start with its supplied tintable VectorDrawable; do not package unused full-resolution artwork.

## Owner visual correction

The owner rejects the first ecosystem screenshots and specifically requests high-quality SVG illustrations plus options with and without artwork. Correct the shared reading/companion anatomy, full-width actions and native option controls; import the supplied SVGs with the Android SDK into gradient VectorDrawables. Capture paired Minimal/With artwork variants, themes, directions and enlarged/compact recovery. Prove pin-choice persistence and retain the reference boards. No main merge or deployment is included.
