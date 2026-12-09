# Mushaf direction and keyboard — actual local app evidence

Captured by the repository browser tests on 6 December 2026. These are app screenshots, not generated concepts. The existing left-pointing arrow is now Next; the existing right-pointing arrow is Previous. Page identities and full-word regressions are asserted separately in the browser tests.

| Capture                                                         | Scenario                                                                                                         |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [Aligned Arabic tools](aligned-buttons-ar.png)                  | 1440×900; shared 20px icon track, single-line captions and equal padding.                                        |
| [Aligned English tools](aligned-buttons-en.png)                 | 1440×900; mirrored icon/text alignment and compact Reading caption.                                              |
| [Enlarged interface English](enlarged-interface-buttons-en.png) | 200% interface text; centered named icon controls, with no wrapped button captions.                              |
| [Desktop enlarged Arabic](desktop-zoom-ar.png)                  | 1440×900; current source page 42; stationary physical arrows; named scroll region has keyboard focus.            |
| [Tablet enlarged Arabic](tablet-zoom-ar.png)                    | 834×1112; complete current-page words remain in one vertical scroll region; page arrows stay outside the text.   |
| [Tablet landscape English](tablet-landscape-en.png)             | 1112×834 after rotation; source page 42 after forward/back keyboard traversal and native Enter/Space activation. |
| [Desktop spread Arabic](desktop-spread-ar.png)                  | 1440×900; final boundary after Home/End checks; page turns retain stationary canvas positions.                   |

The gold outline in enlarged captures is the actual keyboard focus indicator. Native title tooltips are asserted through their localized text and matching keyboard hints; they do not appear in automated page screenshots. Browser profiles do not prove physical tablet keyboard, touch, TalkBack or VoiceOver acceptance. See [the phase report](../../reports/MUSHAF_DIRECTION_KEYBOARD_LOCAL_2026_12_06_REPORT.md) for exact commands/results and limitations.
