# Integrated local UX phase report

## Objective and scope

Assemble the local UX work in a single checkout and finish the Masbaha, full-screen Qur’an player and sharing refinements. The combined candidate is on `codex/ux-integrated-local` in `/home/ahmed-mahdy/Documents/wa-zaker-ux-integrated`. The three source worktrees remain intact.

| Source snapshot | Work included                                                            |
| --------------- | ------------------------------------------------------------------------ |
| `de2dda3d`      | Local main, Android widgets, Mushaf header and reading plan              |
| `dcf42294`      | Responsive foundations, Home prayer and quiz, books, Tajweed and sharing |
| `de73b79d`      | Learning verification and compact layouts                                |

## Completed implementation

| Phase                     | Components and behavior                                                                                                                                                                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Masbaha                   | The ring retains its diameter in the normal size range. On short, wide screens, the actions move beside the ring. Extremely short viewports and enlarged text retain scroll recovery.                                                                                                                        |
| Full-screen Qur’an player | Measured top and bottom playback controls float over the Mushaf. Blank-space taps and a named button toggle them while playing. Hidden controls leave the focus order and accessibility tree. The player uses visible control bounds for playback follow and preserves the manual-scroll pause in following. |
| Sharing                   | Ayah and collection previews use shared scroll-edge behavior. On short or enlarged layouts, the whole studio can scroll to reach export actions. The smallest widths use a full-width action stack. Export artwork packs only the assets the renderer uses.                                                  |
| Integration               | The classic phone prayer strip remains the default with a reversible preference. The merged checkout also includes the desktop prayer layout, Android widget revisions, seven-question quiz, individual Tajweed word playback, compact references and books, and the Mushaf half-Juz preset.                 |

## Verification

Run logs and browser artifacts are under `output/integration/` and `output/browser-runs/` in the combined checkout.

| Check                                                        | Result                                                                                                                                                                            |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frozen dependency install                                    | Passed                                                                                                                                                                            |
| Masbaha Chromium spec                                        | 28 passed                                                                                                                                                                         |
| Prayer strip Chromium regression                             | 5 passed                                                                                                                                                                          |
| Focused sharing unit tests                                   | 57 passed after updating the observer cleanup assertion for the shared viewport                                                                                                   |
| Sharing artwork unit tests                                   | 7 passed                                                                                                                                                                          |
| Sharing Chromium layout and export                           | Initial matrix had 18 passes and two Arabic enlarged-text overflows. Both failing cases passed after the fix.                                                                     |
| Audio controller tests                                       | Four existing Chromium geometry cases passed. The new standalone overlay case passed after the test opened the global player.                                                     |
| Scoped lint, formatting and diff check                       | Passed                                                                                                                                                                            |
| Books, references, Benefits, half-Juz and exact-word Tajweed | 17 passed in Chromium                                                                                                                                                             |
| Pages budget after startup and export asset optimization     | Passed. Home startup measured 587,420 gzip bytes in Pages mode and 587,319 in the default production build.                                                                       |
| Built-browser regression                                     | 10 passed in Chromium and mobile WebKit. The run covered the seven-question round and persistence, sharing at 320px/200%, standalone audio overlays and Chromium offline install. |
| Android Glance preview                                       | Capacitor sync, debug APK assembly, Android lint and 75 unit tests passed. Lint reported 0 errors and 1,695 warnings.                                                             |
| Production dependency audit                                  | No known vulnerabilities found                                                                                                                                                    |

The complete coverage suite passed all **4,678 tests in 631 files** with the configured thresholds. The combined `pnpm check` run exited 1 because it found one indentation issue in `HomeCard.tsx`. Every other stage passed. Commit `a0c5dfc0` applied the whitespace correction and the full `pnpm format:check` rerun exited 0. The final checkout has no successful single-run quality receipt. These are separately verified stage results.

The standalone Chromium player captured [mobile with controls](../../../output/browser-runs/120994-ac9558af/tests/quran-listening-immersive--86367-page-geometry-cross-browser-desktop-chromium/mushaf-controls-visible.png), [mobile with controls hidden](../../../output/browser-runs/120994-ac9558af/tests/quran-listening-immersive--86367-page-geometry-cross-browser-desktop-chromium/mushaf-controls-hidden.png) and [desktop](../../../output/browser-runs/120994-ac9558af/tests/quran-listening-immersive--86367-page-geometry-cross-browser-desktop-chromium/mushaf-controls-desktop.png). Capture review caught a toggle overlapping the transport. The revised regression measures both the overlay clearance and the Mushaf geometry.

The standalone WebKit development run passed the midnight sharing case and timed out in the light case. Both cases passed on the locally built web app. The [320px Arabic sharing capture](../../../output/browser-runs/120994-ac9558af/tests/ayah-image-sharing-ayah-sh-4f822-very-ar-light-cross-browser-mobile-webkit-smoke/studio-ar-light-320-enlarged.png) shows the WebKit result. The [Android preview APK](../../../android/app/build/outputs/apk/debug/app-debug.apk) is a debug Glance preview build with SHA-256 `aae7b5c7da158ba7a8f8fb0404a3ef51ef9838f71e89e179227cea85d0a366fc`. It was assembled locally and has no device acceptance result.

## Remaining acceptance

- Run the full exact-commit browser matrix and release workflow after publication is authorized. The older full browser run verifies a separate worktree and does not certify this candidate.
- At the release gate, review the Android lint warnings and the intentional Mushaf swipe overscroll warning. The warning logs remain available for comparison.

- Run the [physical-device and screen-reader checklist](../DEVICE_ACCEPTANCE.md#integrated-masbaha-quran-audio-and-sharing) on Android with TalkBack and iOS with VoiceOver. ADB reported an empty device list. The current host has no iOS session.
- Verify launcher rendering and widget focus on a physical Android device. Historical screenshots are prior-build evidence.
- Automatic player control hiding remains deferred until manual reveal and focus recovery are accepted.
- Local only. No push or deployment was performed.
