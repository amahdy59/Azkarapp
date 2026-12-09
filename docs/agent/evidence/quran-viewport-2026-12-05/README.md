# Quran viewport evidence — 5 December 2026

Actual application captures for [the focused phase](../../phases/QURAN_VIEWPORT_REFINEMENT_2026_12_05.md). These are local working-tree snapshots based on `c4062693`, not a published-commit certification.

## Checkpoints

The settings and meaning captures below passed their desktop no-scroll checks. The player checkpoint demonstrates removal of visible time/page labels; header ink padding and page-arrow placement have subsequent refinements, so it is not the final acceptance image.

| Capture                            | Evidence                                                    |
| ---------------------------------- | ----------------------------------------------------------- |
| Arabic compact reading settings    | ![Arabic settings](checkpoints/desktop-ar-settings.png)     |
| English compact reading settings   | ![English settings](checkpoints/desktop-en-settings.png)    |
| Arabic intrinsic word meaning      | ![Arabic word meaning](checkpoints/desktop-ar-meaning.png)  |
| English intrinsic word meaning     | ![English word meaning](checkpoints/desktop-en-meaning.png) |
| Desktop quiet listening checkpoint | ![Desktop listening](checkpoints/player-1440.png)           |
| Touch guidance checkpoint          | ![Phone reading settings](checkpoints/phone-settings.png)   |

## Final evidence

Captured from the dedicated API-isolated preview on port 52700. The ordinary Chromium geometry tests pass for these layouts; wider cross-engine/integration verification is recorded separately in the phase report. The rail detail includes visible keyboard focus on More.

| Capture                                                | Evidence                                                |
| ------------------------------------------------------ | ------------------------------------------------------- |
| Arabic centered side buttons                           | ![Arabic rail](final/rail-detail-ar-1280-1.png)         |
| English centered side buttons                          | ![English rail](final/rail-detail-en-1280-1.png)        |
| Arabic settings without ordinary body scrolling        | ![Arabic settings](final/desktop-ar-settings.png)       |
| English Glass settings without ordinary body scrolling | ![English settings](final/desktop-en-settings.png)      |
| Intrinsic Arabic gloss                                 | ![Arabic gloss](final/meaning-detail-ar.png)            |
| Intrinsic English-interface gloss                      | ![English interface gloss](final/meaning-detail-en.png) |
| Arabic phone player with corrected page arrows         | ![Arabic phone player](final/player-390-ar.png)         |
| English phone player with compact meaning disclosure   | ![English phone player](final/player-390-en.png)        |
| Desktop player with one transport/options entry        | ![Desktop player](final/player-1440-ar.png)             |
| English desktop player and paired meaning              | ![English desktop player](final/player-1440-en.png)     |
| Touch guidance without keyboard instructions           | ![Touch settings](final/phone-settings.png)             |
| Phone fitted enlargement                               | ![Phone enlargement](final/header-zoom-390.png)         |
| 320px and 200% interface text                          | ![Narrow enlarged text](final/header-zoom-320.png)      |
| Desktop bounded enlargement column                     | ![Desktop enlargement](final/header-zoom-1440.png)      |

The report preserves failed runs and distinguishes application failures from missing-preview/404 failures. Automated accessibility checks do not establish physical-device or human assistive-technology certification.

The 6 December continuation replaces rail and enlargement captures with the owner's fixed Previous-left/Next-right convention in both languages. Compact English listening now reserves the native collapsed meaning disclosure inside the fitted canvas. The English phone capture is from the corrected preview on port 52701. Screenshots are produced in Chromium; the geometry, keyboard and accessibility assertions also run on Firefox and WebKit. All work remains local, with no commit, push or deployment.

## Unapproved layout mockups — 6 December review gate

Latest refinement separates audio-track navigation from reading-page navigation. The current inline review shows these two states; the earlier comparison images below are historical.

| Current state                          | Review capture                                                    |
| -------------------------------------- | ----------------------------------------------------------------- |
| Previous track, Play/Pause, Next track | ![Audio track controls](mockups/audio-track-controls.png)         |
| Single existing settings entry         | ![Audio settings](mockups/audio-track-settings.png)               |
| Reading without an audio footer        | ![Reading without audio](mockups/reading-audio-off.png)           |
| Arabic track controls at 320px         | ![Arabic track controls](mockups/audio-track-controls-ar-320.png) |

These are concept previews, not screenshots of a shipped or completed application change. The owner requested review before implementation. Both concepts use the same unmodified fifteen-line source page and a single settings entry.

| Concept                                                   | Review capture                                           |
| --------------------------------------------------------- | -------------------------------------------------------- |
| Direct paging: page/replay actions share one playback row | ![Direct paging mockup](mockups/direct-paging.png)       |
| Reading and seeking use the existing settings entry       | ![Direct settings mockup](mockups/direct-settings.png)   |
| Minimal controls: only Play/Pause remains visible         | ![Minimal controls mockup](mockups/minimal-controls.png) |
| Minimal controls settings and page alternatives           | ![Minimal settings mockup](mockups/minimal-settings.png) |
| Arabic chrome keeps Previous left and Next right          | ![Arabic mockup](mockups/direct-paging-ar.png)           |
| 320px canvas retains all fifteen source lines             | ![Narrow mockup](mockups/direct-paging-320.png)          |
