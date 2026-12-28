# Reader definition translation review

## Owner authority and scope

The owner requests small word/definition pills in the reader and benefit modal, fully translated in English mode and aligned to the interface reading direction. This record covers local editorial translation of all 119 explicit glossary pairs in the existing reviewed comprehensive-dua corpus. No Arabic source entry or sacred text is edited.

## Source and method

Source: `src/app/content/comprehensiveDuas.ts`, the existing `benefitArabic` bullet word/definition pairs. Translations live in `src/app/content/readerWordDefinitions.en.json` with an English label, English definition and exact Arabic-definition binding for each entry. The label renders in English as requested; it is not an extra transliteration. Definitions follow the authored explanation, without adding religious merits, repetition counts, rulings, medical guidance or external commentary.

Both the reader and benefit modal use the same adapter and presentation. Existing English benefit and hadith translations remain untouched. Arabic mode retains the original glossary. A source mismatch suppresses the outdated English entry rather than presenting an unreviewed translation; the coverage regression then fails until its translation is updated.

## Review and limits

The coding agent compared the 119 English labels and explanations against the authored Arabic entries on 28 December 2026. Automated tests verify count, complete source-bound coverage, non-empty English labels/definitions and absence of Arabic text in the rendered English pills. Exact examples cover the Ibrahimic prayer and the chief supplication for forgiveness. This is editorial translation and source comparison, not independent scholarly certification. Owner review is local and publication remains on hold.
