# Phase Report — Reading view toolbar

## Objective and scope

Place the expanded Quran player's reading view in the top toolbar and identify its Arabic Qur’an and English translation choices.

## Files and components

Updated FloatingAudioPlayer, QuranListeningReader, the player stylesheet, Arabic and English labels, existing QuranListeningReader and audio browser tests, the phase brief, decision log and index.

## User-visible behavior

Reading view appears before Options on compact English listening layouts. The menu marks the selected view. On wider layouts the existing paired reading presentation remains available. The header wraps at enlarged text sizes.

## Accessibility

The shared portalled menu supplies radio selection, keyboard navigation, Escape dismissal and focus return. Browser checks cover hit targets and an axe scan at 320px and 200% text. Assistive technology testing remains outstanding.

## Verification

- QuranListeningReader and AudioExpandedHeader unit tests: 19 passed.
- pnpm typecheck: passed.
- Focused browser toolbar and 320px enlarged-text checks: 6 passed across Chromium, Firefox and WebKit.
- Phone and desktop reading and playback tests passed in Chromium and Firefox. Earlier WebKit runs experienced timeouts under concurrent load.
- pnpm check was started against a changing shared checkout. Typecheck, build, browser test types, lint, audio and timing validation, type scale and motion rules passed; unit coverage and formatting stages remained running at this checkpoint, so the overall gate is unverified.
- Scoped Prettier and git diff checks passed before the final test edit.

## Evidence

Phone, open menu and 320px enlarged text screenshots are in docs/agent/evidence/listening-language-switch-2026-12-10/.

## Remaining risks

Resizing the open player from phone to tablet caused the expanded player to disappear during a supplemental browser test. This behavior requires separate investigation. The shared checkout contains extensive concurrent modifications and tests, and no isolated release has been verified.

## Next phase

Complete shared release verification and investigate the responsive player transition.
