# Phase 8 learning questions and benefits audit

Date: 31 December 2026

## Objective

Review the daily learning and benefit surfaces, determine the safe scope for seven daily Quranic questions, and identify quiz formats supported by existing source-bound data and APIs.

## Findings

- The Home Quran word quiz currently has a reviewed deck of 30 distinct word questions. It presents one question per civil day, rotates answer positions, stores one answer per day, and links the answer to the canonical Mushaf ayah and reviewed word-meaning source.
- The current one-answer storage contract is deliberate. Moving to seven questions per day needs a versioned record containing question identity, answer state, timestamps and completion semantics. It must migrate or preserve existing `v1` records, avoid repeating a word within a day, remain offline-safe, and define whether “daily completion” means seven answered questions or a lighter study goal.
- The audited daily ayah, reviewed hadith, weekly sourced story, word-meaning study and reader benefits are already source-bound and have explicit offline or unavailable states. They are safer extensions than inventing a new religious quiz type.
- The existing Quran word deck can support a seven-question session by selecting seven unique reviewed entries, but this should be implemented only with the storage and progress contract above and a content-review signoff for the selected daily sequence.
- Safe future quiz formats using existing data are: Quran word meaning in canonical ayah context, exact ayah-to-reference matching, source-backed Tajweed word rule recognition after the existing study surface is stable, and reviewed hadith/source recognition. Free-form religious rulings, generated interpretations, or unsupported authenticity quizzes are outside the safe API boundary.
- The generic istighfar benefit copy remains a content-review issue. This phase does not rewrite reviewed benefits or add hadith claims. Any addition about the Prophet’s daily istighfar count needs a primary-source citation, wording review, Arabic/English parity and content-authoring approval.

## Verification

The focused unit inventory passed **55/55** across seven files, covering the Quran word deck, answer persistence, daily ayah, daily hadith, benefits and daily learning card.

The focused browser inventory passed **91/91** in 5.4 minutes:

- Chromium: 46/46
- Firefox smoke: 45/45

Coverage included Arabic and English, 320px through desktop widths, enlarged text, offline hadith reading, source links, keyboard recovery, axe checks, word-quiz persistence and exact Mushaf navigation, book continuation, reviewed benefits and production learning editions.

## Decision

Phase 8 audit is complete without changing the reviewed content or silently expanding the persistence schema. The seven-question request is ready for a bounded implementation phase with an explicit data contract, progress treatment, source selection and new browser coverage.

## Documentation

The master UX plan and phase ledger were updated with this decision. No push or deployment occurred.
