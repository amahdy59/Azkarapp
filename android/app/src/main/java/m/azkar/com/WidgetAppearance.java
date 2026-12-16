package m.azkar.com;

import android.content.Context;
import android.content.res.Configuration;
import androidx.core.content.ContextCompat;
import java.util.Locale;

final class WidgetAppearance {
    private WidgetAppearance() {}

    static Context localized(Context context, String language) {
        Configuration configuration = new Configuration(context.getResources().getConfiguration());
        configuration.setLocale(Locale.forLanguageTag(language.equals("ar") ? "ar" : "en"));
        configuration.setLayoutDirection(Locale.forLanguageTag(language));
        return context.createConfigurationContext(configuration);
    }

    static String mode(Context context, int widgetId) {
        String theme = context.getSharedPreferences("azkar_widget_instances", 0).getString("theme-" + widgetId, "app");
        if ("app".equals(theme)) theme = WidgetPlanStore.read(context).optString("theme", "midnight");
        if ("system".equals(theme) || "dynamic".equals(theme)) theme = (context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES ? "dark" : "light";
        return "light".equals(theme) || "dark".equals(theme) ? theme : "midnight";
    }

    static boolean isDynamic(Context context, int widgetId) {
        return android.os.Build.VERSION.SDK_INT >= 31
                && "dynamic".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("theme-" + widgetId, "app"));
    }

    static void applyDynamicTint(android.widget.RemoteViews views, int viewId, int color) {
        if (android.os.Build.VERSION.SDK_INT >= 31) {
            views.setColorStateList(viewId, "setBackgroundTintList", android.content.res.ColorStateList.valueOf(color));
        }
    }

    static String fontSizePref(Context context, int widgetId) {
        if (widgetId < 0 && !context.getSharedPreferences("azkar_widget_instances", 0).contains("font-size-" + widgetId)) {
            return "system";
        }
        String pref = context.getSharedPreferences("azkar_widget_instances", 0).getString("font-size-" + widgetId, "system");
        return ("compact".equals(pref) || "standard".equals(pref) || "large".equals(pref) || "xlarge".equals(pref)) ? pref : "system";
    }

    static float fontScale(Context context, int widgetId) {
        float system = Math.max(0.85f, context.getResources().getConfiguration().fontScale);
        return scaleForPref(fontSizePref(context, widgetId), system);
    }

    static float scaleForPref(String pref, float system) {
        if ("compact".equals(pref)) return 0.85f;
        if ("standard".equals(pref)) return 1.0f;
        if ("large".equals(pref)) return 1.25f;
        if ("xlarge".equals(pref)) return 1.55f;
        return Math.max(0.85f, system);
    }

    static float sp(Context context, int widgetId, float baseSp) {
        String pref = fontSizePref(context, widgetId);
        if ("system".equals(pref)) return baseSp;
        float system = Math.max(0.85f, context.getResources().getConfiguration().fontScale);
        return Math.max(8f / system, baseSp * (fontScale(context, widgetId) / system));
    }

    static String fontTypePref(Context context, int widgetId) {
        if (widgetId < 0 && !context.getSharedPreferences("azkar_widget_instances", 0).contains("font-type-" + widgetId)) {
            return "system";
        }
        String pref = context.getSharedPreferences("azkar_widget_instances", 0).getString("font-type-" + widgetId,
                android.os.Build.VERSION.SDK_INT >= 28 ? "ibm" : "system");
        if (android.os.Build.VERSION.SDK_INT < 28 && ("ibm".equals(pref) || "noto".equals(pref))) return "system";
        return ("classic".equals(pref) || "condensed".equals(pref) || "mono".equals(pref) || "ibm".equals(pref) || "noto".equals(pref)) ? pref : "system";
    }

    static String fontFamily(String pref) {
        if ("classic".equals(pref)) return "serif";
        if ("condensed".equals(pref)) return "sans-serif-condensed";
        if ("mono".equals(pref)) return "monospace";
        return "sans-serif";
    }

    static android.graphics.Typeface typeface(Context context, int widgetId, int style) {
        String pref = fontTypePref(context, widgetId);
        if ("ibm".equals(pref) || "noto".equals(pref)) {
            android.graphics.Typeface bundled = WidgetFont.typeface(context, pref);
            if (bundled != null) return android.graphics.Typeface.create(bundled, style);
        }
        return android.graphics.Typeface.create(fontFamily(pref), style);
    }

    static CharSequence stylizedText(Context context, int widgetId, CharSequence value) {
        if (value == null) return "";
        String pref = fontTypePref(context, widgetId);
        if ("system".equals(pref) || value.length() == 0) return value;
        android.text.SpannableStringBuilder styled = new android.text.SpannableStringBuilder(value);
        if ("ibm".equals(pref) || "noto".equals(pref)) {
            if (android.os.Build.VERSION.SDK_INT < 28) return value;
            android.graphics.Typeface bundled = WidgetFont.typeface(context, pref);
            if (bundled == null) return value;
            styled.setSpan(new android.text.style.TypefaceSpan(bundled), 0, styled.length(), android.text.Spanned.SPAN_INCLUSIVE_INCLUSIVE);
        } else styled.setSpan(new android.text.style.TypefaceSpan(fontFamily(pref)), 0, styled.length(), android.text.Spanned.SPAN_INCLUSIVE_INCLUSIVE);
        return styled;
    }

    static void setDirection(android.widget.RemoteViews views, int viewId, boolean rtl) {
        // TextView inherits direction from widget_root's RemoteViews setLayoutDirection;
        // View.setTextDirection(int) is not @RemotableViewMethod on Android RemoteViews.
    }

    static void setText(android.widget.RemoteViews views, Context context, int widgetId, int viewId, CharSequence text, boolean rtl) {
        CharSequence styled = stylizedText(context, widgetId, text);
        if (rtl && styled.length() > 0 && styled.charAt(0) != '\u200F') {
            android.text.SpannableStringBuilder bidi = new android.text.SpannableStringBuilder("\u200F");
            bidi.append(styled);
            styled = bidi;
        }
        views.setTextViewText(viewId, styled);
    }

    static boolean dark(Context context, int widgetId) { return !mode(context, widgetId).equals("light"); }
    static int foreground(boolean dark) { return android.graphics.Color.parseColor(dark ? "#f5f0e8" : "#171717"); }
    static int muted(boolean dark) { return android.graphics.Color.parseColor(dark ? "#cbd5e1" : "#3f3a62"); }
    static Palette palette(Context context, int widgetId) {
        String mode = mode(context, widgetId);
        if (isDynamic(context, widgetId)) return dynamicPalette(context, mode, false);
        return palette(context, mode);
    }

    static Palette palette(Context context, int widgetId, org.json.JSONObject plan) {
        String mode = mode(context, widgetId);
        boolean glass = glass(context, widgetId, plan);
        if (isDynamic(context, widgetId)) return dynamicPalette(context, mode, glass);
        return palette(context, mode, glass);
    }

    private static Palette dynamicPalette(Context context, String mode, boolean glass) {
        boolean dark = !"light".equals(mode);
        if (android.os.Build.VERSION.SDK_INT < 31) return palette(context, mode, glass);
        int[] drawables = dark
                ? new int[]{glass ? R.drawable.widget_glass_action_dark : R.drawable.widget_paper_action_dark, glass ? R.drawable.widget_glass_tile_action_dark : R.drawable.widget_tile_action_dark, glass ? R.drawable.widget_glass_selected_action_dark : R.drawable.widget_selected_action_dark, glass ? R.drawable.widget_glass_tile_action_dark : R.drawable.widget_tile_action_dark}
                : new int[]{glass ? R.drawable.widget_glass_action_light : R.drawable.widget_paper_action_light, glass ? R.drawable.widget_glass_tile_action_light : R.drawable.widget_tile_action_light, glass ? R.drawable.widget_glass_selected_action_light : R.drawable.widget_selected_action_light, glass ? R.drawable.widget_glass_tile_action_light : R.drawable.widget_tile_action_light};
        int[] colors = dark
                ? new int[]{android.R.color.system_neutral1_900, android.R.color.system_neutral1_50, android.R.color.system_neutral2_200, android.R.color.system_neutral1_800, android.R.color.system_accent1_200, android.R.color.system_accent1_900, android.R.color.system_accent1_300, android.R.color.system_neutral2_500}
                : new int[]{android.R.color.system_neutral1_50, android.R.color.system_neutral1_900, android.R.color.system_neutral2_700, android.R.color.system_neutral1_100, android.R.color.system_accent1_700, android.R.color.system_neutral1_0, android.R.color.system_accent1_600, android.R.color.system_neutral2_300};
        return new Palette(context, dark, colors, drawables);
    }

    static boolean glass(Context context, int widgetId, org.json.JSONObject plan) {
        if (plan.optBoolean("forceSolid", false)) return false;
        if (android.os.Build.VERSION.SDK_INT >= 34) {
            android.app.UiModeManager ui = context.getSystemService(android.app.UiModeManager.class);
            if (ui != null && ui.getContrast() > 0f) return false;
        }
        String material = context.getSharedPreferences("azkar_widget_instances", 0).getString("material-" + widgetId, "app");
        return "glass".equals("app".equals(material) ? plan.optString("material", "solid") : material);
    }

    static Palette palette(Context context, String mode) { return palette(context, mode, false); }

    static Palette palette(Context context, String mode, boolean glass) {
        if ("light".equals(mode)) return new Palette(context, false,
                new int[]{R.color.widget_light_surface, R.color.widget_light_foreground, R.color.widget_light_muted, R.color.widget_light_tile, R.color.widget_light_primary, R.color.widget_light_on_primary, R.color.widget_light_accent, R.color.widget_light_border},
                new int[]{glass ? R.drawable.widget_glass_action_light : R.drawable.widget_paper_action_light, glass ? R.drawable.widget_glass_tile_action_light : R.drawable.widget_tile_action_light, glass ? R.drawable.widget_glass_selected_action_light : R.drawable.widget_selected_action_light, glass ? R.drawable.widget_glass_tile_action_light : R.drawable.widget_tile_action_light});
        if ("dark".equals(mode)) return new Palette(context, true,
                new int[]{R.color.widget_dark_surface, R.color.widget_dark_foreground, glass ? R.color.widget_dark_foreground : R.color.widget_dark_muted, R.color.widget_dark_tile, glass ? R.color.widget_dark_accent : R.color.widget_dark_primary, R.color.widget_dark_on_primary, R.color.widget_dark_accent, R.color.widget_dark_border},
                new int[]{glass ? R.drawable.widget_glass_action_dark : R.drawable.widget_paper_action_dark, glass ? R.drawable.widget_glass_tile_action_dark : R.drawable.widget_tile_action_dark, glass ? R.drawable.widget_glass_selected_action_dark : R.drawable.widget_selected_action_dark, glass ? R.drawable.widget_glass_tile_action_dark : R.drawable.widget_tile_action_dark});
        return new Palette(context, true,
                new int[]{R.color.widget_midnight_surface, R.color.widget_midnight_foreground, glass ? R.color.widget_midnight_foreground : R.color.widget_midnight_muted, R.color.widget_midnight_tile, glass ? R.color.widget_midnight_accent : R.color.widget_midnight_primary, R.color.widget_midnight_on_primary, R.color.widget_midnight_accent, R.color.widget_midnight_border},
                new int[]{glass ? R.drawable.widget_glass_action_midnight : R.drawable.widget_paper_action_midnight, glass ? R.drawable.widget_glass_tile_action_midnight : R.drawable.widget_tile_action_midnight, glass ? R.drawable.widget_glass_selected_action_midnight : R.drawable.widget_selected_action_midnight, glass ? R.drawable.widget_glass_tile_action_midnight : R.drawable.widget_tile_action_midnight});
    }

    static final class Palette {
        final boolean dark;
        final int surface, foreground, muted, tile, primary, onPrimary, accent, border, track;
        final int paperDrawable, tileDrawable, selectedDrawable, actionDrawable;
        Palette(Context context, boolean dark, int[] colors, int[] drawables) {
            this.dark = dark;
            surface = ContextCompat.getColor(context, colors[0]); foreground = ContextCompat.getColor(context, colors[1]);
            muted = ContextCompat.getColor(context, colors[2]); tile = ContextCompat.getColor(context, colors[3]);
            primary = ContextCompat.getColor(context, colors[4]); onPrimary = ContextCompat.getColor(context, colors[5]);
            accent = ContextCompat.getColor(context, colors[6]); border = ContextCompat.getColor(context, colors[7]);
            track = (primary & 0x00ffffff) | 0x55000000;
            paperDrawable = drawables[0]; tileDrawable = drawables[1]; selectedDrawable = drawables[2]; actionDrawable = drawables[3];
        }
    }
}
