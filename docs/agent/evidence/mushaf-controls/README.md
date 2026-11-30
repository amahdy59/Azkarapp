# Consistent Mushaf controls — actual implementation

Local browser captures, 2026-11-28. These replace the earlier temporary CSS proposals. Screenshots use actual application rendering; keyboard focus is intentionally visible in desktop/tablet captures.

- [Phone, Arabic/Midnight](phone-ar-midnight.png): 390px, one bottom row, labelled Meanings and page disclosure.
- [Narrow, English/Light, 200% text](narrow-en-text200.png): 320px, wrapping location and compact footer recovery.
- [Desktop, Arabic/Dark](desktop-ar-dark.png): 1440px, 56px bars and visible keyboard focus.
- [Desktop surah, English/Midnight](desktop-surah-en.png): 1920px, shared presentation in the second reader.
- [Tablet, Arabic/Light](tablet-ar-light.png): 834px, retained canonical page/frame.

The ordinary phone bars measure 60px; desktop bars measure 56px. Minimum targets remain 44px. Existing source lines, reader actions and protected overlays are retained. Browser insets in the test suite are simulations, not physical Android acceptance.

See [the phase report](../../reports/MUSHAF_CONTROLS_LOCAL_2026_11_28_REPORT.md) for passing feature checks and unresolved aggregate gates. No commit or push.
