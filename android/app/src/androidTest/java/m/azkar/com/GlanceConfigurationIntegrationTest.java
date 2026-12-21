package m.azkar.com;

import static org.junit.Assert.*;
import android.appwidget.AppWidgetHost;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.Spinner;
import android.widget.TextView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class GlanceConfigurationIntegrationTest {
    private final Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();

    @Test public void adhkarFreshnessRequiresCurrentRecordsAndZone() throws Exception {
        JSONObject plan = new JSONObject().put("version", 2).put("updatedAt", 1000L)
            .put("deviceTimeZone", java.util.TimeZone.getDefault().getID());
        JSONArray routines = new JSONArray();
        for (int i = 0; i < 4; i++) routines.put(new JSONObject().put("validUntil", 2000L));
        plan.put("routines", routines);
        assertTrue(AdhkarData.INSTANCE.fresh(plan, 1500L, java.util.TimeZone.getDefault().getID()));
        assertFalse(AdhkarData.INSTANCE.fresh(plan, 2000L, java.util.TimeZone.getDefault().getID()));
        assertFalse(AdhkarData.INSTANCE.fresh(plan, 1500L, "Etc/Other"));
        routines.getJSONObject(2).put("validUntil", 1499L);
        assertFalse(AdhkarData.INSTANCE.fresh(plan, 1500L, java.util.TimeZone.getDefault().getID()));
    }

    private double luminance(int color) {
        double[] channels = {android.graphics.Color.red(color) / 255.0,
            android.graphics.Color.green(color) / 255.0, android.graphics.Color.blue(color) / 255.0};
        for (int i = 0; i < 3; i++) channels[i] = channels[i] <= 0.04045 ? channels[i] / 12.92 :
            Math.pow((channels[i] + 0.055) / 1.055, 2.4);
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    }

    private void contrast(int foreground, int background) {
        double a = luminance(context.getColor(foreground)), b = luminance(context.getColor(background));
        assertTrue((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5);
    }

    @Test public void systemPaletteKeepsTextContrastOnEmulator() {
        for (String mode : new String[]{"material_light", "material_dark"}) {
            int surface = context.getResources().getIdentifier("glance_surface_" + mode, "color", context.getPackageName());
            int raised = context.getResources().getIdentifier("glance_raised_" + mode, "color", context.getPackageName());
            for (String role : new String[]{"text", "muted", "gold_text", "upcoming", "prepare", "soon"}) {
                int foreground = context.getResources().getIdentifier("glance_" + role + "_" + mode, "color", context.getPackageName());
                contrast(foreground, surface);
                if (role.equals("text") || role.equals("muted") || role.equals("gold_text")) contrast(foreground, raised);
            }
            contrast(context.getResources().getIdentifier("glance_selected_text_" + mode, "color", context.getPackageName()),
                context.getResources().getIdentifier("glance_selected_" + mode, "color", context.getPackageName()));
        }
    }

    private void nodes(View view, List<Spinner> spinners, List<Button> buttons) {
        if (view instanceof Spinner) { spinners.add((Spinner) view); return; }
        if (view instanceof Button) buttons.add((Button) view);
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++)
            nodes(((ViewGroup) view).getChildAt(i), spinners, buttons);
    }

    private boolean containsText(View view, String value) {
        if (view instanceof TextView && ((TextView) view).getText().toString().contains(value)) return true;
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++)
            if (containsText(((ViewGroup) view).getChildAt(i), value)) return true;
        return false;
    }

    private Intent configure(int id) {
        return new Intent(context, GlanceConfigurationActivity.class)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
    }

    private void capture(String name) throws Exception {
        SystemClock.sleep(1800);
        Bitmap image = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        assertNotNull(image);
        File directory = new File(context.getExternalFilesDir(null), "glance-config");
        assertTrue(directory.isDirectory() || directory.mkdirs());
        try (FileOutputStream output = new FileOutputStream(new File(directory, name + ".png"))) {
            assertTrue(image.compress(Bitmap.CompressFormat.PNG, 100, output));
        } finally { image.recycle(); }
    }

    @Test public void themeGalleryAcrossSixWidgets() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        assertEquals("ranchu", android.os.Build.HARDWARE);
        AppWidgetHost host = new AppWidgetHost(context, 80422);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        Class<?>[] providers = {GlanceFeasibilityReceiver.class, GlanceStripReceiver.class,
            GlanceCountdownReceiver.class, GlanceMorningReceiver.class, GlanceAdhkarReceiver.class,
            GlanceQuranReceiver.class};
        int[] palettes = context.getResources().getConfiguration().fontScale >= 1.5f ?
            new int[]{7, 8} : new int[]{4, 5, 6, 7, 8};
        try {
            for (Class<?> provider : providers) {
                int id = host.allocateAppWidgetId();
                assertTrue(manager.bindAppWidgetIdIfAllowed(id, new ComponentName(context, provider)));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(id))) {
                    for (int palette : palettes) for (int language = 1; language <= 2; language++)
                        for (int size = 0; size <= 1; size++) {
                            final int p = palette, l = language, s = size;
                            screen.onActivity(activity -> {
                                List<Spinner> spinners = new ArrayList<>();
                                nodes(activity.getWindow().getDecorView(), spinners, new ArrayList<>());
                                assertEquals(4, spinners.size());
                                spinners.get(0).setSelection(s);
                                spinners.get(1).setSelection(p);
                                spinners.get(2).setSelection(l);
                            });
                            capture(provider.getSimpleName() + "-" + palette + "-" + language + "-" + size);
                        }
                }
                host.deleteAppWidgetId(id);
            }
        } finally { host.deleteHost(); }
    }

    @Test public void darkSystemColorPreview() throws Exception {
        assertEquals(android.content.res.Configuration.UI_MODE_NIGHT_YES,
            context.getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK);
        AppWidgetHost host = new AppWidgetHost(context, 80423);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        try {
            int id = host.allocateAppWidgetId();
            assertTrue(manager.bindAppWidgetIdIfAllowed(id,
                new ComponentName(context, GlanceFeasibilityReceiver.class)));
            try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(id))) {
                screen.onActivity(activity -> {
                    List<Spinner> spinners = new ArrayList<>();
                    nodes(activity.getWindow().getDecorView(), spinners, new ArrayList<>());
                    spinners.get(0).setSelection(1);
                    spinners.get(1).setSelection(8);
                    spinners.get(2).setSelection(1);
                });
                capture("dark-system-prayer-ar-expanded");
            }
        } finally { host.deleteHost(); }
    }

    @Test public void expiredRecoveryPreviewsAcrossSixProviders() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        assertEquals("ranchu", android.os.Build.HARDWARE);
        AppWidgetHost host = new AppWidgetHost(context, 80424);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        Class<?>[] providers = {GlanceFeasibilityReceiver.class, GlanceStripReceiver.class,
            GlanceCountdownReceiver.class, GlanceMorningReceiver.class,
            GlanceAdhkarReceiver.class, GlanceQuranReceiver.class};
        try {
            for (int index = 0; index < providers.length; index++) {
                int id = host.allocateAppWidgetId();
                assertTrue(manager.bindAppWidgetIdIfAllowed(id, new ComponentName(context, providers[index])));
                Intent intent = configure(id).putExtra("scene", index < 4 ? "expired-prayer" : "expired");
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(intent)) {
                    for (int language = 1; language <= 2; language++) {
                        final int chosen = language;
                        screen.onActivity(activity -> {
                            List<Spinner> spinners = new ArrayList<>();
                            nodes(activity.getWindow().getDecorView(), spinners, new ArrayList<>());
                            spinners.get(0).setSelection(1);
                            spinners.get(2).setSelection(chosen);
                        });
                        capture(providers[index].getSimpleName() + "-expired-" + language);
                        screen.onActivity(activity -> assertTrue("Recovery action must be visible",
                            containsText(activity.getWindow().getDecorView(), chosen == 1 ? "افتح" : "Open")));
                    }
                }
                host.deleteAppWidgetId(id);
            }
        } finally { host.deleteHost(); }
    }

    @Test public void allNewProvidersSaveIndependentlyAndCancelDrafts() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        assertEquals("ranchu", android.os.Build.HARDWARE);
        AppWidgetHost host = new AppWidgetHost(context, 80421);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        Class<?>[] providers = {GlanceFeasibilityReceiver.class, GlanceStripReceiver.class,
            GlanceCountdownReceiver.class, GlanceMorningReceiver.class, GlanceAdhkarReceiver.class,
            GlanceQuranReceiver.class};
        android.content.SharedPreferences settings = context.getSharedPreferences("glance_widget_instances", 0);
        try {
            for (Class<?> provider : providers) {
                int first = host.allocateAppWidgetId(), second = host.allocateAppWidgetId();
                assertTrue(manager.bindAppWidgetIdIfAllowed(first, new ComponentName(context, provider)));
                assertTrue(manager.bindAppWidgetIdIfAllowed(second, new ComponentName(context, provider)));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(first))) {
                    screen.onActivity(activity -> {
                        List<Spinner> spinners = new ArrayList<>();
                        List<Button> buttons = new ArrayList<>();
                        nodes(activity.getWindow().getDecorView(), spinners, buttons);
                        assertEquals(4, spinners.size());
                        assertEquals("All widgets offer the full palette list", 9, spinners.get(1).getCount());
                        spinners.get(1).setSelection(2);
                        spinners.get(2).setSelection(1);
                        spinners.get(3).setSelection(1);
                    });
                    capture(provider.getSimpleName() + "-compact-ar");
                    screen.onActivity(activity -> {
                        List<Spinner> spinners = new ArrayList<>();
                        List<Button> buttons = new ArrayList<>();
                        nodes(activity.getWindow().getDecorView(), spinners, buttons);
                        spinners.get(0).setSelection(1);
                    });
                    capture(provider.getSimpleName() + "-expanded-ar");
                    screen.onActivity(activity -> {
                        List<Spinner> spinners = new ArrayList<>();
                        List<Button> buttons = new ArrayList<>();
                        nodes(activity.getWindow().getDecorView(), spinners, buttons);
                        buttons.stream().filter(button -> button.getText().toString()
                            .equals(button.getContext().getString(R.string.glance_config_save))).findFirst().get().performClick();
                    });
                    SystemClock.sleep(1500);
                }
                assertEquals("light", settings.getString("theme-" + first, ""));
                assertEquals("ar", settings.getString("language-" + first, ""));
                assertEquals("minimal", settings.getString("layout-" + first, ""));
                assertFalse(settings.contains("theme-" + second));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(first))) {
                    screen.onActivity(activity -> {
                        List<Spinner> spinners = new ArrayList<>();
                        List<Button> buttons = new ArrayList<>();
                        nodes(activity.getWindow().getDecorView(), spinners, buttons);
                        assertEquals(2, spinners.get(1).getSelectedItemPosition());
                        spinners.get(1).setSelection(3);
                        buttons.stream().filter(button -> button.getText().toString()
                            .equals(button.getContext().getString(android.R.string.cancel))).findFirst().get().performClick();
                    });
                }
                assertEquals("light", settings.getString("theme-" + first, ""));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(second))) {
                    screen.onActivity(activity -> {
                        List<Spinner> spinners = new ArrayList<>();
                        List<Button> buttons = new ArrayList<>();
                        nodes(activity.getWindow().getDecorView(), spinners, buttons);
                        spinners.get(1).setSelection(1);
                        spinners.get(2).setSelection(2);
                    });
                    capture(provider.getSimpleName() + "-compact-en");
                    screen.onActivity(activity -> {
                        List<Spinner> spinners = new ArrayList<>();
                        List<Button> buttons = new ArrayList<>();
                        nodes(activity.getWindow().getDecorView(), spinners, buttons);
                        spinners.get(0).setSelection(1);
                    });
                    capture(provider.getSimpleName() + "-expanded-en");
                    screen.onActivity(activity -> {
                        List<Spinner> spinners = new ArrayList<>();
                        List<Button> buttons = new ArrayList<>();
                        nodes(activity.getWindow().getDecorView(), spinners, buttons);
                        buttons.stream().filter(button -> button.getText().toString()
                            .equals(button.getContext().getString(R.string.glance_config_save))).findFirst().get().performClick();
                    });
                    SystemClock.sleep(1500);
                }
                assertEquals("midnight", settings.getString("theme-" + second, ""));
                assertEquals("en", settings.getString("language-" + second, ""));
                assertEquals("light", settings.getString("theme-" + first, ""));
                assertEquals("ar", settings.getString("language-" + first, ""));
                host.deleteAppWidgetId(first);
                host.deleteAppWidgetId(second);
            }
        } finally { host.deleteHost(); }
    }
}
