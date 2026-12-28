# Phase Report — launcher widget matrix

## Objective

Check all six placed production Glance widgets across five font choices, then check large text and TalkBack behavior.

## Objective completed

Prayer Times, Prayer Strip, Prayer Countdown, Sunrise & Duha, Daily Adhkar, and Continue Quran were exercised through their launcher configuration paths. Cropped captures were produced for the five font choices. The production package remained the launcher provider throughout the completed captures.

## Files changed

- `android/app/src/glanceFeasibility/java/m/azkar/com/GlanceConfigurationActivity.kt`
- `android/app/src/androidTest/java/m/azkar/com/GlanceConfigurationIntegrationTest.java`
- `docs/ANDROID.md`
- `docs/agent/evidence/launcher-widget-matrix/`

## User-visible behavior

Font selection now has two rows in the configurator so all labels have readable space. Selection is preserved during control rebuilds. The provider-rendered glyph solution applies to all six Glance families.

## Accessibility

The widget text is exposed as image content descriptions. Font controls retain selected state. TalkBack service binding was verified and the pre-existing accessibility-service list was restored. System font scale was set to 200% during a live launcher check and restored to 100%.

## Tests

`./gradlew :app:assembleRelease :app:testDebugUnitTest :app:lintDebug :app:assembleDebugAndroidTest -PwidgetPreview -PglanceFeasibility` passed.

Launcher verification passed for the five font choices on all six placed families. The 200% launcher check completed on the placed Continue Quran widget.

## Evidence

See [launcher-widget-matrix](../evidence/launcher-widget-matrix/README.md).

## Known limitations

The phone’s `uiautomator` process was killed by the device while the Daily Adhkar matrix was running because the launcher held a large set of provider-rendered bitmaps. Fixed-coordinate captures completed the remaining Daily Adhkar and Continue Quran choices. TalkBack speech content was not manually listened to after first-run onboarding. No second launcher or second device was available.

## Recommended next phase

Run TalkBack speech acceptance on a clean device profile and repeat the matrix on a second launcher after the release build is promoted.
