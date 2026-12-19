package m.azkar.com;

import static org.junit.Assert.*;
import android.graphics.Bitmap;
import android.graphics.drawable.BitmapDrawable;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import java.util.ArrayList;
import java.util.List;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class WidgetExactRenderingTest {
    private final WidgetIntegrationTest harness = new WidgetIntegrationTest();
    @Before public void prepare() throws Exception { harness.prepare(); }

    @Test public void prayerCardsKeepBalancedSpacingAtReviewSizes() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            for (int[] spec : new int[][]{{6, 344, 168}, {6, 410, 294}, {11, 300, 220}, {12, 344, 252}}) {
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                        harness.review(spec[0], "midnight", spec[1], spec[2]))) {
                    for (String mode : new String[]{"live", "exact"}) {
                        host.onActivity(activity -> {
                            activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                    .putString("font-type-" + activity.widgetId, "cairo")
                                    .putString("font-renderer-" + activity.widgetId, mode).commit();
                            activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                        });
                        harness.capture("final-" + language + "-" + spec[0] + "-" + spec[1] + "-" + mode);
                        host.onActivity(activity -> {
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            if (spec[0] == 11) {
                                TextView body = activity.widget.findViewById(R.id.widget_body);
                                TextView remaining = activity.widget.findViewById(R.id.widget_details);
                                assertEquals(View.VISIBLE, remaining.getVisibility());
                                int[] bodyAt = new int[2], cardAt = new int[2];
                                body.getLocationOnScreen(bodyAt);
                                activity.widget.getLocationOnScreen(cardAt);
                                assertTrue("The time occupies the central area of the card",
                                        Math.abs(bodyAt[1] + body.getHeight() / 2f
                                                - cardAt[1] - activity.widget.getHeight() / 2f)
                                                < activity.widget.getHeight() * 0.25f);
                            }
                        });
                    }
                }
            }
        }
    }

    @Test public void everyFamilyKeepsTextAndActionsInBothModes() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            for (int family = 0; family < WidgetProvider.PROVIDERS.length; family++) {
                int width = family == 6 || family == 12 ? 344 : 300;
                int height = family == 6 ? 168 : family == 12 ? 252 : 220;
                try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                        harness.review(family, "midnight", width, height))) {
                    for (String font : new String[]{"ibm", "noto", "cairo"}) {
                        final List<String> liveText = new ArrayList<>();
                        final int[] actions = new int[1];
                        host.onActivity(activity -> {
                            activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                    .putString("font-type-" + activity.widgetId, font)
                                    .putString("font-renderer-" + activity.widgetId, "live").commit();
                            activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                        });
                        host.onActivity(activity -> {
                            ImageView liveImage = activity.widget.findViewById(R.id.widget_exact_image);
                            if (activity.family == 6) {
                                assertNotNull("Prayer overview renders bundled text over native actions", liveImage);
                                assertEquals(View.IMPORTANT_FOR_ACCESSIBILITY_NO,
                                        liveImage.getImportantForAccessibility());
                            } else assertNull(liveImage);
                            collect(activity.widget, liveText, actions);
                            assertFalse("Accessible native text for family " + activity.family, liveText.isEmpty());
                            assertTrue("Native action for family " + activity.family, actions[0] > 0);
                            int layout = WidgetFont.layout(activity, activity.widgetId, R.layout.widget_reading);
                            assertTrue(activity.getResources().getResourceEntryName(layout).endsWith("_font_" + font));
                        });
                        if ("cairo".equals(font) && (family == 6 || family == 11 || family == 12 || family == 2 || family == 3))
                            harness.capture("dual-" + language + "-" + family + "-adaptive");
                        host.onActivity(activity -> {
                            activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                                    .putString("font-renderer-" + activity.widgetId, "exact").commit();
                            activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                        });
                        host.onActivity(activity -> {
                            ImageView image = activity.widget.findViewById(R.id.widget_exact_image);
                            assertNotNull("Image mode for family " + activity.family + " / " + font, image);
                            assertEquals(View.IMPORTANT_FOR_ACCESSIBILITY_NO, image.getImportantForAccessibility());
                            assertFalse(image.isClickable());
                            assertTrue(image.getDrawable() instanceof BitmapDrawable);
                            Bitmap bitmap = ((BitmapDrawable) image.getDrawable()).getBitmap();
                            assertTrue(bitmap.getWidth() > 0 && bitmap.getHeight() > 0);
                            List<String> exactText = new ArrayList<>();
                            int[] exactActions = new int[1];
                            collect(activity.widget, exactText, exactActions);
                            assertEquals("Accessible text is retained", liveText, exactText);
                            assertEquals("Action targets are retained", actions[0], exactActions[0]);
                        });
                        if ("cairo".equals(font) && (family == 6 || family == 11 || family == 12 || family == 2 || family == 3))
                            harness.capture("dual-" + language + "-" + family + "-exact");
                    }
                }
            }
        }
    }

    @Test public void exactPrayerImageContainsHeroText() throws Exception {
        harness.publish("ar");
        final int[] nativeCounts = new int[2];
        final android.graphics.Rect[] bounds = new android.graphics.Rect[2];
        final int[] colors = new int[2];
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(6, "midnight", 344, 168))) {
            host.onActivity(activity -> {
                activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                        .putString("font-type-" + activity.widgetId, "cairo")
                        .putString("font-renderer-" + activity.widgetId, "live").commit();
                activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
            });
            host.onActivity(activity -> {
                Bitmap nativeImage = Bitmap.createBitmap(activity.widget.getWidth(), activity.widget.getHeight(), Bitmap.Config.ARGB_8888);
                activity.widget.draw(new android.graphics.Canvas(nativeImage));
                WidgetAppearance.Palette palette = WidgetAppearance.palette(activity, activity.widgetId);
                colors[0] = palette.foreground;
                colors[1] = palette.foreground;
                int[] ids = {R.id.hybrid_next, R.id.hybrid_time};
                for (int i = 0; i < ids.length; i++) {
                    View text = activity.widget.findViewById(ids[i]);
                    int[] origin = new int[2], position = new int[2];
                    activity.widget.getLocationOnScreen(origin);
                    text.getLocationOnScreen(position);
                    int x = position[0] - origin[0], y = position[1] - origin[1];
                    bounds[i] = new android.graphics.Rect(x, y, x + text.getWidth(), y + text.getHeight());
                    nativeCounts[i] = countColor(nativeImage, bounds[i], colors[i]);
                    assertTrue("Native hero text should be visible", nativeCounts[i] > 10);
                }
                nativeImage.recycle();
            });
            host.onActivity(activity -> {
                activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                        .putString("font-renderer-" + activity.widgetId, "exact").commit();
                activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
            });
            host.onActivity(activity -> {
                ImageView image = activity.widget.findViewById(R.id.widget_exact_image);
                assertNotNull(image);
                Bitmap bitmap = ((BitmapDrawable) image.getDrawable()).getBitmap();
                for (int i = 0; i < bounds.length; i++) {
                    int actual = countColor(bitmap, bounds[i], colors[i]);
                    assertTrue("Image retains visible hero text " + i + ": " + actual + " / " + nativeCounts[i],
                            actual >= nativeCounts[i] * 0.45f);
                }
            });
        }
    }

    private static int countColor(Bitmap image, android.graphics.Rect region, int color) {
        int count = 0;
        for (int y = Math.max(0, region.top); y < Math.min(image.getHeight(), region.bottom); y++) {
            for (int x = Math.max(0, region.left); x < Math.min(image.getWidth(), region.right); x++) {
                int pixel = image.getPixel(x, y);
                int distance = Math.abs(android.graphics.Color.red(pixel) - android.graphics.Color.red(color))
                        + Math.abs(android.graphics.Color.green(pixel) - android.graphics.Color.green(color))
                        + Math.abs(android.graphics.Color.blue(pixel) - android.graphics.Color.blue(color));
                if (distance < 75) count++;
            }
        }
        return count;
    }

    @Test public void measureRepresentativeImageRenderCosts() throws Exception {
        harness.publish("en");
        for (int family : new int[]{6, 11, 12}) {
            int height = family == 6 ? 168 : family == 11 ? 100 : 252;
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(family, "midnight", 344, height))) {
                host.onActivity(activity -> {
                    activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                            .putString("font-renderer-" + activity.widgetId, "exact").commit();
                    Bundle options = android.appwidget.AppWidgetManager.getInstance(activity)
                            .getAppWidgetOptions(activity.widgetId);
                    long started = android.os.SystemClock.elapsedRealtimeNanos();
                    android.widget.RemoteViews views = WidgetRenderer.render(activity, family, activity.widgetId,
                            options, WidgetPlanStore.read(activity).optLong("updatedAt"));
                    long rendered = android.os.SystemClock.elapsedRealtimeNanos();
                    ImageView image = views.apply(activity, null).findViewById(R.id.widget_exact_image);
                    assertNotNull(image);
                    Bitmap bitmap = ((BitmapDrawable) image.getDrawable()).getBitmap();
                    int bytes = bitmap.getAllocationByteCount();
                    assertTrue("Image is within the pixel budget", WidgetExactRenderer.fitsBudget(activity,
                            bitmap.getWidth(), bitmap.getHeight()));
                    android.util.Log.i("WidgetImageCost", "family=" + family + " imageBytes=" + bytes
                            + " renderMs=" + ((rendered - started) / 1000000.0));
                });
            }
        }
    }

    @Test public void oversizedImagesUseAdaptiveAndBoundsAreChecked() {
        assertFalse(WidgetExactRenderer.fitsBudget(harness.context, 0, 200));
        assertFalse(WidgetExactRenderer.fitsBudget(harness.context, 20000, 20000));
        assertTrue(WidgetExactRenderer.fitsBudget(harness.context, 100, 100));
    }

    @Test public void exactReadingActionOpensTheSelectedSource() throws Exception {
        harness.publish("ar");
        android.app.Instrumentation instrumentation = androidx.test.platform.app.InstrumentationRegistry.getInstrumentation();
        android.app.Instrumentation.ActivityMonitor monitor = instrumentation.addMonitor(
                WidgetReadingActivity.class.getName(), null, false);
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                harness.review(4, "midnight", 340, 360))) {
            host.onActivity(activity -> {
                activity.getSharedPreferences("azkar_widget_instances", 0).edit()
                        .putString("font-renderer-" + activity.widgetId, "exact").commit();
                activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
            });
            instrumentation.waitForIdleSync();
            host.onActivity(activity -> {
                assertNotNull(activity.widget.findViewById(R.id.widget_exact_image));
                assertTrue(activity.widget.findViewById(R.id.widget_action).performClick());
            });
            android.app.Activity reading = monitor.waitForActivityWithTimeout(10000);
            assertNotNull("The image-mode action opens the offline reader", reading);
            try {
                instrumentation.runOnMainSync(() -> {
                    String source = WidgetContent.find(harness.context, "hadith", "N02")
                            .optJSONObject("ar").optString("text");
                    assertTrue(WidgetIntegrationTest.containsExactText(reading.getWindow().getDecorView(), source));
                });
            } finally {
                instrumentation.runOnMainSync(reading::finish);
            }
        } finally {
            instrumentation.removeMonitor(monitor);
        }
    }

    @Test public void sharedProgressEdgeIsFlushAndFillsFromTheReadingStart() {
        WidgetAppearance.Palette palette = WidgetAppearance.palette(harness.context, "midnight", false);
        int width = WidgetActivityLayout.dp(harness.context, 340);
        int height = WidgetActivityLayout.dp(harness.context, 168);
        for (boolean rtl : new boolean[]{false, true}) for (int level : new int[]{0, 5000, 10000}) {
            android.widget.RemoteViews views = new android.widget.RemoteViews(
                    harness.context.getPackageName(), R.layout.widget_prayer_hybrid_overview);
            WidgetProgress.edge(views, rtl, level, palette);
            View root = views.apply(harness.context, null);
            root.measure(View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
                    View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY));
            root.layout(0, 0, width, height);
            View edge = root.findViewById(R.id.widget_progress);
            assertEquals(WidgetActivityLayout.dp(harness.context, 3), edge.getHeight());
            assertEquals(height, edge.getBottom());
            assertEquals(WidgetActivityLayout.dp(harness.context, 10), edge.getLeft());
            ImageView fill = root.findViewById(R.id.widget_progress_fill);
            Bitmap bitmap = Bitmap.createBitmap(fill.getWidth(), fill.getHeight(), Bitmap.Config.ARGB_8888);
            fill.draw(new android.graphics.Canvas(bitmap));
            int left = android.graphics.Color.alpha(bitmap.getPixel(bitmap.getWidth() / 4, bitmap.getHeight() / 2));
            int right = android.graphics.Color.alpha(bitmap.getPixel(3 * bitmap.getWidth() / 4, bitmap.getHeight() / 2));
            assertEquals(level == 0 || level == 5000 && rtl, left == 0);
            assertEquals(level == 0 || level == 5000 && !rtl, right == 0);
            bitmap.recycle();
        }
    }

    private static void collect(View view, List<String> text, int[] actions) {
        if (view.getVisibility() != View.VISIBLE) return;
        if (view instanceof TextView) {
            CharSequence value = ((TextView) view).getText();
            if (value != null && value.length() > 0) text.add(value.toString());
        }
        if (view.isClickable() && view.isEnabled()) actions[0]++;
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) collect(group.getChildAt(i), text, actions);
        }
    }
}
