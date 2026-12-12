# Phase Report — Content Sync recovery and prayer profiling

## Objective

Recover private content refresh and measure compact-prayer work before further optimization.

## Scope completed

Incremental payloads inherit a missing row discriminator from the validated mutation envelope. Complete replacement and conflicting identity rejection remain enforced. Prayer steps measure setup, selection, pointer and keyboard interaction, persistence, geometry, reload, screenshots and accessibility. CI reports aggregate each named step by browser project across every attempt.

## Files changed

The sync engine and its regression suite, compact-prayer spec, browser timing reporter and tests, testing guide and Quran operations guide.

## Components added or modified

Server Content Sync importer and test diagnostics.

## User-visible changes

Restore the existing private content refresh path.

## Accessibility work

Preserve prayer interaction, geometry and accessibility coverage.

## Tests added or updated

Missing row discriminator and conflicting type, ID and missing ID regressions. Named-step aggregation across attempts excludes nested double counting.

## Commands run

- Sync and maintenance unit suites passed 25 tests.
- Timing reporter suite passed 5 tests.
- Authenticated read-only maintenance applied 36 mutations and projected 604 pages with the reviewed metadata.
- Six Firefox/WebKit prayer profiling cases passed without retries.
- Final Chromium screenshot and persistence checks run before push.
- The tracked hook and complete hosted quality gates validate the final commit.

## Visual/manual evidence

Ignored local output/feedback-audit holds the profile and five-run reports. Browser traces include the named diagnostic steps.

## Documentation updated

Testing and deployment guide and private Quran content operations guide.

## Decisions recorded

Normalize only the envelope discriminator. Keep source payload fields and identity checks. Profile before accepting another speed improvement.

## Known limitations or remaining risks

The five-run inventories vary from 7791 to 7834. Medians are 45.15 elapsed minutes, 504.43 runner minutes and 99.885 percent first-attempt pass rate. Local WebKit geometry observations consumed 33.2 seconds across ten measurements, compared with 5.3 seconds in Firefox. These observations do not establish a CI cost saving.

## Out-of-scope findings

Other intermittent cases require their own first-attempt trace review.

## Recommended next step

Verify the production private refresh and review full CI prayer-step timings before changing test execution.
