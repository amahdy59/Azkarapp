# Approved Android widgets — isolated local implementation

## Authority and release boundary

The owner accepts the five Arabic light/dark concept boards and requests beginning implementation without affecting the current release. Work only in `codex/android-widgets`, started from `5b544fa9` and fast-forwarded to the local release baseline `8790382d`, in its separate worktree. Do not change the release checkout, release notes, workflows, production configuration or remote state. No push/deployment. A separate preview application ID must prevent installation from replacing the released app or sharing its data.

## Inspected boundaries and plan before editing

Reuse the Java RemoteViews providers, Capacitor widget bridge, normalized application state, existing offline prayer calculation/IANA conversion, progress-day and Quran goal selectors, reviewed reminder catalogue and route parser. Preserve v1 support for installed older binaries. Native content comes from deterministic exact copies of reviewed source records, not newly authored religious text.

1. Add a capability-negotiated v2 presentation snapshot with bounded future prayer/context windows, no coordinates/accounts/credentials, per-routine expiry and guarded asynchronous publication. Preserve current v1 cards and provider identities.
2. Implement separate responsive prayer, four-wird, hadith, Quran and read-only tasbih layouts, shared opaque light/dark materials and per-instance configuration. Add allowlisted routes, offline native source reading and recovery for missing/corrupt/expired projections. No widget action records worship or increments counters.
3. Refresh from app state/resume, normal Android widget callbacks and clock/date/timezone/boot changes; use inexact one-shot boundary refresh without exact-alarm access or new permissions. Bound schedules and never advertise exact refresh or unlimited closed-app coverage.
4. Test snapshot dates/DST/rollovers, old-host compatibility, source-byte fidelity, routing, corrupt data, independent instances and native lifecycle. Build a separately identified preview APK, collect actual emulator screenshots, run targeted web/native regressions and repository quality gates.
5. Record scope, exact results and physical-device limits in the phase report. Merge/publication stays outside this approval.

## Acceptance

All five approved families are available in the launcher, with Arabic/English direction, readable opaque themes, large native targets and enlarged-text recovery. Every routine opens independently. Hadith quotation/source remain intact or the widget offers its complete offline reading rather than clipping a quotation. Day-specific completions expire; saved Quran/tasbih positions are labelled saved state. No projection writes to application persistence. Multiple instances retain independent presentation settings. Physical Vivo launcher/TalkBack/OEM acceptance is not inferred from emulator results.

## Approved visual refinement

The owner approved the five-widget family and full-surface Glass. Prayer location uses the physical top left and the date uses the physical bottom left in both languages whenever the widget has room for metadata. Compact prayer prioritizes the next prayer and time. The app's palette supplies the native surface, ink and emphasis colors. A per-instance material follows the app by default, with Solid and Glass overrides. Glass tints the whole native widget over the launcher's actual background. High contrast and reduced transparency take precedence. Complete reviewed quotations, saved Quran position and tasbih count remain read-only.

## Visual reference

The owner supplied evidence/android-widgets-2026-11-30/references/approved-solid-and-full-glass.png while implementation was in progress. Keep its left-aligned metadata, filled next-prayer tile and gold underline as the visual reference. Native Glass uses a contrast-preserving static tint across the whole surface. Portable launcher wallpaper blur remains a platform limitation.

## Typography and graphic refinement

The owner requests closer related text, clearer native type sizes and a refined tasbih graphic. Group title/detail/action content, use 4–6dp related gaps, retain scalable system text with Arabic fallback and 48dp actions, and replace the plain counter ring with a bounded beaded progress graphic. Preserve the approved physical metadata corners, theme/material behavior and devotional source integrity. Verify compact sizes, English/Arabic, 200% text and generated source freshness before collecting updated evidence.

## Compact vertical spacing

The owner requests a substantial reduction in related-text spacing and card top/bottom padding. Use 8dp outer vertical insets, 1dp explicit related gaps and 4dp routine-tile vertical insets. Keep 48dp action targets and existing type sizes, with complete quotation/source and enlarged-text verification.

## Content-sized cards and native type

The owner selects native accessible text after reviewing Android's custom-font restriction. Match the application's hierarchy using platform families. Default each widget to Fit content with a Fill widget space alternative in appearance settings. Keep full-surface material within the visible card and actions on that surface. Use a rounded progress arc with a neutral track and position marker for tasbih.
