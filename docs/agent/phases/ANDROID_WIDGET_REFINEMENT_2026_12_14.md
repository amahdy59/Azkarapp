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

## Prayer-card artwork follow-up

The owner asks specifically about the prayer cards after the reading-card correction. The five native responsive layouts already exist, but retained the earlier tintable silhouette. Complete the approved reference treatment for prayers: import the supplied mosque-arch SVGs in all three themes, place artwork in an independent logical column in spacious Focus/Overview cards, prove Minimal/With artwork and reapplication, and retain minimal strips/expanded tables. Add a compact horizontal headline with a host countdown when at least 180×100dp at normal text allows it. Keep narrower/enlarged recovery, calculated timing instants and chronological expanded table unchanged. Verify native geometry/themes/directions/tomorrow and existing timing/source tests before recording screenshots.

## Owner numeral, density and material correction

The owner requires Arabic-Indic digits in Arabic layouts and Latin digits in English layouts, tighter spacing, no separators, date and location on one row (location at the physical left), bold upcoming time, a relevant prayer icon and progress toward the next prayer. They request a more graphical/textured finish matching the new supplied references. Buttons must stay below 40px; the latest explicit request reduces them further to 36dp. This supersedes the earlier 48dp button geometry and per-instance numeral overrides for this isolated native widget scope. Native selected-value text moves outside the one-line controls to retain enlargement without increasing control height.

The Android Chronometer uses launcher/device locale, so native TextViews present localized minute countdowns. One shared non-wakeup inexact minute alarm refreshes placed prayer providers, with existing boundary alarms retained; OEM/idle delay remains explicit. No second-level app timer, new service, network polling or exact-alarm permission. The dated previous Isha comes from the existing location/timing engine for before-Fajr approach progress. Gradient surfaces derive from existing semantic tokens. Supplied vector geometric texture stays within the artwork column, away from functional text. Validate every family/theme/language with opposite device locale, normal/200% text, exact 36dp controls, interval progress and native screenshots.

The owner additionally requires no overlapping decorative graphics and language-relative next-prayer alignment (right Arabic, left English). Remove the pattern behind the mosque; retain the subtle native gradient/border finish and one illustration in its own column. This supersedes the initial texture-under-illustration experiment.
