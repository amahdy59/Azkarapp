# Wa-Zaker physical-device and screen-reader acceptance checklist

Candidate: local branch `codex/local-test-efficiency`

Local preview: `http://localhost:5199`

Run this checklist on the exact local candidate before any push or deployment. Record the device, OS, browser, assistive technology, text-size settings, date, tester and evidence path for every section.

## Test record

| Field                | Android       | iOS           |
| -------------------- | ------------- | ------------- |
| Device model         |               |               |
| OS version           |               |               |
| Browser              | Chrome        | Safari        |
| Assistive technology | TalkBack      | VoiceOver     |
| App/browser build    | Local preview | Local preview |
| Tester/date          |               |               |
| Evidence folder      |               |               |

Use these result values: **Pass**, **Fail**, **Blocked**, **Not applicable**. A blocked test needs a reason and owner follow-up. Do not convert an automated browser result into a physical-device pass.

## 1. Device and viewport setup

Run on Android:

1. Use a real phone in portrait at approximately 320–390 CSS px wide.
2. Test normal system display size, then the largest practical text/display size that preserves the device’s normal interaction.
3. Enable TalkBack. Confirm swipe navigation, double-tap activation, Back and focus announcements work before opening Wa-Zaker.
4. Test with browser address bars expanded and collapsed.
5. Test with light and dark device appearance where supported.
6. Test with Reduce animations or the closest OS motion reduction setting where supported.

Run on iOS:

1. Use a real iPhone in portrait at approximately 390 CSS px wide.
2. Test default Dynamic Type, then the largest practical Dynamic Type size.
3. Enable VoiceOver. Confirm swipe navigation, rotor navigation, double-tap activation and escape/back navigation work before opening Safari.
4. Test with Safari’s bottom bar expanded and collapsed.
5. Test Light and Dark appearance.
6. Enable Reduce Motion.

Pass criteria:

- No horizontal page overflow.
- No fixed footer, browser bar or safe-area inset covers an action or reading text.
- Scrolling remains touchable and returns to the previous focus or position after overlays close.
- Text remains readable at enlarged settings without clipped labels or inaccessible controls.

## 2. Home and prayer strip

Route: `/#/home`

Actions on both platforms:

1. Navigate from the browser address bar to the local Home route.
2. Scroll to the prayer strip.
3. Confirm the next prayer name, scheduled time and countdown remain legible in the intended one-line layout where the viewport allows it.
4. On narrow phones, confirm the Classic phone presentation remains stable and does not force horizontal scrolling.
5. Wait through a countdown minute boundary or use the device clock if a controlled test clock is available.
6. Open the prayer information surface and close it.
7. Move focus or TalkBack/VoiceOver cursor through the strip and dialog.

Expected result:

- The prayer identity, scheduled time and remaining time are announced as one coherent state.
- The countdown update does not steal focus or interrupt the screen reader.
- Dialog close returns to the prayer opener.
- The strip remains usable with browser bars and enlarged text.

Record:

- Screenshot at normal size and enlarged size.
- Screen-reader utterance or tester transcription.
- Any wrapping, clipping, focus loss or timing announcement issue.

## 3. Qiblah unavailable state

Route: `/#/qibla`

Actions:

1. Deny or keep unavailable the device compass/location permission when prompted.
2. Inspect the unavailable state visually.
3. Navigate through the state with TalkBack/VoiceOver.
4. Activate the available recovery or permission action.
5. Return to Home and reopen Qiblah.

Expected result:

- The state explains the limitation calmly and clearly.
- No warning depends on color alone.
- The bearing/static fallback and recovery action have useful accessible names.
- Permission denial does not leave focus stranded or create a blank state.

## 4. Masbaha

Route: `/#/masbaha`

Actions:

1. Start a count and increment it at least five times by touch.
2. Undo once, reset once, then start a new round.
3. Rotate the device if supported and confirm the visual ring remains usable.
4. Traverse the primary controls with TalkBack/VoiceOver.
5. Open and close any settings or completion surface.

Expected result:

- The bead/ring visual keeps its intended size while surrounding controls adapt.
- Count changes are announced as concise status updates without repeated decorative speech.
- Increment, undo and reset have distinct names and at least 44 CSS px targets.
- Completion or confirmation returns focus to a meaningful control.

## 5. Seven-question Quran quiz

Route: `/#/home`, then scroll to the Quran word quiz.

Actions:

1. Confirm the first card announces “Question 1 of 7”.
2. Select an answer, submit it and listen for the result announcement.
3. Move to the next question and verify “Question 2 of 7”.
4. Complete at least two questions.
5. Reload the page and confirm the answered questions remain associated with the correct question numbers.
6. Repeat once offline if the browser supports offline mode on the device.

Expected result:

- Each question, radio choice, submit action and feedback has a useful name.
- Feedback does not move focus unexpectedly.
- Progress is announced without repeated or excessive speech.
- The next-question action does not shift an answer to another question.
- Offline reload preserves the local session.

## 6. Dhikr Benefits

Route: `/#/benefits`

Actions:

1. Traverse the three tabs with swipe navigation, keyboard where available and the screen-reader tab gesture.
2. Confirm the selected tab and panel relationship are announced.
3. Switch all three tabs in Arabic and English if language switching is available.
4. Activate Share from the header and close the share surface.

Expected result:

- Each tab exposes its label, selected state and associated panel.
- The three options fit the phone without horizontal scrolling.
- Share has a localized accessible name and focus returns to the opener.
- No decorative icon replaces the meaningful tab label.

## 7. Books, references and toolbar index

Route: `/#/learn`

Actions:

1. Open a book and inspect the compact header.
2. Activate Contents/index from the header toolbar.
3. Search or select a contents item, then close the index.
4. Scroll to a source/reference pill and activate a real source link.
5. Return to the reader and test Back.
6. Repeat at enlarged text and with Arabic direction.

Expected result:

- The header has one Contents/index action and the footer does not repeat it.
- Contents opens as a named surface and returns focus to its opener.
- Source/reference pills have concise labels and links open in a separate tab when intended.
- Book text, source labels and navigation remain readable at enlarged size.
- The primary reading scrollport remains the only dominant scroll area.

## 8. Tajweed

Route: `/#/quran/42`

Actions:

1. Open Mushaf settings and enable Tajweed only when the optional resource is available.
2. Open the Color Guide.
3. Switch between All rules and On this page.
4. Focus a rule, expand its details, play an example if available, then close details.
5. Trigger a mismatch or unavailable-resource state if the test environment supports it.
6. Retry, disable Tajweed and confirm standard Mushaf reading remains available.
7. Repeat with enlarged text, high contrast/forced colors and reduced motion.

Expected result:

- The guide title, tabs, cards, focus actions, details and retry controls are announced in a logical order.
- Source color supports recognition but rule names and summaries provide the full meaning.
- Focus remains visible and returns to the originating control after closing.
- Mismatch, corruption and unavailable states fail closed to standard reading.
- Diacritics and Quran text are not clipped or altered.

## 9. Quran audio player

Route: `/#/quran/42`, then open the audio player.

Actions:

1. Start playback and traverse Play/Pause, Previous, Next, seek and close controls.
2. Toggle controller visibility by tapping an inactive reading area if enabled.
3. Scroll the Mushaf while playback continues.
4. Pause playback and reopen settings.
5. Enable Reduce Motion and repeat the show/hide transition.

Expected result:

- The Mushaf remains readable behind or around controllers without clipped text.
- Controls have stable accessible names and 44px targets.
- Hiding controls does not leave hidden buttons focusable.
- Paused/settings-open states keep controls available.
- Current playback status is announced without making the entire Mushaf a live region.

## 10. Failure severity

- **Blocker:** screen-reader user cannot reach or operate a primary action, text is clipped/hidden, focus is lost in a modal, or safe-area/browser chrome covers content.
- **High:** a core state is announced incorrectly, a selected tab/control is not exposed, or recovery requires a sighted helper.
- **Medium:** redundant or noisy announcements, minor wrapping, or a non-primary control needs extra navigation.
- **Low:** visual polish issue with an equivalent accessible path intact.

## Sign-off

| Area                | Android visual/touch | Android TalkBack | iOS visual/touch | iOS VoiceOver | Evidence | Notes |
| ------------------- | -------------------- | ---------------- | ---------------- | ------------- | -------- | ----- |
| Device setup        |                      |                  |                  |               |          |       |
| Home/prayer strip   |                      |                  |                  |               |          |       |
| Qiblah unavailable  |                      |                  |                  |               |          |       |
| Masbaha             |                      |                  |                  |               |          |       |
| Seven-question quiz |                      |                  |                  |               |          |       |
| Benefits            |                      |                  |                  |               |          |       |
| Books/references    |                      |                  |                  |               |          |       |
| Tajweed             |                      |                  |                  |               |          |       |
| Quran audio         |                      |                  |                  |               |          |       |

The release remains blocked until every required cell is Pass or has an owner-approved exception. Automated browser evidence supports this checklist but cannot fill physical-device or human screen-reader cells.
