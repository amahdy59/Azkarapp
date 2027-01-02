# Seven-question Quran quiz implementation

Date: 31 December 2026

## Objective

Expand the reviewed Quran word quiz from one daily prompt to a seven-question session while preserving existing records, offline use, source identity and accessible Home behavior.

## Implementation

- Added a deterministic seven-entry selection helper over the existing 30-entry reviewed deck.
- Added a version 2 session record with indexed answers while keeping the existing storage key and reading legacy single-answer records as question one.
- Preserved duplicate protection, current-day validation, private-data erasure, storage-blocked transient sessions and review exposure tracking.
- Added a compact progress announcement, “Question n of 7”, and sequential navigation in the existing card. The original answer feedback, Mushaf deep link, Arabic/English copy and keyboard behavior remain in place.
- No Quran text, word meaning, source attribution or reviewed content changed.

## Verification

- Focused content and persistence unit tests: **9/9**.
- Focused Home component/unit inventory: **12/12**.
- Home browser suite: **28/28** across Chromium and Firefox smoke.
- The browser regression confirmed two unique answers are written as a version 2 session after advancing from question one to question two.

## Remaining

The session currently exposes seven questions sequentially and keeps the existing single-card presentation. A future design pass could add a completion summary or per-question review only if that improves learning without adding pressure or changing the source contract.
