package m.azkar.com;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.UUID;

/** Categorized native widget gallery with interactive theme, size, and font previews. */
public class WidgetGalleryActivity extends Activity {
    private static final int[] TITLES = {
            R.string.widget_prayers, R.string.widget_wirds, R.string.widget_quran, R.string.widget_tasbih,
            R.string.widget_hadith, R.string.widget_prayer_rail, R.string.widget_prayer_countdown,
            R.string.widget_dhikr_now, R.string.widget_ayah, R.string.widget_companion, R.string.widget_after_prayer
    };
    private static final int[] DESCRIPTIONS = {
            R.string.widget_desc_prayers, R.string.widget_desc_azkar, R.string.widget_desc_quran, R.string.widget_desc_tasbih,
            R.string.widget_desc_hadith, R.string.widget_desc_prayer_rail, R.string.widget_desc_prayer_countdown,
            R.string.widget_desc_dhikr, R.string.widget_desc_ayah, R.string.widget_desc_dailycompanion, R.string.widget_desc_afterprayer
    };
    // 1 = Prayers, 2 = Quran & Adhkar, 3 = Tasbih & Daily
    private static final int[] CATEGORIES = {1, 2, 2, 3, 2, 1, 1, 2, 2, 3, 3};

    private String mode = "midnight";
    private int width = 300, height = 220;
    private String artwork = "show";
    private String fontSize = "standard";
    private String fontType = "system";
    private int category = 0;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        mode = saved == null ? WidgetPlanStore.read(this).optString("theme", "midnight") : saved.getString("theme", "midnight");
        if (saved != null) {
            width = saved.getInt("width", 300);
            height = saved.getInt("height", 220);
            artwork = saved.getString("artwork", "show");
            fontSize = saved.getString("fontSize", "standard");
            fontType = saved.getString("fontType", "system");
            category = saved.getInt("category", 0);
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
        out.putString("fontType", fontType);
        out.putInt("category", category);
    }

    private void show() {
        String language = WidgetPlanStore.read(this).optString("language", "ar");
        android.content.Context strings = WidgetAppearance.localized(this, language);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(this, mode);
        LinearLayout root = WidgetActivityLayout.root(this, language, palette);
        WidgetActivityLayout.text(this, root, strings.getString(R.string.widget_gallery), 22, palette.dark, true);

        // Organized filter & preview controls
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
                new String[]{"system", "classic", "condensed", "mono"},
                new int[]{R.string.widget_font_type_system, R.string.widget_font_type_classic, R.string.widget_font_type_condensed, R.string.widget_font_type_mono},
                fontType, value -> { fontType = value; show(); });

        chipRow(root, strings, palette, "artwork", R.string.widget_artwork_preview,
                new String[]{"hide", "show"},
                new int[]{R.string.widget_minimal, R.string.widget_with_artwork},
                artwork, value -> { artwork = value; show(); });

        chipRow(root, strings, palette, "category", R.string.widget_category_filter,
                new String[]{"0", "1", "2", "3"},
                new int[]{R.string.widget_category_all, R.string.widget_category_prayers, R.string.widget_category_adhkar, R.string.widget_category_tools},
                String.valueOf(category), value -> { category = Integer.parseInt(value); show(); });

        int screenDp = (int) (getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density);
        int maxPreviewW = Math.max(160, screenDp - 48);
        for (int family = 0; family < WidgetProvider.PROVIDERS.length; family++) {
            if (category != 0 && CATEGORIES[family] != category) continue;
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
                        .putExtra("fontSize", fontSize).putExtra("fontType", fontType);
                int flags = android.app.PendingIntent.FLAG_ONE_SHOT | (android.os.Build.VERSION.SDK_INT >= 31 ? android.app.PendingIntent.FLAG_MUTABLE : 0);
                manager.requestPinAppWidget(new ComponentName(this, WidgetProvider.PROVIDERS[current]), null,
                        android.app.PendingIntent.getBroadcast(this, 0, pinned, flags));
            });
            LinearLayout.LayoutParams actionLayout = new LinearLayout.LayoutParams(-1, -2);
            actionLayout.topMargin = dp(8);
            actionLayout.bottomMargin = dp(18);
            root.addView(pin, actionLayout);
        }
        WidgetActivityLayout.text(this, root, strings.getString(R.string.widget_launcher_sizes), 14, palette.dark, false);
        WidgetActivityLayout.show(this, root);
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
