# Home Qur’an word quiz

Owner scope, 27 December 2026. Implement one daily vocabulary question in the Home context grid after the existing adhkar and reminder cards, before the daily Wird across breakpoints. Existing Home sections stay available. Prayer widget changes and all badges are separate implementation phases.

## Implementation plan

- Bind a small bilingual deck to the app's existing Qur’an word-meaning source and canonical page data. Copy the existing Arabic definitions and identify the English as a brief gloss. Provide two editorial distractors per question. Verify each verse, exact printed word, definition, and page in an inventory test.
- Put the explicit target-word question and canonical ayah context on two lines in supported layouts. Select the complete ayah or a contiguous excerpt containing at least one adjacent word by measured width, mark omissions outside the quoted text, and let exceptionally enlarged text reflow without clipping. Keep the surah and ayah number as separate metadata.
- Reuse Home card surfaces and controls. Use a native radio group and explicit submit. Show the result and meaning, a link to the referenced verse, and a short reminder about ikhlas at the end. Keep a completed result available in a collapsed state on the next visit.
- Select one question per device-local calendar day, irrespective of prayer location and the configurable worship-progress boundary. Persist the first answer locally with versioned per-day entries. Normalize input and use a per-day browser lock when available. The result stays usable when storage is unavailable. Keep records independent of prayer, reading completion and guest/account sync.
- Add inventory, persistence and Home browser tests. Exercise Arabic and English, keyboard selection, both answer states, narrow reflow, reload and the existing Mushaf opening behavior.

## Follow-up phases

- [Expanded badge plan](BADGING_EXPANSION_PLAN_2026_12_27.md) covers activity families, review and implementation boundaries.
- The [prayer widget morning window](PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md) is a separate native release with its own upgrade and physical-launcher checks.
