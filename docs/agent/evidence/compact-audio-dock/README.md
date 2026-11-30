# Compact global audio dock — actual application evidence

Original Chromium captures from the isolated local production build, not generated mockups or composites. The app uses its real components, controller, queue and local source content; a controlled Audio clock makes time and paused navigation repeatable. These images do not establish real speaker output, timing accuracy or physical-device/assistive-technology acceptance.

| View                           | Application                    | Dock detail                          |
| ------------------------------ | ------------------------------ | ------------------------------------ |
| Arabic phone, Light            | [App](phone-ar-light.png)      | [Dock](phone-ar-light-dock.png)      |
| Arabic phone, Midnight/Glass   | [App](phone-ar-midnight.png)   | [Dock](phone-ar-midnight-dock.png)   |
| English phone, Light           | [App](phone-en-light.png)      | [Dock](phone-en-light-dock.png)      |
| Arabic tablet, Dark/Glass      | [App](tablet-ar-dark.png)      | [Dock](tablet-ar-dark-dock.png)      |
| English desktop, Light         | [App](desktop-en-light.png)    | [Dock](desktop-en-light-dock.png)    |
| Arabic desktop, Midnight/Glass | [App](desktop-ar-midnight.png) | [Dock](desktop-ar-midnight-dock.png) |
| Arabic 320px, 200% text        | [App](narrow-ar-200.png)       | [Dock](narrow-ar-200-dock.png)       |
| English 320px, 200% text       | [App](narrow-en-200.png)       | [Dock](narrow-en-200-dock.png)       |

Source paths: output/compact-audio-dock-final, per-scenario desktop-chromium directories. The same eight cases pass in Firefox and WebKit, including target geometry/hit testing, one timeline, direction, paused navigation, keyboard seeking, expansion focus return and axe checks. The chevron remains within 8px of the complete metadata block. All work remains local.
