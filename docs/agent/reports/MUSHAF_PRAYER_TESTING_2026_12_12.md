# Phase Report — Mushaf selection and compact prayer testing

## Objective

Make the Mushaf selection journey reliable within bounded test deadlines and reduce compact-prayer browser calls.

## Scope completed

Split each Arabic and English Mushaf journey into independent gesture and study-resource cases with a fresh spread reader. Combine prayer geometry observations in one browser call and use locator keyboard activation to focus checkbox controls.

## Files changed

- e2e/mushaf-selection-gestures.spec.ts
- e2e/compact-prayer.spec.ts

## Components added or modified

The changes affect browser specs.

## User-visible changes

These changes improve test execution and failure diagnosis.

## Accessibility work

Preserved keyboard selection, focus return, text-spacing, axe, target-size and geometry assertions.

## Tests added or updated

Each language now has independent gesture and translation/Tafsir cases. All prayer interactions and restoration checks remain covered.

## Commands run

The two complete specs ran in Chromium, Firefox and WebKit with zero retries. 119 passed and one wide Arabic Fajr case exhausted its deadline. That case then passed two isolated repetitions with zero retries.

The tracked pre-push gate and full hosted release checks validate the final candidate.

## Visual/manual evidence

Browser reports, failure trace and isolated rerun evidence are retained under output/feedback-audit and output/browser-runs in the release checkout.

## Documentation updated

This phase report.

## Decisions recorded

Use independent journey deadlines and fewer geometry round trips.

## Known limitations or remaining risks

The first complete local run included a WebKit timeout. Hosted full-suite results determine release readiness. Reduced browser calls have not established a CI cost saving.

## Out-of-scope findings

Existing intermittent cases require their own trace-based review.

## Recommended next step

Compare the final main run with the five-run baseline.
