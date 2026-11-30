package m.azkar.com;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;

/** Per-instance presentation only. Cancelling never modifies app settings. */
public class WidgetConfigurationActivity extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        setResult(RESULT_CANCELED);
        int id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(id);
        if (info == null || !getPackageName().equals(info.provider.getPackageName())) { finish(); return; }
        String language = WidgetPlanStore.read(this).optString("language", getResources().getConfiguration().getLocales().get(0).getLanguage());
        Context localized = WidgetAppearance.localized(this, language);
        boolean dark = WidgetAppearance.dark(this, id);
        LinearLayout root = WidgetActivityLayout.root(this, language, WidgetAppearance.palette(this, id));
        WidgetActivityLayout.text(this, root, localized.getString(R.string.widget_configure), 22, dark, true);
        WidgetActivityLayout.text(this, root, localized.getString(R.string.widget_configure_hint), 16, dark, false);
        String[] values = {"app", "system", "light", "dark", "midnight"};
        int[] labels = {R.string.widget_follow_app, R.string.widget_system, R.string.widget_light, R.string.widget_dark, R.string.widget_midnight};
        android.content.SharedPreferences prefs = getSharedPreferences("azkar_widget_instances", 0);
        RadioGroup choices = choices(root, localized, dark, values, labels, prefs.getString("theme-" + id, "app"));
        WidgetActivityLayout.text(this, root, localized.getString(R.string.widget_material), 18, dark, true);
        String[] materials = {"app", "solid", "glass"};
        int[] materialLabels = {R.string.widget_follow_app, R.string.widget_solid, R.string.widget_glass};
        RadioGroup surfaces = choices(root, localized, dark, materials, materialLabels, prefs.getString("material-" + id, "app"));
        WidgetActivityLayout.text(this, root, localized.getString(R.string.widget_spacing), 18, dark, true);
        String[] densities = {"compact", "fill"};
        RadioGroup spacing = choices(root, localized, dark, densities,
                new int[]{R.string.widget_compact, R.string.widget_fill}, prefs.getString("density-" + id, "compact"));
        Button apply = WidgetActivityLayout.button(this, localized.getString(R.string.widget_apply), WidgetAppearance.palette(this, id), true);
        apply.setOnClickListener(view -> {
            RadioButton theme = choices.findViewById(choices.getCheckedRadioButtonId());
            RadioButton material = surfaces.findViewById(surfaces.getCheckedRadioButtonId());
            RadioButton density = spacing.findViewById(spacing.getCheckedRadioButtonId());
            if (theme == null || material == null || density == null) return;
            prefs.edit().putString("theme-" + id, (String) theme.getTag())
                    .putString("material-" + id, (String) material.getTag())
                    .putString("density-" + id, (String) density.getTag()).apply();
            WidgetProvider.refreshAll(this);
            setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
            finish();
        });
        root.addView(apply);
        Button cancel = WidgetActivityLayout.button(this, localized.getString(R.string.widget_cancel), WidgetAppearance.palette(this, id), false);
        cancel.setOnClickListener(view -> finish());
        root.addView(cancel);
        WidgetActivityLayout.show(this, root);
    }

    private RadioGroup choices(LinearLayout root, Context localized, boolean dark, String[] values, int[] labels, String selected) {
        RadioGroup group = new RadioGroup(this);
        for (int i = 0; i < values.length; i++) {
            RadioButton choice = new RadioButton(this);
            choice.setId(View.generateViewId());
            choice.setTag(values[i]);
            choice.setText(localized.getString(labels[i]));
            choice.setTextSize(18);
            choice.setTextColor(WidgetAppearance.foreground(dark));
            choice.setMinHeight(WidgetActivityLayout.dp(this, 48));
            group.addView(choice);
            if (values[i].equals(selected)) group.check(choice.getId());
        }
        root.addView(group);
        return group;
    }
}
