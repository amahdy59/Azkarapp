# Reader hover contrast — actual application evidence

## Accepted recommendation follow-up

The subsequent local follow-up adds non-color checkmarks and an ink outline separated from selection by paper. Actual follow-up captures:

| Selected                                          | Hovered                                       | Keyboard focus                                 |
| ------------------------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| ![Selected with checkmark](followup-selected.png) | ![Hovered with checkmark](followup-hover.png) | ![Two-tone keyboard focus](followup-focus.png) |

[Arabic touch recovery](followup-touch-ar.png) uses emulated touch input and does not establish physical Android/TalkBack acceptance. [Follow-up report](../../reports/HOVER_ACCEPTANCE_FOLLOWUP_2026_12_04_REPORT.md).

Local browser captures, 4 December 2026. The hovered Follow recitation control retains its gold background and dark ink, matching the adjacent listening action. The same shared state rules cover checked bookmarks/meanings and phone/tablet furniture. These are rendered application screenshots, not design mockups.

The owner's follow-up distinguishes persistent selection, pointer hover and keyboard focus. Selection uses the accent fill; hover varies that tone; focus preserves selection and adds a separate ring.

| Selected                  | Hovered               | Keyboard focus               |
| ------------------------- | --------------------- | ---------------------------- |
| ![Selected](selected.png) | ![Hovered](hover.png) | ![Keyboard focus](focus.png) |

- [Arabic Follow recitation, hovered](follow-ar-hover.png)
- [English Follow recitation, hovered](follow-en-hover.png)
- [Arabic listening, hovered, with keyboard focus visible on meanings](listen-ar-hover.png)

Computed-paint tests verify at least 4.5:1 text contrast at rest, hover, mouse-down and keyboard focus, including Glass and accessibility fallbacks. Actual keyboard navigation supplements screenshots. See [the phase report](../../reports/HOVER_CONTRAST_LOCAL_2026_12_04_REPORT.md) for exact results and limits. No publication or independent accessibility certification is claimed.
