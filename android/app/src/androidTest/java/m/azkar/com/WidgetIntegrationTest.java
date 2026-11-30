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
        try (FileOutputStream output = new FileOutputStream(new File(directory, name + ".png"))) { assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG, 100, output)); }
        bitmap.recycle();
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
                    scenario.onActivity(activity -> { assertTrue(activity.widget.getHeight() > 0); assertGeometry(activity.widget); });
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
                for (int line = 0; line < text.getLineCount(); line++) assertEquals("No clipped quotation/label", 0, text.getLayout().getEllipsisCount(line));
            }
        }
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++) {
            View child = ((ViewGroup) view).getChildAt(i);
            if (child.getVisibility() == View.VISIBLE) assertTrue("Widget child exceeds its native surface", child.getBottom() <= view.getHeight() + 1);
            assertGeometry(child);
        }
    }
}
