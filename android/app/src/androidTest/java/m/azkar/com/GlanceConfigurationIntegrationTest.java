package m.azkar.com;

import static org.junit.Assert.*;
import android.appwidget.AppWidgetHost;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.Switch;
import android.widget.TextView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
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

    private boolean containsText(View view, String value) {
        if (view instanceof TextView && ((TextView) view).getText().toString().contains(value)) return true;
        if (view.getContentDescription() != null && view.getContentDescription().toString().contains(value)) return true;
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++)
            if (containsText(((ViewGroup) view).getChildAt(i), value)) return true;
        return false;
    }

    private void collectText(View view, StringBuilder text) {
        if (view instanceof TextView) text.append(((TextView) view).getText()).append(" | ");
        if (view.getContentDescription() != null) text.append(view.getContentDescription()).append(" | ");
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++)
            collectText(((ViewGroup) view).getChildAt(i), text);
    }

    @Test public void fontSelectionUsesTheBundledFamilyOnDevice() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        grantBind();
        AppWidgetHost host = new AppWidgetHost(context, 80426);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        try {
            int id = host.allocateAppWidgetId();
            assertTrue(manager.bindAppWidgetIdIfAllowed(id, new ComponentName(context, GlanceCountdownReceiver.class)));
            try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(id))) {
                final Bitmap[] samples = new Bitmap[5];
                final int[] index = {0};
                for (String font : new String[]{"system", "ibm", "noto", "cairo", "classic"}) {
                    tap(screen, "config-font-" + font);
                    SystemClock.sleep(700);
                    screen.onActivity(activity -> {
                        View control = activity.getWindow().getDecorView().findViewWithTag("config-font-" + font);
                        assertNotNull("Font control missing for " + font, control);
                        assertTrue("Font choice must expose the selected state", control.isSelected());
                        for (String other : new String[]{"system", "ibm", "noto", "cairo", "classic"}) {
                            View option = activity.getWindow().getDecorView().findViewWithTag("config-font-" + other);
                            assertEquals("Only one font can be selected", font.equals(other), option.isSelected());
                        }
                        View preview = activity.getWindow().getDecorView().findViewWithTag("config-preview");
                        assertNotNull("Preview frame missing for " + font, preview);
                        Bitmap sample = glyphSample(preview);
                        assertNotNull("Rendered glyph image missing for " + font, sample);
                        samples[index[0]++] = sample;
                    });
                }
                assertFalse("IBM and Cairo must render differently", samples[1].sameAs(samples[3]));
            }
            host.deleteAppWidgetId(id);
        } finally { host.deleteHost(); }
    }

    private Bitmap glyphSample(View view) {
        if (view instanceof android.widget.ImageView && view.getId() == R.id.glance_widget_glyphs
                && view.getContentDescription() != null
                && view.getWidth() > 0 && view.getHeight() > 0) {
            Bitmap bitmap = Bitmap.createBitmap(view.getWidth(), view.getHeight(), Bitmap.Config.ARGB_8888);
            view.draw(new android.graphics.Canvas(bitmap));
            return bitmap;
        }
        if (view instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) view).getChildCount(); i++) {
            Bitmap sample = glyphSample(((ViewGroup) view).getChildAt(i));
            if (sample != null) return sample;
        }
        return null;
    }

    private void tap(ActivityScenario<GlanceConfigurationActivity> screen, String tag) {
        screen.onActivity(activity -> {
            View target = activity.getWindow().getDecorView().findViewWithTag(tag);
            assertNotNull("Expected configuration control with tag: " + tag, target);
            target.performClick();
        });
    }

    private Intent configure(int id) {
        return new Intent(context, GlanceConfigurationActivity.class)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
    }

    @Test public void languageSelectionLocalizesEveryPreviewOnDevice() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        grantBind();
        android.content.SharedPreferences fixture = context.getSharedPreferences(FeasibilityData.PREFS, 0);
        String previousLanguage = fixture.getString("language", null);
        assertTrue(fixture.edit().putString("language", "en").commit());
        AppWidgetHost host = new AppWidgetHost(context, 80425);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        Class<?>[] providers = {GlanceFeasibilityReceiver.class, GlanceStripReceiver.class,
            GlanceCountdownReceiver.class, GlanceMorningReceiver.class, GlanceAdhkarReceiver.class,
            GlanceQuranReceiver.class};
        String[] arabic = {"العصر", "العصر", "العصر", "الشروق", "الصباح", "وِرد القرآن"};
        String[] english = {"Asr", "Asr", "Asr", "Shorouk", "Morning", "Quran wird"};
        try {
            for (int index = 0; index < providers.length; index++) {
                int id = host.allocateAppWidgetId();
                assertTrue(manager.bindAppWidgetIdIfAllowed(id, new ComponentName(context, providers[index])));
                assertNotNull("Bound provider missing", manager.getAppWidgetInfo(id));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(id))) {
                    assertNotEquals("Configuration closed at launch for " + providers[index].getSimpleName(),
                        androidx.lifecycle.Lifecycle.State.DESTROYED, screen.getState());
                    for (String language : new String[]{"ar", "en"}) {
                        tap(screen, "config-lang-" + language);
                        SystemClock.sleep(1200);
                        final int family = index;
                        screen.onActivity(activity -> {
                            View preview = activity.getWindow().getDecorView().findViewWithTag("config-preview");
                            assertNotNull("Preview frame missing", preview);
                            String expected = language.equals("ar") ? arabic[family] : english[family];
                            String other = language.equals("ar") ? english[family] : arabic[family];
                            StringBuilder shown = new StringBuilder();
                            collectText(preview, shown);
                            assertTrue(providers[family].getSimpleName() + " missing " + expected + " in " + shown,
                                containsText(preview, expected));
                            assertFalse(providers[family].getSimpleName() + " retained " + other + " in " + shown,
                                containsText(preview, other));
                        });
                    }
                }
                host.deleteAppWidgetId(id);
            }
        } finally {
            host.deleteHost();
            android.content.SharedPreferences.Editor restore = fixture.edit();
            if (previousLanguage == null) restore.remove("language"); else restore.putString("language", previousLanguage);
            assertTrue(restore.commit());
        }
    }

    private void grantBind() throws Exception {
        try (android.os.ParcelFileDescriptor result = InstrumentationRegistry.getInstrumentation().getUiAutomation()
                .executeShellCommand("appwidget grantbind --package " + context.getPackageName() + " --user 0");
             java.io.InputStream input = new android.os.ParcelFileDescriptor.AutoCloseInputStream(result)) {
            byte[] buffer = new byte[1024];
            while (input.read(buffer) != -1) { /* drain */ }
        }
    }

    private void capture(String name) throws Exception {
        SystemClock.sleep(1600);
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
        grantBind();
        AppWidgetHost host = new AppWidgetHost(context, 80422);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        Class<?>[] providers = {GlanceFeasibilityReceiver.class, GlanceStripReceiver.class,
            GlanceCountdownReceiver.class, GlanceMorningReceiver.class, GlanceAdhkarReceiver.class,
            GlanceQuranReceiver.class};
        String[] palettes = context.getResources().getConfiguration().fontScale >= 1.5f ?
            new String[]{"amoled", "material"} : new String[]{"emerald", "ivory", "graphite", "amoled", "material"};
        try {
            for (Class<?> provider : providers) {
                int id = host.allocateAppWidgetId();
                assertTrue(manager.bindAppWidgetIdIfAllowed(id, new ComponentName(context, provider)));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(id))) {
                    for (String palette : palettes) for (String lang : new String[]{"ar", "en"})
                        for (String size : new String[]{"default", "expanded"}) {
                            tap(screen, "config-size-" + size);
                            tap(screen, "config-theme-" + palette);
                            tap(screen, "config-lang-" + lang);
                            capture(provider.getSimpleName() + "-" + palette + "-" + lang + "-" + size);
                        }
                }
                host.deleteAppWidgetId(id);
            }
        } finally { host.deleteHost(); }
    }

    @Test public void darkSystemColorPreview() throws Exception {
        assertEquals(android.content.res.Configuration.UI_MODE_NIGHT_YES,
            context.getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK);
        grantBind();
        AppWidgetHost host = new AppWidgetHost(context, 80423);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        try {
            int id = host.allocateAppWidgetId();
            assertTrue(manager.bindAppWidgetIdIfAllowed(id,
                new ComponentName(context, GlanceFeasibilityReceiver.class)));
            try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(id))) {
                tap(screen, "config-size-expanded");
                tap(screen, "config-theme-material");
                tap(screen, "config-lang-ar");
                capture("dark-system-prayer-ar-expanded");
            }
        } finally { host.deleteHost(); }
    }

    @Test public void expiredRecoveryPreviewsAcrossSixProviders() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        assertEquals("ranchu", android.os.Build.HARDWARE);
        grantBind();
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
                    for (String lang : new String[]{"ar", "en"}) {
                        tap(screen, "config-size-expanded");
                        tap(screen, "config-lang-" + lang);
                        capture(providers[index].getSimpleName() + "-expired-" + lang);
                        screen.onActivity(activity -> assertTrue("Recovery action must be visible",
                            containsText(activity.getWindow().getDecorView(), lang.equals("ar") ? "افتح" : "Open")));
                    }
                }
                host.deleteAppWidgetId(id);
            }
        } finally { host.deleteHost(); }
    }

    @Test public void allNewProvidersSaveIndependentlyAndCancelDrafts() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        assertEquals("ranchu", android.os.Build.HARDWARE);
        grantBind();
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
                        View decor = activity.getWindow().getDecorView();
                        for (String theme : new String[]{"app", "midnight", "light", "dark", "emerald", "ivory", "graphite", "amoled", "material"}) {
                            assertNotNull("All widgets offer the full palette list: " + theme, decor.findViewWithTag("config-theme-" + theme));
                        }
                    });
                    tap(screen, "config-theme-light");
                    tap(screen, "config-lang-ar");
                    tap(screen, "config-layout-minimal");
                    tap(screen, "config-text-large");
                    screen.onActivity(activity -> ((Switch) activity.getWindow().getDecorView().findViewWithTag("config-settings-button")).setChecked(false));
                    capture(provider.getSimpleName() + "-compact-ar");
                    tap(screen, "config-size-expanded");
                    capture(provider.getSimpleName() + "-expanded-ar");
                    tap(screen, "config-save");
                    SystemClock.sleep(1500);
                }
                assertEquals("light", settings.getString("theme-" + first, ""));
                assertEquals("ar", settings.getString("language-" + first, ""));
                assertEquals("minimal", settings.getString("layout-" + first, ""));
                assertEquals("large", settings.getString("text-size-" + first, ""));
                assertFalse(settings.getBoolean("settings-button-" + first, true));
                assertFalse(settings.contains("theme-" + second));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(first))) {
                    screen.onActivity(activity -> {
                        View decor = activity.getWindow().getDecorView();
                        assertTrue(decor.findViewWithTag("config-theme-light").isSelected());
                        assertTrue(decor.findViewWithTag("config-text-large").isSelected());
                        decor.findViewWithTag("config-theme-dark").performClick();
                        ((Button) activity.getWindow().getDecorView().findViewById(android.R.id.content).findViewWithTag("config-reset")).performClick();
                    });
                    screen.onActivity(activity -> {
                        assertTrue("Reset restores Follow app theme", activity.getWindow().getDecorView().findViewWithTag("config-theme-app").isSelected());
                    });
                }
                assertEquals("light", settings.getString("theme-" + first, ""));
                try (ActivityScenario<GlanceConfigurationActivity> screen = ActivityScenario.launch(configure(second))) {
                    tap(screen, "config-theme-midnight");
                    tap(screen, "config-lang-en");
                    tap(screen, "config-text-xlarge");
                    capture(provider.getSimpleName() + "-default-en");
                    tap(screen, "config-size-expanded");
                    capture(provider.getSimpleName() + "-expanded-en");
                    tap(screen, "config-save");
                    SystemClock.sleep(1500);
                }
                assertEquals("midnight", settings.getString("theme-" + second, ""));
                assertEquals("en", settings.getString("language-" + second, ""));
                assertEquals("xlarge", settings.getString("text-size-" + second, ""));
                assertEquals("light", settings.getString("theme-" + first, ""));
                assertEquals("ar", settings.getString("language-" + first, ""));
                host.deleteAppWidgetId(first);
                host.deleteAppWidgetId(second);
            }
        } finally { host.deleteHost(); }
    }
}
