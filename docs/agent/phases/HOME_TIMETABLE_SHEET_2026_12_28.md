# Home timetable sheet — Phase 4A continuation

The Home prayer section now has a one-tap **View prayer times** action. It opens the shared protected modal surface with the saved location, local date, five calculated prayers, sunrise, the approximate Duha window and the last-third start through the following Fajr. Supporting rows are informational and remain separate from prayer tracking.

The sheet uses the existing local prayer calculation and `getDailyWorshipTimes` instant contract. It does not alter the Home strip, stored records, reminder scheduling or prayer tracking. Missing sunrise or invalid Duha windows are disclosed as unavailable.

## Targeted verification

- `pnpm exec tsc -p tsconfig.json --noEmit` — pass.
- Scoped ESLint for the changed source and dictionaries — pass.
- `pnpm exec prettier --check` for changed source and dictionaries — pass after formatting.
- `pnpm test:run src/app/components/PrayerTimetableSheet.test.tsx` — 3/3 pass with pinned pnpm 11.19.0.
- Production preview build completed on port 4197. The existing `home-learning-entry` browser suite was attempted against that build; it hit its pre-existing 90-second wait for `home-learning` before reaching the new timetable surface (2 failures, 2 interrupted, 11 not run). No timetable-specific browser assertion failed.

## Remaining acceptance

The full repository check and cross-browser matrix remain release gates. DST boundary, physical device, screen-reader and production deployment evidence remain pending.
