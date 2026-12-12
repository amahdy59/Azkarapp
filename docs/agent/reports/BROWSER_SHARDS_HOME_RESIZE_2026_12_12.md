# Home resize regression and browser shard allocation

## Objective and scope

Make the Home resize regression distinguish a completed responsive layout from a visible card left over from the desktop layout. Shorten the busiest browser shard while preserving the complete five-project inventory.

## Changes and contracts

- The Home test starts at its scenario time before navigation. It checks the responsive summary and sticky header before taking the anchor baseline, confirms the scroll moved, and keeps the original 64 px limit, expanded disclosure and prayer-dialog checks.
- The browser partitions assign one shard to responsive Chromium, three to desktop Chromium, four to Firefox and eight to WebKit. The existing scheduler, weights, coverage checks and Playwright settings apply.
- The testing and deployment guide records the allocation and corrects the timing baseline provenance. This change affects test fixtures and CI scheduling only. The application has no visual or accessibility changes.

## Evidence

- [Prior release Quality](https://github.com/amahdy59/Azkarapp/actions/runs/48874710964) took 52m 10s and 496.0 runner minutes. Its Arabic Home WebKit trace recorded an 81 px shift against the 64 px limit.
- Replaying the prior release with the same historical weights reduced the largest sum of recorded test durations assigned to a shard from 134.7 to 95.7 minutes. Workers execute tests concurrently. Measure the actual elapsed time and total runner minutes in the candidate and release workflows.
- The scheduler and pipeline Vitest suites passed 10 tests. The browser inventory command verified 7,791 cases across 16 shards.
- The resize scenario passed 18 of 18 local cases with retries disabled across both languages and three engines, repeating each combination three times. An earlier draft waited for an optional Qibla button absent from the desktop fixture. The final check uses the prayer summary rendered in both layouts.

- Hosted Chromium also exposed a separate tracking-dialog race during the desktop-to-phone switch. The RTL geometry test now measures both edges in the mounted phone drawer and checks the original 12 px gap. Five local Chromium repetitions passed with retries disabled.

## Release verification

Compare the merged report, first-attempt failures and slowest shard against the prior release. The exact-commit Quality, Security and Cloudflare runs provide the release evidence. Passing this fixture does not establish that all resize or device interactions are free of intermittent failures.
