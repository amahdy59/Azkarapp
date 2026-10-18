# Phase Report — Shared chrome frost and accurate mosque wording

## Objective

Apply the owner's requested common sidebar/header Glass material and exact Arabic mosque label. Existing push authority continues for this follow-up; supersede the first release candidate after inspecting its failed jobs.

## Plan before implementation

Reuse header tint/sheen and one common fixed 32px chrome frost for navigation and headers, preserving ordinary cards and opaque/accessibility fallbacks. Render the existing cached scene behind Home navigation too, with a distinct diagnostic scene identifier to preserve the Home scene's existing contract. Keep independent App/Home material settings. Rename mosque actions to صليتها في المسجد / Prayed at the mosque; home records remain independent and do not tick mosque attendance. Keep the statistics table's general record heading distinct. Inspect CI failure logs, repair obsolete Progress browser routes/scroll-owner assertions, test locally, refresh/archive release notes and push via intact hooks. Require exact-commit Quality/Pages and live smoke.

## Scope completed

Implementation and verification in progress.

## Files changed

App scene composition, AppSceneBackground/TimeOfDayBackground, shared material tokens/CSS and Home header override; Arabic/English strings, prayer tracker summary/test and existing action/screen label tests. New chrome parity browser checks; existing glass/accessibility/responsive regressions. This report and design/decision/index notes.

## Components added or modified

Existing scene components, shared chrome, PrayerTrackerCards and read-only PrayerProgressSummary. No dependencies or persisted schema changes.

## User-visible changes

Sidebar, rail and navigation/header surfaces share 36% tint, restrained sheen and fixed 32px/135% frost in App Glass. Home navigation has actual scenery behind it. Home's independent solid/Glass choices remain. Mosque recording actions explicitly name the mosque; a home record remains shown as home without being counted as mosque attendance. The statistics breakdown continues distinguishing mosque/home from absent records.

## Accessibility work

Preserve native semantics, focus, targets, complete text, direction and existing forced-color/high-contrast/reduced-transparency/unsupported-filter recovery. Fixed frost does not animate. Exact material/contrast and visible-scene browser assertions are required; physical device appearance remains manual.

## Tests added or updated

Mosque/home/legacy record units; exact shared material and scene browser checks. CI responsive failures came from a removed Progress recording-dialog route and observing the inner Progress header instead of its owning controls; replace these with the reachable prayer information dialog and actual sticky owner, preserving axe/opacity/geometry assertions.

## Commands run

25 focused units passed (6.77s, exit 0). Further verification pending.

## Visual/manual evidence

Pending output/playwright/chrome-parity captures. The earlier warm text-area patch is scenery beneath reading Glass; this phase does not change reviewed glyphs or content.

## Documentation updated

This report, design/decision/index. Follow-up release notes pending.

## Decisions recorded

Owner explicitly requests matching sidebar/header frost and accurate mosque wording. Supersedes scroll-strength-varying header frost while retaining native scroll state and focus recovery.

## Known limitations or remaining risks

Frost appearance depends on actual background detail and device compositing. Complete browser inventory remains mandatory CI. No automated-only compliance claim.

## Out-of-scope findings

Prior candidate responsive CI failures are documented above and repaired within the release obligation.

## Recommended next step

Finish verified follow-up release and production smoke.
