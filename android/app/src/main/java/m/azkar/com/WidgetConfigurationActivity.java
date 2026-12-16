package m.azkar.com;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/** Per-instance live configurator. Only Apply persists preferences. */
public class WidgetConfigurationActivity extends Activity {
    private static final String[] PREF_KEYS = {
            "font-size", "font-type", "density", "theme", "material", "calendar",
            "clock", "location", "artwork", "counter-style", "companion-mode"
    };
    private final LinkedHashMap<String, String> draft = new LinkedHashMap<>();
    private final ArrayList<OptionGroup> groups = new ArrayList<>();
    private Context localized;
    private String language = "ar";
    private WidgetAppearance.Palette palette;
    private int widgetId;
    private int family;
    private boolean stageBackdropDark = true;
    private LinearLayout stageFrame;
    private TextView previewLabel;
    private Button backdropToggle;
    private FrameLayout previewSlot;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        setResult(RESULT_CANCELED);
        widgetId = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(widgetId);
        if (info == null || !getPackageName().equals(info.provider.getPackageName())) { finish(); return; }
        family = 0;
        for (int i = 0; i < WidgetProvider.PROVIDERS.length; i++) {
            if (WidgetProvider.PROVIDERS[i].getName().equals(info.provider.getClassName())) { family = i; break; }
        }
        boolean countdown = PrayerCountdownWidget.class.getName().equals(info.provider.getClassName());
        boolean prayerCard = PrayerWidget.class.getName().equals(info.provider.getClassName());
        boolean prayers = countdown || prayerCard || PrayerRailWidget.class.getName().equals(info.provider.getClassName());
        language = WidgetPlanStore.read(this).optString("language", getResources().getConfiguration().getLocales().get(0).getLanguage());
        localized = WidgetAppearance.localized(this, language);
        palette = WidgetAppearance.palette(this, widgetId);
        stageBackdropDark = state == null ? palette.dark : state.getBoolean("stageBackdropDark", palette.dark);
        SharedPreferences prefs = getSharedPreferences("azkar_widget_instances", 0);

        initDraft(state, "font-size", WidgetAppearance.fontSizePref(this, widgetId));
        initDraft(state, "font-type", WidgetAppearance.fontTypePref(this, widgetId));
        initDraft(state, "density", prefs.getString("density-" + widgetId, "fill"));
        initDraft(state, "theme", prefs.getString("theme-" + widgetId, "app"));
        initDraft(state, "material", prefs.getString("material-" + widgetId, "app"));
        if (prayers) {
            initDraft(state, "calendar", "hijri".equals(prefs.getString("calendar-" + widgetId, "gregorian")) ? "hijri" : "gregorian");
            initDraft(state, "clock", prefs.getString("clock-" + widgetId, "app"));
            initDraft(state, "location", prefs.getString("location-" + widgetId, "show"));
            initDraft(state, "artwork", prefs.getString("artwork-" + widgetId, "hide"));
        } else if (QuranWidget.class.getName().equals(info.provider.getClassName())
                || DailyCompanionWidget.class.getName().equals(info.provider.getClassName())
                || AfterPrayerWidget.class.getName().equals(info.provider.getClassName())) {
            initDraft(state, "artwork", prefs.getString("artwork-" + widgetId, "show"));
        }
        if (TasbihWidget.class.getName().equals(info.provider.getClassName())) {
            initDraft(state, "counter-style", prefs.getString("counter-style-" + widgetId, "app"));
        }
        if (DailyCompanionWidget.class.getName().equals(info.provider.getClassName())) {
            initDraft(state, "companion-mode", prefs.getString("companion-mode-" + widgetId, "smart"));
        }

        LinearLayout shell = new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setBackgroundColor(palette.surface);
        shell.setLayoutDirection(language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);

        // Top compact header + live preview stage (pinned above scroll area)
        LinearLayout topBand = new LinearLayout(this);
        topBand.setOrientation(LinearLayout.VERTICAL);
        topBand.setPadding(dp(16), dp(10), dp(16), dp(8));

        LinearLayout headerRow = new LinearLayout(this);
        headerRow.setOrientation(LinearLayout.HORIZONTAL);
        headerRow.setGravity(Gravity.CENTER_VERTICAL);
        headerRow.setBaselineAligned(false);

        TextView heading = new TextView(this);
        heading.setText(localized.getString(R.string.widget_configure));
        heading.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
        heading.setTypeface(null, android.graphics.Typeface.BOLD);
        heading.setTextColor(palette.foreground);
        ViewCompat.setAccessibilityHeading(heading, true);
        headerRow.addView(heading, new LinearLayout.LayoutParams(0, -2, 1));

        Button reset = new Button(this);
        reset.setText(localized.getString(R.string.widget_reset));
        reset.setAllCaps(false);
        reset.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        WidgetActivityLayout.compact(reset);
        reset.setPadding(dp(12), 0, dp(12), 0);
        reset.setStateListAnimator(null);
        reset.setElevation(0);
        reset.setBackground(WidgetActivityLayout.optionBackground(this, palette, false));
        reset.setTextColor(palette.primary);
        reset.setOnClickListener(v -> {
            draft.put("font-size", "system");
            draft.put("font-type", "system");
            draft.put("density", "fill");
            draft.put("theme", "app");
            draft.put("material", "app");
            if (draft.containsKey("calendar")) draft.put("calendar", "gregorian");
            if (draft.containsKey("clock")) draft.put("clock", "app");
            if (draft.containsKey("location")) draft.put("location", "show");
            if (draft.containsKey("artwork")) draft.put("artwork", prayers ? "hide" : "show");
            if (draft.containsKey("counter-style")) draft.put("counter-style", "app");
            if (draft.containsKey("companion-mode")) draft.put("companion-mode", "smart");
            refreshChips();
            renderLivePreview();
        });
        headerRow.addView(reset, new LinearLayout.LayoutParams(-2, -2));
        topBand.addView(headerRow);

        TextView hintView = new TextView(this);
        hintView.setText(localized.getString(R.string.widget_configure_hint));
        hintView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        hintView.setTextColor(palette.muted);
        hintView.setPadding(0, dp(2), 0, dp(8));
        topBand.addView(hintView);

        stageFrame = new LinearLayout(this);
        stageFrame.setOrientation(LinearLayout.VERTICAL);
        stageFrame.setPadding(dp(10), dp(8), dp(10), dp(10));

        LinearLayout previewHeader = new LinearLayout(this);
        previewHeader.setOrientation(LinearLayout.HORIZONTAL);
        previewHeader.setGravity(Gravity.CENTER_VERTICAL);
        previewHeader.setPadding(dp(4), 0, dp(4), dp(6));

        previewLabel = new TextView(this);
        previewLabel.setText(localized.getString(R.string.widget_group_preview));
        previewLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
        previewHeader.addView(previewLabel, new LinearLayout.LayoutParams(0, -2, 1));

        backdropToggle = new Button(this);
        backdropToggle.setAllCaps(false);
        backdropToggle.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
        WidgetActivityLayout.compact(backdropToggle);
        backdropToggle.setPadding(dp(10), 0, dp(10), 0);
        backdropToggle.setStateListAnimator(null);
        backdropToggle.setElevation(0);
        backdropToggle.setOnClickListener(v -> {
            stageBackdropDark = !stageBackdropDark;
            applyBackdropStyle();
        });
        previewHeader.addView(backdropToggle, new LinearLayout.LayoutParams(-2, -2));
        stageFrame.addView(previewHeader);
        applyBackdropStyle();

        previewSlot = new FrameLayout(this);
        previewSlot.setForegroundGravity(Gravity.CENTER);
        stageFrame.addView(previewSlot, new LinearLayout.LayoutParams(-1, -2));
        topBand.addView(stageFrame);
        shell.addView(topBand, new LinearLayout.LayoutParams(-1, -2));

        // Scrollable categorized option cards
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(dp(16), dp(4), dp(16), dp(16));

        LinearLayout sizeCard = groupCard(body, R.string.widget_group_text_size);
        addSetting(sizeCard, "font-size", R.string.widget_font_size,
                new String[]{"system", "compact", "standard", "large", "xlarge"},
                new int[]{R.string.widget_font_follow_system, R.string.widget_font_compact, R.string.widget_font_standard, R.string.widget_font_large, R.string.widget_font_xlarge},
                3, 0);
        addSetting(sizeCard, "font-type", R.string.widget_font_type,
                new String[]{"system", "classic", "condensed", "mono"},
                new int[]{R.string.widget_font_type_system, R.string.widget_font_type_classic, R.string.widget_font_type_condensed, R.string.widget_font_type_mono},
                2, 0);
        addSetting(sizeCard, "density", R.string.widget_spacing,
                new String[]{"fill", "compact"},
                new int[]{R.string.widget_fill, R.string.widget_compact},
                2, 0);

        LinearLayout appearanceCard = groupCard(body, R.string.widget_group_appearance);
        if (android.os.Build.VERSION.SDK_INT >= 31) {
            addSetting(appearanceCard, "theme", R.string.widget_theme,
                    new String[]{"app", "system", "dynamic", "light", "dark", "midnight"},
                    new int[]{R.string.widget_follow_app, R.string.widget_system, R.string.widget_dynamic, R.string.widget_light, R.string.widget_dark, R.string.widget_midnight},
                    3, 0);
        } else {
            addSetting(appearanceCard, "theme", R.string.widget_theme,
                    new String[]{"app", "system", "light", "dark", "midnight"},
                    new int[]{R.string.widget_follow_app, R.string.widget_system, R.string.widget_light, R.string.widget_dark, R.string.widget_midnight},
                    3, 0);
        }
        addSetting(appearanceCard, "material", R.string.widget_material,
                new String[]{"app", "solid", "glass"},
                new int[]{R.string.widget_follow_app, R.string.widget_solid, R.string.widget_glass},
                3, 0);

        if (prayers || draft.containsKey("artwork") || draft.containsKey("counter-style") || draft.containsKey("companion-mode")) {
            LinearLayout displayCard = groupCard(body, R.string.widget_group_display);
            if (prayers) {
                addSetting(displayCard, "clock", R.string.widget_clock,
                        new String[]{"app", "12", "24"},
                        new int[]{R.string.widget_follow_app, R.string.widget_clock_12, R.string.widget_clock_24},
                        3, 0);
                addSetting(displayCard, "calendar", R.string.widget_date_display,
                        new String[]{"gregorian", "hijri"},
                        new int[]{R.string.widget_gregorian, R.string.widget_hijri},
                        2, R.string.widget_hijri_hint);
                addSetting(displayCard, "location", R.string.widget_location_visibility,
                        new String[]{"show", "hide"},
                        new int[]{R.string.widget_show, R.string.widget_hide},
                        2, 0);
                addSetting(displayCard, "artwork", R.string.widget_artwork,
                        new String[]{"hide", "show"},
                        new int[]{R.string.widget_minimal, R.string.widget_with_artwork},
                        2, R.string.widget_artwork_hint);
            } else if (draft.containsKey("artwork")) {
                addSetting(displayCard, "artwork", R.string.widget_artwork,
                        new String[]{"hide", "show"},
                        new int[]{R.string.widget_minimal, R.string.widget_with_artwork},
                        2, R.string.widget_artwork_hint);
            }
            if (draft.containsKey("counter-style")) {
                addSetting(displayCard, "counter-style", R.string.widget_counter_style,
                        new String[]{"app", "minimal", "beads", "landscape"},
                        new int[]{R.string.widget_follow_app, R.string.widget_counter_simple, R.string.widget_counter_beads, R.string.widget_counter_natural},
                        2, 0);
            }
            if (draft.containsKey("companion-mode")) {
                addSetting(displayCard, "companion-mode", R.string.widget_companion_behavior,
                        new String[]{"smart", "morning", "evening", "before_sleep"},
                        new int[]{R.string.widget_companion_smart, R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep},
                        2, 0);
            }
        }

        scroll.addView(body);
        shell.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));

        // Sticky bottom Cancel / Apply bar
        LinearLayout actions = new LinearLayout(this);
        actions.setTag("widget-settings-actions");
        actions.setOrientation(LinearLayout.HORIZONTAL);
        actions.setPadding(dp(16), dp(8), dp(16), dp(12));
        Button cancel = WidgetActivityLayout.button(this, localized.getString(R.string.widget_cancel), palette, false);
        Button apply = WidgetActivityLayout.button(this, localized.getString(R.string.widget_apply), palette, true);
        cancel.setBackgroundTintList(null);
        cancel.setBackgroundResource(palette.tileDrawable);
        String mode = WidgetAppearance.mode(this, widgetId);
        apply.setBackgroundTintList(null);
        apply.setBackgroundResource(WidgetActivityLayout.themed(mode, R.drawable.widget_action_light, R.drawable.widget_action_dark, R.drawable.widget_action_midnight));
        LinearLayout.LayoutParams secondary = new LinearLayout.LayoutParams(0, dp(36), 1);
        secondary.setMarginEnd(dp(10));
        actions.addView(cancel, secondary);
        actions.addView(apply, new LinearLayout.LayoutParams(0, dp(36), 1));
        cancel.setOnClickListener(view -> finish());
        apply.setOnClickListener(view -> {
            SharedPreferences.Editor edit = prefs.edit();
            for (Map.Entry<String, String> entry : draft.entrySet()) {
                edit.putString(entry.getKey() + "-" + widgetId, entry.getValue());
            }
            edit.putBoolean("pin-configured-" + widgetId, true);
            edit.apply();
            WidgetProvider.refreshAll(this);
            setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId));
            finish();
        });
        shell.addView(actions, new LinearLayout.LayoutParams(-1, -2));

        getWindow().setBackgroundDrawable(new ColorDrawable(palette.surface));
        getWindow().setStatusBarColor(palette.surface);
        getWindow().setNavigationBarColor(palette.surface);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(!palette.dark);
        bars.setAppearanceLightNavigationBars(!palette.dark);
        ViewCompat.setOnApplyWindowInsetsListener(shell, (view, insets) -> {
            androidx.core.graphics.Insets safe = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        setContentView(shell);
        ViewCompat.requestApplyInsets(shell);
        refreshChips();
        renderLivePreview();
    }

    private void initDraft(Bundle state, String key, String fallback) {
        String value = state == null ? fallback : state.getString("draft-" + key, fallback);
        draft.put(key, value);
    }

    private LinearLayout groupCard(LinearLayout parent, int titleRes) {
        TextView title = new TextView(this);
        title.setText(localized.getString(titleRes));
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        title.setTypeface(null, android.graphics.Typeface.BOLD);
        title.setTextColor(palette.primary);
        title.setPadding(dp(4), dp(10), dp(4), dp(6));
        ViewCompat.setAccessibilityHeading(title, true);
        parent.addView(title);

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(12), dp(10), dp(12), dp(6));
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(16));
        bg.setColor(palette.tile);
        bg.setStroke(dp(1), palette.border);
        card.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.bottomMargin = dp(8);
        parent.addView(card, lp);
        return card;
    }

    private void addSetting(LinearLayout card, String key, int titleRes, String[] vals, int[] labelRes, int columns, int hintRes) {
        OptionGroup group = new OptionGroup();
        group.key = key;
        LinearLayout setting = new LinearLayout(this);
        setting.setOrientation(LinearLayout.VERTICAL);
        setting.setTag("widget-setting-" + key);
        card.addView(setting);
        TextView label = new TextView(this);
        label.setText(localized.getString(titleRes));
        label.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
        label.setTypeface(null, android.graphics.Typeface.BOLD);
        label.setTextColor(palette.foreground);
        label.setPadding(dp(2), dp(6), dp(2), dp(6));
        ViewCompat.setAccessibilityHeading(label, true);
        setting.addView(label);

        LinearLayout row = null;
        for (int i = 0; i < vals.length; i++) {
            if (i % columns == 0) {
                row = new LinearLayout(this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setBaselineAligned(false);
                LinearLayout.LayoutParams rowLp = new LinearLayout.LayoutParams(-1, -2);
                rowLp.bottomMargin = dp(6);
                setting.addView(row, rowLp);
            }
            Button chip = new Button(this);
            chip.setTag(vals[i]);
            String text = WidgetNumerals.text(localized.getString(labelRes[i]), language);
            chip.setText(text);
            chip.setAllCaps(false);
            chip.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
            WidgetActivityLayout.compact(chip);
            chip.setPadding(dp(6), 0, dp(6), 0);
            chip.setStateListAnimator(null);
            chip.setElevation(0);
            chip.setOnClickListener(v -> {
                draft.put(key, (String) v.getTag());
                refreshChips();
                renderLivePreview();
            });
            LinearLayout.LayoutParams chipLp = new LinearLayout.LayoutParams(0, -1, 1);
            if ((i % columns) < columns - 1 && i < vals.length - 1) chipLp.setMarginEnd(dp(6));
            row.addView(chip, chipLp);
            group.chips.add(chip);
        }
        if (hintRes != 0) {
            TextView hint = new TextView(this);
            hint.setText(localized.getString(hintRes));
            hint.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
            hint.setTextColor(palette.muted);
            hint.setPadding(dp(2), 0, dp(2), dp(6));
            setting.addView(hint);
        }
        groups.add(group);
    }

    private void refreshChips() {
        for (OptionGroup group : groups) {
            String active = draft.get(group.key);
            for (Button chip : group.chips) {
                boolean selected = chip.getTag().equals(active);
                chip.setBackground(WidgetActivityLayout.optionBackground(this, palette, selected));
                chip.setTextColor(selected ? palette.onPrimary : palette.foreground);
                chip.setTypeface(null, selected ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
                chip.setSelected(selected);
                ViewCompat.setStateDescription(chip, selected ? localized.getString(R.string.widget_selected_option, chip.getText()) : null);
            }
        }
    }

    private void renderLivePreview() {
        if (previewSlot == null) return;
        previewSlot.removeAllViews();
        int screenWidthDp = Math.max(240, (int) (getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density));
        int maxStageWidthDp = Math.max(180, screenWidthDp - 56);
        Bundle hostOptions = AppWidgetManager.getInstance(this).getAppWidgetOptions(widgetId);
        int optW = WidgetActivityLayout.widthDp(this, hostOptions, 0);
        int optH = WidgetActivityLayout.heightDp(this, hostOptions, 0);
        int defaultW = (family == 0 || family == 1 || family == 4 || family == 5) ? maxStageWidthDp : 200;
        int defaultH = family == 5 ? 92 : (family == 4 ? 200 : 185);
        int previewW = optW > 40 ? Math.min(optW, maxStageWidthDp) : Math.min(defaultW, maxStageWidthDp);
        int previewH = optH > 40 ? Math.min(Math.max(optH, 86), 235) : defaultH;
        Bundle previewOptions = new Bundle();
        previewOptions.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, previewW);
        previewOptions.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, previewH);

        SharedPreferences prefs = getSharedPreferences("azkar_widget_instances", 0);
        int previewId = -20000 - Math.abs(widgetId);
        SharedPreferences.Editor set = prefs.edit();
        for (Map.Entry<String, String> entry : draft.entrySet()) {
            set.putString(entry.getKey() + "-" + previewId, entry.getValue());
        }
        set.apply();
        try {
            View rendered = WidgetRenderer.render(this, family, previewId, previewOptions, System.currentTimeMillis()).apply(this, previewSlot);
            disableTree(rendered);
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(dp(previewW), dp(previewH));
            lp.gravity = Gravity.CENTER;
            previewSlot.addView(rendered, lp);
        } catch (RuntimeException unavailable) {
            android.util.Log.w("WidgetConfiguration", "Live preview render failed", unavailable);
            TextView fallback = new TextView(this);
            fallback.setText(localized.getString(R.string.widget_refresh));
            fallback.setTextColor(palette.muted);
            fallback.setGravity(Gravity.CENTER);
            previewSlot.addView(fallback);
        } finally {
            SharedPreferences.Editor clear = prefs.edit();
            for (String key : PREF_KEYS) clear.remove(key + "-" + previewId);
            clear.apply();
        }
    }

    private void applyBackdropStyle() {
        GradientDrawable backdrop = new GradientDrawable();
        backdrop.setCornerRadius(dp(16));
        backdrop.setColor(stageBackdropDark ? 0xFF1A2233 : 0xFFE6DFD3);
        backdrop.setStroke(dp(1), palette.border);
        stageFrame.setBackground(backdrop);
        previewLabel.setTextColor(stageBackdropDark ? 0xFFCBD5E1 : 0xFF334155);
        backdropToggle.setText(localized.getString(stageBackdropDark ? R.string.widget_preview_backdrop_light : R.string.widget_preview_backdrop_dark));
        backdropToggle.setBackground(WidgetActivityLayout.optionBackground(this, palette, false));
        backdropToggle.setTextColor(palette.foreground);
    }

    private static void disableTree(View view) {
        view.setEnabled(false);
        view.setFocusable(false);
        view.setClickable(false);
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) disableTree(group.getChildAt(i));
        }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        state.putBoolean("stageBackdropDark", stageBackdropDark);
        for (Map.Entry<String, String> entry : draft.entrySet()) {
            state.putString("draft-" + entry.getKey(), entry.getValue());
        }
        super.onSaveInstanceState(state);
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && palette != null) {
            WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
            bars.setAppearanceLightStatusBars(!palette.dark);
            bars.setAppearanceLightNavigationBars(!palette.dark);
        }
    }

    private int dp(int value) { return WidgetActivityLayout.dp(this, value); }
    private static final class OptionGroup { String key; final ArrayList<Button> chips = new ArrayList<>(); }
}
