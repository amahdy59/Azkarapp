# Pilot review follow-up

## Objective

Check the polished Prayer Card and Quran Wird setup screens in Arabic and English at 100% and 200% text before widening the configuration scope.

## Change

The settings activity reads its display language from the same validated data source as its preview. In fixture mode that source is the frozen preview projection. Normal operation continues through WidgetPlanStore.

## Verification

The final preview build, all 64 unit tests and Android lint passed with Kotlin incremental compilation disabled. All 30 contrast pairs passed with a minimum of 5.35:1. Git diff whitespace checks passed.

The Android 15 emulator captures cover both setup screens, both interface languages and 100% and 200% system text. The Prayer Card retains its independently saved Arabic, Light and Minimal choices. Quran Wird retains English, Dark and Minimal. At 200% the form scrolls, and the fixed Save and Cancel row stays above the system navigation bar. Sample size is Compact in these captures.

## Evidence

[Review gallery](../evidence/glance-8d-review/index.html) provides language and text-scale selection. Earlier expanded specimens remain in the pilot evidence directories.

## Limitations and scope

The setup review uses one stock Android emulator. TalkBack and physical OEM launcher acceptance remain outstanding. These preview changes are local and uncommitted. No further provider configuration was enabled during this review.
