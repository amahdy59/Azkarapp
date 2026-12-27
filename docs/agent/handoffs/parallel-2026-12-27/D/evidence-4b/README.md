# Phase 4B actual application evidence

These are running-app screenshots, not mockups. Baseline images came from the isolated development app before the change. Final resting, selected and enlarged images come from the fresh production browser-test build of the Phase 4B candidate; Light and Glass images use the same production build with actual saved theme/material preferences. All records/settings are synthetic browser fixtures.

The browser fixtures use Arabic RTL and English LTR, 390×844 ordinary phone and 320×812 at 200% root text. The canonical reader opens page 42; the embedded reader opens Al-Kahf page 293. Original Quran content, glyph fonts and source layout remain in their existing owners.

## Canonical Mushaf

| State                  | Arabic                                   | English                                   |
| ---------------------- | ---------------------------------------- | ----------------------------------------- |
| Before                 | [Baseline](before-wird-ar.png)           | [Baseline](before-wird-en.png)            |
| Quiet resting controls | [Arabic](quiet-wird-ar-resting.png)      | [English](quiet-wird-en-resting.png)      |
| Bookmark selected      | [Arabic](quiet-wird-ar-selected.png)     | [English](quiet-wird-en-selected.png)     |
| 320px / 200% text      | [Arabic](quiet-wird-ar-320-enlarged.png) | [English](quiet-wird-en-320-enlarged.png) |
| Light                  | [Arabic](light-wird-ar.png)              | [English](light-wird-en.png)              |
| Glass                  | [Arabic](glass-wird-ar.png)              | [English](glass-wird-en.png)              |

## Embedded surah Mushaf

| State                  | Arabic                                    | English                                    |
| ---------------------- | ----------------------------------------- | ------------------------------------------ |
| Before                 | [Baseline](before-surah-ar.png)           | [Baseline](before-surah-en.png)            |
| Quiet resting controls | [Arabic](quiet-surah-ar-resting.png)      | [English](quiet-surah-en-resting.png)      |
| Bookmark selected      | [Arabic](quiet-surah-ar-selected.png)     | [English](quiet-surah-en-selected.png)     |
| 320px / 200% text      | [Arabic](quiet-surah-ar-320-enlarged.png) | [English](quiet-surah-en-320-enlarged.png) |

The centre-tap recovery test can select an ayah, exposing its existing Share action in the enlarged capture. That is established reader behavior and is separate from the styling change.

## Verification limits

[Measured palette ink/paper contrast](palette-contrast.json) is 15.74:1 for Light and 16.38:1 for Midnight under Glass in both languages. It measures rendered icon ink against the opaque reading-paper surface, not comprehensive application contrast certification. State, target and geometry assertions and scoped axe results are recorded in [the phase report](../4B_REPORT.md).

Human assistive-technology testing, physical pinch gestures and native OEM/system safe-area checks remain separate. WebKit cannot launch on this host until its missing system libraries are installed. No automated-only full accessibility claim is made.
