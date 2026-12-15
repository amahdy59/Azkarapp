package m.azkar.com;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.TextView;
import androidx.core.view.ViewCompat;
import java.util.ArrayList;

/** Per-instance presentation drafts. Only Apply writes the preferences. */
public class WidgetConfigurationActivity extends Activity {
    private final ArrayList<Section> sections = new ArrayList<>();
    private Context localized;
    private WidgetAppearance.Palette palette;
    private Bundle draft;
    private String expandedKey;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        setResult(RESULT_CANCELED);
        int id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(id);
        if (info == null || !getPackageName().equals(info.provider.getPackageName())) { finish(); return; }
        boolean countdown = PrayerCountdownWidget.class.getName().equals(info.provider.getClassName());
        boolean prayerCard = PrayerWidget.class.getName().equals(info.provider.getClassName());
        boolean prayers = countdown || prayerCard || PrayerRailWidget.class.getName().equals(info.provider.getClassName());
        String language = WidgetPlanStore.read(this).optString("language", getResources().getConfiguration().getLocales().get(0).getLanguage());
        localized = WidgetAppearance.localized(this, language);
        palette = WidgetAppearance.palette(this, id);
        draft = state;
        expandedKey = state == null ? (prayers ? "calendar" : "theme") : state.getString("expanded", "");
        LinearLayout root = WidgetActivityLayout.root(this, language, palette);
        root.setPadding(dp(16), dp(12), dp(16), dp(12));
        text(root, localized.getString(R.string.widget_configure), 22, false, true);
        text(root, localized.getString(R.string.widget_configure_hint), 14, true, false);
        android.content.SharedPreferences prefs = getSharedPreferences("azkar_widget_instances", 0);
        if (prayers) section(root, "calendar", R.string.widget_date_display,
                new String[]{"gregorian", "hijri"}, new int[]{R.string.widget_gregorian, R.string.widget_hijri},
                "hijri".equals(prefs.getString("calendar-" + id, "gregorian")) ? "hijri" : "gregorian", R.string.widget_hijri_hint);
        section(root, "theme", R.string.widget_theme,
                new String[]{"app", "system", "light", "dark", "midnight"},
                new int[]{R.string.widget_follow_app, R.string.widget_system, R.string.widget_light, R.string.widget_dark, R.string.widget_midnight},
                prefs.getString("theme-" + id, "app"), 0);
        section(root, "material", R.string.widget_material, new String[]{"app", "solid", "glass"},
                new int[]{R.string.widget_follow_app, R.string.widget_solid, R.string.widget_glass}, prefs.getString("material-" + id, "app"), 0);
        section(root, "density", R.string.widget_spacing, new String[]{"compact", "fill"},
                new int[]{R.string.widget_compact, R.string.widget_fill}, prefs.getString("density-" + id, "compact"), 0);
        section(root, "font-size", R.string.widget_font_size,
                new String[]{"system", "compact", "standard", "large", "xlarge"},
                new int[]{R.string.widget_font_follow_system, R.string.widget_font_compact, R.string.widget_font_standard, R.string.widget_font_large, R.string.widget_font_xlarge},
                WidgetAppearance.fontSizePref(this, id), 0);
        if (prayers) {
            section(root, "clock", R.string.widget_clock, new String[]{"app", "12", "24"},
                    new int[]{R.string.widget_follow_app, R.string.widget_clock_12, R.string.widget_clock_24}, prefs.getString("clock-" + id, "app"), 0);
        }
        if (countdown || prayerCard) {
            section(root, "location", R.string.widget_location_visibility, new String[]{"show", "hide"},
                    new int[]{R.string.widget_show, R.string.widget_hide}, prefs.getString("location-" + id, "show"), 0);
            section(root, "artwork", R.string.widget_artwork, new String[]{"hide", "show"},
                    new int[]{R.string.widget_minimal, R.string.widget_with_artwork}, prefs.getString("artwork-" + id, "hide"), R.string.widget_artwork_hint);
        }
        if (QuranWidget.class.getName().equals(info.provider.getClassName()) || DailyCompanionWidget.class.getName().equals(info.provider.getClassName()) || AfterPrayerWidget.class.getName().equals(info.provider.getClassName())) section(root, "artwork", R.string.widget_artwork,
                new String[]{"hide","show"},new int[]{R.string.widget_minimal,R.string.widget_with_artwork},prefs.getString("artwork-"+id,"show"),R.string.widget_artwork_hint);
        if (TasbihWidget.class.getName().equals(info.provider.getClassName())) section(root, "counter-style", R.string.widget_counter_style,
                new String[]{"app", "minimal", "beads", "landscape"}, new int[]{R.string.widget_follow_app, R.string.widget_counter_simple, R.string.widget_counter_beads, R.string.widget_counter_natural}, prefs.getString("counter-style-" + id, "app"), 0);
        if (DailyCompanionWidget.class.getName().equals(info.provider.getClassName())) section(root, "companion-mode", R.string.widget_companion_behavior,
                new String[]{"smart", "morning", "evening", "before_sleep"}, new int[]{R.string.widget_companion_smart,R.string.widget_morning,R.string.widget_evening,R.string.widget_sleep},prefs.getString("companion-mode-"+id,"smart"),0);
        for (Section item : sections) update(item);
        LinearLayout actions = new LinearLayout(this);
        actions.setTag("widget-settings-actions");
        actions.setOrientation(LinearLayout.HORIZONTAL);
        actions.setPadding(dp(16), dp(8), dp(16), dp(12));
        Button cancel = WidgetActivityLayout.button(this, localized.getString(R.string.widget_cancel), palette, false);
        Button apply = WidgetActivityLayout.button(this, localized.getString(R.string.widget_apply), palette, true);
        cancel.setBackgroundTintList(null); cancel.setBackgroundResource(palette.tileDrawable);
        String mode = WidgetAppearance.mode(this, id);
        apply.setBackgroundTintList(null);
        apply.setBackgroundResource(WidgetActivityLayout.themed(mode, R.drawable.widget_action_light, R.drawable.widget_action_dark, R.drawable.widget_action_midnight));
        cancel.setHeight(dp(36)); apply.setHeight(dp(36));
        LinearLayout.LayoutParams secondary = new LinearLayout.LayoutParams(0, dp(36), 1);
        secondary.setMarginEnd(dp(8));
        actions.addView(cancel, secondary);
        actions.addView(apply, new LinearLayout.LayoutParams(0, dp(36), 1));
        cancel.setOnClickListener(view -> finish());
        apply.setOnClickListener(view -> {
            android.content.SharedPreferences.Editor edit = prefs.edit();
            for (Section item : sections) edit.putString(item.key + "-" + id, selected(item));
            edit.putBoolean("pin-configured-"+id,true);
            edit.apply();
            WidgetProvider.refreshAll(this);
            setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
            finish();
        });
        WidgetActivityLayout.show(this, root, actions);
    }

    private void section(LinearLayout root, String key, int title, String[] values, int[] labels, String saved, int hint) {
        Section item = new Section();
        item.key = key; item.title = localized.getString(title);
        item.header = WidgetActivityLayout.button(this, "", palette, false);
        item.header.setTag("section-" + key);
        item.header.setBackgroundTintList(null);
        item.header.setBackgroundResource(palette.tileDrawable);
        item.header.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
        item.header.setTextColor(palette.foreground); item.header.setTextSize(14);
        item.header.setHeight(dp(36)); item.header.setPadding(dp(12), 0, dp(12), 0);
        item.header.setCompoundDrawablePadding(dp(12));
        ViewCompat.setAccessibilityHeading(item.header, true);
        LinearLayout.LayoutParams headerLayout = new LinearLayout.LayoutParams(-1, dp(36));
        headerLayout.topMargin = dp(10);
        root.addView(item.header, headerLayout);
        item.summary=new TextView(this);
        item.summary.setTextSize(13);item.summary.setTextColor(palette.muted);
        item.summary.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        item.summary.setPadding(dp(12),dp(4),dp(12),dp(4));
        root.addView(item.summary,new LinearLayout.LayoutParams(-1,-2));
        item.details = new LinearLayout(this);
        item.details.setOrientation(LinearLayout.VERTICAL); item.details.setPadding(dp(12), dp(4), dp(12), dp(6));
        item.group = new RadioGroup(this); item.group.setTag(key);
        String chosen = draft == null ? saved : draft.getString("draft-" + key, saved);
        for (int i = 0; i < values.length; i++) {
            RadioButton option = new RadioButton(this);
            option.setId(View.generateViewId()); option.setTag(values[i]);
            option.setText(WidgetNumerals.text(localized.getString(labels[i]),localized.getResources().getConfiguration().getLocales().get(0).getLanguage())); option.setTextSize(14); option.setTextColor(palette.foreground);
            WidgetActivityLayout.compact(option);
            option.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
            option.setTextAlignment(View.TEXT_ALIGNMENT_VIEW_START);
            option.setPaddingRelative(dp(6), 0, dp(8), 0);
            option.setButtonTintList(new android.content.res.ColorStateList(
                    new int[][]{new int[]{android.R.attr.state_checked}, new int[0]}, new int[]{palette.primary, palette.muted}));
            item.group.addView(option,new RadioGroup.LayoutParams(-1,dp(36)));
            if (values[i].equals(chosen)) item.group.check(option.getId());
        }
        if (item.group.getCheckedRadioButtonId() == -1) item.group.check(item.group.getChildAt(0).getId());
        item.details.addView(item.group);
        if (hint != 0) text(item.details, localized.getString(hint), 13, true, false);
        root.addView(item.details); sections.add(item);
        item.group.setOnCheckedChangeListener((group, checked) -> update(item));
        item.header.setOnClickListener(view -> {
            expandedKey = key.equals(expandedKey) ? "" : key;
            for (Section section : sections) update(section);
        });
    }

    private String selected(Section item) { return (String) ((RadioButton) item.group.findViewById(item.group.getCheckedRadioButtonId())).getTag(); }

    private void update(Section item) {
        RadioButton choice = item.group.findViewById(item.group.getCheckedRadioButtonId());
        item.header.setText(item.title);
        item.summary.setText(localized.getString(R.string.widget_selected_option,choice.getText()));
        item.header.setContentDescription(item.title+", "+choice.getText());
        boolean expanded = item.key.equals(expandedKey);
        item.details.setVisibility(expanded ? View.VISIBLE : View.GONE);
        android.graphics.drawable.Drawable icon = getDrawable(expanded ? R.drawable.widget_icon_collapse : R.drawable.widget_icon_expand).mutate();
        icon.setTint(expanded ? palette.primary : palette.muted); icon.setBounds(0, 0, dp(20), dp(20));
        item.header.setCompoundDrawablesRelative(null, null, icon, null);
        ViewCompat.setStateDescription(item.header, localized.getString(expanded ? R.string.widget_expanded : R.string.widget_collapsed));
    }

    private void text(LinearLayout root, String value, int size, boolean muted, boolean heading) {
        TextView text = new TextView(this);
        text.setText(value); text.setTextSize(size); text.setTextColor(muted ? palette.muted : palette.foreground);
        text.setPadding(0, dp(4), 0, dp(6));
        if (heading) { text.setTypeface(null, android.graphics.Typeface.BOLD); ViewCompat.setAccessibilityHeading(text, true); }
        root.addView(text, new LinearLayout.LayoutParams(-1, -2));
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        for (Section item : sections) state.putString("draft-" + item.key, selected(item));
        state.putString("expanded", expandedKey);
        super.onSaveInstanceState(state);
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && palette != null) {
            androidx.core.view.WindowInsetsControllerCompat bars = androidx.core.view.WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
            bars.setAppearanceLightStatusBars(!palette.dark);
            bars.setAppearanceLightNavigationBars(!palette.dark);
        }
    }

    private int dp(int value) { return WidgetActivityLayout.dp(this, value); }
    private static final class Section { String key, title; Button header; TextView summary; RadioGroup group; LinearLayout details; }
}
