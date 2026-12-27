# Zoomed Mushaf review

Review only, requested after Phase 4B. No application edits, new phase implementation, push or deployment. Inspected the existing Phase 4B production snapshot at `e7b7f94f726f8650a53be1ee316d2eff1cebc216` (documentation HEAD `d52a404f877d98a53db839c4fe9deb344e412592`). Shared zoom primitives remain coordinator-owned.

## Findings and proposed improvements

1. **Recover phone reading width without overlapping text.** The current source-page arrows reserve 56px on each side: 112px total, leaving 278px at a 390px phone and 208px at 320px. At 250% reading size, this forces many one- or two-word lines. The arrows have 44px targets, so first investigate narrower dedicated gutters while retaining their safe separation from scripture. An alternative grouped page-navigation row must be evaluated against the vertical-space cost and existing page-navigation contract before adoption. Do not put arrows over words or shrink Quran text to recover space.
2. **Compact the zoom header with enlarged interface text.** At 390px the current two-row header measures 104px. At 320px/200% UI text it grows to 194px, primarily from the surah/page/Juz stack. Prefer surah and page as primary context, move optional Juz metadata to existing disclosure where required, and allow deliberate compact reflow without clipping enlarged labels. Keep size controls and explicit return reachable; retain full accessible context and safe areas. Do not impose a rigid height that hides large text.
3. **Make return to the original page clearer.** The Page view text label is hidden below 1000px, leaving an icon that looks similar to expansion. The accessible name and Escape recovery work. A short visible localized Return/Page-view label where it fits would improve recognition, paired with a clearly opposite icon. New copy, if needed, follows the existing i18n boundary; preserve the established reset-to-original-page behavior.
4. **Bring zoom chrome into the quiet phone control family.** Phase 4B intentionally styles only ordinary bars. Zoom therefore retains gold glyphs, an outlined Play face and smaller header icons. A separate bounded presentation follow-up could align resting ink, icon sizes and neutral state cues without touching the shared playback/zoom logic. Preserve keyboard focus and high-contrast/forced-color alternatives.

## What worked

Chromium checks passed in both Arabic and English: complete-page End scrolling (1707px), Home back to 0, next original page 42→43, and Escape returning focus to the Enlarge trigger. No document horizontal overflow was observed in the five sampled viewports/scales. Existing Phase 4B regression already passed ten zoom-page cases across Chromium/Firefox, including source-word identity, source-page navigation, scrolling and returning to the original Mushaf. This review does not claim new WebKit or physical-pinch acceptance.

An initial diagnostic read scroll position immediately after dispatching End; waiting for native scrolling to settle confirmed it works. Do not treat the early raw diagnostic readings as a scrolling defect. Hidden canonical ayah-marker buttons were also present in a broad DOM scan; they are not evidence of undersized visible zoom toolbar targets.

## Evidence

- [Arabic phone, 150% reading](zoom-ar-390-150.png)
- [English phone, 250% reading](zoom-en-390-250.png)
- [Arabic 320px, 200% interface text](zoom-ar-320-200-text200.png)
- [English landscape](zoom-en-844-150.png)
- [English desktop](zoom-en-1440-200.png)
- [Bilingual interaction results](interaction-results.json)

These are actual application captures. The review used the existing production snapshot and a temporary local preview; no build, install or whole test matrix was repeated. Quran wording, glyph/source data, reading size, count, audio and persisted state were not edited. Recommended next work is a separately scoped zoom-presentation follow-up coordinated with the shared owners; Phase 5D remains unstarted.
