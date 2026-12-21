# Phase report — Glance responsive layout and accessibility

## Objective

Implement phases 8A and 8B for the six Glance preview widgets and record matched visual evidence. Save the full roadmap for reference.

## Scope completed

Prayer card, prayer strip, prayer countdown, Shorouk and Duha, daily adhkar, and Quran wird in the isolated Android preview.

## Files and components changed

The six widget compositions and `WidgetSpace.kt` under `android/app/src/glanceFeasibility/java/m/azkar/com`. Added compact duration strings in both Android resource locales and `WidgetSpaceTest.kt` in the preview tests. Linked the master plan and this report from the roadmap and agent index.

## User-visible and accessibility changes

- Prayer widgets choose an essential layout from the available width, height and system font scale. Compact layouts measure the localized native text and switch to a short duration when needed. The parent accessibility summary continues to use the full localized duration.
- Morning puts the two relevant time rows first when space is constrained. Daily adhkar retains its heading and one progress indicator where enlarged layouts have room. Quran separates the saved page from the title and reserves room for its reading action.
- The preview retains the current localized routes, system corner handling, color roles and semantic descriptions.

## Tests and commands

| Command                                                                                                      | Result                                                                                                               |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `./gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility` | Passed with 59 unit tests and zero failures. The new tests cover layout boundaries, enlarged type and reading space. |
| `node scripts/check-glance-preview-contrast.mjs`                                                             | 30 pairs passed. Minimum 5.35:1.                                                                                     |
| `git diff --check`                                                                                           | Passed.                                                                                                              |

## Visual evidence

[Before and after gallery](../evidence/glance-8ab/index.html). Frozen Midnight specimens on the Android 15 emulator launcher. Two sizes per family, two languages and 100%, 150% and 200% system type. The gallery contains 72 matched pairs. These comparisons render the families in the same launcher specimen slot.

## Documentation updated

[Master plan](../phases/GLANCE_MASTER_PLAN_2026_12_21.md), implementation roadmap and agent index.

## Decisions recorded

Use a single row for enlarged prayer data in short hosts where the prayer name and duration fit. Use the localized shortest duration where needed. The preview APK and screenshots are local. Earlier unpublished work shares the worktree, so this phase is uncommitted.

## Remaining verification

TalkBack navigation, real launcher resize per provider, older Android, physical OEM devices, longer content and theme variants remain separate acceptance checks. The 344 × 252 dp English prayer card still abbreviates Maghrib in its five-prayer row at 100% text, as it did in the baseline. Production and migration review remain open.

## Recommended next phase

Phase 8C composition polish, informed by provider-level TalkBack and physical resize testing.
