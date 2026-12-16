package m.azkar.com;

import static org.junit.Assert.*;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import android.widget.RadioButton;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class WidgetIntegrationTest {
    Context context;

    private void shell(String command) throws Exception {
        try (ParcelFileDescriptor result = InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(command);
                InputStream input = new ParcelFileDescriptor.AutoCloseInputStream(result)) {
            byte[] buffer = new byte[4096];
            while (input.read(buffer) != -1) { /* drain */ }
        }
    }

    @Before public void prepare() throws Exception {
        context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertTrue("Never run widget fixtures against the release application", context.getPackageName().endsWith(".widgets.preview"));
        assertTrue("Evidence requires isolated emulator", "ranchu".equals(Build.HARDWARE) || "goldfish".equals(Build.HARDWARE));
        shell("appwidget grantbind --package " + context.getPackageName() + " --user 0");
    }

    JSONObject fixture(String language) throws Exception {
        Context test = InstrumentationRegistry.getInstrumentation().getContext();
        try (InputStream input = test.getAssets().open("widget-fixture-" + language + ".json")) {
            java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
            byte[] buffer = new byte[4096]; int read;
            while ((read = input.read(buffer)) != -1) bytes.write(buffer, 0, read);
            return new JSONObject(bytes.toString("UTF-8"));
        }
    }

    void publish(String language) throws Exception {
        context.getSharedPreferences(WidgetPlanStore.PREFERENCES, 0).edit().remove("plan-v2").commit();
        assertTrue("Real native snapshot validator accepts fixture", WidgetPlanStore.publish(context, fixture(language)));
    }

    Intent review(int family, String theme, int width, int height) {
        return new Intent(context, WidgetEvidenceActivity.class).putExtra("family", family).putExtra("theme", theme).putExtra("width", width).putExtra("height", height);
    }

    void capture(String name) throws Exception {
        InstrumentationRegistry.getInstrumentation().waitForIdleSync();
        SystemClock.sleep(400);
        android.view.accessibility.AccessibilityNodeInfo active = InstrumentationRegistry.getInstrumentation().getUiAutomation().getRootInActiveWindow();
        assertNotNull("No active native window", active);
        assertEquals("Evidence must not contain system dialogs or another app", context.getPackageName(), String.valueOf(active.getPackageName()));
        Bitmap bitmap = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        assertNotNull(bitmap);
        File directory = new File(context.getExternalFilesDir(null), "widget-evidence");
        assertTrue(directory.isDirectory() || directory.mkdirs());
        File screenshot = new File(directory, name + ".png");
        try (FileOutputStream output = new FileOutputStream(screenshot)) { assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG, 100, output)); }
        bitmap.recycle();
        if ("true".equals(InstrumentationRegistry.getArguments().getString("exportEvidence"))) {
            shell("mkdir -p /sdcard/Download/azkar-widget-evidence");
            shell("cp " + screenshot.getAbsolutePath() + " /sdcard/Download/azkar-widget-evidence/" + name + ".png");
        }
    }

    @Test public void capturesAllFiveRealProviderFamiliesInAllAppThemes() throws Exception {
        publish("ar");
        String[] names = {"prayer", "four-wirds", "quran", "tasbih", "hadith"};
        for (int family = 0; family < 5; family++) for (String theme : new String[]{"light", "dark", "midnight"}) {
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(family, theme, 340, new int[]{220, 300, 240, 240, 300}[family]))) {
                scenario.onActivity(activity -> {
                    assertNotNull(activity.widget.findViewById(R.id.widget_title));
                    assertTrue(activity.widget.findViewById(R.id.widget_configure).getContentDescription().length() > 0);
                });
                capture("ar-" + names[family] + "-" + theme);
                scenario.onActivity(activity -> { assertTrue(activity.widget.getHeight() > 0); assertGeometry(activity.widget); captureSurface(activity, "family-" + activity.family + "-" + WidgetAppearance.mode(activity, activity.widgetId) + "-surface"); });
            }
        }
    }

    @Test public void nextPrayerUsesValidLocalTimesAndRecoversAtSmallSizes() throws Exception {
        assertEquals(NextPrayerWidget.class, WidgetProvider.PROVIDERS[6]);
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            for (String theme : new String[]{"light", "dark", "midnight"}) {
                try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(6, theme, 168, 84))) {
                    scenario.onActivity(activity -> {
                        TextView title = activity.widget.findViewById(R.id.widget_title);
                        TextView time = activity.widget.findViewById(R.id.widget_body);
                        TextView remaining = activity.widget.findViewById(R.id.widget_details);
                        assertEquals(View.VISIBLE, title.getVisibility());
                        assertTrue(title.getText().length() > 0);
                        assertTrue(time.getText().length() > 0);
                        assertTrue("Remaining label uses the projected language", remaining.getText().toString().contains(
                                WidgetAppearance.localized(activity, language).getString(R.string.widget_remaining, "").trim()));
                        assertTrue(activity.widget.findViewById(R.id.widget_root).getContentDescription().toString().contains(time.getText()));
                        assertEquals("Valid Fajr-to-Dhuhr interval shows a progress cue", View.VISIBLE,
                                activity.widget.findViewById(R.id.widget_progress).getVisibility());
                        assertGeometry(activity.widget.findViewById(R.id.widget_root));
                    });
                    capture(language + "-next-prayer-" + theme);
                }
            }
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(6, "midnight", 140, 84))) {
                scenario.onActivity(activity -> {
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_title).getVisibility());
                    assertTrue(((TextView) activity.widget.findViewById(R.id.widget_body)).getText().toString().contains("\n"));
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_progress).getVisibility());
                });
                capture(language + "-next-prayer-compact");
                scenario.onActivity(activity -> activity.rerender(WidgetPlanStore.read(activity).optJSONArray("prayerDays").optJSONObject(6).optLong("until")));
                scenario.onActivity(activity -> assertEquals(WidgetAppearance.localized(activity, language).getString(R.string.widget_prayer_refresh),
                        ((TextView) activity.widget.findViewById(R.id.widget_body)).getText().toString()));
            }
        }
    }

    @Test public void prayerCountdownUsesSameWindowWithDistinctHierarchy() throws Exception {
        assertEquals(PrayerCountdownWidget.class, WidgetProvider.PROVIDERS[7]);
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(7, "dark", 168, 168))) {
                scenario.onActivity(activity -> {
                    TextView name = activity.widget.findViewById(R.id.widget_title);
                    TextView time = activity.widget.findViewById(R.id.widget_body);
                    TextView remaining = activity.widget.findViewById(R.id.widget_details);
                    assertEquals(View.VISIBLE, name.getVisibility());
                    assertTrue(name.getText().length() > 0);
                    assertTrue(time.getText().toString().contains(":"));
                    assertTrue(remaining.getText().length() > 0);
                });
                capture(language + "-prayer-countdown-dark");
            }
        }
    }

    @Test public void capturesPrayerStripAndOverviewAgainstDarkMasters() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            try (ActivityScenario<WidgetEvidenceActivity> strip = ActivityScenario.launch(review(5, "dark", 344, 84))) {
                capture(language + "-prayer-strip-dark");
            }
            try (ActivityScenario<WidgetEvidenceActivity> overview = ActivityScenario.launch(review(0, "dark", 344, 168))) {
                overview.onActivity(activity -> {
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_prayer_row).getVisibility());
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_countdown_pill).getVisibility());
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_progress).getVisibility());
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_icon).getVisibility());
                    assertGeometry(activity.widget.findViewById(R.id.widget_root));
                });
                capture(language + "-prayer-overview-dark");
            }
        }
    }

    @Test public void optionalSunriseIsValidatedWithoutBreakingOlderSnapshots() throws Exception {
        JSONObject older = fixture("en");
        assertTrue(WidgetPlanStore.valid(context, older));
        JSONObject first = older.getJSONArray("prayerDays").getJSONObject(0);
        JSONObject sunrise = new JSONObject().put("id", "shrouk").put("label", "Sunrise")
                .put("time", "6:12 AM").put("at", first.getJSONArray("prayers").getJSONObject(0).getLong("at") + 3600000)
                .put("route", "#/prayer/fajr");
        first.put("sunrise", sunrise);
        assertTrue(WidgetPlanStore.valid(context, older));
        sunrise.put("route", "#/counter");
        assertFalse(WidgetPlanStore.valid(context, older));
    }

    @Test public void timetableShowsVerifiedSunriseAndKeepsCompactRecovery() throws Exception {
        assertEquals(PrayerTimetableWidget.class, WidgetProvider.PROVIDERS[8]);
        for (String language : new String[]{"ar", "en"}) {
            JSONObject plan = fixture(language);
            JSONObject day = plan.getJSONArray("prayerDays").getJSONObject(0);
            long fajr = day.getJSONArray("prayers").getJSONObject(0).getLong("at");
            long dhuhr = day.getJSONArray("prayers").getJSONObject(1).getLong("at");
            day.put("sunrise", new JSONObject().put("id", "shrouk")
                    .put("label", language.equals("ar") ? "الشروق" : "Sunrise")
                    .put("time", language.equals("ar") ? "٦:١٢ ص" : "6:12 AM")
                    .put("at", fajr + (dhuhr - fajr) / 4).put("route", "#/prayer/fajr"));
            day.put("duha", new JSONObject().put("at", fajr + (dhuhr - fajr) * 3 / 5)
                    .put("time", language.equals("ar") ? "٩:٣٠ ص" : "9:30 AM"));
            context.getSharedPreferences(WidgetPlanStore.PREFERENCES, 0).edit().remove("plan-v2").commit();
            assertTrue(WidgetPlanStore.publish(context, plan));
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(8, "dark", 344, 252))) {
                scenario.onActivity(activity -> {
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.timetable_row_0).getVisibility());
                    assertEquals(day.optJSONObject("sunrise").optString("label"),
                            ((TextView) activity.widget.findViewById(R.id.timetable_label_2)).getText().toString());
                    assertEquals(day.optJSONObject("sunrise").optString("time"),
                            ((TextView) activity.widget.findViewById(R.id.timetable_time_2)).getText().toString());
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.timetable_cell_2).getVisibility());
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.timetable_cell_4).getVisibility());
                    assertEquals(WidgetAppearance.localized(activity, language).getString(R.string.widget_duha),
                            ((TextView) activity.widget.findViewById(R.id.timetable_label_4)).getText().toString());
                    assertEquals(day.optJSONObject("duha").optString("time"),
                            ((TextView) activity.widget.findViewById(R.id.timetable_time_4)).getText().toString());
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_body).getVisibility());
                });
                capture(language + "-prayer-timetable-dark");
            }
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(8, "dark", 344, 236))) {
                scenario.onActivity(activity -> {
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.timetable_row_0).getVisibility());
                    assertGeometry(activity.widget);
                });
                capture(language + "-prayer-timetable-phone-size-dark");
            }
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(8, "midnight", 280, 160))) {
                scenario.onActivity(activity -> {
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.timetable_row_0).getVisibility());
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_body).getVisibility());
                });
                capture(language + "-prayer-timetable-compact");
            }
        }
    }

    @Test public void prayerTypefaceChoiceKeepsLiveAccessibleText() throws Exception {
        JSONObject plan = fixture("ar");
        JSONObject day = plan.getJSONArray("prayerDays").getJSONObject(0);
        long fajr = day.getJSONArray("prayers").getJSONObject(0).getLong("at");
        long dhuhr = day.getJSONArray("prayers").getJSONObject(1).getLong("at");
        day.put("sunrise", new JSONObject().put("id", "shrouk").put("label", "الشروق")
                .put("time", "٦:١٢ ص").put("at", fajr + (dhuhr - fajr) / 4).put("route", "#/prayer/fajr"));
        day.put("duha", new JSONObject().put("at", fajr + (dhuhr - fajr) * 3 / 5)
                .put("time", "٩:٣٠ ص"));
        context.getSharedPreferences(WidgetPlanStore.PREFERENCES, 0).edit().remove("plan-v2").commit();
        assertTrue(WidgetPlanStore.publish(context, plan));
        try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(8, "dark", 344, 236))) {
            for (String choice : new String[]{"native", "ibm", "noto"}) {
                scenario.onActivity(activity -> {
                    activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                            .putString("font-" + activity.widgetId, choice).commit();
                    assertEquals(choice, WidgetFont.choice(activity, activity.widgetId));
                    assertEquals("ibm", WidgetFont.choice(activity, activity.widgetId + 10000));
                    android.os.Bundle options = android.appwidget.AppWidgetManager.getInstance(activity)
                            .getAppWidgetOptions(activity.widgetId);
                    WidgetRenderer.render(activity, 8, activity.widgetId, options,
                            WidgetPlanStore.read(activity).optLong("updatedAt"))
                            .reapply(activity, activity.widget.findViewById(R.id.widget_root));
                    TextView label = activity.widget.findViewById(R.id.timetable_label_0);
                    assertTrue(label.getText().length() > 0);
                    android.text.style.TypefaceSpan[] spans = label.getText() instanceof android.text.Spanned text
                            ? text.getSpans(0, text.length(), android.text.style.TypefaceSpan.class)
                            : new android.text.style.TypefaceSpan[0];
                    assertEquals("native".equals(choice) ? 0 : 1, spans.length);
                    if (spans.length > 0) assertNotNull(spans[0].getTypeface());
                    assertEquals(label.getText().toString(),
                            activity.widget.findViewById(R.id.timetable_cell_0).getContentDescription().toString().split(",")[0]);
                });
                capture("ar-prayer-timetable-font-" + choice);
            }
        }
    }

    @Test public void prayerUnderlineIsRoundedInsetAndOnlyMarksTheNextPrayer() throws Exception {
        int[] markers = {R.id.prayer_marker_0, R.id.prayer_marker_1, R.id.prayer_marker_2, R.id.prayer_marker_3, R.id.prayer_marker_4};
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            for (String theme : new String[]{"light", "dark", "midnight"}) for (String material : new String[]{"solid", "glass"}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(0, theme, 340, 240)
                        .putExtra("material", material).putExtra("wallpaper", material.equals("glass")))) {
                    host.onActivity(activity -> {
                        android.widget.ImageView oldMarker = activity.widget.findViewById(R.id.prayer_marker_1);
                        oldMarker.setBackgroundColor(android.graphics.Color.RED);
                        oldMarker.setImageDrawable(null);
                        android.os.Bundle options = android.appwidget.AppWidgetManager.getInstance(activity).getAppWidgetOptions(activity.widgetId);
                        WidgetRenderer.render(activity, 0, activity.widgetId, options, WidgetPlanStore.read(activity).optLong("updatedAt"))
                                .reapply(activity, activity.widget.findViewById(R.id.widget_root));
                    });
                    capture(language + "-prayer-underline-" + theme + "-" + material);
                    host.onActivity(activity -> {
                        int visible = 0;
                        for (int markerId : markers) {
                            android.widget.ImageView marker = activity.widget.findViewById(markerId);
                            if (marker.getVisibility() != View.VISIBLE) continue;
                            visible++;
                            assertEquals("Existing marker slot width stays stable", WidgetActivityLayout.dp(activity, 20), marker.getWidth());
                            assertEquals("Existing marker slot height stays stable", WidgetActivityLayout.dp(activity, 3), marker.getHeight());
                            android.graphics.drawable.Drawable line = marker.getDrawable();
                            assertNotNull(line);
                            android.graphics.Rect bounds = new android.graphics.Rect(line.getBounds());
                            line.setBounds(0, 0, 200, 30);
                            Bitmap bitmap = Bitmap.createBitmap(200, 30, Bitmap.Config.ARGB_8888);
                            line.draw(new android.graphics.Canvas(bitmap));
                            assertEquals("Underline uses the active primary ink", WidgetAppearance.palette(activity, theme, material.equals("glass")).primary, bitmap.getPixel(100, 15));
                            assertEquals("Shorter underline keeps transparent outer space", 0, android.graphics.Color.alpha(bitmap.getPixel(0, 15)));
                            assertEquals("Left end is rounded", 0, android.graphics.Color.alpha(bitmap.getPixel(21, 6)));
                            assertEquals("Right end is rounded", 0, android.graphics.Color.alpha(bitmap.getPixel(178, 6)));
                            line.setBounds(bounds);
                            bitmap.recycle();
                            Bitmap nativeSlot = Bitmap.createBitmap(marker.getWidth(), marker.getHeight(), Bitmap.Config.ARGB_8888);
                            marker.draw(new android.graphics.Canvas(nativeSlot));
                            assertEquals("Reapplication clears the old rectangular background", 0, android.graphics.Color.alpha(nativeSlot.getPixel(0, nativeSlot.getHeight()/2)));
                            nativeSlot.recycle();
                        }
                        assertEquals("Only the next prayer is underlined", 1, visible);
                        assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.prayer_marker_1).getVisibility());
                        assertGeometry(activity.widget);
                        captureSurface(activity, language + "-prayer-underline-" + theme + "-" + material + "-surface");
                    });
                }
            }
        }
    }

    @Test public void enlargedEnglishAndCompactPrayerRecoverWithoutClipping() throws Exception {
        publish("en");
        try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(0, "light", 320, 100))) {
            scenario.onActivity(activity -> {
                assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_prayer_row).getVisibility());
                assertGeometry(activity.widget);
            });
            capture("en-prayer-compact");
        }
        shell("settings put system font_scale 2.0");
        try {
            SystemClock.sleep(500);
            int[][] minimums = {{320, 100}, {320, 215}, {180, 180}, {180, 180}, {320, 260}};
            for (int family = 0; family < 4; family++) {
                try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(family, "light", minimums[family][0], minimums[family][1]))) {
                    InstrumentationRegistry.getInstrumentation().waitForIdleSync();
                    scenario.onActivity(activity -> assertGeometry(activity.widget));
                    capture("en-family-" + family + "-200-percent");
                scenario.onActivity(activity -> {
                    assertTrue(activity.widget.getHeight() > 0); assertGeometry(activity.widget);
                    if (activity.family == 0) assertCompactPrayerClearance(activity);
                });
                }
            }
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(4, "dark", 320, 360))) {
                scenario.onActivity(activity -> {
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_body).getVisibility());
                    assertGeometry(activity.widget);
                });
                capture("en-hadith-200-percent");
            }
        } finally { shell("settings put system font_scale 1.0"); }
    }

    @Test public void compactQuranCounterAndPickerPreviewsRetainLegibleContent() throws Exception {
        publish("ar");
        for (int family : new int[]{2, 3}) {
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(family, "midnight", 180, 180))) {
                capture(family == 2 ? "ar-quran-square" : "ar-tasbih-square");
                scenario.onActivity(activity -> { assertTrue(activity.widget.getHeight() > 0); assertGeometry(activity.widget); });
            }
        }
        try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(2, "light", 340, 100))) {
            capture("ar-quran-wide-compact");
            scenario.onActivity(activity -> assertGeometry(activity.widget));
        }
        for (String language : new String[]{"ar", "en"}) {
            Context localized = WidgetAppearance.localized(context, language);
            assertEquals(WidgetContent.find(context, "hadith", "N02").getJSONObject(language).getString("text"), localized.getString(R.string.widget_preview_hadith));
        }
    }

    @Test public void expiredPrayerAndRoutineCompletionRecoverReadOnly() throws Exception {
        publish("ar");
        long expiry = fixture("ar").getJSONArray("prayerDays").getJSONObject(6).getLong("until");
        try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(0, "dark", 340, 300))) {
            scenario.onActivity(activity -> activity.rerender(expiry));
            InstrumentationRegistry.getInstrumentation().waitForIdleSync();
            scenario.onActivity(activity -> assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_prayer_row).getVisibility()));
            capture("ar-prayer-expired");
        }
        try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(1, "light", 340, 300))) {
            scenario.onActivity(activity -> activity.rerender(expiry));
            InstrumentationRegistry.getInstrumentation().waitForIdleSync();
            scenario.onActivity(activity -> assertFalse(((TextView) activity.widget.findViewById(R.id.routine_status_0)).getText().toString().contains("✓")));
            capture("ar-wirds-new-day");
        }
    }

    @Test public void fullGlassAndPhysicalMetadataCornersInBothDirections() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            for (String material : new String[]{"solid", "glass"}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(0, "midnight", 340, 240)
                        .putExtra("material", material).putExtra("wallpaper", true))) {
                    capture(language + "-prayer-" + material + "-wallpaper");
                    host.onActivity(activity -> {
                        View root = activity.widget.findViewById(R.id.widget_content);
                        View city = root.findViewById(R.id.widget_subtitle), date = root.findViewById(R.id.widget_details);
                        int[] cityXY = new int[2], dateXY = new int[2], rootXY = new int[2];
                        ((View) city.getParent()).getLocationOnScreen(cityXY); date.getLocationOnScreen(dateXY); root.getLocationOnScreen(rootXY);
                        assertEquals(View.VISIBLE, city.getVisibility());
                        assertEquals(View.VISIBLE, date.getVisibility());
                        assertEquals(cityXY[0], dateXY[0]);
                        for (View metadata : new View[]{city, date}) {
                            TextView label = (TextView) metadata;
                            assertTrue("First line begins at the physical left inset", label.getLayout().getLineLeft(0) < 2);
                        }
                        assertTrue(cityXY[0] - rootXY[0] < root.getWidth() / 8);
                        assertTrue(cityXY[1] - rootXY[1] < root.getHeight() / 4);
                        assertTrue(dateXY[1] - rootXY[1] > root.getHeight() * 2 / 3);
                        Bitmap surface = Bitmap.createBitmap(root.getWidth(), root.getHeight(), Bitmap.Config.ARGB_8888);
                        root.findViewById(R.id.widget_content).getBackground().draw(new android.graphics.Canvas(surface));
                        for (int part : new int[]{1, 2, 3}) {
                            int alpha = android.graphics.Color.alpha(surface.getPixel(surface.getWidth()/2, part * surface.getHeight()/4));
                            assertEquals(material.equals("glass") ? 204 : 255, alpha);
                        }
                        surface.recycle();
                        captureSurface(activity, language + "-prayer-" + material + "-surface");
                        assertGeometry(activity.widget);
                    });
                }
            }
        }
        publish("ar");
        for (int family = 1; family < 5; family++) {
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(family, "midnight", 340, new int[]{240,300,240,240,300}[family])
                    .putExtra("material", "glass").putExtra("wallpaper", true))) {
                capture("ar-family-" + family + "-glass-wallpaper");
                host.onActivity(activity -> assertGeometry(activity.widget));
            }
        }
        JSONObject plan = fixture("en");
        plan.put("material", "glass");
        assertTrue(WidgetAppearance.glass(context, -100, plan));
        plan.put("forceSolid", true);
        assertFalse(WidgetAppearance.glass(context, -100, plan));
    }

    @Test public void refinedActionsKeepVisibleSurfacesAlignedContentAndNativeTargets() throws Exception {
        String[] names = {"prayer", "four-wirds", "quran", "tasbih", "hadith"};
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            String saved = WidgetPlanStore.read(context).toString();
            for (String theme : new String[]{"light", "dark", "midnight"}) for (String material : new String[]{"solid", "glass"}) {
                for (int family : new int[]{2, 3, 4}) {
                    try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(family, theme, 340, family == 4 ? 300 : 240)
                            .putExtra("material", material).putExtra("wallpaper", material.equals("glass")))) {
                        capture(language + "-" + names[family] + "-" + theme + "-" + material);
                        host.onActivity(activity -> {
                            TextView action = activity.widget.findViewById(R.id.widget_action);
                            assertEquals(View.VISIBLE, action.getVisibility());
                            int minimum = WidgetActivityLayout.dp(activity, 48);
                            assertTrue("Action retains a native 48dp target", action.getWidth() >= minimum && action.getHeight() >= minimum);
                            android.graphics.drawable.Drawable background = action.getBackground();
                            assertNotNull(background);
                            Bitmap resting = Bitmap.createBitmap(action.getWidth(), action.getHeight(), Bitmap.Config.ARGB_8888);
                            background.draw(new android.graphics.Canvas(resting));
                            assertTrue("Action surface is visible before focus or press", android.graphics.Color.alpha(resting.getPixel(resting.getWidth()/2, resting.getHeight()/2)) >= 85);
                            background.setState(new int[]{android.R.attr.state_pressed});
                            Bitmap pressed = Bitmap.createBitmap(action.getWidth(), action.getHeight(), Bitmap.Config.ARGB_8888);
                            background.draw(new android.graphics.Canvas(pressed));
                            assertFalse("Press adds a visible state cue without changing geometry", resting.sameAs(pressed));
                            background.setState(new int[0]);
                            resting.recycle(); pressed.recycle();
                            if (activity.family == 2) {
                                View title = activity.widget.findViewById(R.id.widget_body);
                                int[] actionXY = new int[2], titleXY = new int[2];
                                action.getLocationOnScreen(actionXY); title.getLocationOnScreen(titleXY);
                                if (language.equals("ar")) assertEquals("Quran action shares the RTL reading edge", titleXY[0] + title.getWidth(), actionXY[0] + action.getWidth());
                                else assertEquals("Quran action shares the LTR reading edge", titleXY[0], actionXY[0]);
                            }
                            if (activity.family == 3) {
                                TextView dhikr = activity.widget.findViewById(R.id.widget_subtitle);
                                assertEquals("Dhikr uses primary reading ink", WidgetAppearance.palette(activity, theme, material.equals("glass")).foreground, dhikr.getCurrentTextColor());
                            }
                            assertGeometry(activity.widget);
                            captureSurface(activity, language + "-" + names[activity.family] + "-" + theme + "-" + material + "-surface");
                        });
                    }
                }
            }
            assertEquals("Presentation never changes saved projection", saved, WidgetPlanStore.read(context).toString());
        }
    }

    @Test public void arabicEnlargedTextRetainsCompactRecoveryAndCompleteReadingAction() throws Exception {
        publish("ar");
        shell("settings put system font_scale 2.0");
        try {
            SystemClock.sleep(500);
            int[][] minimums = {{320, 100}, {320, 215}, {180, 180}, {180, 180}, {320, 360}};
            long afterIsha = fixture("ar").getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(4).getLong("at") + 1;
            for (int family = 0; family < 5; family++) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(family, "midnight", minimums[family][0], minimums[family][1]))) {
                    capture("ar-family-" + family + "-200-percent");
                    host.onActivity(activity -> {
                        assertGeometry(activity.widget);
                        if (activity.family == 0) assertCompactPrayerClearance(activity);
                        if (activity.family == 4) assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_action).getVisibility());
                    });
                    if (family == 0) {
                        host.onActivity(activity -> activity.rerender(afterIsha));
                        capture("ar-prayer-tomorrow-200-percent");
                        host.onActivity(activity -> { assertGeometry(activity.widget); assertCompactPrayerClearance(activity); });
                    }
                }
            }
        } finally { shell("settings put system font_scale 1.0"); }
    }

    @Test public void compactPrayerReapplyRestoresOrdinaryHeaderAndConfigurationClearance() throws Exception {
        publish("ar");
        android.content.res.Configuration normalConfiguration = new android.content.res.Configuration(context.getResources().getConfiguration());
        normalConfiguration.fontScale = 1f;
        Context normal = context.createConfigurationContext(normalConfiguration);
        android.content.res.Configuration enlargedConfiguration = new android.content.res.Configuration(normalConfiguration);
        enlargedConfiguration.fontScale = 2f;
        Context enlarged = context.createConfigurationContext(enlargedConfiguration);
        android.os.Bundle options = new android.os.Bundle();
        options.putInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320);
        options.putInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 100);
        long now = WidgetPlanStore.read(context).optLong("updatedAt");
        View root = WidgetRenderer.render(enlarged, 0, -300, options, now).apply(normal, new android.widget.FrameLayout(normal));
        TextView headline = root.findViewById(R.id.widget_body);
        assertEquals(View.GONE, root.findViewById(R.id.widget_header).getVisibility());
        assertTrue(headline.getPaddingRight() > 0);
        assertNotNull(headline.getContentDescription());
        WidgetRenderer.render(normal, 0, -300, options, now).reapply(normal, root);
        assertEquals("Reusing RemoteViews restores ordinary header", View.VISIBLE, root.findViewById(R.id.widget_header).getVisibility());
        assertEquals(0, headline.getPaddingRight());
        assertNull("Stale enlarged announcement is cleared", headline.getContentDescription());
        assertEquals(android.view.Gravity.BOTTOM, ((android.widget.LinearLayout) root.findViewById(R.id.widget_prayer_main)).getGravity() & android.view.Gravity.VERTICAL_GRAVITY_MASK);
    }

    @Test public void compactSurfaceFitsContentAndExpandedOptionFillsSlot() throws Exception {
        publish("ar");
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(2, "midnight", 340, 300))) {
            capture("ar-quran-fit-content");
            host.onActivity(activity -> {
                View content = activity.widget.findViewById(R.id.widget_content);
                assertTrue("Compact card removes spare bottom area", content.getHeight() < activity.widget.getHeight() * 0.8f);
                assertGeometry(activity.widget);
                activity.getSharedPreferences("azkar_widget_instances", 0).edit().putString("density-" + activity.widgetId, "fill").commit();
                activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
            });
            capture("ar-quran-fill-space");
            host.onActivity(activity -> {
                View content = activity.widget.findViewById(R.id.widget_content);
                assertEquals(activity.widget.getHeight(), content.getHeight());
                assertGeometry(activity.widget);
            });
        }
    }

    @Test public void counterGraphicPreservesCountAndHasCrispTransparentGeometry() {
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, "midnight");
        Bitmap empty = WidgetCounterRing.draw("٠", "٣٣", palette);
        Bitmap partial = WidgetCounterRing.draw("١٢", "٣٣", palette);
        Bitmap complete = WidgetCounterRing.draw("٣٣", "٣٣", palette);
        assertEquals(384, partial.getWidth());
        assertEquals(0, android.graphics.Color.alpha(partial.getPixel(192, 192)));
        assertEquals(0, android.graphics.Color.alpha(partial.getPixel(0, 0)));
        assertFalse(empty.sameAs(partial));
        assertFalse(partial.sameAs(complete));
        empty.recycle(); partial.recycle(); complete.recycle();
    }

    @Test public void rejectsMalformedUnknownAndOlderPublicationsWithoutReplacingGoodData() throws Exception {
        publish("ar");
        String before = WidgetPlanStore.read(context).toString();
        JSONObject bad = fixture("ar");
        bad.getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(0).put("route", "https://example.com");
        assertFalse(WidgetPlanStore.publish(context, bad));
        JSONObject unknown = fixture("ar");
        unknown.getJSONArray("readings").getJSONObject(0).put("id", "unreviewed");
        assertFalse(WidgetPlanStore.publish(context, unknown));
        assertFalse(WidgetPlanStore.publish(context, new JSONObject("{\"version\":2}")));
        JSONObject older = fixture("en");
        older.put("updatedAt", older.getLong("updatedAt") - 1);
        assertTrue(WidgetPlanStore.publish(context, older));
        assertEquals(before, WidgetPlanStore.read(context).toString());
    }

    @Test public void offlineReaderUsesExactSelectedSource() throws Exception {
        publish("ar");
        shell("svc wifi disable");
        shell("svc data disable");
        try {
            android.app.Instrumentation instrumentation = InstrumentationRegistry.getInstrumentation();
            android.app.Instrumentation.ActivityMonitor monitor = instrumentation.addMonitor(WidgetReadingActivity.class.getName(), null, false);
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(review(4, "midnight", 340, 360))) {
                instrumentation.waitForIdleSync();
                scenario.onActivity(activity -> assertTrue(activity.widget.findViewById(R.id.widget_action).performClick()));
                android.app.Activity reading = monitor.waitForActivityWithTimeout(10000);
                assertNotNull("The real widget PendingIntent must open its selected reading", reading);
                instrumentation.runOnMainSync(() -> {
                    String source = WidgetContent.find(context, "hadith", "N02").optJSONObject("ar").optString("text");
                    assertTrue(containsExactText(reading.getWindow().getDecorView(), source));
                });
                capture("ar-offline-hadith-reading");
                instrumentation.runOnMainSync(reading::finish);
            } finally { instrumentation.removeMonitor(monitor); }
        } finally { shell("svc wifi enable"); shell("svc data enable"); }
    }

    @Test public void perInstanceAppearanceChangesDoNotModifyOtherWidgetsOrApplicationState() throws Exception {
        publish("ar");
        String original = WidgetPlanStore.read(context).toString();
        context.getSharedPreferences("azkar_widget_instances", 0).edit().putString("theme--200", "light").commit();
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(1, "light", 340, 300))) {
            final int[] widgetId = {0};
            host.onActivity(activity -> widgetId[0] = activity.widgetId);
            Intent configure = new Intent(context, WidgetConfigurationActivity.class).putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId[0]);
            try (ActivityScenario<WidgetConfigurationActivity> settings = ActivityScenario.launch(configure)) {
                settings.onActivity(activity -> {
                    View choice = exactText(activity.getWindow().getDecorView(), "كحلي");
                    assertNotNull(choice);
                    choice.performClick();
                    assertTrue(((android.widget.RadioButton) choice).isChecked());
                });
                capture("ar-widget-appearance");
                settings.onActivity(activity -> {
                    View apply = exactText(activity.getWindow().getDecorView(), "تطبيق");
                    assertNotNull(apply);
                    assertTrue(apply.performClick());
                });
            }
            assertEquals("midnight", context.getSharedPreferences("azkar_widget_instances", 0).getString("theme-" + widgetId[0], ""));
            assertEquals(original, WidgetPlanStore.read(context).toString());
            assertEquals("light", WidgetAppearance.mode(context, -200));
        } finally { context.getSharedPreferences("azkar_widget_instances", 0).edit().remove("theme--200").commit(); }
    }

    @Test public void prayerCalendarChoiceSavesCancelsAndStaysPerInstance() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            String original = WidgetPlanStore.read(context).toString();
            Context localized = WidgetAppearance.localized(context, language);
            android.content.SharedPreferences prefs = context.getSharedPreferences("azkar_widget_instances", 0);
            prefs.edit().putString("calendar--400", "gregorian").commit();
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(0, "light", 340, 260))) {
                final int[] id = {0};
                host.onActivity(activity -> {
                    id[0] = activity.widgetId;
                    assertTrue("Only a registered instance can be refreshed", WidgetProvider.refreshOne(activity, id[0]));
                    assertFalse("An unknown widget cannot receive another instance's configuration", WidgetProvider.refreshOne(activity, -1));
                    assertEquals(WidgetPlanStore.read(activity).optJSONArray("prayerDays").optJSONObject(0).optString("date"),
                            ((TextView) activity.widget.findViewById(R.id.widget_details)).getText().toString());
                });
                Intent settingsIntent = new Intent(context, WidgetConfigurationActivity.class)
                        // ActivityScenario clears its launch task. Isolate the
                        // settings task so the real widget host stays alive.
                        .addFlags(Intent.FLAG_ACTIVITY_MULTIPLE_TASK)
                        .putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, id[0]);
                try (ActivityScenario<WidgetConfigurationActivity> settings = ActivityScenario.launch(settingsIntent)) {
                    settings.onActivity(activity -> {
                        android.widget.RadioButton choice = (android.widget.RadioButton) exactText(activity.getWindow().getDecorView(), localized.getString(R.string.widget_hijri));
                        assertNotNull(choice);
                        choice.performClick();
                        exactText(activity.getWindow().getDecorView(), localized.getString(R.string.widget_cancel)).performClick();
                    });
                }
                assertEquals("Cancel discards the calendar draft", "gregorian", prefs.getString("calendar-" + id[0], "gregorian"));
                for (String calendar : new String[]{"hijri", "gregorian"}) {
                    try (ActivityScenario<WidgetConfigurationActivity> settings = ActivityScenario.launch(settingsIntent)) {
                        settings.onActivity(activity -> {
                            String prior = prefs.getString("calendar-" + id[0], "gregorian");
                            android.widget.RadioButton saved = (android.widget.RadioButton) exactText(activity.getWindow().getDecorView(),
                                    localized.getString(prior.equals("hijri") ? R.string.widget_hijri : R.string.widget_gregorian));
                            assertTrue("Reopening restores the saved date selection", saved.isChecked());
                            View choice = exactText(activity.getWindow().getDecorView(), localized.getString(calendar.equals("hijri") ? R.string.widget_hijri : R.string.widget_gregorian));
                            choice.performClick();
                        });
                        capture(language + "-prayer-settings-" + calendar);
                        settings.onActivity(activity -> exactText(activity.getWindow().getDecorView(), localized.getString(R.string.widget_apply)).performClick());
                    }
                    assertEquals(calendar, prefs.getString("calendar-" + id[0], "gregorian"));
                    assertEquals("Other widget keeps its choice", "gregorian", prefs.getString("calendar--400", ""));
                    host.onActivity(activity -> activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt")));
                    capture(language + "-prayer-date-" + calendar);
                    host.onActivity(activity -> {
                        JSONObject day = WidgetPlanStore.read(activity).optJSONArray("prayerDays").optJSONObject(0);
                        assertEquals(day.optString(calendar.equals("hijri") ? "hijriDate" : "date"),
                                ((TextView) activity.widget.findViewById(R.id.widget_details)).getText().toString());
                        assertGeometry(activity.widget);
                        captureSurface(activity, language + "-prayer-date-" + calendar + "-surface");
                    });
                    assertEquals("Calendar choice never writes app state or prayer instants", original, WidgetPlanStore.read(context).toString());
                }
                new PrayerWidget().onDeleted(context, new int[]{id[0]});
                assertFalse("Removing the widget removes its calendar preference", prefs.contains("calendar-" + id[0]));
                assertEquals("Another widget survives cleanup", "gregorian", prefs.getString("calendar--400", ""));
            } finally { prefs.edit().remove("calendar--400").commit(); }
        }
    }

    @Test public void prayerCalendarHandlesOldSnapshotsAndRolloverWithoutMislabeling() throws Exception {
        publish("en");
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(0, "midnight", 340, 260))) {
            host.onActivity(activity -> {
                activity.getSharedPreferences("azkar_widget_instances", 0).edit().putString("calendar-" + activity.widgetId, "hijri").commit();
                JSONObject day = WidgetPlanStore.read(activity).optJSONArray("prayerDays").optJSONObject(1);
                activity.rerender(day.optLong("from") + 1);
            });
            InstrumentationRegistry.getInstrumentation().waitForIdleSync();
            host.onActivity(activity -> assertEquals(WidgetPlanStore.read(activity).optJSONArray("prayerDays").optJSONObject(1).optString("hijriDate"),
                    ((TextView) activity.widget.findViewById(R.id.widget_details)).getText().toString()));
            JSONObject older = fixture("en");
            for (int i = 0; i < older.getJSONArray("prayerDays").length(); i++) older.getJSONArray("prayerDays").getJSONObject(i).remove("hijriDate");
            assertTrue("Optional date keeps older v2 snapshots valid", WidgetPlanStore.publish(context, older));
            host.onActivity(activity -> activity.rerender(older.optLong("updatedAt")));
            InstrumentationRegistry.getInstrumentation().waitForIdleSync();
            host.onActivity(activity -> {
                assertEquals("Missing Hijri date asks for fresh app projection", activity.getString(R.string.widget_refresh),
                        ((TextView) activity.widget.findViewById(R.id.widget_details)).getText().toString());
                assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_prayer_row).getVisibility());
                assertGeometry(activity.widget);
            });
            capture("en-prayer-old-snapshot-refresh");
        }
        JSONObject invalid = fixture("en");
        invalid.getJSONArray("prayerDays").getJSONObject(0).put("hijriDate", 123);
        assertFalse(WidgetPlanStore.valid(context, invalid));
        invalid.getJSONArray("prayerDays").getJSONObject(0).put("hijriDate", "");
        assertFalse(WidgetPlanStore.valid(context, invalid));
        invalid.getJSONArray("prayerDays").getJSONObject(0).put("hijriDate", new String(new char[151]).replace('\0', 'x'));
        assertFalse(WidgetPlanStore.valid(context, invalid));
    }

    @Test public void enlargedPrayerCalendarSettingsAndDateRemainReachable() throws Exception {
        shell("settings put system font_scale 2.0");
        try {
            SystemClock.sleep(500);
            for (String language : new String[]{"ar", "en"}) {
                publish(language);
                Context localized = WidgetAppearance.localized(context, language);
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(0, "midnight", 340, 480))) {
                    final int[] id = {0};
                    host.onActivity(activity -> id[0] = activity.widgetId);
                    Intent intent = new Intent(context, WidgetConfigurationActivity.class).addFlags(Intent.FLAG_ACTIVITY_MULTIPLE_TASK)
                            .putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, id[0]);
                    try (ActivityScenario<WidgetConfigurationActivity> settings = ActivityScenario.launch(intent)) {
                        settings.onActivity(activity -> {
                            View choice = exactText(activity.getWindow().getDecorView(), localized.getString(R.string.widget_hijri));
                            assertTrue(choice.getHeight() >= WidgetActivityLayout.dp(activity, 48));
                            choice.performClick();
                            assertGeometry(choice);
                            android.content.res.ColorStateList tint = ((android.widget.RadioButton) choice).getButtonTintList();
                            WidgetAppearance.Palette palette = WidgetAppearance.palette(activity, id[0]);
                            assertEquals(palette.primary, tint.getColorForState(new int[]{android.R.attr.state_checked}, 0));
                            assertEquals(palette.muted, tint.getDefaultColor());
                        });
                        capture(language + "-prayer-settings-200-percent");
                        settings.onActivity(activity -> {
                            View apply = exactText(activity.getWindow().getDecorView(), localized.getString(R.string.widget_apply));
                            android.graphics.Rect visible = new android.graphics.Rect();
                            assertTrue("Apply is visible without scrolling through settings", apply.getGlobalVisibleRect(visible));
                            assertEquals("Fixed actions show the whole button", apply.getHeight(), visible.height());
                        });
                        capture(language + "-prayer-settings-apply-200-percent");
                        settings.onActivity(activity -> {
                            View apply = exactText(activity.getWindow().getDecorView(), localized.getString(R.string.widget_apply));
                            android.graphics.Rect visible = new android.graphics.Rect();
                            assertTrue("Apply remains reachable through native scrolling", apply.getGlobalVisibleRect(visible));
                            assertTrue("Visible Apply retains 48dp target: " + visible.height(), visible.height() >= WidgetActivityLayout.dp(activity, 48));
                            apply.performClick();
                        });
                    }
                    host.onActivity(activity -> activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt")));
                    capture(language + "-prayer-date-hijri-200-percent");
                    host.onActivity(activity -> {
                        assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_details).getVisibility());
                        assertGeometry(activity.widget);
                        captureSurface(activity, language + "-prayer-date-hijri-200-percent-surface");
                    });
                }
            }
        } finally { shell("settings put system font_scale 1.0"); }
    }

    @Test public void otherWidgetSettingsDoNotOfferPrayerDateChoices() throws Exception {
        publish("en");
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(2, "light", 340, 240))) {
            final int[] id = {0};
            host.onActivity(activity -> id[0] = activity.widgetId);
            try (ActivityScenario<WidgetConfigurationActivity> settings = ActivityScenario.launch(new Intent(context, WidgetConfigurationActivity.class)
                    .putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, id[0]))) {
                settings.onActivity(activity -> assertNull(activity.getWindow().getDecorView().findViewWithTag("section-calendar")));
            }
        }
    }

    @Test public void prayerNamesAndTimesStayOnOneLineInBothProviderStyles() throws Exception {
        int[] labels = {R.id.prayer_label_0, R.id.prayer_label_1, R.id.prayer_label_2, R.id.prayer_label_3, R.id.prayer_label_4};
        int[] times = {R.id.prayer_time_0, R.id.prayer_time_1, R.id.prayer_time_2, R.id.prayer_time_3, R.id.prayer_time_4};
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            for (int family : new int[]{0, 5}) for (int width : new int[]{300, 320, 340, 400}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(family, "midnight", width, family == 0 ? 260 : 112))) {
                    capture(language + "-prayer-style-" + family + "-width-" + width);
                    host.onActivity(activity -> {
                        assertEquals("All five prayers remain visible at ordinary width " + width, View.VISIBLE, activity.widget.findViewById(R.id.widget_prayer_row).getVisibility());
                        for (int i = 0; i < 5; i++) for (int textId : new int[]{labels[i], times[i]}) {
                            TextView text = activity.widget.findViewById(textId);
                            assertEquals("One line for " + text.getText(), 1, text.getLineCount());
                            float available = text.getWidth() - text.getCompoundPaddingLeft() - text.getCompoundPaddingRight();
                            assertEquals("No truncated " + text.getText() + " width=" + available + " paint=" + text.getPaint().measureText(text.getText().toString()) + " size=" + text.getTextSize(),
                                    0, text.getLayout().getEllipsisCount(0));
                            assertTrue("Complete label fits: " + text.getText() + " ink=" + text.getLayout().getLineWidth(0) + " available=" + available,
                                    text.getLayout().getLineWidth(0) <= available + 0.5f);
                        }
                        assertGeometry(activity.widget);
                        captureSurface(activity, language + "-prayer-style-" + family + "-width-" + width + "-surface");
                    });
                }
            }
        }
    }

    @Test public void additionalPrayerRailHasIndependentProviderThemesAndSafeRecovery() throws Exception {
        assertEquals(PrayerWidget.class, WidgetProvider.PROVIDERS[0]);
        assertEquals(PrayerRailWidget.class, WidgetProvider.PROVIDERS[5]);
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            String saved = WidgetPlanStore.read(context).toString();
            for (String theme : new String[]{"light", "dark", "midnight"}) for (String material : new String[]{"solid", "glass"}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(5, theme, 340, 112)
                        .putExtra("material", material).putExtra("wallpaper", material.equals("glass")))) {
                    capture(language + "-prayer-rail-" + theme + "-" + material);
                    host.onActivity(activity -> {
                        assertNotNull(android.appwidget.AppWidgetManager.getInstance(activity).getAppWidgetInfo(activity.widgetId));
                        assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_prayer_row).getVisibility());
                        assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_next_1).getVisibility());
                        assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_prayer_main).getVisibility());
                        assertFocusPaint(activity.widget.findViewById(R.id.widget_root).getBackground());
                        assertGeometry(activity.widget);
                        captureSurface(activity, language + "-prayer-rail-" + theme + "-" + material + "-surface");
                    });
                }
            }
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(5, "midnight", 340, 180))) {
                host.onActivity(activity -> {
                    activity.getSharedPreferences("azkar_widget_instances", 0).edit().putString("calendar-" + activity.widgetId, "hijri").commit();
                    activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                });
                capture(language + "-prayer-rail-hijri-expanded");
                host.onActivity(activity -> {
                    assertNotNull("A resized strip uses the overview composition", activity.widget.findViewById(R.id.widget_countdown_pill));
                    assertNull(activity.widget.findViewById(R.id.widget_rail_footer));
                    assertGeometry(activity.widget);
                });
            }
            assertEquals(saved, WidgetPlanStore.read(context).toString());
        }
        shell("settings put system font_scale 2.0");
        try {
            SystemClock.sleep(500);
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(5, "midnight", 340, 180))) {
                capture("en-prayer-rail-200-percent");
                host.onActivity(activity -> {
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_prayer_row).getVisibility());
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_body).getVisibility());
                    assertGeometry(activity.widget);
                });
            }
        } finally { shell("settings put system font_scale 1.0"); }
    }

    @Test public void overnightPrayerCardsShowTomorrowAndHighlightItsFajr() throws Exception {
        publish("en");
        JSONObject plan = WidgetPlanStore.read(context);
        JSONObject today = plan.getJSONArray("prayerDays").getJSONObject(0);
        JSONObject tomorrow = plan.getJSONArray("prayerDays").getJSONObject(1);
        long afterIsha = today.getJSONArray("prayers").getJSONObject(4).getLong("at") + 60000;
        String tomorrowFajr = tomorrow.getJSONArray("prayers").getJSONObject(0).getString("time");
        assertTrue(afterIsha < today.getLong("until"));
        for (int family : new int[]{5, 0, 8}) {
            int height = family == 5 ? 84 : family == 0 ? 168 : 252;
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(family, "dark", 344, height))) {
                host.onActivity(activity -> {
                    activity.rerender(afterIsha);
                    View fajr = activity.widget.findViewById(R.id.prayer_cell_0);
                    if (family == 8) fajr = activity.widget.findViewById(R.id.timetable_cell_0);
                    assertTrue(fajr.getContentDescription().toString().contains(tomorrowFajr));
                    assertTrue(fajr.getContentDescription().toString().contains(activity.getString(R.string.widget_next)));
                });
            }
        }
    }

    @Test public void widgetSettingsGroupChoicesKeepActionsVisibleAndRestoreDrafts() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            publish(language);
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(review(5, "midnight", 340, 112))) {
                final int[] id = {0}; host.onActivity(activity -> id[0] = activity.widgetId);
                android.content.SharedPreferences prefs = context.getSharedPreferences("azkar_widget_instances", 0);
                String prior = prefs.getString("theme-" + id[0], "app");
                Intent intent = new Intent(context, WidgetConfigurationActivity.class).addFlags(Intent.FLAG_ACTIVITY_MULTIPLE_TASK)
                        .putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, id[0]);
                try (ActivityScenario<WidgetConfigurationActivity> settings = ActivityScenario.launch(intent)) {
                    settings.onActivity(activity -> {
                        View decor = activity.getWindow().getDecorView();
                        assertEquals(View.VISIBLE, ((View) decor.findViewWithTag("calendar").getParent()).getVisibility());
                        decor.findViewWithTag("section-theme").performClick();
                        assertEquals(View.GONE, ((View) decor.findViewWithTag("calendar").getParent()).getVisibility());
                        RadioButton option = (RadioButton) exactText(decor, WidgetAppearance.localized(activity, language).getString(R.string.widget_dark));
                        assertTrue(option.isShown()); option.performClick();
                        assertTrue(((TextView) decor.findViewWithTag("section-theme")).getText().toString().contains(option.getText()));
                        View footer = decor.findViewWithTag("widget-settings-actions");
                        android.graphics.Rect visible = new android.graphics.Rect();
                        assertTrue(footer.getGlobalVisibleRect(visible)); assertEquals(footer.getHeight(), visible.height());
                    });
                    capture(language + "-widget-settings-theme-expanded");
                    settings.recreate();
                    settings.onActivity(activity -> {
                        RadioButton option = (RadioButton) exactText(activity.getWindow().getDecorView(), WidgetAppearance.localized(activity, language).getString(R.string.widget_dark));
                        assertTrue("Unsaved selection survives recreation", option.isChecked());
                        assertTrue("Open group survives recreation", option.isShown());
                        assertEquals("Draft never writes before Apply", prior, prefs.getString("theme-" + id[0], "app"));
                        activity.getWindow().getDecorView().findViewWithTag("section-theme").performClick();
                    });
                    capture(language + "-widget-settings-overview");
                    settings.onActivity(activity -> exactText(activity.getWindow().getDecorView(), WidgetAppearance.localized(activity, language).getString(R.string.widget_cancel)).performClick());
                }
                assertEquals(prior, prefs.getString("theme-" + id[0], "app"));
            }
        }
    }

    static void assertFocusPaint(android.graphics.drawable.Drawable surface) {
        android.graphics.Rect bounds = new android.graphics.Rect(surface.getBounds());
        int[] state = surface.getState().clone();
        surface.setBounds(0, 0, 128, 64);
        surface.setState(new int[0]);
        Bitmap normal = Bitmap.createBitmap(128, 64, Bitmap.Config.ARGB_8888);
        surface.draw(new android.graphics.Canvas(normal));
        surface.setState(new int[]{android.R.attr.state_focused});
        Bitmap focused = Bitmap.createBitmap(128, 64, Bitmap.Config.ARGB_8888);
        surface.draw(new android.graphics.Canvas(focused));
        assertFalse("Keyboard focus has a visible surface cue", normal.sameAs(focused));
        surface.setBounds(bounds); surface.setState(state);
        normal.recycle(); focused.recycle();
    }

    static void assertCompactPrayerClearance(WidgetEvidenceActivity activity) {
        TextView headline = activity.widget.findViewById(R.id.widget_body);
        View configure = activity.widget.findViewById(R.id.widget_configure);
        int[] headlineXY = new int[2], configureXY = new int[2];
        headline.getLocationOnScreen(headlineXY); configure.getLocationOnScreen(configureXY);
        for (int line = 0; line < headline.getLineCount(); line++) {
            float right = headlineXY[0] + headline.getCompoundPaddingLeft() + headline.getLayout().getLineRight(line);
            assertTrue("Enlarged prayer text clears the physical configuration target", right <= configureXY[0]);
        }
        assertTrue("Next prayer and time remain visible together", headline.getText().toString().contains("\n"));
    }

    void captureSurface(WidgetEvidenceActivity activity, String name) {
        View decor = activity.getWindow().getDecorView();
        View card = activity.widget.findViewById(R.id.widget_content);
        int[] widgetXY = new int[2], decorXY = new int[2];
        card.getLocationOnScreen(widgetXY);
        decor.getLocationOnScreen(decorXY);
        Bitmap bitmap = Bitmap.createBitmap(card.getWidth(), card.getHeight(), Bitmap.Config.ARGB_8888);
        android.graphics.Canvas canvas = new android.graphics.Canvas(bitmap);
        canvas.translate(decorXY[0] - widgetXY[0], decorXY[1] - widgetXY[1]);
        decor.draw(canvas);
        try (FileOutputStream output = new FileOutputStream(new File(new File(context.getExternalFilesDir(null), "widget-evidence"), name + ".png"))) {
            assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG, 100, output));
        } catch (java.io.IOException error) { throw new AssertionError(error); }
        finally { bitmap.recycle(); }
    }

    static boolean containsExactText(View view, String text) {
        return exactText(view, text) != null;
    }

    static View exactText(View view, String text) {
        if (view instanceof TextView && text.contentEquals(((TextView) view).getText())) return view;
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++) {
            View found = exactText(((ViewGroup) view).getChildAt(i), text);
            if (found != null) return found;
        }
        return null;
    }

    static void assertGeometry(View view) {
        if (view.getVisibility() != View.VISIBLE) return;
        if (view instanceof TextView) {
            TextView text = (TextView) view;
            if (text.length() > 0 && text.getLayout() != null) {
                assertTrue("Text clips: " + text.getText() + " layout=" + text.getLayout().getHeight() + " height=" + text.getHeight(), text.getLayout().getHeight() <= text.getHeight() - text.getCompoundPaddingTop() - text.getCompoundPaddingBottom());
                for (int line = 0; line < text.getLineCount(); line++) assertEquals("No clipped quotation/label: " + text.getText(), 0, text.getLayout().getEllipsisCount(line));
            }
        }
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++) {
            View child = ((ViewGroup) view).getChildAt(i);
            if (child.getVisibility() == View.VISIBLE) assertTrue("Widget child exceeds its native surface", child.getBottom() <= view.getHeight() + 1);
            assertGeometry(child);
        }
    }
}
