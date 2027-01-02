package m.azkar.com;

import static org.junit.Assert.*;
import android.app.Instrumentation;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.os.Build;
import android.os.LocaleList;
import android.os.Process;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.RemoteViews;
import android.widget.TextView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.util.Locale;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class WidgetPickerSamplesTest {
    @Test public void pickerMetadataAndGeneratedPreviews() throws Exception {
        Instrumentation instrumentation = InstrumentationRegistry.getInstrumentation();
        Context context = instrumentation.getTargetContext();
        assertEquals("m.azkar.com.widgets.glance.preview", context.getPackageName());
        // Publication is deliberately triggered by a visible app launch, not installation.
        if (Build.VERSION.SDK_INT >= 35) {
            instrumentation.startActivitySync(new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        }
        Class<?>[] receivers = {GlanceFeasibilityReceiver.class, GlanceStripReceiver.class,
            GlanceCountdownReceiver.class, GlanceMorningReceiver.class, GlanceAdhkarReceiver.class,
            GlanceQuranReceiver.class, GlanceTimetableReceiver.class};
        int[] names = {R.string.glance_picker_prayer, R.string.glance_picker_strip,
            R.string.glance_picker_countdown, R.string.glance_picker_morning,
            R.string.glance_picker_adhkar, R.string.glance_picker_quran, R.string.widget_prayer_timetable};
        int[] descriptions = {R.string.glance_picker_prayer_description, R.string.glance_picker_strip_description,
            R.string.glance_picker_countdown_description, R.string.glance_picker_morning_description,
            R.string.glance_picker_adhkar_description, R.string.glance_picker_quran_description,
            R.string.glance_timetable_description};
        int[] defaultWidths = {300, 300, 168, 300, 300, 300, 300};
        int[] defaultHeights = {168, 92, 168, 132, 168, 168, 256};
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        for (int i = 0; i < receivers.length; i++) {
            assertEquals(defaultWidths[i], WidgetPickerSamples.widthDp(i));
            assertEquals(defaultHeights[i], WidgetPickerSamples.heightDp(i));
            ComponentName component = new ComponentName(context, receivers[i]);
            AppWidgetProviderInfo info = null;
            for (AppWidgetProviderInfo candidate : manager.getInstalledProviders()) {
                if (component.equals(candidate.provider)) { info = candidate; break; }
            }
            assertNotNull(component.toString(), info);
            assertEquals(names[i], context.getPackageManager().getReceiverInfo(component, 0).labelRes);
            assertTrue(info.previewImage != 0);
            if (Build.VERSION.SDK_INT >= 31) {
                assertTrue(info.previewLayout != 0);
                assertEquals(descriptions[i], info.descriptionRes);
            }
            for (String language : new String[]{"en", "ar"}) {
                Configuration config = new Configuration(context.getResources().getConfiguration());
                config.setLocales(new LocaleList(Locale.forLanguageTag(language)));
                Context local = context.createConfigurationContext(config);
                assertFalse(local.getString(names[i]).isEmpty());
                assertFalse(local.getString(descriptions[i]).isEmpty());
            }
            if (Build.VERSION.SDK_INT >= 35) {
                StringBuilder text = new StringBuilder();
                for (int attempt = 0; attempt < 60 && text.toString().trim().isEmpty(); attempt++) {
                    RemoteViews preview = manager.getWidgetPreview(component, Process.myUserHandle(),
                        AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN);
                    if (preview != null) {
                        RemoteViews published = preview;
                        text.setLength(0);
                        InstrumentationRegistry.getInstrumentation().runOnMainSync(() ->
                            collectText(published.apply(context, new FrameLayout(context)), text));
                    }
                    if (text.toString().trim().isEmpty()) Thread.sleep(500);
                }
                assertFalse("Generated preview is blank for " + component, text.toString().trim().isEmpty());
            }
        }
    }

    private static void collectText(View view, StringBuilder text) {
        if (view instanceof TextView) text.append(((TextView) view).getText()).append(' ');
        if (view instanceof ImageView && view.getId() == R.id.glance_widget_glyphs
            && ((ImageView) view).getDrawable() != null && view.getContentDescription() != null)
            text.append(view.getContentDescription()).append(' ');
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) collectText(group.getChildAt(i), text);
        }
    }

    @Test public void exportLocalizedSpecimens() throws Exception {
        Instrumentation instrumentation = InstrumentationRegistry.getInstrumentation();
        Context context = instrumentation.getTargetContext();
        assertEquals("m.azkar.com.widgets.glance.preview", context.getPackageName());
        File output = new File(context.getExternalFilesDir(null), "picker-samples");
        assertTrue(output.isDirectory() || output.mkdirs());
        float density = context.getResources().getDisplayMetrics().density;
        for (String language : new String[]{"en", "ar"}) {
            for (int index = 0; index < 7; index++) {
                int width = Math.round(WidgetPickerSamples.widthDp(index) * density);
                int height = Math.round(WidgetPickerSamples.heightDp(index) * density);
                Bitmap bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
                RemoteViews views = WidgetPickerSamples.render(context, index, language);
                StringBuilder text = new StringBuilder();
                instrumentation.runOnMainSync(() -> {
                    View view = views.apply(context, new FrameLayout(context));
                    view.measure(View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
                        View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY));
                    view.layout(0, 0, width, height);
                    view.draw(new Canvas(bitmap));
                    collectText(view, text);
                });
                assertFalse("Blank picker specimen for " + language + " / " + index,
                    text.toString().trim().isEmpty());
                try (FileOutputStream stream = new FileOutputStream(new File(output, language + "-" + index + ".png"))) {
                    assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream));
                } finally { bitmap.recycle(); }
            }
        }
    }
}
