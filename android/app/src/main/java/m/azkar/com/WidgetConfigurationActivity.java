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
import org.json.JSONArray;
import org.json.JSONObject;

/** Per-instance presentation drafts. Only Apply writes the preferences. */
public class WidgetConfigurationActivity extends Activity {
    private final ArrayList<Section> sections = new ArrayList<>();
    private Context localized;
    private WidgetAppearance.Palette palette;
    private Bundle draft;
    private String expandedKey;
    private LinearLayout preview;
    private TextView previewTitle;
    private TextView previewBody;
    private boolean prayerType;
    private String providerName;
    private int currentTypeTitle;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        setResult(RESULT_CANCELED);
        int id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(id);
        if (info == null || !getPackageName().equals(info.provider.getPackageName())) { finish(); return; }
        providerName = info.provider.getClassName();
        boolean prayers = PrayerWidget.class.getName().equals(info.provider.getClassName()) || PrayerRailWidget.class.getName().equals(info.provider.getClassName()) || NextPrayerWidget.class.getName().equals(info.provider.getClassName()) || PrayerCountdownWidget.class.getName().equals(info.provider.getClassName()) || PrayerTimetableWidget.class.getName().equals(info.provider.getClassName());
        prayerType = prayers;
        String language = WidgetPlanStore.read(this).optString("language", getResources().getConfiguration().getLocales().get(0).getLanguage());
        localized = WidgetAppearance.localized(this, language);
        palette = WidgetAppearance.palette(this, id);
        draft = state;
        expandedKey = state == null ? (prayers ? "calendar" : "theme") : state.getString("expanded", "");
        LinearLayout root = WidgetActivityLayout.root(this, language, palette);
        root.setPadding(dp(16), dp(12), dp(16), dp(12));
        text(root, localized.getString(R.string.widget_configure), 22, false, true);
        text(root, localized.getString(R.string.widget_configure_hint), 14, true, false);
        currentTypeTitle = widgetTypeTitle(providerName);
        text(root, localized.getString(currentTypeTitle), 18, false, true);
        addPreview(root, language);
        android.content.SharedPreferences prefs = getSharedPreferences("azkar_widget_instances", 0);
        boolean showsDate = PrayerWidget.class.getName().equals(info.provider.getClassName())
                || PrayerRailWidget.class.getName().equals(info.provider.getClassName())
                || PrayerTimetableWidget.class.getName().equals(info.provider.getClassName());
        if (showsDate) section(root, "calendar", R.string.widget_date_display,
                new String[]{"gregorian", "hijri"}, new int[]{R.string.widget_gregorian, R.string.widget_hijri},
                "hijri".equals(prefs.getString("calendar-" + id, "gregorian")) ? "hijri" : "gregorian", R.string.widget_hijri_hint);
        section(root, "theme", R.string.widget_theme,
                new String[]{"app", "system", "light", "dark", "midnight"},
                new int[]{R.string.widget_follow_app, R.string.widget_system, R.string.widget_light, R.string.widget_dark, R.string.widget_midnight},
                prefs.getString("theme-" + id, "app"), 0);
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.P) {
            section(root, "font", R.string.widget_font,
                    new String[]{"native", "ibm", "noto"},
                    new int[]{R.string.widget_font_native, R.string.widget_font_ibm, R.string.widget_font_noto},
                    WidgetFont.choice(this, id), R.string.widget_font_hint);
        }
        section(root, "material", R.string.widget_material, new String[]{"app", "solid", "glass"},
                new int[]{R.string.widget_follow_app, R.string.widget_solid, R.string.widget_glass}, prefs.getString("material-" + id, "app"), 0);
        boolean variableHeight = !prayers || PrayerWidget.class.getName().equals(info.provider.getClassName());
        if (variableHeight) section(root, "density", R.string.widget_spacing, new String[]{"compact", "fill"},
                new int[]{R.string.widget_compact, R.string.widget_fill}, prefs.getString("density-" + id, "compact"), 0);
        for (Section item : sections) update(item);
        updatePreview();
        LinearLayout actions = new LinearLayout(this);
        actions.setTag("widget-settings-actions");
        actions.setOrientation(LinearLayout.HORIZONTAL);
        actions.setPadding(dp(16), dp(8), dp(16), dp(12));
        Button cancel = WidgetActivityLayout.button(this, localized.getString(R.string.widget_cancel), palette, false);
        Button apply = WidgetActivityLayout.button(this, localized.getString(R.string.widget_apply), palette, true);
        cancel.setTypeface(widgetTypeface()); apply.setTypeface(widgetTypeface());
        cancel.setBackgroundTintList(null); cancel.setBackgroundResource(palette.tileDrawable);
        String mode = WidgetAppearance.mode(this, id);
        apply.setBackgroundTintList(null);
        apply.setBackgroundResource(mode.equals("light") ? R.drawable.widget_action_light : mode.equals("dark") ? R.drawable.widget_action_dark : R.drawable.widget_action_midnight);
        cancel.setMinHeight(dp(52)); apply.setMinHeight(dp(52));
        LinearLayout.LayoutParams secondary = new LinearLayout.LayoutParams(0, -2, 1);
        secondary.setMarginEnd(dp(8));
        actions.addView(cancel, secondary);
        actions.addView(apply, new LinearLayout.LayoutParams(0, -2, 1));
        cancel.setOnClickListener(view -> finish());
        apply.setOnClickListener(view -> {
            android.content.SharedPreferences.Editor edit = prefs.edit();
            for (Section item : sections) edit.putString(item.key + "-" + id, selected(item));
            if (!edit.commit()) {
                android.widget.Toast.makeText(this, localized.getString(R.string.widget_save_failed), android.widget.Toast.LENGTH_LONG).show();
                return;
            }
            if (!WidgetProvider.refreshOne(this, id)) {
                android.widget.Toast.makeText(this, localized.getString(R.string.widget_save_failed), android.widget.Toast.LENGTH_LONG).show();
                return;
            }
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
        item.header.setTextColor(palette.foreground); item.header.setTextSize(16);
        item.header.setTypeface(widgetTypeface());
        item.header.setMinHeight(dp(64)); item.header.setPadding(dp(14), dp(10), dp(14), dp(10));
        item.header.setCompoundDrawablePadding(dp(12));
        ViewCompat.setAccessibilityHeading(item.header, true);
        LinearLayout.LayoutParams headerLayout = new LinearLayout.LayoutParams(-1, -2);
        headerLayout.topMargin = dp(10);
        root.addView(item.header, headerLayout);
        item.details = new LinearLayout(this);
        item.details.setOrientation(LinearLayout.VERTICAL); item.details.setPadding(dp(10), dp(4), dp(10), dp(4));
        item.group = new RadioGroup(this); item.group.setTag(key);
        String chosen = draft == null ? saved : draft.getString("draft-" + key, saved);
        for (int i = 0; i < values.length; i++) {
            RadioButton option = new RadioButton(this);
            option.setId(View.generateViewId()); option.setTag(values[i]);
            option.setText(localized.getString(labels[i])); option.setTextSize(16); option.setTextColor(palette.foreground);
            option.setTypeface(widgetTypeface());
            option.setPadding(dp(4), dp(6), dp(4), dp(6)); option.setMinHeight(dp(48));
            option.setButtonTintList(new android.content.res.ColorStateList(
                    new int[][]{new int[]{android.R.attr.state_checked}, new int[0]}, new int[]{palette.primary, palette.muted}));
            item.group.addView(option);
            if (values[i].equals(chosen)) item.group.check(option.getId());
        }
        if (item.group.getCheckedRadioButtonId() == -1) item.group.check(item.group.getChildAt(0).getId());
        item.details.addView(item.group);
        if (hint != 0) text(item.details, localized.getString(hint), 13, true, false);
        root.addView(item.details); sections.add(item);
        item.group.setOnCheckedChangeListener((group, checked) -> { update(item); updatePreview(); });
        item.header.setOnClickListener(view -> {
            expandedKey = key.equals(expandedKey) ? "" : key;
            for (Section section : sections) update(section);
        });
    }

    private String selected(Section item) { return (String) ((RadioButton) item.group.findViewById(item.group.getCheckedRadioButtonId())).getTag(); }

    private int widgetTypeTitle(String provider) {
        if (NextPrayerWidget.class.getName().equals(provider)) return R.string.widget_next_prayer;
        if (PrayerCountdownWidget.class.getName().equals(provider)) return R.string.widget_prayer_countdown;
        if (PrayerRailWidget.class.getName().equals(provider)) return R.string.widget_prayer_rail;
        if (PrayerTimetableWidget.class.getName().equals(provider)) return R.string.widget_prayer_timetable;
        if (PrayerWidget.class.getName().equals(provider)) return R.string.widget_prayers;
        if (AzkarWidget.class.getName().equals(provider)) return R.string.widget_wirds;
        if (QuranWidget.class.getName().equals(provider)) return R.string.widget_quran;
        if (TasbihWidget.class.getName().equals(provider)) return R.string.widget_tasbih;
        return R.string.widget_hadith;
    }

    private void addPreview(LinearLayout root, String language) {
        text(root, localized.getString(R.string.widget_preview), 14, true, true);
        preview = new LinearLayout(this);
        preview.setOrientation(LinearLayout.VERTICAL);
        preview.setPadding(dp(18), dp(16), dp(18), dp(18));
        preview.setLayoutDirection("ar".equals(language) ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        previewTitle = new TextView(this);
        previewTitle.setTextSize(14);
        previewTitle.setTypeface(widgetTypeface());
        previewTitle.setText(localized.getString(prayerType ? R.string.widget_next_prayer : currentTypeTitle));
        preview.addView(previewTitle);
        previewBody = new TextView(this);
        previewBody.setTextSize(prayerType ? 24 : 18);
        previewBody.setTypeface(widgetTypeface(), android.graphics.Typeface.BOLD);
        previewBody.setMaxLines(2);
        previewBody.setEllipsize(android.text.TextUtils.TruncateAt.END);
        previewBody.setPadding(0, dp(8), 0, 0);
        previewBody.setText(previewText());
        preview.addView(previewBody);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
        params.topMargin = dp(6);
        params.bottomMargin = dp(12);
        root.addView(preview, params);
    }

    private String previewText() {
        JSONObject plan = WidgetPlanStore.read(this);
        if (!prayerType) {
            if (AzkarWidget.class.getName().equals(providerName)) return localized.getString(R.string.widget_morning)
                    + " · " + localized.getString(R.string.widget_evening)
                    + " · " + localized.getString(R.string.widget_sleep);
            if (QuranWidget.class.getName().equals(providerName)) return plan.optJSONObject("quran") == null
                    ? localized.getString(R.string.widget_refresh) : plan.optJSONObject("quran").optString("title", localized.getString(R.string.widget_refresh));
            if (TasbihWidget.class.getName().equals(providerName)) return plan.optJSONObject("counter") == null
                    ? localized.getString(R.string.widget_refresh) : plan.optJSONObject("counter").optString("count", localized.getString(R.string.widget_refresh));
            return localized.getString(R.string.widget_refresh);
        }
        JSONArray days = plan.optJSONArray("prayerDays");
        if (days != null) {
            long now = System.currentTimeMillis();
            JSONObject next = null;
            for (int d = 0; d < days.length(); d++) {
                JSONArray prayers = days.optJSONObject(d).optJSONArray("prayers");
                if (prayers == null) continue;
                for (int p = 0; p < prayers.length(); p++) {
                    JSONObject prayer = prayers.optJSONObject(p);
                    if (prayer == null || prayer.optLong("at") <= now) continue;
                    if (next == null || prayer.optLong("at") < next.optLong("at")) next = prayer;
                }
            }
            if (next != null) return next.optString("label") + "  " + next.optString("time");
        }
        return localized.getString(R.string.widget_prayer_refresh);
    }

    private void updatePreview() {
        if (preview == null) return;
        String theme = "app";
        String font = "native";
        for (Section item : sections) if ("theme".equals(item.key)) theme = selected(item);
        for (Section item : sections) if ("font".equals(item.key)) font = selected(item);
        previewTitle.setTypeface(WidgetFont.typeface(this, font));
        previewBody.setTypeface(WidgetFont.typeface(this, font), android.graphics.Typeface.BOLD);
        String mode = theme;
        if ("app".equals(mode)) mode = WidgetPlanStore.read(this).optString("theme", "midnight");
        if ("system".equals(mode)) mode = (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
                == android.content.res.Configuration.UI_MODE_NIGHT_YES ? "dark" : "light";
        WidgetAppearance.Palette sample = WidgetAppearance.palette(this, mode);
        android.graphics.drawable.GradientDrawable background = new android.graphics.drawable.GradientDrawable();
        background.setColor(sample.surface);
        background.setCornerRadius(dp(20));
        background.setStroke(dp(1), sample.border);
        preview.setBackground(background);
        previewTitle.setTextColor(sample.primary);
        previewBody.setTextColor(sample.foreground);
    }

    private void update(Section item) {
        RadioButton choice = item.group.findViewById(item.group.getCheckedRadioButtonId());
        android.text.SpannableString summary = new android.text.SpannableString(item.title + "\n" + choice.getText());
        summary.setSpan(new android.text.style.StyleSpan(android.graphics.Typeface.BOLD), 0, item.title.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        summary.setSpan(new android.text.style.RelativeSizeSpan(0.875f), item.title.length() + 1, summary.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        summary.setSpan(new android.text.style.ForegroundColorSpan(palette.muted), item.title.length() + 1, summary.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        item.header.setText(summary);
        boolean expanded = item.key.equals(expandedKey);
        item.details.setVisibility(expanded ? View.VISIBLE : View.GONE);
        android.graphics.drawable.Drawable icon = getDrawable(expanded ? R.drawable.widget_icon_collapse : R.drawable.widget_icon_expand).mutate();
        icon.setTint(palette.muted); icon.setBounds(0, 0, dp(20), dp(20));
        item.header.setCompoundDrawablesRelative(null, null, icon, null);
        ViewCompat.setStateDescription(item.header, localized.getString(expanded ? R.string.widget_expanded : R.string.widget_collapsed));
    }

    private void text(LinearLayout root, String value, int size, boolean muted, boolean heading) {
        TextView text = new TextView(this);
        text.setText(value); text.setTextSize(size); text.setTextColor(muted ? palette.muted : palette.foreground);
        text.setTypeface(widgetTypeface());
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
    private android.graphics.Typeface widgetTypeface() {
        return androidx.core.content.res.ResourcesCompat.getFont(this, R.font.ibm_plex_sans_arabic);
    }
    private static final class Section { String key, title; Button header; RadioGroup group; LinearLayout details; }
}
