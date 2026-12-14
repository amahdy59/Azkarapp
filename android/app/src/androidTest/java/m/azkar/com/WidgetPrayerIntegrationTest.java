package m.azkar.com;

import static org.junit.Assert.*;
import android.os.SystemClock;
import android.view.View;
import android.widget.Chronometer;
import android.widget.TextView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class WidgetPrayerIntegrationTest {
    private final WidgetIntegrationTest harness = new WidgetIntegrationTest();
    @Before public void prepare() throws Exception { harness.prepare(); }

    @Test public void responsivePrayerSizesShareGeometryAcrossThemesAndDirections() throws Exception {
        int[][] sizes = {{128, 80}, {160, 100}, {160, 180}, {340, 100}, {340, 240}, {300, 280}, {340, 280}, {340, 340}};
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            for (String theme : new String[]{"midnight", "light", "dark"}) {
                for (int[] size : sizes) {
                    try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, theme, size[0], size[1]))) {
                        String name = "responsive-" + language + "-" + theme + "-" + size[0] + "x" + size[1];
                        harness.capture(name);
                        host.onActivity(activity -> {
                            assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_recovery).getVisibility());
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertHorizontalText(activity.widget);
                            View configure = activity.widget.findViewById(R.id.widget_configure);
                            if (configure != null) assertEquals(WidgetAppearance.localized(activity, language).getString(R.string.widget_configure), configure.getContentDescription().toString());
                            harness.captureSurface(activity, name + "-surface");
                            if (size[1] >= 280) {
                                View first = activity.widget.findViewById(R.id.timetable_row_0);
                                View secondColumn = activity.widget.findViewById(R.id.timetable_row_4);
                                assertEquals(first.getWidth(), secondColumn.getWidth());
                                for (int row : new int[]{R.id.timetable_row_1, R.id.timetable_row_2, R.id.timetable_row_3, R.id.timetable_row_4, R.id.timetable_row_5, R.id.timetable_row_6, R.id.prayer_countdown_group})
                                    assertEquals("Timetable rows share one height", first.getHeight(), activity.widget.findViewById(row).getHeight());
                                int[] a = new int[2], b = new int[2];
                                first.getLocationOnScreen(a); secondColumn.getLocationOnScreen(b);
                                assertTrue(language.equals("ar") ? a[0] > b[0] : a[0] < b[0]);
                                assertNull(activity.widget.findViewById(R.id.prayer_summary));
                                assertFalse(((TextView) activity.widget.findViewById(R.id.timetable_time_2)).getText().toString().contains("—"));
                            }
                        });
                    }
                }
            }
        }
    }

    @Test public void countdownTicksInTheHostAndHandlesTomorrowAndExpiry() throws Exception {
        harness.publish("en");
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "midnight", 340, 240))) {
            String[] before = {""};
            host.onActivity(activity -> before[0] = ((Chronometer) activity.widget.findViewById(R.id.prayer_countdown)).getText().toString());
            SystemClock.sleep(1600);
            host.onActivity(activity -> assertNotEquals(before[0], ((Chronometer) activity.widget.findViewById(R.id.prayer_countdown)).getText().toString()));
            JSONObject plan = WidgetPlanStore.read(harness.context);
            long afterIsha = plan.getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(4).getLong("at") + 1000;
            host.onActivity(activity -> activity.rerender(afterIsha));
            harness.capture("responsive-next-day-fajr");
            host.onActivity(activity -> {
                assertTrue(((TextView) activity.widget.findViewById(R.id.prayer_next_label)).getText().toString().contains("tomorrow"));
                WidgetIntegrationTest.assertGeometry(activity.widget);
            });
            host.onActivity(activity -> activity.rerender(plan.optLong("updatedAt") + 8 * 86400000L));
            harness.capture("responsive-expired");
            host.onActivity(activity -> assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.prayer_recovery).getVisibility()));
        }
        JSONObject plan = WidgetPlanStore.read(harness.context);
        long afterIsha = plan.getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(4).getLong("at") + 1000;
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "midnight", 340, 280))) {
            host.onActivity(activity -> activity.rerender(afterIsha));
            harness.capture("responsive-expanded-next-day-fajr");
            host.onActivity(activity -> {
                assertTrue(((TextView) activity.widget.findViewById(R.id.prayer_remaining_label)).getText().toString().contains("tomorrow"));
                WidgetIntegrationTest.assertGeometry(activity.widget);
            });
        }
    }

    @Test public void enlargedTextAndDecorationRecoverWithoutOverlap() throws Exception {
        try {
            harness.shell("settings put system font_scale 2.0");
            for (String language : new String[]{"ar", "en"}) {
                harness.publish(language);
                for (int[] size : new int[][]{{128, 80}, {160, 100}, {340, 240}, {340, 340}}) {
                    try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "midnight", size[0], size[1]))) {
                        harness.capture("responsive-" + language + "-200-" + size[0] + "x" + size[1]);
                        host.onActivity(activity -> {
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertHorizontalText(activity.widget);
                            assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_artwork).getVisibility());
                        });
                    }
                }
            }
        } finally { harness.shell("settings put system font_scale 1.0"); }
    }

    private static void assertHorizontalText(View view) {
        if (view.getVisibility() != View.VISIBLE) return;
        if (view instanceof TextView) {
            TextView text = (TextView) view;
            if (text.getLayout() != null) for (int i = 0; i < text.getLineCount(); i++)
                assertTrue("Text exceeds line width: " + text.getText(), text.getLayout().getLineWidth(i) <= text.getWidth() - text.getCompoundPaddingLeft() - text.getCompoundPaddingRight() + 1);
        }
        if (view instanceof android.view.ViewGroup) {
            android.view.ViewGroup group = (android.view.ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) assertHorizontalText(group.getChildAt(i));
        }
    }

    @Test public void instancePrivacyClockAndArtworkUseNativeResourcesWithoutChangingThePlan() throws Exception {
        harness.publish("ar");
        String before = WidgetPlanStore.read(harness.context).toString();
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "light", 340, 240))) {
            host.onActivity(activity -> {
                activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                        .putString("location-" + activity.widgetId, "hide")
                        .putString("artwork-" + activity.widgetId, "show")
                        .putString("clock-" + activity.widgetId, "24")
                        .putString("numerals-" + activity.widgetId, "latin").commit();
                activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
            });
            harness.capture("responsive-ar-light-artwork-private-24h");
            // Enter keyboard mode before asserting keyboard focus; touch mode rejects non-text focus.
            harness.shell("input keyevent 61");
            host.onActivity(activity -> {
                assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_location).getVisibility());
                assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.prayer_artwork).getVisibility());
                assertEquals(View.IMPORTANT_FOR_ACCESSIBILITY_NO, activity.widget.findViewById(R.id.prayer_artwork).getImportantForAccessibility());
                assertTrue(activity.widget.findViewById(R.id.widget_content).isFocusable());
                assertTrue(activity.widget.findViewById(R.id.widget_content).requestFocus());
                assertTrue(((TextView) activity.widget.findViewById(R.id.prayer_next_time)).getText().toString().matches("[0-9]{2}:[0-9]{2}"));
                WidgetIntegrationTest.assertGeometry(activity.widget);
                assertHorizontalText(activity.widget);
            });
        }
        assertEquals(before, WidgetPlanStore.read(harness.context).toString());
    }

    @Test public void optionalSunriseRetainsOlderHostsAndRejectsForeignRoutes() throws Exception {
        JSONObject legacy = harness.fixture("en");
        for (int i = 0; i < legacy.getJSONArray("prayerDays").length(); i++) legacy.getJSONArray("prayerDays").getJSONObject(i).remove("sunrise");
        assertTrue(WidgetPlanStore.valid(harness.context, legacy));
        JSONObject invalid = harness.fixture("en");
        invalid.getJSONArray("prayerDays").getJSONObject(0).getJSONObject("sunrise").put("route", "https://example.com");
        assertFalse(WidgetPlanStore.valid(harness.context, invalid));
    }

    @Test public void numeralOverrideDoesNotReplaceTheAppsClockFormatWithTheDevicesFormat() throws Exception {
        harness.publish("ar");
        String previous = android.provider.Settings.System.getString(harness.context.getContentResolver(), "time_12_24");
        try {
            harness.shell("settings put system time_12_24 24");
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "midnight", 340, 240))) {
                host.onActivity(activity -> {
                    activity.getSharedPreferences("azkar_widget_instances", 0).edit().putString("numerals-" + activity.widgetId, "latin").commit();
                    activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                });
                harness.capture("responsive-follow-app-clock-latin-numerals");
                host.onActivity(activity -> {
                    String value = ((TextView) activity.widget.findViewById(R.id.prayer_next_time)).getText().toString();
                    assertTrue(value, value.matches(".*[0-9].*[صم]$"));
                    WidgetIntegrationTest.assertGeometry(activity.widget);
                });
            }
        } finally {
            harness.shell(previous == null ? "settings delete system time_12_24" : "settings put system time_12_24 " + (previous.equals("24") ? "24" : "12"));
        }
    }
}
