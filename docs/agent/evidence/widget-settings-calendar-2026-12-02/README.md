# Prayer widgets, date choice and grouped settings

Actual API 35 native widget/Activity captures from the isolated `m.azkar.com.widgets.preview` application. Prayer times, saved state and the 30 November date are fixed labelled review fixtures. Owner-provided images are stored separately under [references](references); they are not represented as implementation screenshots.

## Two prayer widgets

The original overview remains available. The new **Prayer times · compact rail / مواقيت الصلاة · شريط مختصر** is a separate launcher provider with phase icons, full single-line names/times, smaller AM/PM and an outlined next-prayer tile. No prayer-attendance state is invented from the reference's empty circles.

![Original and additional widget](both-prayer-widgets.png)

- [Native rail in all three themes, Solid and Glass](rail-themes.png)
- [Arabic Midnight Glass](after/ar-prayer-rail-midnight-glass.png)
- [English Midnight Solid](after/en-prayer-rail-midnight-solid.png)
- [Expanded rail with Hijri date](after/ar-prayer-rail-hijri-expanded.png)

Compact rail slots prioritize the five prayers and keep date/options hidden. Use the launcher's standard long-press Edit/Settings action, or resize taller to expose the date and in-widget options. Enlarged text in a small slot recovers to next-prayer presentation rather than squeezing/truncating five columns.

## Complete names and times

![Maghrib before and after](maghrib-before-after.png)

Native tests verify the complete single-line names and times at 300, 320, 340 and 400dp in both languages and both provider styles. The gallery's ordinary phone comparisons use 340dp. Each name remains above its time; Maghrib no longer splits or truncates.

## Gregorian or Hijri, independently per instance

![Gregorian and Hijri](calendar-choice-ar.png)

Open **Widget settings → Date display**, choose Gregorian or Hijri, then Apply. Gregorian remains the default. Hijri follows Umm al-Qura and the app's date adjustment in the selected prayer location timezone. A calendar choice does not change prayer instants, app calendar settings, worship records or another widget. Old snapshots without the optional Hijri label ask for an app refresh in the date slot.

## Grouped settings and fixed actions

![Settings before and after](settings-before-after-ar.png)

- [Arabic overview](after/ar-widget-settings-overview.png)
- [English Theme expanded](after/en-widget-settings-theme-expanded.png)
- [Arabic Hijri selection](after/ar-prayer-settings-hijri.png)
- [English Hijri selection](after/en-prayer-settings-hijri.png)
- [Arabic settings at 200%](after/ar-prayer-settings-200-percent.png)
- [English settings at 200%](after/en-prayer-settings-200-percent.png)
- [Fixed actions at 200%](after/ar-prayer-settings-apply-200-percent.png)

Date display, Theme, Surface and Card height show their current draft value. Opening a group closes the previous group; native radio choices retain theme-aware indicators. Unsaved choices and the open group survive recreation. Apply/Cancel stay outside the scrolling content and within real safe insets. Cancel/Back discard drafts; only Apply writes local widget preferences.

## Verification and limits

See the [manifest](manifest.json), [native test output](native-tests.txt) and [phase report](../../reports/PRAYER_WIDGET_SETTINGS_RAIL_2026_12_02_REPORT.md) for exact results, source/fixture/image/APK hashes and intermediate failures. Boards place native crops/screenshots beside external labels without changing widget pixels. Native crops retain their original resolution.

The installable isolated preview is `output/wa-zaker-prayer-widgets-preview.apk`; it coexists with the normal app. Physical OEM launcher, TalkBack and Switch Access acceptance remain separate. This local review does not claim a new complete repository gate or deployment.
