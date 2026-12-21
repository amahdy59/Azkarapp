# Phase report — Six Glance widgets, 22 December 2026

## Objective and scope completed

Integrate the six Glance receivers into the ordinary Android app, with shared themes and per-instance configuration, responsive live text, a readable timetable, and a consolidated launcher picker. Preserve legacy placement identities and their configuration. Six new widget providers are visible in the stock Android picker; redundant legacy prayer and Quran entries carry the hide hint.

## Files and components changed

- Glance widget, presentation, configuration, preferences, data and scheduling packages under `android/app/src/glanceFeasibility`.
- Native manifest, provider metadata, legacy prayer period contrast, build setup and Android version code 7.
- Android unit tests and instrumentation for configuration, picker and visual regression.
- The browser Home glass inventory test now fixes time and location during the morning schedule and explicitly checks that the sunrise/Duha surface is present.
- Bilingual release notes, phase documentation and visual reference.

## User-visible changes and accessibility

All six Glance widgets offer eight palettes plus Follow app, Arabic/English/Follow app, and Automatic/Minimal layouts. The settings page uses bundled IBM Plex Sans Arabic, enlarged controls, palette swatches, native modal pickers and an accessible preview. Glance live text uses Android's scalable system font, because custom packaged fonts are unsupported by the Glance Text API. Compact prayer typography adapts between 14 and 26 sp, with the larger size used when geometry permits. Timetable text is at least 18 sp; the number of visible prayers adapts to complete names and times. The next and current prayer have localized accessibility descriptions.

Live widget refresh invalidates the Glance composition through its per-instance state. A launcher widget with fixed size changed from an English 18-minute countdown to an Arabic 35-minute countdown after publication. Widget identifiers and existing placement preferences are retained.

## Tests and evidence

| Command or check                                                                                         | Result                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android preview assembly and unit tests, final code before version stamp and static preview regeneration | Passed, 68 unit tests. A prior run had one existing audio cleanup failure; a complete rerun passed unchanged.                                     |
| Android preview lint after the refresh change                                                            | Passed.                                                                                                                                           |
| Picker and configuration instrumentation (four tests)                                                    | Passed, including nine theme choices and independent Save/Cancel for all six.                                                                     |
| Export localized picker samples                                                                          | Passed, 12 images.                                                                                                                                |
| Palette contrast script                                                                                  | Passed, 90 pairs, minimum 5.35:1.                                                                                                                 |
| 412-case Arabic/English visual matrix                                                                    | Passed rendering, zero geometry findings; intentional visual differences from the former 15-warning baseline reviewed. Current reference updated. |
| Stock Android 15 Launcher3                                                                               | Prayer card added, narrowed and expanded again, full labels and times restored at expanded width. Fixture update at identical bounds verified.    |
| TalkBack on emulator (source test build)                                                                 | Focus and queued speech verified for the placed Glance prayer summary in English and Arabic. The earlier native strip cell probe also passed.     |
| Targeted Home glass light/en morning test                                                                | Passed with fixed time/location and the extra surface asserted.                                                                                   |
| Repository release gate                                                                                  | Pending exact-commit verification.                                                                                                                |

[Visual matrix](../evidence/glance-8h/reference/index.html) · [Stock launcher evidence](../evidence/glance-release-20261222/expanded-launcher-ar.png) · [Configuration](../evidence/glance-release-20261222/settings-prayer-en.png) · [Refresh evidence](../evidence/glance-release-20261222/freshness.txt) · [TalkBack evidence](../evidence/glance-release-20261222/talkback-summary.txt).

## Known limits and next step

The owner requested emulator use until the phone is available. OEM launcher behavior, natural TalkBack traversal and auditory pronunciation for every provider, overnight battery behavior, and a signed Play rollout remain unverified. Stock launcher placement and resizing were verified for the prayer card and all six families were exercised through the visual and configuration matrix. Remaining distinct legacy widgets retain their existing rendering and configuration; their modernization is a separate phase. The in-app legacy gallery remains available.

Complete ordinary Android build and exact-commit local and CI verification. Android distribution requires protected upload signing and authorized Play Console access, neither of which is configured here. Web deployment does not deliver changes to native receivers.
