package m.azkar.com;

import android.app.Activity;
import android.appwidget.AppWidgetHost;
import android.appwidget.AppWidgetHostView;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.os.Build;
import android.os.Bundle;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Emulator-only evidence harness. Uses real AppWidgetHostView/RemoteViews,
 * not HTML or a drawing of the proposed UI. Absent from release APKs. */
public class WidgetEvidenceActivity extends Activity {
    AppWidgetHost host;
    AppWidgetHostView widget;
    int widgetId;
    int family;
    int width;
    int height;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        boolean previewPackage = getPackageName().endsWith(".widgets.preview")
                || getPackageName().endsWith(".widgets.glance.preview");
        if (!previewPackage || !("ranchu".equals(Build.HARDWARE) || "goldfish".equals(Build.HARDWARE))) { finish(); return; }
        family = getIntent().getIntExtra("family", 0);
        width = getIntent().getIntExtra("width", 340);
        height = getIntent().getIntExtra("height", 260);
        if (family < 0 || family >= WidgetProvider.PROVIDERS.length) { finish(); return; }
        String language = WidgetPlanStore.read(this).optString("language", "en");
        LinearLayout root = WidgetActivityLayout.root(this, language, false);
        root.setBackgroundColor(androidx.core.content.ContextCompat.getColor(this, R.color.widget_light_background));
        TextView label = new TextView(this);
        label.setText("ACTUAL ANDROID WIDGET · REVIEW FIXTURE\n" + width + " × " + height + " dp · font " + getResources().getConfiguration().fontScale);
        label.setTextColor(android.graphics.Color.DKGRAY);
        label.setTextSize(12);
        if (getIntent().getBooleanExtra("wallpaper", false)) {
            try (java.io.InputStream photo = getAssets().open("public/assets/backgrounds/morning/morning-768.webp")) {
                root.setBackground(android.graphics.drawable.Drawable.createFromStream(photo, "sample-wallpaper"));
            } catch (java.io.IOException missing) { throw new IllegalStateException(missing); }
            label.setBackgroundColor(android.graphics.Color.WHITE);
        }
        root.addView(label);
        host = new AppWidgetHost(this, 7001);
        widgetId = host.allocateAppWidgetId();
        AppWidgetManager manager = AppWidgetManager.getInstance(this);
        ComponentName provider = new ComponentName(this, WidgetProvider.PROVIDERS[family]);
        Bundle options = new Bundle();
        options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, width);
        options.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, width);
        options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, height);
        options.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, height);
        if (!manager.bindAppWidgetIdIfAllowed(widgetId, provider, options)) throw new IllegalStateException("Test host requires appwidget grantbind");
        getSharedPreferences("azkar_widget_instances", 0).edit().putString("theme-" + widgetId,
                getIntent().getStringExtra("theme")).putString("material-" + widgetId, getIntent().getStringExtra("material")).commit();
        AppWidgetProviderInfo info = manager.getAppWidgetInfo(widgetId);
        // The harness controls its test clock. Do not subscribe to live
        // provider callbacks that would replace a simulated future instant.
        if (getIntent().getBooleanExtra("listen", false)) host.startListening();
        widget = host.createView(this, widgetId, info);
        widget.setPadding(0, 0, 0, 0);
        int widgetWidth = WidgetActivityLayout.dp(this, width), widgetHeight = WidgetActivityLayout.dp(this, height);
        int availableWidth = getResources().getDisplayMetrics().widthPixels - root.getPaddingLeft() - root.getPaddingRight();
        if (widgetWidth > availableWidth && availableWidth > 0) {
            // Keep the host's reported dp size intact while fitting the review capture on screen.
            float scale = (float) availableWidth / widgetWidth;
            label.append(" · capture scaled " + String.format(java.util.Locale.ROOT, "%.2f", scale) + "×");
            android.widget.FrameLayout viewport = new android.widget.FrameLayout(this);
            android.widget.FrameLayout.LayoutParams child = new android.widget.FrameLayout.LayoutParams(
                    widgetWidth, widgetHeight, android.view.Gravity.CENTER);
            widget.setScaleX(scale);
            widget.setScaleY(scale);
            viewport.addView(widget, child);
            root.addView(viewport, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT,
                    Math.round(widgetHeight * scale)));
        } else {
            root.addView(widget, new LinearLayout.LayoutParams(widgetWidth, widgetHeight));
        }
        WidgetActivityLayout.show(this, root);
        rerender(WidgetPlanStore.read(this).optLong("updatedAt", System.currentTimeMillis()));
    }

    void rerender(long now) {
        Bundle options = AppWidgetManager.getInstance(this).getAppWidgetOptions(widgetId);
        widget.updateAppWidget(WidgetRenderer.render(this, family, widgetId, options, now));
    }

    @Override public void onDestroy() {
        if (host != null) { host.stopListening(); host.deleteAppWidgetId(widgetId); }
        super.onDestroy();
    }
}
