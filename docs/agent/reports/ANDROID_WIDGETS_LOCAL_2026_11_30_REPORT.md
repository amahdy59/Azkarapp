# Phase Report — Android home-screen widgets

## Objective

Implement the approved prayer, four-wird, Quran bookmark, saved tasbih and relevant-hadith widgets on codex/android-widgets for later merge.

## Scope completed

Preserve the original provider identities and older-host v1 contract. Add a capability-negotiated native v2 projection, bounded seven-day schedules, deterministic reviewed content assets, per-instance themes/materials, offline hadith reading, allowlisted navigation and responsive native layouts. The branch incorporates local main baseline 8790382d through a fast-forward. The release checkout and remote state were outside this phase.

## Files changed

- src/app/native/widgetPlan.ts and widgetHadithIndex.json project normalized app data.
- src/app/hooks/useNativeServices.ts publishes guarded native updates. App.tsx, vite.config.ts, tsconfig.json and useNativeServices.browser.ts use the existing platform-alias pattern.
- android/app/src/main/java/m/azkar/com/Widget*.java and HadithWidget.java implement rendering, configuration, validation, content, reading and lifecycle.
- android/app/src/main/res/layout/widget*.xml, drawable/widget*.xml, values*/widget*.xml and xml*/widget*.xml provide responsive resources.
- scripts/pack-widget-content.mjs and pack-widget-design.mjs generate reviewed content, application colors and official product icons.
- Android test/debug sources and create-widget-fixture.mjs provide isolated emulator evidence.
- src/app/native/liveUpdate.ts disables OTA updates in the explicitly identified widget preview build.
- Phase, decision log, index, architecture and design documents record the contract.

## Components added or modified

Five native RemoteViews families, appearance configuration, complete offline hadith reader, native snapshot store and refresh receiver. No runtime dependency was added.

## User-visible changes

Prayer location is physically top left and date bottom left in both languages when room permits. At minimum height, prayer/time take precedence. Tomorrow's next prayer is explicitly labelled. Four independent routine destinations retain visible completion at enlarged text. Quran resumes the saved page. Tasbih opens the durable in-app counter. Hadith uses complete reviewed quotations and opens a full offline source reading. Solid and Glass follow application colors with independent widget overrides.

## Accessibility work

Native labels, decorative-icon exclusion, 48dp configuration/actions, focus resources, completion checks and descriptions, RTL/LTR and 200% text recovery. Text/background contrast is checked in all three palettes and on Glass composited over white/black wallpaper extremes. Reduced transparency, forced colors and application high contrast select Solid. Android 14+ increased contrast also selects Solid when rendering. Manual TalkBack, Switch Access, physical-device and OEM launcher acceptance remain pending.

## Tests added or updated

Projection tests cover DST, boundaries, privacy, cancellation, routes and material settings. Bridge tests cover older hosts, native v2, cancelled work and web behavior. Content/design tests verify source fidelity, generated freshness and contrast. Native policy tests cover routes and intervals. Eight instrumented tests exercise all families/themes, actual RemoteViews layout, large text, compact sizes, corner coordinates, full-surface alpha, per-instance configuration, expired state, invalid publications and offline reader navigation.

## Commands run

| Command                                                                                                     | Result                                                 |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| pnpm install --frozen-lockfile                                                                              | Passed                                                 |
| pnpm test:e2e:fast --workers=1                                                                              | 28 passed on final browser entry points                |
| Application-scoped assembleDebug, assembleDebugAndroidTest, lintDebug, testDebugUnitTest with widgetPreview | Passed, 18 native unit tests, zero lint errors         |
| Android WidgetIntegrationTest                                                                               | 8 passed in 161.682 seconds on the final native layout |
| pnpm android:sync and :app:bundleRelease                                                                    | Passed, release AAB excludes WidgetEvidenceActivity    |
| pnpm check --serial                                                                                         | Passed in 410.9 seconds with enforced coverage         |
| pnpm build:pages and pnpm audit:prod                                                                        | Passed, no known production vulnerabilities            |
| git diff --check                                                                                            | Passed                                                 |

The first check run passed its full unit/coverage, lint, typecheck and build stages. It found a generated JSON formatting problem and a total bundle ceiling failure. The content generator now uses the repository formatter, and browser builds exclude native service code through the existing platform-alias pattern. The final browser bundle passed the unchanged budget. The platform split initially missed the Vitest alias, which was then added and verified by the composition suite. Report formatting was corrected after the full gate identified it. A native resource build was retried after removal of an unused generated file overlapped compilation.

## Visual/manual evidence

Evidence is in ../evidence/android-widgets-2026-11-30. Full-screen screenshots are unedited captures of actual Android AppWidgetHostView rendering on an isolated API 35 emulator at 720×1600, density 280. Files ending -surface capture the actual native window drawing bounded to the widget, for comparison with the reference. Full-screen header labels explicitly identify fixed review fixtures. Fixture data uses real prayer calculations for Cairo on 30 November at 10:30, sample saved page/count and an exact reviewed N02 quotation. Wallpaper comparison uses an existing application photograph within the evidence harness. These captures establish native rendering, with launcher/OEM validation still required.

## Documentation updated

Phase brief, decision log, working index, design system, architecture and this report.

## Decisions recorded

The owner approved the five-widget family, physical left corners for location/date and Glass over the entire widget. Implementation uses a static translucent theme tint, with brighter application ink roles on dark Glass. Android RemoteViews has no portable wallpaper backdrop-blur API, so launcher wallpaper remains visible through the native surface with a subtler effect than the generated concept. No wallpaper access permission is requested.

## Known limitations or remaining risks

- Refresh uses inexact Android scheduling. OEM battery restrictions can defer updates. Seven days of prepared data require a later application refresh.
- Glass uses 204/255 surface alpha to preserve contrast. Per-widget backdrop blur from the concept is unavailable through the current native host.
- Physical Vivo launcher, TalkBack, Switch Access, high-contrast change timing and multiple launcher implementations require acceptance on devices.
- The isolated preview disables OTA and uses an inert loopback API endpoint. Offline widget review is available; backend synchronization needs acceptance in a configured build.
- Installed native binaries need a future Android release. The web deployment alone cannot install these providers.
- Full exact-commit CI and deployment belong to the subsequent merge/release cycle.

## Out-of-scope findings

An unscoped assembleDebugAndroidTest invocation attempted dependency test APKs and encountered duplicate Kotlin test dependencies. Application-scoped instrumentation assembly succeeds. A parallel full check timed out in an existing Mushaf cache test. Its seven tests passed independently, and the complete sequential check passed without changing assertions or timeout. Native lint reports existing dependency/platform warnings, with zero errors.

## Recommended next step

Review the isolated preview and device accessibility/launcher behavior, then merge through the repository release gates.
