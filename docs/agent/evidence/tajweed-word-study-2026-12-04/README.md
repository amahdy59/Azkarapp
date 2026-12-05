# Accepted word-level Tajweed — actual application evidence

4 December 2026. The owner explicitly accepts the primary-reference review and requests incorporation. These screenshots show the real local app with the pinned optional study resources; there are no generated scripture/interface mockups. [Implementation report](../../reports/TAJWEED_WORD_LEARNING_2_2026_12_04_REPORT.md).

## Word selection and exact focus

| Viewport     | Arabic                                   | English                                  |
| ------------ | ---------------------------------------- | ---------------------------------------- |
| Desktop      | [Screenshot](tajweed-ar-desktop.png)     | [Screenshot](tajweed-en-desktop.png)     |
| Tablet       | [Screenshot](tajweed-ar-tablet.png)      | [Screenshot](tajweed-en-tablet.png)      |
| Phone        | [Screenshot](tajweed-ar-phone.png)       | [Screenshot](tajweed-en-phone.png)       |
| 320px / 200% | [Screenshot](tajweed-ar-320-text200.png) | [Screenshot](tajweed-en-320-text200.png) |

![English phone word study](tajweed-en-phone.png)

The optional section appears above the asynchronously expanding Tafsir so its target stays stable. It starts closed. Native word selection exposes only exact app-word/context matches; code-point focus is marked in a separate complete Unicode word. The original QCF page and sharing inputs are unchanged. The first supported set covers 12,241 words/13,780 occurrences; missing coverage is explicitly disclosed. Arabic source conditions remain identified as Arabic even in the English interface.

## Saved recovery and nested removal

[Arabic saved study after fresh resource-disconnected reload](tajweed-ar-saved.png) · [English saved study](tajweed-en-saved.png). These Firefox captures block every study-resource request after a fresh application reload. They prove saved study recovery, not resolution of the separate whole-app disconnected WebKit issue.

[Arabic removal at 320px/200%](tajweed-confirm-ar-light-solid.png) · [English removal](tajweed-confirm-en-light-solid.png). Automated geometry verifies opaque protected surfaces, bounds, 44px controls, pointer hit testing and keyboard focus recovery. No Quran/Tafsir/audio/bookmark/progress store is cleared.

## Verification inventory

- Main final run: 34 passes, two failed ineffective WebKit failure stubs and four not run (`output/tajweed-study-final/browser.json`).
- Corrected WebKit follow-up: all six remaining feature/recovery cases pass, no retries/skips (`output/tajweed-study-webkit-final/browser.json`). Its prototype fixture additionally asserts each simulated failure actually occurred.
- The 40 distinct feature cases cover source selection/coverage/focus, axe, no acquisition before disclosure, separate saves/removal, fresh resource-disconnected reload, denial/quota, shared payload isolation and 16 geometry cases. Geometry exercises 64 combinations: both languages, eight theme/material/accessibility modes and four viewports.
- Current focused units: 18 passed; projection/local-middleware tooling: six passed; current typecheck/lint/scoped formatting pass. Whole-checkout unit/coverage/build/integrity stages pass at the recorded integrated snapshot. Complete check and final Pages acceptance still fail the unchanged total-output ceiling and the recorded format snapshot; see exact report values.
- Hosting evidence verifies all 115 immutable objects for both production sites and Android HTTPS localhost, with checksums/MIME/CORS. The 602,055 compressed chapter bytes stay outside the core install corpus. No application commit/push/deployment is claimed.

Selected final captures come from the main final run's successful Chromium geometry and Firefox offline cases. Older failed diagnosis captures are not presented as final images. Full logs/traces/JSON remain in ignored output. Automated evidence does not certify physical devices, human assistive technology, complete WCAG compliance or external scholarly approval; the content acceptance recorded here is the owner's explicit decision.
