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

/** Per-instance live configurator with compact live stage and non-scrolling tabs. */
public class WidgetConfigurationActivity extends Activity {
    private static final String[] PREF_KEYS = {
            "font-size", "font-type", "font-renderer", "density", "theme", "material", "calendar",
            "clock", "location", "artwork", "morning-strip", "counter-style", "companion-mode"
    };
    private final LinkedHashMap<String, String> draft = new LinkedHashMap<>();
    private final ArrayList<OptionGroup> groups = new ArrayList<>();
    private final LinkedHashMap<String, TextView> sizeHints = new LinkedHashMap<>();
    private final LinkedHashMap<String, Button> tabButtons = new LinkedHashMap<>();
    private final LinkedHashMap<String, View> tabPanels = new LinkedHashMap<>();
    private Context localized;
    private String language = "ar";
    private WidgetAppearance.Palette palette;
    private int widgetId;
    private int family;
    private boolean stageBackdropDark = true;
    private String activeTab = "style";
    private LinearLayout stageFrame;
    private TextView previewLabel;
    private Button backdropToggle;
    private FrameLayout previewSlot;
    private ScrollView scroll;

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
        boolean prayerRail = PrayerRailWidget.class.getName().equals(info.provider.getClassName());
        boolean prayers = countdown || prayerCard || prayerRail || NextPrayerWidget.class.getName().equals(info.provider.getClassName()) || PrayerTimetableWidget.class.getName().equals(info.provider.getClassName());
        language = WidgetPlanStore.read(this).optString("language", getResources().getConfiguration().getLocales().get(0).getLanguage());
        localized = WidgetAppearance.localized(this, language);
        palette = WidgetAppearance.palette(this, widgetId);
        stageBackdropDark = state == null ? palette.dark : state.getBoolean("stageBackdropDark", palette.dark);
        activeTab = state == null ? "style" : state.getString("activeTab", "style");
        SharedPreferences prefs = getSharedPreferences("azkar_widget_instances", 0);

        initDraft(state, "font-size", WidgetAppearance.fontSizePref(this, widgetId));
        initDraft(state, "font-type", WidgetAppearance.fontTypePref(this, widgetId));
        initDraft(state, "font-renderer", prefs.getString("font-renderer-" + widgetId, "live"));
        initDraft(state, "density", prefs.getString("density-" + widgetId, "fill"));
        initDraft(state, "theme", prefs.getString("theme-" + widgetId, "app"));
        initDraft(state, "material", prefs.getString("material-" + widgetId, "app"));
        if (prayers) {
            initDraft(state, "calendar", "hijri".equals(prefs.getString("calendar-" + widgetId, "gregorian")) ? "hijri" : "gregorian");
            initDraft(state, "clock", prefs.getString("clock-" + widgetId, "app"));
            initDraft(state, "location", prefs.getString("location-" + widgetId, "show"));
            if (!prayerRail) initDraft(state, "artwork", prefs.getString("artwork-" + widgetId, "hide"));
            if (prayerCard || prayerRail) initDraft(state, "morning-strip", prefs.getString("morning-strip-" + widgetId, "auto"));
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

        boolean hasDetails = prayers || draft.containsKey("counter-style") || draft.containsKey("companion-mode");
        if (!hasDetails && "details".equals(activeTab)) activeTab = "style";

        LinearLayout shell = new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setBackgroundColor(palette.surface);
        shell.setLayoutDirection(language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);

        // Compact header + proportional live preview stage
        LinearLayout topBand = new LinearLayout(this);
        topBand.setOrientation(LinearLayout.VERTICAL);
        topBand.setPadding(dp(16), dp(8), dp(16), dp(6));

        LinearLayout headerRow = new LinearLayout(this);
        headerRow.setOrientation(LinearLayout.HORIZONTAL);
        headerRow.setGravity(Gravity.CENTER_VERTICAL);
        headerRow.setBaselineAligned(false);
        headerRow.setPadding(0, 0, 0, dp(6));

        TextView heading = new TextView(this);
        heading.setText(localized.getString(R.string.widget_configure));
        heading.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18.5f);
        heading.setTypeface(null, android.graphics.Typeface.BOLD);
        heading.setTextColor(palette.foreground);
        ViewCompat.setAccessibilityHeading(heading, true);
        headerRow.addView(heading, new LinearLayout.LayoutParams(0, -2, 1));

        Button reset = new Button(this);
        reset.setText(localized.getString(R.string.widget_reset));
        reset.setAllCaps(false);
        reset.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        WidgetActivityLayout.compact(reset);
        reset.setPadding(dp(12), 0, dp(12), 0);
        reset.setStateListAnimator(null);
        reset.setElevation(0);
        reset.setBackground(WidgetActivityLayout.optionBackground(this, palette, false));
        reset.setTextColor(palette.primary);
        reset.setOnClickListener(v -> {
            draft.put("font-size", "system");
            draft.put("font-type", android.os.Build.VERSION.SDK_INT >= 28 ? "ibm" : "system");
            draft.put("font-renderer", "live");
            draft.put("density", "fill");
            draft.put("theme", "app");
            draft.put("material", "app");
            if (draft.containsKey("calendar")) draft.put("calendar", "gregorian");
            if (draft.containsKey("clock")) draft.put("clock", "app");
            if (draft.containsKey("location")) draft.put("location", "show");
            if (draft.containsKey("morning-strip")) draft.put("morning-strip", "auto");
            if (draft.containsKey("artwork")) draft.put("artwork", prayers ? "hide" : "show");
            if (draft.containsKey("counter-style")) draft.put("counter-style", "app");
            if (draft.containsKey("companion-mode")) draft.put("companion-mode", "smart");
            refreshChips();
            renderLivePreview();
        });
        headerRow.addView(reset, new LinearLayout.LayoutParams(-2, -2));
        topBand.addView(headerRow);

        stageFrame = new LinearLayout(this);
        stageFrame.setOrientation(LinearLayout.VERTICAL);
        stageFrame.setPadding(dp(10), dp(6), dp(10), dp(8));

        LinearLayout previewHeader = new LinearLayout(this);
        previewHeader.setOrientation(LinearLayout.HORIZONTAL);
        previewHeader.setGravity(Gravity.CENTER_VERTICAL);
        previewHeader.setPadding(dp(4), 0, dp(4), dp(4));

        previewLabel = new TextView(this);
        previewLabel.setText(localized.getString(R.string.widget_group_preview));
        previewLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        previewHeader.addView(previewLabel, new LinearLayout.LayoutParams(0, -2, 1));

        backdropToggle = new Button(this);
        backdropToggle.setAllCaps(false);
        backdropToggle.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        backdropToggle.setMinHeight(dp(44));
        backdropToggle.setMinimumHeight(dp(44));
        backdropToggle.setHeight(dp(44));
        backdropToggle.setIncludeFontPadding(false);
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
        previewSlot.setTag("widget-live-preview");
        previewSlot.setForegroundGravity(Gravity.CENTER);
        stageFrame.addView(previewSlot, new LinearLayout.LayoutParams(-1, -2));
        topBand.addView(stageFrame);

        // Fixed segmented tabs directly beneath preview
        LinearLayout tabBar = new LinearLayout(this);
        tabBar.setOrientation(LinearLayout.HORIZONTAL);
        tabBar.setBaselineAligned(false);
        tabBar.setTag("widget-settings-tabs");
        GradientDrawable tabBg = new GradientDrawable();
        tabBg.setCornerRadius(dp(14));
        tabBg.setColor(palette.tile);
        tabBg.setStroke(dp(1), palette.border);
        tabBar.setBackground(tabBg);
        tabBar.setPadding(dp(3), dp(3), dp(3), dp(3));
        LinearLayout.LayoutParams tabBarLp = new LinearLayout.LayoutParams(-1, -2);
        tabBarLp.topMargin = dp(8);
        addTabButton(tabBar, "style", R.string.widget_tab_style, true);
        addTabButton(tabBar, "text", R.string.widget_tab_text, hasDetails);
        if (hasDetails) addTabButton(tabBar, "details", R.string.widget_tab_details, false);
        topBand.addView(tabBar, tabBarLp);

        shell.addView(topBand, new LinearLayout.LayoutParams(-1, -2));

        // Clean per-tab body (scrolls only as a safety fallback at 200% font scale)
        scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(dp(16), dp(4), dp(16), dp(12));

        // Tab 0: Style (Theme, Surface, Optional Artwork)
        LinearLayout stylePanel = new LinearLayout(this);
        stylePanel.setOrientation(LinearLayout.VERTICAL);
        LinearLayout appearanceCard = groupCard(stylePanel, 0);
        if (draft.containsKey("morning-strip")) {
            addSetting(appearanceCard, "morning-strip", R.string.widget_morning_strip,
                    new String[]{"auto", "hide"},
                    new int[]{R.string.widget_morning_strip_auto, R.string.widget_hide},
                    2, R.string.widget_morning_strip_hint);
        }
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
        if (draft.containsKey("artwork")) {
            addSetting(appearanceCard, "artwork", R.string.widget_artwork,
                    new String[]{"hide", "show"},
                    new int[]{R.string.widget_minimal, R.string.widget_with_artwork},
                    2, R.string.widget_artwork_hint);
        }
        tabPanels.put("style", stylePanel);
        body.addView(stylePanel);

        // Tab 1: Text & Layout
        LinearLayout textPanel = new LinearLayout(this);
        textPanel.setOrientation(LinearLayout.VERTICAL);
        LinearLayout sizeCard = groupCard(textPanel, 0);
        addSetting(sizeCard, "font-size", R.string.widget_font_size,
                new String[]{"system", "compact", "standard", "large", "xlarge"},
                new int[]{R.string.widget_font_follow_system, R.string.widget_font_compact, R.string.widget_font_standard, R.string.widget_font_large, R.string.widget_font_xlarge},
                3, 0);
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            addSetting(sizeCard, "font-type", R.string.widget_font_type,
                    new String[]{"system", "ibm", "noto", "cairo", "classic"},
                    new int[]{R.string.widget_font_type_system, R.string.widget_font_type_ibm, R.string.widget_font_type_noto, R.string.widget_font_type_cairo, R.string.widget_font_type_classic},
                    2, 0);
        } else {
            addSetting(sizeCard, "font-type", R.string.widget_font_type,
                    new String[]{"system", "classic"},
                    new int[]{R.string.widget_font_type_system, R.string.widget_font_type_classic},
                    2, 0);
        }
        addSetting(sizeCard, "font-renderer", R.string.widget_font_renderer,
                new String[]{"live", "exact"},
                new int[]{R.string.widget_font_renderer_live, R.string.widget_font_renderer_exact}, 2, 0);
        addSetting(sizeCard, "density", R.string.widget_spacing,
                new String[]{"fill", "compact"},
                new int[]{R.string.widget_fill, R.string.widget_compact},
                2, 0);
        tabPanels.put("text", textPanel);
        body.addView(textPanel);

        // Tab 2: Family Details (only when applicable)
        if (hasDetails) {
            LinearLayout detailsPanel = new LinearLayout(this);
            detailsPanel.setOrientation(LinearLayout.VERTICAL);
            LinearLayout detailsCard = groupCard(detailsPanel, 0);
            if (prayers) {
                addSetting(detailsCard, "clock", R.string.widget_clock,
                        new String[]{"app", "12", "24"},
                        new int[]{R.string.widget_follow_app, R.string.widget_clock_12, R.string.widget_clock_24},
                        3, 0);
                addSetting(detailsCard, "calendar", R.string.widget_date_display,
                        new String[]{"gregorian", "hijri"},
                        new int[]{R.string.widget_gregorian, R.string.widget_hijri},
                        2, R.string.widget_hijri_hint);
                addSetting(detailsCard, "location", R.string.widget_location_visibility,
                        new String[]{"show", "hide"},
                        new int[]{R.string.widget_show, R.string.widget_hide},
                        2, 0);
            }
            if (draft.containsKey("counter-style")) {
                addSetting(detailsCard, "counter-style", R.string.widget_counter_style,
                        new String[]{"app", "minimal", "beads", "landscape"},
                        new int[]{R.string.widget_follow_app, R.string.widget_counter_simple, R.string.widget_counter_beads, R.string.widget_counter_natural},
                        2, 0);
            }
            if (draft.containsKey("companion-mode")) {
                addSetting(detailsCard, "companion-mode", R.string.widget_companion_behavior,
                        new String[]{"smart", "morning", "evening", "before_sleep"},
                        new int[]{R.string.widget_companion_smart, R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep},
                        2, 0);
            }
            tabPanels.put("details", detailsPanel);
            body.addView(detailsPanel);
        }

        scroll.addView(body);
        shell.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));

        // Sticky bottom Cancel / Apply bar (44dp accessible targets)
        LinearLayout actions = new LinearLayout(this);
        actions.setTag("widget-settings-actions");
        actions.setOrientation(LinearLayout.HORIZONTAL);
        actions.setPadding(dp(16), dp(8), dp(16), dp(12));
        Button cancel = WidgetActivityLayout.button(this, localized.getString(R.string.widget_cancel), palette, false);
        Button apply = WidgetActivityLayout.button(this, localized.getString(R.string.widget_apply), palette, true);
        for (Button action : new Button[]{cancel, apply}) {
            action.setHeight(dp(44));
            action.setMinimumHeight(dp(44));
            action.setMinHeight(dp(44));
            action.setMaxHeight(dp(56));
        }
        cancel.setBackgroundTintList(null);
        cancel.setBackgroundResource(palette.tileDrawable);
        String mode = WidgetAppearance.mode(this, widgetId);
        apply.setBackgroundTintList(null);
        apply.setBackgroundResource(WidgetActivityLayout.themed(mode, R.drawable.widget_action_light, R.drawable.widget_action_dark, R.drawable.widget_action_midnight));
        LinearLayout.LayoutParams secondary = new LinearLayout.LayoutParams(0, -2, 1);
        secondary.setMarginEnd(dp(10));
        actions.addView(cancel, secondary);
        actions.addView(apply, new LinearLayout.LayoutParams(0, -2, 1));
        cancel.setOnClickListener(view -> finish());
        apply.setOnClickListener(view -> {
            SharedPreferences.Editor edit = prefs.edit();
            for (Map.Entry<String, String> entry : draft.entrySet()) {
                edit.putString(entry.getKey() + "-" + widgetId, entry.getValue());
            }
            edit.putBoolean("pin-configured-" + widgetId, true);
            if (!edit.commit()) {
                android.widget.Toast.makeText(this, R.string.widget_apply_failed, android.widget.Toast.LENGTH_LONG).show();
                return;
            }
            try {
                WidgetProvider.refreshInstance(this, widgetId);
            } catch (RuntimeException failure) {
                android.util.Log.w("WidgetConfiguration", "Placed widget refresh failed", failure);
                android.widget.Toast.makeText(this, R.string.widget_apply_failed, android.widget.Toast.LENGTH_LONG).show();
                return;
            }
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
        selectTab(activeTab);
        refreshChips();
        renderLivePreview();
    }

    private void addTabButton(LinearLayout tabBar, String key, int labelRes, boolean hasMarginEnd) {
        Button tab = new Button(this);
        tab.setTag("widget-tab-" + key);
        tab.setText(localized.getString(labelRes));
        tab.setAllCaps(false);
        tab.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        WidgetActivityLayout.compact(tab);
        tab.setPadding(dp(8), 0, dp(8), 0);
        tab.setStateListAnimator(null);
        tab.setElevation(0);
        tab.setOnClickListener(v -> selectTab(key));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1);
        if (hasMarginEnd) lp.setMarginEnd(dp(4));
        tabBar.addView(tab, lp);
        tabButtons.put(key, tab);
    }

    private void selectTab(String key) {
        if (!tabPanels.containsKey(key)) key = "style";
        activeTab = key;
        for (Map.Entry<String, View> entry : tabPanels.entrySet()) {
            entry.getValue().setVisibility(entry.getKey().equals(key) ? View.VISIBLE : View.GONE);
        }
        for (Map.Entry<String, Button> entry : tabButtons.entrySet()) {
            boolean selected = entry.getKey().equals(key);
            Button tab = entry.getValue();
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dp(11));
            bg.setColor(selected ? palette.primary : android.graphics.Color.TRANSPARENT);
            tab.setBackground(bg);
            tab.setTextColor(selected ? palette.onPrimary : palette.muted);
            tab.setTypeface(null, selected ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
            tab.setSelected(selected);
            ViewCompat.setStateDescription(tab, selected ? localized.getString(R.string.widget_selected_option, tab.getText()) : null);
        }
        if (scroll != null) scroll.scrollTo(0, 0);
    }

    private void initDraft(Bundle state, String key, String fallback) {
        String value = state == null ? fallback : state.getString("draft-" + key, fallback);
        draft.put(key, value);
    }

    private LinearLayout groupCard(LinearLayout parent, int titleRes) {
        if (titleRes != 0) {
            TextView title = new TextView(this);
            title.setText(localized.getString(titleRes));
            title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
            title.setTypeface(null, android.graphics.Typeface.BOLD);
            title.setTextColor(palette.primary);
            title.setPadding(dp(4), dp(8), dp(4), dp(4));
            ViewCompat.setAccessibilityHeading(title, true);
            parent.addView(title);
        }

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(12), dp(8), dp(12), dp(6));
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
        label.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        label.setTypeface(null, android.graphics.Typeface.BOLD);
        label.setTextColor(palette.foreground);
        label.setPadding(dp(2), dp(4), dp(2), dp(5));
        ViewCompat.setAccessibilityHeading(label, true);
        setting.addView(label);

        LinearLayout row = null;
        for (int i = 0; i < vals.length; i++) {
            if (i % columns == 0) {
                row = new LinearLayout(this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setBaselineAligned(false);
                LinearLayout.LayoutParams rowLp = new LinearLayout.LayoutParams(-1, -2);
                rowLp.bottomMargin = dp(5);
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
            hint.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
            hint.setTextColor(palette.muted);
            hint.setPadding(dp(2), 0, dp(2), dp(4));
            setting.addView(hint);
        }
        if ("calendar".equals(key) || "location".equals(key) || "artwork".equals(key) || "morning-strip".equals(key)) {
            TextView sizeHint = new TextView(this);
            sizeHint.setTag("widget-setting-size-hint-" + key);
            sizeHint.setText(R.string.widget_setting_size_hint);
            sizeHint.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
            sizeHint.setTextColor(palette.muted);
            sizeHint.setPadding(dp(2), 0, dp(2), dp(4));
            sizeHint.setVisibility(View.GONE);
            setting.addView(sizeHint);
            sizeHints.put(key, sizeHint);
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
                int style = selected ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL;
                String font = (String) chip.getTag();
                if ("font-type".equals(group.key) && ("ibm".equals(font) || "noto".equals(font) || "cairo".equals(font))) {
                    android.graphics.Typeface face = WidgetFont.typeface(this, font);
                    chip.setTypeface(face, style);
                } else {
                    chip.setTypeface(null, style);
                }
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
        int previewW = optW > 40 ? optW : defaultW;
        int previewH = optH > 40 ? optH : defaultH;
        Bundle previewOptions = new Bundle(hostOptions);
        if (optW <= 40) {
            previewOptions.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, previewW);
            previewOptions.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, previewW);
        }
        if (optH <= 40) {
            previewOptions.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, previewH);
            previewOptions.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, previewH);
        }
        previewLabel.setText(localized.getString(R.string.widget_preview_actual_size, previewW, previewH));
        updateSizeHints(previewW, previewH);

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
            int maxStageHeightDp = 150;
            float fitScale = Math.min(1f, Math.min(maxStageWidthDp / (float) previewW, maxStageHeightDp / (float) previewH));
            if (fitScale < 1f) {
                FrameLayout scaler = new FrameLayout(this);
                scaler.setLayoutDirection(View.LAYOUT_DIRECTION_LTR);
                FrameLayout.LayoutParams innerLp = new FrameLayout.LayoutParams(dp(previewW), dp(previewH));
                innerLp.gravity = Gravity.TOP | Gravity.LEFT;
                rendered.setPivotX(0);
                rendered.setPivotY(0);
                rendered.setScaleX(fitScale);
                rendered.setScaleY(fitScale);
                scaler.addView(rendered, innerLp);
                FrameLayout.LayoutParams stageLp = new FrameLayout.LayoutParams(Math.round(dp(previewW) * fitScale), Math.round(dp(previewH) * fitScale));
                stageLp.gravity = Gravity.CENTER;
                previewSlot.addView(scaler, stageLp);
            } else {
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(dp(previewW), dp(previewH));
                lp.gravity = Gravity.CENTER;
                previewSlot.addView(rendered, lp);
            }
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

    private void updateSizeHints(int width, int height) {
        if (sizeHints.isEmpty()) return;
        float systemScale = Math.max(0.85f, getResources().getConfiguration().fontScale);
        float scale = WidgetAppearance.scaleForPref(draft.get("font-size"), systemScale);
        WidgetPrayerLayout.Size size = WidgetPrayerLayout.select(width, height, scale, family == 5);
        for (Map.Entry<String, TextView> entry : sizeHints.entrySet()) {
            String key = entry.getKey();
            boolean available = true;
            if (family == 0 || family == 5 || family == 6) {
                if ("calendar".equals(key) || "location".equals(key)) {
                    available = size == WidgetPrayerLayout.Size.OVERVIEW || size == WidgetPrayerLayout.Size.EXPANDED;
                } else if ("artwork".equals(key)) {
                    available = WidgetPrayerLayout.artwork(size, width, height, scale, true);
                } else if ("morning-strip".equals(key)) {
                    available = scale <= 1.45f && (size == WidgetPrayerLayout.Size.OVERVIEW
                            || (size == WidgetPrayerLayout.Size.STRIP && height >= 106));
                }
            } else if ("artwork".equals(key)) {
                available = width >= 260 && height >= 200 && scale <= 1.3f;
            }
            entry.getValue().setVisibility(available ? View.GONE : View.VISIBLE);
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
        state.putString("activeTab", activeTab);
        for (Map.Entry<String, String> entry : draft.entrySet()) {
            state.putString("draft-" + entry.getKey(), entry.getValue());
        }
        super.onSaveInstanceState(state);
    }

    private int dp(int value) { return WidgetActivityLayout.dp(this, value); }

    private static final class OptionGroup {
        String key;
        final ArrayList<Button> chips = new ArrayList<>();
    }
}
