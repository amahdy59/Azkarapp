# Mushaf zoom header — actual browser evidence

Captured from the local application at 320px with 200% interface text on 8 December 2026.

- [Before, Chromium](before-chromium-320-200.png): Page view icon and button extend beyond the left viewport edge.
- [After, Chromium](after-chromium-320-200.png): Page view, page number, size stepper and location have clear rows; the full control is visible.
- [After, Firefox](after-firefox-320-200.png) and [after, WebKit](after-webkit-320-200.png): the same layout passes the viewport geometry assertion. WebKit saves at device pixel ratio 3.
- Surah reader after: [Chromium](after-surah-chromium-320-200.png), [Firefox](after-surah-firefox-320-200.png), [WebKit](after-surah-webkit-320-200.png). The Arabic Page view and size controls stay visible at the same 320px/200% settings.

The screenshots are actual browser captures, not generated concepts. Browser runs: baseline `44440-3c10c237`, corrected Chromium `13356-561f665c`, Firefox/WebKit `22308-337ddb3d`, Surah three-engine `33512-84e6df60`. Automated evidence does not establish physical-device or human assistive-technology acceptance.
