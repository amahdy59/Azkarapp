# Progress dashboard phase

## Objective and scope

Make the four summary metrics and the selected day's records readable across desktop, tablet and phone. The review route is /#/progress/month.

## Components and files

ProgressDashboard and ProgressMetricCard present one row of four cards on wide layouts, with thicker target bars and activity-specific empty guidance. The progress screen stylesheet keeps the calendar and day details side by side on wide screens and stacks them on tablets. ProgressHeatmap adds inline phone details and keeps the focused date sheet. English and Arabic text lives in the progress dashboard dictionary.

The daily-record index derives prayer entry presence from existing tracking records. A zero count from a saved entry can now be distinguished from an absent entry. The calendar uses a hollow circle for absence, a dash for unavailable values and numerals for counts. A real target with a known count gets a small indicator alongside its text value. Weekday labels reuse locale formatters.

## Accessibility and tests

The dashboard and heatmap unit tests cover empty metric guidance and the saved-zero case. The card, dashboard and calendar browser specs cover responsive geometry, zoom, themes, keyboard activation, filters, selected dates and accessibility scans. The component and selector tests passed all 33 cases.

The final Chromium run passed all 29 cases across progress-card-design, progress-dashboard and progress-heatmap. A separate run of progress-heatmap passed all nine cases across Chromium, Firefox and mobile WebKit after the date-grid assertion was scoped to its semantic group.

The full pnpm check run passed in 626.3 seconds. The responsive layout and test refinements landed during this run. The subsequent production browser build exercised the final layout, and targeted formatting passed on every changed file.

## Evidence and review

Open the monthly overview, select a date, switch the activity, and compare the count and unit with its day details. Try the same flow in Arabic and English, then enlarge text on a narrow screen. The local screenshot dashboard-month-preview.png records the Arabic desktop layout. Screen-reader and physical handset review remain open.

## Next phase

Pause for owner validation. The next approved-plan group covers Home, Qiblah and Masbaha.
