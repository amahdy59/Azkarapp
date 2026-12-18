package m.azkar.com;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.UUID;

/** Categorized native widget gallery with interactive theme, size, and font previews. */
public class WidgetGalleryActivity extends Activity {
    private static final int[] TITLES = {
            R.string.widget_prayers, R.string.widget_wirds, R.string.widget_quran, R.string.widget_tasbih,
            R.string.widget_hadith, R.string.widget_prayer_rail, R.string.widget_prayer_countdown,
            R.string.widget_dhikr_now, R.string.widget_ayah, R.string.widget_companion, R.string.widget_after_prayer,
            R.string.widget_next_prayer, R.string.widget_prayer_timetable
    };
    private static final int[] DESCRIPTIONS = {
            R.string.widget_desc_prayers, R.string.widget_desc_azkar, R.string.widget_desc_quran, R.string.widget_desc_tasbih,
            R.string.widget_desc_hadith, R.string.widget_desc_prayer_rail, R.string.widget_desc_prayer_countdown,
            R.string.widget_desc_dhikr, R.string.widget_desc_ayah, R.string.widget_desc_dailycompanion, R.string.widget_desc_afterprayer,
            R.string.widget_desc_next_prayer, R.string.widget_desc_prayer_timetable
    };
    // 1 = Prayers, 2 = Quran & Adhkar, 3 = Tasbih & Daily
    private static final int[] CATEGORIES = {1, 2, 2, 3, 2, 1, 1, 2, 2, 3, 3, 1, 1};
    // Keep the legacy Ayah provider registered for already placed widgets, but retire it from new discovery.
    private static final int[] DISPLAY_ORDER = {5, 0, 11, 12, 1, 2, 3, 9, 4, 6, 7, 10};

    private String mode = "midnight";
    private int width = 300, height = 220;
    private String artwork = "show";
    private String fontSize = "standard";
    private String fontRenderer = "live";
    private String fontType = android.os.Build.VERSION.SDK_INT >= 28 ? "ibm" : "system";
    private int category = 0;
    private boolean showAll = false;
    private boolean previewOptionsExpanded = false;
    private int scrollOffset = 0;
    private boolean resetScroll = false;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        mode = saved == null ? WidgetPlanStore.read(this).optString("theme", "midnight") : saved.getString("theme", "midnight");
        if (saved != null) {
            width = saved.getInt("width", 300);
            height = saved.getInt("height", 220);
            artwork = saved.getString("artwork", "show");
            fontSize = saved.getString("fontSize", "standard");
            fontRenderer = saved.getString("fontRenderer", "live");
            fontType = saved.getString("fontType", android.os.Build.VERSION.SDK_INT >= 28 ? "ibm" : "system");
            category = saved.getInt("category", 0);
            showAll = saved.getBoolean("showAll", false);
            previewOptionsExpanded = saved.getBoolean("previewOptionsExpanded", false);
            scrollOffset = saved.getInt("scrollOffset", 0);
        }
        show();
    }

    @Override public void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putString("theme", mode);
        out.putInt("width", width);
        out.putInt("height", height);
        out.putString("artwork", artwork);
        out.putString("fontSize", fontSize);
        out.putString("fontRenderer", fontRenderer);
        out.putString("fontType", fontType);
        out.putInt("category", category);
        out.putBoolean("showAll", showAll);
        out.putBoolean("previewOptionsExpanded", previewOptionsExpanded);
        out.putInt("scrollOffset", scrollOffset);
    }

    private void show() {
        View content = findViewById(android.R.id.content);
        if (content instanceof android.view.ViewGroup && ((android.view.ViewGroup) content).getChildCount() > 0) {
            View first = ((android.view.ViewGroup) content).getChildAt(0);
            if (first instanceof ScrollView && !resetScroll) scrollOffset = first.getScrollY();
        }
        if (resetScroll) { scrollOffset = 0; resetScroll = false; }
        String language = WidgetPlanStore.read(this).optString("language", "ar");
        android.content.Context strings = WidgetAppearance.localized(this, language);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(this, mode);
        LinearLayout root = WidgetActivityLayout.root(this, language, palette);
        WidgetActivityLayout.text(this, root, strings.getString(R.string.widget_gallery), 22, palette.dark, true);
        WidgetActivityLayout.text(this, root, strings.getString(showAll ? R.string.widget_all_widgets : R.string.widget_featured_widgets), 16, palette.dark, true);

        int screenDp = (int) (getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density);
        int maxPreviewW = Math.max(160, screenDp - 48);
        for (int family : DISPLAY_ORDER) {
            if (!showAll && family != 5 && family != 1 && family != 2) continue;
            if (showAll && category != 0 && CATEGORIES[family] != category) continue;
            int current = family;
            WidgetActivityLayout.text(this, root, strings.getString(TITLES[family]), 17, palette.dark, true);
            TextView desc = new TextView(this);
            desc.setText(strings.getString(DESCRIPTIONS[family]));
            desc.setTextColor(palette.muted);
            desc.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
            desc.setPadding(0, 0, 0, dp(8));
            root.addView(desc);

            int previewWidth = Math.min(width, maxPreviewW);
            int previewHeight = family == 5 && height < 240 ? 96 : height;
            Bundle options = new Bundle();
            options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, previewWidth);
            options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, previewHeight);
            int previewId = -1000 - family;
            getSharedPreferences("azkar_widget_instances", 0).edit()
                    .putString("theme-" + previewId, mode)
                    .putString("artwork-" + previewId, artwork)
                    .putString("font-size-" + previewId, fontSize)
                    .putString("font-type-" + previewId, fontType)
                    .putString("font-renderer-" + previewId, fontRenderer)
                    .putString("density-" + previewId, "fill")
                    .apply();
            try {
                View preview = WidgetRenderer.render(this, family, previewId, options, System.currentTimeMillis()).apply(this, root);
                disable(preview);
                root.addView(preview, new LinearLayout.LayoutParams(dp(previewWidth), dp(previewHeight)));
            } catch (RuntimeException unavailable) {
                WidgetActivityLayout.text(this, root, strings.getString(R.string.widget_refresh), 16, palette.dark, false);
            } finally {
                getSharedPreferences("azkar_widget_instances", 0).edit()
                        .remove("theme-" + previewId)
                        .remove("artwork-" + previewId)
                        .remove("font-size-" + previewId)
                        .remove("font-type-" + previewId)
                        .remove("font-renderer-" + previewId)
                        .remove("density-" + previewId)
                        .apply();
            }

            Button pin = WidgetActivityLayout.button(this, strings.getString(R.string.widget_pin), palette, true);
            AppWidgetManager manager = AppWidgetManager.getInstance(this);
            pin.setEnabled(android.os.Build.VERSION.SDK_INT >= 26 && manager.isRequestPinAppWidgetSupported());
            pin.setOnClickListener(view -> {
                if (android.os.Build.VERSION.SDK_INT < 26) return;
                android.content.Intent pinned = new android.content.Intent(this, WidgetProvider.PROVIDERS[current])
                        .setAction(WidgetProvider.PINNED)
                        .setData(android.net.Uri.parse("azkar-widget://pin/" + UUID.randomUUID()))
                        .putExtra("theme", mode).putExtra("artwork", artwork)
                        .putExtra("fontSize", fontSize).putExtra("fontType", fontType)
                        .putExtra("fontRenderer", fontRenderer);
                int flags = android.app.PendingIntent.FLAG_ONE_SHOT | (android.os.Build.VERSION.SDK_INT >= 31 ? android.app.PendingIntent.FLAG_MUTABLE : 0);
                manager.requestPinAppWidget(new ComponentName(this, WidgetProvider.PROVIDERS[current]), null,
                        android.app.PendingIntent.getBroadcast(this, 0, pinned, flags));
            });
            LinearLayout.LayoutParams actionLayout = new LinearLayout.LayoutParams(-1, -2);
            actionLayout.topMargin = dp(8);
            actionLayout.bottomMargin = dp(18);
            root.addView(pin, actionLayout);
        }
        Button allWidgets = WidgetActivityLayout.button(this, strings.getString(showAll ? R.string.widget_featured_widgets : R.string.widget_all_widgets), palette, false);
        allWidgets.setTag("gallery-all-widgets");
        allWidgets.setOnClickListener(view -> { showAll = !showAll; category = 0; resetScroll = true; show(); });
        root.addView(allWidgets);
        Button previewOptions = WidgetActivityLayout.button(this, strings.getString(R.string.widget_preview_options), palette, false);
        previewOptions.setTag("gallery-preview-options");
        previewOptions.setContentDescription(strings.getString(R.string.widget_preview_options));
        androidx.core.view.ViewCompat.setStateDescription(previewOptions, previewOptionsExpanded ? strings.getString(R.string.widget_expanded) : strings.getString(R.string.widget_collapsed));
        previewOptions.setOnClickListener(view -> { previewOptionsExpanded = !previewOptionsExpanded; show(); });
        root.addView(previewOptions);
        if (previewOptionsExpanded) {
        // Optional preview controls appear after the default widget examples.
        chipRow(root, strings, palette, "theme", R.string.widget_theme,
                new String[]{"midnight", "light", "dark"},
                new int[]{R.string.widget_midnight, R.string.widget_light, R.string.widget_dark},
                mode, value -> { mode = value; show(); });

        String[] sizeLabels = {
                WidgetNumerals.text("2×2", language),
                WidgetNumerals.text("4×2", language),
                WidgetNumerals.text("4×3", language)
        };
        int[] widths = {160, 300, 300}, heights = {180, 220, 300};
        String currentSizeKey = width == 160 ? "0" : (height == 300 ? "2" : "1");
        chipRowTexts(root, strings, "size", strings.getString(R.string.widget_preview_size), palette,
                new String[]{"0", "1", "2"}, sizeLabels, currentSizeKey, value -> {
                    int idx = Integer.parseInt(value);
                    width = widths[idx]; height = heights[idx]; show();
                });

        chipRow(root, strings, palette, "font-size", R.string.widget_font_size,
                new String[]{"standard", "large", "xlarge"},
                new int[]{R.string.widget_font_standard, R.string.widget_font_large, R.string.widget_font_xlarge},
                fontSize, value -> { fontSize = value; show(); });

        chipRow(root, strings, palette, "font-type", R.string.widget_font_type,
                android.os.Build.VERSION.SDK_INT >= 28 ? new String[]{"system", "ibm", "noto", "cairo", "classic"} : new String[]{"system", "classic"},
                android.os.Build.VERSION.SDK_INT >= 28 ? new int[]{R.string.widget_font_type_system, R.string.widget_font_type_ibm, R.string.widget_font_type_noto, R.string.widget_font_type_cairo, R.string.widget_font_type_classic} : new int[]{R.string.widget_font_type_system, R.string.widget_font_type_classic},
                fontType, value -> { fontType = value; show(); });

        chipRow(root, strings, palette, "font-renderer", R.string.widget_font_renderer,
                new String[]{"live", "exact"},
                new int[]{R.string.widget_font_renderer_live, R.string.widget_font_renderer_exact},
                fontRenderer, value -> { fontRenderer = value; show(); });

        chipRow(root, strings, palette, "artwork", R.string.widget_artwork_preview,
                new String[]{"hide", "show"},
                new int[]{R.string.widget_minimal, R.string.widget_with_artwork},
                artwork, value -> { artwork = value; show(); });

        chipRow(root, strings, palette, "category", R.string.widget_category_filter,
                new String[]{"0", "1", "2", "3"},
                new int[]{R.string.widget_category_all, R.string.widget_category_prayers, R.string.widget_category_adhkar, R.string.widget_category_tools},
                String.valueOf(category), value -> { category = Integer.parseInt(value); showAll = true; show(); });

        }
        WidgetActivityLayout.text(this, root, strings.getString(R.string.widget_launcher_sizes), 14, palette.dark, false);
        WidgetActivityLayout.show(this, root);
        View nextContent = findViewById(android.R.id.content);
        if (nextContent instanceof android.view.ViewGroup && ((android.view.ViewGroup) nextContent).getChildCount() > 0) {
            View first = ((android.view.ViewGroup) nextContent).getChildAt(0);
            if (first instanceof ScrollView) first.post(() -> ((ScrollView) first).scrollTo(0, scrollOffset));
        }
    }

    private interface Select { void accept(String value); }

    private void chipRow(LinearLayout root, android.content.Context strings, WidgetAppearance.Palette palette, String group,
                         int headingRes, String[] keys, int[] labelRes, String active, Select onSelect) {
        String[] labels = new String[labelRes.length];
        for (int i = 0; i < labelRes.length; i++) labels[i] = strings.getString(labelRes[i]);
        chipRowTexts(root, strings, group, strings.getString(headingRes), palette, keys, labels, active, onSelect);
    }

    private void chipRowTexts(LinearLayout root, android.content.Context strings, String group, String heading, WidgetAppearance.Palette palette,
                              String[] keys, String[] labels, String active, Select onSelect) {
        TextView title = new TextView(this);
        title.setText(heading);
        title.setTextColor(palette.foreground);
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
        title.setTypeface(null, android.graphics.Typeface.BOLD);
        title.setPadding(0, dp(8), 0, dp(4));
        title.setTag("gallery-setting-" + group);
        androidx.core.view.ViewCompat.setAccessibilityHeading(title, true);
        root.addView(title);
        int columns = keys.length >= 4 ? 2 : keys.length;
        LinearLayout row = null;
        for (int i = 0; i < keys.length; i++) {
            if (i % columns == 0) {
                row = new LinearLayout(this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setBaselineAligned(false);
                LinearLayout.LayoutParams rowLp = new LinearLayout.LayoutParams(-1, -2);
                rowLp.bottomMargin = dp(6);
                root.addView(row, rowLp);
            }
            boolean selected = keys[i].equals(active);
            Button chip = new Button(this);
            chip.setText(labels[i]);
            chip.setAllCaps(false);
            chip.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
            WidgetActivityLayout.compact(chip);
            chip.setPadding(dp(6), 0, dp(6), 0);
            chip.setStateListAnimator(null);
            chip.setElevation(0);
            chip.setBackground(WidgetActivityLayout.optionBackground(this, palette, selected));
            chip.setTextColor(selected ? palette.onPrimary : palette.foreground);
            chip.setTypeface(null, selected ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
            String key = keys[i];
            chip.setTag("gallery-" + group + "-" + key);
            chip.setSelected(selected);
            androidx.core.view.ViewCompat.setStateDescription(chip, selected ? strings.getString(R.string.widget_selected_option, labels[i]) : null);
            chip.setOnClickListener(v -> onSelect.accept(key));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -1, 1);
            if ((i % columns) < columns - 1 && i < keys.length - 1) lp.setMarginEnd(dp(6));
            row.addView(chip, lp);
        }
    }

    private int dp(int value) { return WidgetActivityLayout.dp(this, value); }

    private static void disable(View view) {
        view.setEnabled(false);
        view.setFocusable(false);
        view.setClickable(false);
        if (view instanceof android.view.ViewGroup) {
            for (int i = 0; i < ((android.view.ViewGroup) view).getChildCount(); i++) {
                disable(((android.view.ViewGroup) view).getChildAt(i));
            }
        }
    }
}
