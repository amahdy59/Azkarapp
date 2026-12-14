package m.azkar.com;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;

/** Real native renderer previews; the launcher owns placement and final sizing. */
public class WidgetGalleryActivity extends Activity {
    private String mode = "midnight";
    private int width = 300, height = 240;
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        mode = saved == null ? WidgetPlanStore.read(this).optString("theme", "midnight") : saved.getString("theme", "midnight");
        if (saved != null) { width = saved.getInt("width", 300); height = saved.getInt("height", 240); }
        show();
    }
    @Override public void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out); out.putString("theme", mode); out.putInt("width", width); out.putInt("height", height);
    }
    private void show() {
        String language = WidgetPlanStore.read(this).optString("language", "ar");
        android.content.Context strings = WidgetAppearance.localized(this, language);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(this, mode);
        LinearLayout root = WidgetActivityLayout.root(this, language, palette);
        WidgetActivityLayout.text(this, root, strings.getString(R.string.widget_gallery), 22, palette.dark, true);
        RadioGroup themes = new RadioGroup(this);
        String[] modes = {"midnight", "light", "dark"};
        int[] labels = {R.string.widget_midnight, R.string.widget_light, R.string.widget_dark};
        for (int i = 0; i < modes.length; i++) {
            RadioButton option = new RadioButton(this); option.setId(View.generateViewId()); option.setTag(modes[i]);
            option.setText(strings.getString(labels[i])); option.setTextColor(palette.foreground); option.setMinHeight(WidgetActivityLayout.dp(this,48));
            themes.addView(option); option.setChecked(mode.equals(modes[i]));
        }
        root.addView(themes);
        themes.setOnCheckedChangeListener((group, checked) -> { mode = (String)group.findViewById(checked).getTag(); show(); });
        RadioGroup sizes = new RadioGroup(this);
        String[] sizeLabels = {"2×2", "4×2", "4×3"};
        int[] widths = {160,300,300}, heights = {180,240,300};
        for(int i=0;i<sizeLabels.length;i++) {
            RadioButton option = new RadioButton(this);option.setId(View.generateViewId());option.setTag(i);
            option.setText(sizeLabels[i]);option.setTextColor(palette.foreground);option.setMinHeight(WidgetActivityLayout.dp(this,48));sizes.addView(option);
            option.setChecked(width==widths[i]&&height==heights[i]);
        }
        root.addView(sizes);
        sizes.setOnCheckedChangeListener((group,checked)->{int choice=(Integer)group.findViewById(checked).getTag();width=widths[choice];height=heights[choice];show();});
        for (int family = 0; family < WidgetProvider.PROVIDERS.length; family++) {
            int current = family;
            int title = new int[]{R.string.widget_prayers,R.string.widget_wirds,R.string.widget_quran,R.string.widget_tasbih,R.string.widget_hadith,R.string.widget_prayer_rail,R.string.widget_prayer_countdown,R.string.widget_dhikr_now,R.string.widget_ayah,R.string.widget_companion,R.string.widget_after_prayer}[family];
            WidgetActivityLayout.text(this, root, strings.getString(title), 18, palette.dark, true);
            int previewWidth = Math.min(width, (int)(getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density) - 48);
            Bundle options = new Bundle(); options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, previewWidth); options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, height);
            int previewId = -1000 - family;
            getSharedPreferences("azkar_widget_instances",0).edit().putString("theme-"+previewId,mode).apply();
            try {
                View preview = WidgetRenderer.render(this, family, previewId, options, System.currentTimeMillis()).apply(this, root);
                // Gallery previews are passive. Real controls belong to the placed widget.
                disable(preview);
                root.addView(preview, new LinearLayout.LayoutParams(WidgetActivityLayout.dp(this,previewWidth),WidgetActivityLayout.dp(this,height)));
            } catch (RuntimeException unavailable) { WidgetActivityLayout.text(this,root,strings.getString(R.string.widget_refresh),16,palette.dark,false); }
            getSharedPreferences("azkar_widget_instances",0).edit().remove("theme-"+previewId).apply();
            Button pin = WidgetActivityLayout.button(this,strings.getString(R.string.widget_pin),palette,true);
            AppWidgetManager manager = AppWidgetManager.getInstance(this);
            pin.setEnabled(android.os.Build.VERSION.SDK_INT >= 26 && manager.isRequestPinAppWidgetSupported());
            pin.setOnClickListener(view -> { if (android.os.Build.VERSION.SDK_INT >= 26) manager.requestPinAppWidget(new ComponentName(this,WidgetProvider.PROVIDERS[current]),null,null); });
            root.addView(pin);
        }
        WidgetActivityLayout.text(this,root,strings.getString(R.string.widget_launcher_sizes),14,palette.dark,false);
        WidgetActivityLayout.show(this,root);
    }
    private static void disable(View view) {
        view.setEnabled(false); view.setFocusable(false); view.setClickable(false);
        if(view instanceof android.view.ViewGroup) for(int i=0;i<((android.view.ViewGroup)view).getChildCount();i++)disable(((android.view.ViewGroup)view).getChildAt(i));
    }
}
