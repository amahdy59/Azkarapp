package m.azkar.com;

import static org.junit.Assert.*;
import android.os.SystemClock;
import android.view.View;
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

    @Test public void hybridOverviewKeepsNativePrayerCellsAndTomorrowSelection() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            for (String theme : new String[]{"light", "dark", "midnight"}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, theme, 344, 168))) {
                    JSONObject plan = WidgetPlanStore.read(harness.context);
                    long asr = plan.getJSONArray("prayerDays").getJSONObject(0)
                            .getJSONArray("prayers").getJSONObject(2).getLong("at");
                    host.onActivity(activity -> {
                        activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                .putString("font-type-" + activity.widgetId, "cairo").commit();
                        activity.rerender(asr - 47 * 60_000L);
                    });
                    host.onActivity(activity -> {
                        assertNotNull(activity.widget.findViewById(R.id.hybrid_graphics));
                        assertEquals(View.IMPORTANT_FOR_ACCESSIBILITY_NO,
                                activity.widget.findViewById(R.id.hybrid_graphics).getImportantForAccessibility());
                        android.widget.ImageView graphic = activity.widget.findViewById(R.id.hybrid_graphics);
                        assertNotNull("Scalable surface is present", graphic.getDrawable());
                        assertFalse("Surface does not allocate a widget-sized bitmap",
                                graphic.getDrawable() instanceof android.graphics.drawable.BitmapDrawable);
                        assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_configure).getVisibility());
                        assertTrue("Current-state pill opens widget configuration",
                                activity.widget.findViewById(R.id.hybrid_location).isClickable());
                        android.widget.ImageView interval = activity.widget.findViewById(R.id.hybrid_progress_graphics);
                        assertNotNull("Figma interval track is inset above prayer cells", interval);
                        assertNotNull(interval.getDrawable());
                        assertTrue(activity.widget.findViewById(R.id.hybrid_hero).isClickable());
                        assertTrue(activity.widget.findViewById(R.id.hybrid_hero).getContentDescription().length() > 0);
                        int[] location = new int[2], date = new int[2];
                        activity.widget.findViewById(R.id.hybrid_location).getLocationOnScreen(location);
                        activity.widget.findViewById(R.id.hybrid_date).getLocationOnScreen(date);
                        assertTrue("Current state follows language start", "ar".equals(language)
                                ? location[0] > date[0] : location[0] < date[0]);
                        for (int p = 0; p < 5; p++) {
                            int cell = activity.getResources().getIdentifier("hybrid_cell_" + p, "id", activity.getPackageName());
                            View target = activity.widget.findViewById(cell);
                            assertNotNull(target);
                            assertTrue(target.isFocusable());
                            assertTrue(target.getContentDescription().length() > 0);
                        }
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                    });
                    harness.capture("hybrid-overview-" + language + "-" + theme);
                    long afterIsha = plan.getJSONArray("prayerDays").getJSONObject(0)
                            .getJSONArray("prayers").getJSONObject(4).getLong("at") + 1000L;
                    host.onActivity(activity -> activity.rerender(afterIsha));
                    host.onActivity(activity -> {
                        assertNotNull(activity.widget.findViewById(R.id.hybrid_graphics));
                        assertTrue(activity.widget.findViewById(R.id.hybrid_cell_0).getContentDescription()
                                .toString().contains(WidgetAppearance.localized(activity, language)
                                        .getString(R.string.widget_next)));
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                    });
                    if ("dark".equals(theme)) harness.capture("hybrid-overview-" + language + "-tomorrow");
                    if ("dark".equals(theme)) {
                        host.onActivity(activity -> {
                            activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                    .putString("font-type-" + activity.widgetId, "cairo")
                                    .putString("font-size-" + activity.widgetId, "standard").commit();
                            activity.rerender(afterIsha);
                        });
                        host.onActivity(activity -> {
                            TextView prayer = activity.widget.findViewById(R.id.hybrid_name_0);
                            assertNotNull(WidgetFont.typeface(activity, "cairo"));
                            assertTrue("Native prayer label remains for accessibility", prayer.getText().length() > 0);
                            assertNotNull("Bundled Cairo is delivered by the overlay",
                                    activity.widget.findViewById(R.id.widget_exact_image));
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertHorizontalText(activity.widget);
                        });
                        harness.capture("hybrid-overview-" + language + "-cairo-standard");
                        host.onActivity(activity -> {
                            activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                    .putString("font-size-" + activity.widgetId, "large").commit();
                            activity.rerender(afterIsha);
                            assertNull("Enlarged Cairo uses the existing responsive layout",
                                    activity.widget.findViewById(R.id.hybrid_graphics));
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertHorizontalText(activity.widget);
                        });
                    }
                    host.onActivity(activity -> activity.rerender(plan.optLong("updatedAt") + 8 * 86400000L));
                    host.onActivity(activity -> {
                        assertNull(activity.widget.findViewById(R.id.hybrid_graphics));
                        assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.prayer_recovery).getVisibility());
                    });
                }
            }
        }
    }

    @Test public void hybridOverviewUsesHostDimensions() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
        harness.publish(language);
        for (int[] size : new int[][]{{320, 150}, {320, 160}, {320, 168}, {344, 168}, {400, 180}, {440, 190}, {344, 252}, {410, 294}}) {
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                    harness.review(6, "dark", size[0], size[1]))) {
                host.onActivity(activity -> {
                    if (size[1] < 168) {
                        assertNull(activity.widget.findViewById(R.id.hybrid_graphics));
                        assertNotNull(activity.widget.findViewById(R.id.prayer_next_time));
                        return;
                    }
                    assertNotNull(activity.widget.findViewById(R.id.hybrid_graphics));
                    View options = activity.widget.findViewById(R.id.widget_configure);
                    assertEquals(View.GONE, options.getVisibility());
                    WidgetIntegrationTest.assertGeometry(activity.widget);
                    assertHorizontalText(activity.widget);
                    View next = activity.widget.findViewById(R.id.hybrid_next);
                    View time = activity.widget.findViewById(R.id.hybrid_time);
                    View countdown = activity.widget.findViewById(R.id.hybrid_countdown_pill);
                    android.graphics.Rect n = localBounds(activity.widget, next), t = localBounds(activity.widget, time);
                    android.graphics.Rect c = localBounds(activity.widget, countdown);
                    assertTrue("Prayer and time share the Figma hero row",
                            n.top < t.bottom && t.top < n.bottom);
                    assertTrue("Countdown sits opposite the headline",
                            n.right <= c.left && t.right <= c.left || c.right <= n.left && c.right <= t.left);
                    View schedule = activity.widget.findViewById(R.id.hybrid_schedule);
                    android.graphics.Rect s = localBounds(activity.widget, schedule);
                    assertTrue("Countdown remains visible above the schedule",
                            c.bottom <= s.top);
                    if (size[1] >= 252) {
                        TextView shorouk = activity.widget.findViewById(R.id.hybrid_sunrise);
                        TextView duha = activity.widget.findViewById(R.id.hybrid_duha);
                        assertNotNull(shorouk);
                        assertNotNull(duha);
                        assertTrue(shorouk.getText().length() > 0);
                        assertTrue(duha.getText().length() > 0);
                        View morning = activity.widget.findViewById(R.id.hybrid_morning_strip);
                        assertTrue(localBounds(activity.widget, morning).top >= s.bottom);
                        assertNotNull(activity.widget.findViewById(R.id.hybrid_footer_date));
                    }
                });
            }
        }
        }
    }

    @Test public void figmaOverviewChangesUrgencyAndProgressFromDatedPrayerState() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            JSONObject plan = WidgetPlanStore.read(harness.context);
            long asr = plan.getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers")
                    .getJSONObject(2).getLong("at");
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                    harness.review(6, "light", 344, 168))) {
                android.graphics.Bitmap previous = null;
                int[] remaining = {47, 22, 8};
                int[] labels = {R.string.widget_figma_upcoming, R.string.widget_figma_get_ready,
                        R.string.widget_figma_starting_soon};
                for (int state = 0; state < remaining.length; state++) {
                    final int index = state;
                    host.onActivity(activity -> activity.rerender(asr - remaining[index] * 60_000L));
                    host.onActivity(activity -> {
                        TextView status = activity.widget.findViewById(R.id.hybrid_date);
                        assertEquals(WidgetAppearance.localized(activity, language).getString(labels[index]),
                                status.getText().toString().replace("\u200f", ""));
                        assertNotNull(activity.widget.findViewById(R.id.hybrid_progress_graphics));
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                    });
                    final android.graphics.Bitmap[] current = new android.graphics.Bitmap[1];
                    host.onActivity(activity -> current[0] = ((android.graphics.drawable.BitmapDrawable)
                            ((android.widget.ImageView) activity.widget.findViewById(R.id.hybrid_progress_graphics))
                                    .getDrawable()).getBitmap());
                    if (previous != null) assertFalse("Progress marker moves with elapsed time", previous.sameAs(current[0]));
                    previous = current[0];
                }
            }
        }
    }

    @Test public void scheduleReferenceSizesCaptureBothRenderers() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            for (int[] size : new int[][]{{320, 168}, {344, 168}, {344, 252}, {410, 294}}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                        harness.review(6, "midnight", size[0], size[1]))) {
                    host.onActivity(activity -> {
                        activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                .putString("font-type-" + activity.widgetId, "cairo")
                                .putString("font-size-" + activity.widgetId, "standard")
                                .putString("font-renderer-" + activity.widgetId, "live").commit();
                        activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                    });
                    String liveName = "schedule-" + language + "-" + size[0] + "x" + size[1] + "-live";
                    harness.capture(liveName);
                    host.onActivity(activity -> {
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                        if (size[1] >= 252) assertFigmaSpacing(activity.widget, activity);
                        assertNoVisibleEllipsis(activity.widget);
                        harness.captureSurface(activity, liveName + "-surface");
                    });
                    host.onActivity(activity -> {
                        activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                .putString("font-renderer-" + activity.widgetId, "exact").commit();
                        activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                        assertNotNull(activity.widget.findViewById(R.id.widget_exact_image));
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                        assertNoVisibleEllipsis(activity.widget);
                    });
                    String exactName = "schedule-" + language + "-" + size[0] + "x" + size[1] + "-exact";
                    harness.capture(exactName);
                    host.onActivity(activity -> {
                        if (size[1] >= 252) assertFigmaSpacing(activity.widget, activity);
                        harness.captureSurface(activity, exactName + "-surface");
                    });
                }
            }
        }
    }

    private static void assertProgressEdge(WidgetEvidenceActivity host) {
        View bar = host.widget.findViewById(R.id.widget_progress);
        assertEquals(View.VISIBLE, bar.getVisibility());
        assertEquals(WidgetActivityLayout.dp(host, 3), bar.getHeight());
        assertEquals(host.widget.getHeight(), bar.getBottom());
        assertEquals(WidgetActivityLayout.dp(host, 10), bar.getLeft());
    }

    @Test public void timetableUsesTheSameEdgeAndFitsBothLanguages() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            try (ActivityScenario<WidgetEvidenceActivity> scenario = ActivityScenario.launch(
                    harness.review(12, "midnight", 344, 252))) {
                scenario.onActivity(activity -> {
                    assertProgressEdge(activity);
                    TextView lastThird = activity.widget.findViewById(R.id.timetable_label_7);
                    assertTrue(lastThird.getText().toString().contains(
                            WidgetAppearance.localized(activity, language).getString(R.string.widget_last_third)));
                    WidgetIntegrationTest.assertGeometry(activity.widget);
                    assertHorizontalText(activity.widget);
                });
                harness.capture("comparison-timetable-" + language);
            }
        }
    }

    @Test public void figmaTimetableShowsSunriseAndDhuhaAndOffersThreeFonts() throws Exception {
        harness.publish("ar");
        JSONObject day = WidgetPlanStore.read(harness.context).getJSONArray("prayerDays").getJSONObject(0);
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(12, "dark", 344, 236))) {
            host.onActivity(activity -> {
                assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.timetable_row_1).getVisibility());
                assertEquals(WidgetNumerals.text(day.optJSONObject("sunrise").optString("time"), "ar"), ((TextView) activity.widget.findViewById(R.id.timetable_time_2)).getText().toString().replace("\u200F", "").replace('\u00a0', ' '));
                assertEquals(WidgetNumerals.text(day.optJSONObject("dhuha").optString("time"), "ar"), ((TextView) activity.widget.findViewById(R.id.timetable_time_4)).getText().toString().replace("\u200F", "").replace('\u00a0', ' '));
                android.widget.ImageView asrIcon = activity.widget.findViewById(R.id.timetable_icon_1);
                assertEquals(View.VISIBLE, asrIcon.getVisibility());
                android.graphics.drawable.Drawable actual = asrIcon.getDrawable().getConstantState().newDrawable().mutate();
                android.graphics.drawable.Drawable expected = androidx.core.content.ContextCompat
                        .getDrawable(activity, R.drawable.widget_icon_cloud_sun).mutate();
                android.graphics.Bitmap actualShape = iconShape(actual), expectedShape = iconShape(expected);
                assertTrue("Asr uses the cloud and sun icon", actualShape.sameAs(expectedShape));
                actualShape.recycle(); expectedShape.recycle();
                WidgetIntegrationTest.assertGeometry(activity.widget);
            });
            for (String font : new String[]{"system", "ibm", "noto"}) {
                host.onActivity(activity -> {
                    activity.getSharedPreferences("azkar_widget_instances", 0).edit().putString("font-type-" + activity.widgetId, font).commit();
                    activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                    TextView text = activity.widget.findViewById(R.id.timetable_label_2);
                    assertTrue(text.getText().length() > 0);
                    if (android.os.Build.VERSION.SDK_INT >= 28 && !"system".equals(font)) {
                        assertFontMetricsMatch(text, WidgetFont.typeface(activity, font));
                    }
                });
            }
            harness.capture("ar-figma-timetable-font-noto");
        }
    }

    private static android.graphics.Bitmap iconShape(android.graphics.drawable.Drawable drawable) {
        android.graphics.Bitmap bitmap = android.graphics.Bitmap.createBitmap(32, 32, android.graphics.Bitmap.Config.ARGB_8888);
        drawable.setColorFilter(android.graphics.Color.BLACK, android.graphics.PorterDuff.Mode.SRC_IN);
        drawable.setBounds(0, 0, 32, 32);
        drawable.draw(new android.graphics.Canvas(bitmap));
        return bitmap;
    }

    @Test public void responsivePrayerSizesShareGeometryAcrossThemesAndDirections() throws Exception {
        int[][] sizes = {{128, 80}, {160, 100}, {180, 100}, {160, 180}, {340, 100}, {340, 240}, {300, 280}, {340, 280}, {340, 340}};
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            for (String theme : new String[]{"midnight", "light", "dark"}) {
                for (int[] size : sizes) {
                    try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, theme, size[0], size[1]))) {
                        String name = "responsive-" + language + "-" + theme + "-" + size[0] + "x" + size[1];
                        harness.capture(name);
                        host.onActivity(activity -> {
                            View recovery = activity.widget.findViewById(R.id.prayer_recovery);
                            if (recovery != null) assertEquals(View.GONE, recovery.getVisibility());
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertHorizontalText(activity.widget);
                            assertNoVisibleEllipsis(activity.widget);
                            if (size[1] >= 252) assertFigmaSpacing(activity.widget, activity);
                            View configure = activity.widget.findViewById(R.id.widget_configure);
                            if (configure != null) assertEquals(WidgetAppearance.localized(activity, language).getString(R.string.widget_configure), configure.getContentDescription().toString());
                            harness.captureSurface(activity, name + "-surface");
                            if (size[1] >= 280 && activity.widget.findViewById(R.id.hybrid_graphics) == null) {
                                View first = activity.widget.findViewById(R.id.timetable_row_0);
                                View secondColumn = activity.widget.findViewById(R.id.timetable_row_4);
                                assertTrue("Columns differ only by pixel rounding", Math.abs(first.getWidth() - secondColumn.getWidth()) <= 1);
                                for (int row : new int[]{R.id.timetable_row_1, R.id.timetable_row_2, R.id.timetable_row_3, R.id.timetable_row_4, R.id.timetable_row_5, R.id.timetable_row_6, R.id.timetable_row_7})
                                    assertTrue("Timetable rows differ only by pixel rounding", Math.abs(first.getHeight() - activity.widget.findViewById(row).getHeight()) <= 1);
                                assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.prayer_countdown_group).getVisibility());
                                int[] a = new int[2], b = new int[2];
                                first.getLocationOnScreen(a); secondColumn.getLocationOnScreen(b);
                                assertTrue(language.equals("ar") ? a[0] > b[0] : a[0] < b[0]);
                                assertNull(activity.widget.findViewById(R.id.prayer_summary));
                                assertFalse(((TextView) activity.widget.findViewById(R.id.timetable_time_2)).getText().toString().contains("—"));
                                assertFalse(((TextView) activity.widget.findViewById(R.id.timetable_time_7)).getText().toString().contains("—"));
                            }
                        });
                    }
                }
            }
        }
    }

    @Test public void localizedCountdownAdvancesByMinuteAndHandlesTomorrowAndExpiry() throws Exception {
        harness.publish("en");
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "midnight", 340, 240))) {
            String[] before = {""};
            host.onActivity(activity -> before[0] = ((TextView) activity.widget.findViewById(R.id.prayer_countdown)).getText().toString());
            host.onActivity(activity -> activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt")+60000L));
            host.onActivity(activity -> assertNotEquals(before[0], ((TextView) activity.widget.findViewById(R.id.prayer_countdown)).getText().toString()));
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
                assertTrue(((TextView) activity.widget.findViewById(R.id.hybrid_next)).getText().toString()
                        .contains("tomorrow"));
                assertFalse(((TextView) activity.widget.findViewById(R.id.hybrid_sunrise)).getText().toString()
                        .contains("—"));
                WidgetIntegrationTest.assertGeometry(activity.widget);
            });
        }
    }

    @Test public void enlargedTextAndDecorationRecoverWithoutOverlap() throws Exception {
        try {
            harness.shell("settings put system font_scale 2.0");
            for (String language : new String[]{"ar", "en"}) {
                harness.publish(language);
                for (int[] size : new int[][]{{128, 80}, {160, 100}, {344, 252}, {410, 294}, {340, 340}}) {
                    try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "midnight", size[0], size[1]))) {
                        harness.capture("responsive-" + language + "-200-" + size[0] + "x" + size[1]);
                        host.onActivity(activity -> {
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertHorizontalText(activity.widget);
                            assertNoVisibleEllipsis(activity.widget);
                            if (size[1] >= 252) {
                                assertNull("Large text uses the established safe non-hybrid layout",
                                        activity.widget.findViewById(R.id.hybrid_graphics));
                            }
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

    private static void assertNoVisibleEllipsis(View view) {
        if (view.getVisibility() != View.VISIBLE) return;
        if (view instanceof TextView) {
            TextView text = (TextView) view;
            if (text.getLayout() != null) for (int line = 0; line < text.getLineCount(); line++)
                assertEquals("Visible text is truncated: " + text.getText(), 0,
                        text.getLayout().getEllipsisCount(line));
        }
        if (view instanceof android.view.ViewGroup) {
            android.view.ViewGroup group = (android.view.ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) assertNoVisibleEllipsis(group.getChildAt(i));
        }
    }

    private static void assertFigmaSpacing(View root, android.content.Context context) {
        if (root.findViewById(R.id.hybrid_graphics) == null) return;
        View content = root.findViewById(R.id.hybrid_content);
        TextView status = root.findViewById(R.id.hybrid_location);
        View hero = root.findViewById(R.id.hybrid_hero);
        assertEquals("Figma card keeps deliberate side insets", WidgetActivityLayout.dp(context, 16),
                content.getPaddingStart());
        assertEquals("Figma card keeps deliberate top inset", WidgetActivityLayout.dp(context, 12),
                content.getPaddingTop());
        assertEquals("Figma card keeps deliberate bottom inset", WidgetActivityLayout.dp(context, 12),
                content.getPaddingBottom());
        assertTrue("Status pill retains breathing room: actual=" + status.getWidth() + "px, expected at least="
                + WidgetActivityLayout.dp(context, 116) + "px", status.getWidth() >= WidgetActivityLayout.dp(context, 116));
        assertEquals("Status pill has 14dp side padding", WidgetActivityLayout.dp(context, 14),
                status.getPaddingStart());
        assertEquals("Status pill has 14dp end padding", WidgetActivityLayout.dp(context, 14),
                status.getPaddingEnd());
        assertNotNull("Status pill has a rendered surface", status.getBackground());
        assertHorizontalText(status);
        assertNoVisibleEllipsis(status);
        assertEquals("Hero keeps its vertical rhythm", WidgetActivityLayout.dp(context, 44), hero.getHeight());
    }

    private static android.graphics.Rect localBounds(android.view.ViewGroup root, View view) {
        android.graphics.Rect bounds = new android.graphics.Rect();
        view.getDrawingRect(bounds);
        root.offsetDescendantRectToMyCoords(view, bounds);
        return bounds;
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
                assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_location_icon).getVisibility());
                assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.prayer_artwork).getVisibility());
                assertEquals(View.IMPORTANT_FOR_ACCESSIBILITY_NO, activity.widget.findViewById(R.id.prayer_artwork).getImportantForAccessibility());
                assertTrue(activity.widget.findViewById(R.id.widget_content).isFocusable());
                assertTrue(activity.widget.findViewById(R.id.widget_content).requestFocus());
                assertTrue(((TextView) activity.widget.findViewById(R.id.prayer_next_time)).getText().toString().replace("\u200F", "").matches("[٠-٩]{2}:[٠-٩]{2}"));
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
                    assertTrue(value, value.matches(".*[٠-٩].*[صم]$"));
                    WidgetIntegrationTest.assertGeometry(activity.widget);
                });
            }
        } finally {
            harness.shell(previous == null ? "settings delete system time_12_24" : "settings put system time_12_24 " + (previous.equals("24") ? "24" : "12"));
        }
    }

    @Test public void prayerArtworkAndMinimalVariantsKeepIndependentNativeTextColumns() throws Exception {
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            for(String theme:new String[]{"midnight","light","dark"})for(int[] dimensions:new int[][]{{260,220},{340,240}}) {
                String kind=dimensions[0]==260?"focus":"overview";
                try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(6,theme,dimensions[0],dimensions[1]))) {
                    host.onActivity(activity -> {
                        activity.getSharedPreferences("azkar_widget_instances",0).edit().putString("artwork-"+activity.widgetId,"show").commit();
                        activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                    });
                    String illustrated="prayer-artwork-"+language+"-"+theme+"-"+kind;
                    harness.capture(illustrated);
                    host.onActivity(activity -> {
                        View art=activity.widget.findViewById(R.id.prayer_artwork);
                        View text=activity.widget.findViewById(R.id.prayer_summary_text);
                        assertEquals(View.VISIBLE,art.getVisibility());
                        assertEquals(View.IMPORTANT_FOR_ACCESSIBILITY_NO,art.getImportantForAccessibility());
                        assertEquals(android.widget.ImageView.ScaleType.FIT_CENTER,((android.widget.ImageView)art).getScaleType());
                        int[] imageAt=new int[2], textAt=new int[2];art.getLocationOnScreen(imageAt);text.getLocationOnScreen(textAt);
                        assertTrue("Artwork never overlaps functional text",language.equals("ar")?imageAt[0]+art.getWidth()<=textAt[0]:textAt[0]+text.getWidth()<=imageAt[0]);
                        WidgetIntegrationTest.assertGeometry(activity.widget);assertHorizontalText(activity.widget);
                        harness.captureSurface(activity,illustrated+"-surface");
                        activity.getSharedPreferences("azkar_widget_instances",0).edit().putString("artwork-"+activity.widgetId,"hide").commit();
                        activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                    });
                    String minimal=illustrated.replace("artwork","minimal");
                    harness.capture(minimal);
                    host.onActivity(activity -> {
                        assertEquals(View.GONE,activity.widget.findViewById(R.id.prayer_artwork).getVisibility());
                        WidgetIntegrationTest.assertGeometry(activity.widget);assertHorizontalText(activity.widget);
                        harness.captureSurface(activity,minimal+"-surface");
                    });
                }
            }
        }
    }

    @Test public void wideCompactPrayerKeepsLiveCountdownAndTomorrowWithoutClipping() throws Exception {
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            long now=WidgetPlanStore.read(harness.context).optLong("updatedAt");
            long tomorrow=harness.fixture(language).getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(4).getLong("at")+1;
            try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(6,"midnight",180,100))) {
                for(long instant:new long[]{now,tomorrow}) {
                    host.onActivity(activity -> activity.rerender(instant));
                    String name="prayer-compact-live-"+language+(instant==now?"":"-tomorrow");
                    harness.capture(name);
                    host.onActivity(activity -> {
                        assertEquals(View.VISIBLE,activity.widget.findViewById(R.id.prayer_countdown_group).getVisibility());
                        String remaining=((TextView)activity.widget.findViewById(R.id.prayer_countdown)).getText().toString();
                        assertTrue(remaining,remaining.replace("\u200F", "").matches(language.equals("ar")?"([٠-٩]+ س( [٠-٩]+ د)?|[٠-٩]+ دقيقة)":"([0-9]+h( [0-9]+m)?|[0-9]+ min)"));
                        assertEquals(View.GONE,activity.widget.findViewById(R.id.prayer_artwork).getVisibility());
                        WidgetIntegrationTest.assertGeometry(activity.widget);assertHorizontalText(activity.widget);
                        harness.captureSurface(activity,name+"-surface");
                    });
                }
            }
        }
    }

    @Test public void morningSubStripShowsAfterFajrAndAutohidesOneHourBeforeDhuhr() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            JSONObject plan = WidgetPlanStore.read(harness.context);
            long dhuhrAt = plan.getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(1).getLong("at");
            long updatedAt = plan.optLong("updatedAt");
            long beforeCutoff = Math.max(updatedAt, dhuhrAt - 3_600_000L - 60_000L);
            for (int[] spec : new int[][]{{5, 340, 108}, {6, 340, 240}}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(spec[0], "midnight", spec[1], spec[2]))) {
                    host.onActivity(activity -> activity.rerender(beforeCutoff));
                    host.onActivity(activity -> {
                        assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.prayer_morning_strip).getVisibility());
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                        assertHorizontalText(activity.widget);
                    });
                    host.onActivity(activity -> activity.rerender(dhuhrAt - 3600_000L));
                    host.onActivity(activity -> assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_morning_strip).getVisibility()));
                    host.onActivity(activity -> activity.rerender(dhuhrAt + 60_000L));
                    host.onActivity(activity -> assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_morning_strip).getVisibility()));
                    host.onActivity(activity -> {
                        activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                .putString("morning-strip-" + activity.widgetId, "hide").commit();
                        activity.rerender(beforeCutoff);
                    });
                    host.onActivity(activity -> assertEquals(View.GONE, activity.widget.findViewById(R.id.prayer_morning_strip).getVisibility()));
                }
            }
        }
    }
    private static void assertFontMetricsMatch(TextView text, android.graphics.Typeface expected) {
        android.text.TextPaint actualPaint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        android.text.TextPaint expectedPaint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        actualPaint.setTypeface(text.getTypeface());
        expectedPaint.setTypeface(expected);
        actualPaint.setTextSize(36);
        expectedPaint.setTextSize(36);
        for (String sample : new String[]{"الصلاة القادمة", "الفجر", "Cairo 11:46 AM"}) {
            assertEquals("Selected font glyph metrics for " + sample,
                    expectedPaint.measureText(sample), actualPaint.measureText(sample), 0.5f);
        }
    }

}
