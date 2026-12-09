# Mobile and tablet Mushaf header symmetry — 9 December 2026

## Owner request and inspected plan

Balance the phone header by giving daily progress a quiet highlight matching the adjacent location control. In the tablet Tafsir sheet, keep the existing surah/ayah reference directly beside the resource selector rather than separated by a stretched resource button.

The owner's follow-up calls for equal visible button-face heights and the thin progress line on the lower header edge without moving the Mushaf page. Use a 40px visual face within each 44px action and offset only the absolutely positioned track. Preserve the header's block size and page start.

The later progress-bar refinement extends that 3px track across the compact phone/tablet header with equal 16px side insets. Keep the count beside the selector, keep the action in normal flow, and anchor only the track to the header frame. Check both RTL and LTR, the 600px transition and tablet widths, without changing progress state or page geometry.

Reuse MushafDailyProgress, shared reading chrome and the existing MushafStudyPanel markup. Change only the progress surface and sheet capsule sizing/gap. Keep the centered identity group between equal 44px Close/Options slots; retain the fixed 56px study header, narrow reference hiding, protected portalled menus and existing keyboard recovery. Preserve all source, state, progress, offline, audio and scripture geometry owners and independent checkout work.

## Validation

Extend existing bilingual phone and study-header browser specs to check matching surfaces, reference adjacency, group centering, fixed height, target geometry and focus recovery. Exercise phone, tablet, desktop and 320px/200% text across Chromium, Firefox and WebKit. Capture actual screenshots, run focused component tests, formatting/lint/type checks and the intact quality gate. Report existing failures without weakening checks. No independent pending work belongs to this bounded change.
