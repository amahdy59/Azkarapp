# Placed widget font verification

Captured from the Oppo CPH2663 launcher, Android API 36, using the locally signed release of `m.azkar.com`. The widget was the production Quran widget (app widget ID 237). Each font was selected in that widget's settings, saved, and confirmed on the launcher before capture.

The PNGs contain only the widget bounds. The outer rounded corners have transparent masks to exclude the wallpaper. No application or home-screen screenshots are included.

- [System](system.png)
- [IBM Plex](ibm.png)
- [Noto Sans Arabic](noto.png)
- [Cairo](cairo.png)
- [Classic](classic.png)

System and Classic produced identical Arabic pixels on this device, consistent with Android's Arabic fallback. IBM Plex, Noto, and Cairo produced distinct captures. The widget was returned to IBM Plex after testing.
