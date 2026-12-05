# Compact word meanings and stable audio labels — local 4 December 2026

The owner requests smaller word-meaning text/cards relative to Mushaf text, accurate tashkeel and single-line playable titles, with actual screenshots along the way. Apply locally; do not push. Preserve every concurrent change and reviewed definition/source asset.

Inspected QuranWordPopover, wordPopover.css, quranWordMeanings and the compact/expanded FloatingAudioPlayer. The card previously used a 280px minimum, 24px word and 20px definition. Normalized lookup returned the glossary key instead of the selected canonical word: for 18:17 this lost the initial shadda in `تَّقْرِضُهُمْ`. Current player titles already use native ellipsis; compact reciter wrapping can still grow metadata height.

Plan before implementation (also communicated in chat):

1. Keep the shared protected portal, selected Reading font, safe-area bounds, focus/dismissal and 44px Close. Use 224–288px root-relative width, 18px word, 16px definition and tighter insets. Preserve enlarged-text scroll recovery.
2. Use exact selected passage text for tapped headings. Normalization remains lookup-only; source definitions, original glossary catalogue, IDs and canonical Quran bytes stay untouched.
3. Retain single-line exact-title ellipsis/full accessible names. Apply ellipsis to the compact reciter too so both metadata rows remain stable; expanded/Queue full-name recovery stays available.
4. Add meaningful source/geometry regressions, verify phone/320px at 200%/tablet/desktop and RTL/LTR/material/fallback cases, capture actual screenshots, run focused units and browser checks plus intact non-browser gates. Report any existing integrated-check failures separately. No release-note rewrite, commit or publication.

This owner correction supersedes the earlier meaning-card size guidance only; selected font and source integrity contracts remain in force. It requires no religious interpretation, new dependency, storage or playback changes.

After reviewing actual screenshots, the owner requests less spacing and a box that hugs its contents. Remove the minimum width; use an intrinsic-width two-column grid, with Close spanning the heading and explanation rows. Keep 8px vertical/10px horizontal padding, a 6px column gap, no extra body gap and 1.6/1.5 word/definition leading. Preserve the full Close target and bounded body scroll. Wait for the canonical page font before capturing the final pictured example.

Final owner-approved spacing: 14px on the text-leading side and 6px beside Close, mirrored in LTR, replacing the previous symmetric 10px horizontal insets. See [final validation](../reports/TOOLTIP_PADDING_FINAL_LOCAL_2026_12_04_REPORT.md).
