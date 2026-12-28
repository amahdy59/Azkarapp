# Consolidated interface refinement recommendations — 28 December 2026

## Purpose

Preserve the earlier reader-support, benefit-pill, Hadith modal, prayer timetable, Ayah study, quiz, story provenance, and Mushaf decluttering recommendations while adding the responsive Home shell review from the supplied desktop screenshot.

This is a planning brief. It does not change reviewed religious content, source records, persistence, offline behavior, or navigation contracts.

## Shared visual direction

- Keep the midnight navy, slate blue, soft white and restrained gold palette.
- Use one compact shared `BenefitBadge` with the same icon, dimensions, border and direction-aware alignment in every reader and modal.
- Use one title per surface. Keep collection, number, date and source as metadata.
- Keep Arabic and English titles in the active application language. Proper source names such as HadeethEnc.com stay in source metadata.
- Prefer one dominant action per screen and move secondary information into disclosures.
- Preserve opaque portalled surfaces, 44px targets, keyboard focus, RTL/LTR alignment and native scroll recovery.

## Responsive Home shell

### Desktop

- Reduce the height of the top area.
- Keep date and location in one compact metadata row.
- Make the current-prayer card the dominant element.
- Remove Qibla from the primary desktop tab row and expose it through the utility menu.
- Keep a compact horizontal prayer timeline with one icon per prayer.
- Remove the decorative line above the current prayer.
- Remove the arrow above the coming prayer.
- Use bold text and a quiet gold edge for the next prayer.
- Reduce the visual weight of the right navigation rail.

### Tablet

- Use the same compact shell with a shorter metadata row.
- Keep the current prayer and timeline within one bounded reading measure.
- Keep Qibla in secondary utilities.
- Preserve comfortable touch targets and avoid large empty header space.

### Mobile

- Use a short top bar with date, location and one utility menu.
- Keep the current prayer card prominent.
- Use a compact horizontal or stacked prayer timeline based on available width.
- Remove visible previous/next prayer arrows.
- Keep Qibla out of primary navigation.
- Use a minimal four-item bottom navigation with clear labels.

## Today's Hadith modal

- Keep the modal title once in the sheet header.
- Remove the duplicate inner emblem and repeated title.
- Keep collection and number in one quiet metadata row.
- Keep the grade as a small status badge.
- Move publisher, attribution, review date, edition and links into one collapsed source section.
- Use one quotation surface, one translation surface in English mode, and one compact benefit section.
- Retain the `.daily-hadith-body` scrollport with visible overflow affordance and keyboard scrolling.

## Prayer timetable modal

- Reuse the existing prayer icon map for Fajr, Dhuhr, Asr, Maghrib and Isha.
- Use the same icon tile anatomy for supporting times.
- Remove long row hints such as the Duha explanation and “until Fajr” copy.
- Keep one short approximation footer.
- Keep location and date as compact header metadata.

## Ayah and meaning card

- Remove a meaning button when the meaning is already visible.
- Keep the highlighted word and meaning as the main content.
- Keep one primary action for opening the exact Ayah in Mushaf.
- Put source information behind a compact disclosure.
- Let the quiz own interactive learning.

## Quran word quiz

- Make the question and highlighted word the focal point.
- Reduce vertical gaps between context, choices and answer action.
- Show saved-answer state explicitly.
- Use compact choice controls with a single full-width check action.
- After answering, show a compact result strip, correct meaning and next-question action.
- Keep Open in Mushaf and source as secondary actions.

## Weekly stories

Stories are editorial retellings with reviewed hadith references. The data includes a primary source URL, canonical reference URL, verification URL and review date. The interface should label the retelling clearly and expose the original and verification links in the source area.

## Mushaf zoomed view

- Reuse the normal Mushaf toolbar anatomy.
- Keep page identity and zoom state visible.
- Move secondary actions into an overflow menu.
- Hide visible previous/next arrows on mobile while retaining swipe and keyboard ownership where applicable.
- Keep the scripture surface visually dominant and avoid duplicate labels.

## Implementation order

1. Shared benefit badge and metadata primitives.
2. Responsive Home shell and prayer timeline.
3. Hadith modal decluttering and source disclosure.
4. Prayer timetable simplification.
5. Ayah card and quiz refinement.
6. Story provenance presentation.
7. Mushaf zoom toolbar cleanup.

## Verification

Verify desktop, tablet, phone, RTL/LTR, 320px width, 200% text, keyboard focus, modal scrolling, reduced motion, protected overlay opacity and hit testing. Capture runtime screenshots for the first and final responsive states.

## Owner correction to the visual direction

The earlier generated concept overreached. It removed the prayer progress line, crowded the mobile header, removed the location icon, and increased the height of the card above the prayer times. Those choices are superseded.

The approved direction for the next concept review is refinement of the existing composition.

- Preserve the prayer progress line and refine its weight, spacing and contrast.
- Keep the location icon and location control visible in desktop, tablet and mobile layouts.
- Keep the mobile header split into a quiet date area and a separate location or utility area with comfortable spacing.
- Reduce the height of the card above the prayer times while retaining its current information and interaction.
- Keep the current prayer card visually compact and aligned with the prayer-time strip.
- Preserve the existing prayer-time hierarchy and use stronger typography for the next prayer.
- Remove only the redundant arrow above the coming prayer.
- Keep the current prayer indicator line where it supports orientation, with a more polished treatment.
- Treat all generated images as visual studies. The existing app geometry and accessibility contracts remain the implementation reference.

New visual studies must cover every proposed surface, including Home desktop, tablet and mobile, prayer timetable, Today's Hadith, Ayah and quiz, and the Mushaf zoomed view.

## Implemented desktop and tablet refinement

The Home refinement keeps the existing composition and changes only the requested density details. The current-prayer summary is shorter from 600px upward, desktop and tablet header padding is tighter, the flushed prayer progress bar remains, the location control remains in its existing host, Qibla remains in its existing responsive host, and the gamification path icons remain in the header. The redundant arrow shown on the next prayer tile was removed while its accessible next-prayer state and bold styling remain.

## Remaining recommendations implemented locally

- Hadith reading surfaces use tighter internal spacing and retain source disclosure.
- Prayer timetable rows use the shared prayer icons, compact row heights and concise supporting-time presentation.
- Ayah study surfaces use a tighter reading card and quieter meaning section while preserving the explicit study reveal and exact Mushaf action.
- The Quran word quiz has tighter question and choice spacing while preserving saved answers and existing actions.
- Weekly stories expose both the original source reading and verification link.
- Mobile Mushaf zoom hides visible page-turn arrows and preserves the existing toolbar and swipe/navigation owners.
- The next-prayer tile no longer renders an empty status badge after the redundant arrow was removed.

## Further simplification pass

- Today's Hadith no longer shows a duplicate inner emblem or publisher name in the grade badge.
- The explanation heading is localized as `Explanation` or `الشرح`, while HadeethEnc remains in source metadata.
- The explanation is a quieter section separated by one divider rather than a second nested card.
- Quiz feedback uses one result strip, one meaning block, a primary exact-Ayah action and a quieter next-question action.
- The quiz and Hadith surfaces use fewer nested backgrounds and borders while retaining content, focus, disclosure, source links and saved-answer behavior.

## Owner correction: learning entry and source approval

The owner removes the separate Ayah and meaning entry from Home and Learn and retains the Quran word quiz as the interactive word-learning path. The four لطائف ورقائق editorial retellings remain in the source register but their entry is withheld from the application pending the owner's explicit approval. Their primary references are Sahih al-Bukhari 2311, 3798, 3701 and 4418 (linked through Sunnah.com); Dorar search links are secondary verification aids. No new religious text is authored in this correction. The latest request authorizes testing and deployment after the gates pass.
