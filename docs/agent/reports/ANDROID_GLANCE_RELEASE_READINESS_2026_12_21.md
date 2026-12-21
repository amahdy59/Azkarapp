# Glance release readiness — 21 December 2026

## Objective

Review the six-provider Glance candidate and identify the work required before a production Android release.

## Candidate state

The candidate is in `codex/glance-feasibility-20261219` with local, uncommitted work from phases 8A–8H. `origin/main` is `6e431c62503c3ba222c4ace9dedf51afd1f5fc04`; the separate local `main` checkout has unpublished work at `b27895f3`. Neither checkout was changed by this readiness review.

The 8H reference contains 412 Android 15 emulator specimens with zero blank captures, ellipses or missing essential values. Fifteen cases retain Arabic text-bound warnings. The latest prayer timeline has rounded selected/current cues, smaller selected padding, five visible icons and a lower current-prayer underline.

## Production integration boundary

`android/app/build.gradle` compiles `src/glanceFeasibility/java` and resources into the Android app. The production manifest now registers all six Glance receivers, their configuration activity, picker preview initializer and refresh receiver alongside the existing hybrid widget providers. Existing placed hybrid widgets retain their receiver identities. An ordinary release APK now lists the six new Glance entries in addition to the existing entries. The production timetable publish path sends the app-scoped refresh event after saving validated data.

## Verification completed

- Android preview assembly and unit tests passed after the latest prayer spacing/icon change.
- Android ordinary release APK assembly passed with no Glance preview flag.
- The 412-case visual matrix ran after the latest change. Its 15 flagged cases and 48 Arabic text-bound signals are unchanged. English and Arabic prayer countdown specimens at 115% and the English expanded prayer card were visually reviewed.
- `adb devices -l` found only `emulator-5554`. Physical launcher placement, resizing and TalkBack remain unverified.
- `pnpm check` initially failed before stages because `quality-receipt.mjs` used Node's default 1 MiB subprocess buffer to enumerate 2,800 untracked files. Raised only the Git listing buffer to 16 MiB. The full rerun passed toolchain, typecheck, browser test types, build, lint, unit tests, bundle budget, CSS utilities and domain checks. Its formatting stage reported 41 local evidence, documentation and script files; those files were formatted after the stage completed. The final `pnpm format:check` passed. No assertions or budgets changed.

## Release gate

Production registration was authorized by the owner and verified in the merged release manifest. Physical launcher placement, existing-install upgrade survival, resizing and TalkBack remain open before Android distribution. The current web deployment is independent of this Android work. A clean candidate must exclude interim screenshot archives and unrelated local main work, then pass exact-commit local hooks and CI before any production deployment.

## Production registration follow-up

Changed `android/app/src/main/AndroidManifest.xml` to register the six Glance providers, configuration activity, picker preview initializer and refresh receiver. Changed `AzkarWidgetsPlugin.publishV2` so a successful production projection publication sends the same app-scoped timetable-change event used by the preview. `:app:assembleRelease`, `:app:assembleDebug` and `:app:testDebugUnitTest` passed, and the merged release manifest contains all nine expected components. Installed the ordinary debug APK on the isolated Android 15 emulator; `dumpsys appwidget` listed all six Glance receivers. The existing hybrid providers remain registered for placed-widget continuity. No APK was installed on a personal device or distributed.

## Connected phone handoff

On 21 December 2026, installed the ordinary debug APK on the connected CPH2663 phone with `adb install -r`. The main app was not present before installation, so this was a fresh install. Android reports package `m.azkar.com`, version code 6 and version name 0.0.1. Launched the app; `MainActivity` became the top resumed activity and the app process remained running. `dumpsys appwidget` listed all six Glance providers. Launcher placement, resize, configuration interaction and TalkBack are ready for the owner's on-device review; those behaviors were not claimed as verified by this smoke check.
