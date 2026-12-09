# Mushaf edge chrome — actual local application evidence

These are real browser captures from the local application, not image-generated scripture or UI concepts. The final menu-state selection preserves the same source pages and reading bounds in all three states. Scripture, fonts and fifteen-line source slots are rendered by the existing Mushaf implementation.

## Floating, collapsed and docked — final Arabic desktop

Chromium, 1440 × 900 CSS px, Arabic RTL, Midnight paper, solid material. Header settings remains keyboard-focused in the floating capture after local-sheet dismissal. The collapsed image shows focus on Show tools. The docked image shows the selected presentation toggle. These focus outlines are intentional evidence.

| Floating                                                                              | Collapsed                                                                     | Docked                                                                  |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Expanded floating tools with explicit Play and canvas arrows](floating-ar-1440.png) | ![Collapsed tools retaining Show tools, Dock and Play](collapsed-ar-1440.png) | ![Docked tools with Float action and explicit Play](docked-ar-1440.png) |

In every state, the same original page 561 remains on the right and 562 on the left, individual jump controls stay beneath them, and the complete source-canvas bounds are asserted unchanged. Header/footer remain outside scripture, canvas arrows remain physically Previous-left/Next-right, and header settings opens the protected local Mushaf settings sheet. Redundant header search is absent; the existing index retains its search field.

The Play action uses the existing controller. The test also verifies Pause/busy/unavailable behavior through focused unit tests; these static captures do not claim independent recording/timing acceptance. Collapsed secondary tools are hidden/inert, with native expanded/pressed state and focus retained on the disclosure. Dock/Float is explicit rather than gesture-only.

## Baseline and earlier checkpoints

[The pre-change desktop](before-desktop-ar-1440.png) records the baseline before this phase. The latest Chromium run also provides [ordinary Arabic desktop](after-desktop-ar-1440.png), [English light/Glass surah](after-surah-en-light-glass-1280.png), [desktop at 200% text](after-desktop-en-200-percent.png), [320px phone at 200% text](phone-en-320-200-percent.png), and [834px Arabic tablet](tablet-ar-834.png). Enlarged text keeps complete wrapping labels and native recovery rather than clipping actions.

`after-al-mulk-ar-1440.png` is an earlier actual checkpoint retained for traceability; the three menu-state captures above supersede it for final appearance. Exact responsive/engine and complete quality outcomes belong to [the phase report](../../reports/MUSHAF_EDGE_CHROME_LOCAL_2026_12_06_REPORT.md).

## Verification boundaries

Browser tests exercise keyboard opening/dismissal/focus recovery, per-page jump seeding, local settings, control geometry, text separation, menu modes, stable source-page rendering and axe. Phone/tablet and 320px/200% cases preserve the existing compact presentation. These are desktop/browser captures with ordinary zero physical insets; they do not certify native safe areas, OEM behavior, TalkBack/VoiceOver acceptance or complete WCAG compliance. No commit, push or deployment is included.
