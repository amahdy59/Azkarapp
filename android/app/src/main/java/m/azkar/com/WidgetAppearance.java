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
        if ("system".equals(theme)) theme = (context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES ? "dark" : "light";
        return "light".equals(theme) || "dark".equals(theme) ? theme : "midnight";
    }

    static String fontSizePref(Context context, int widgetId) {
        if (widgetId < 0) return "system";
        String pref = context.getSharedPreferences("azkar_widget_instances", 0).getString("font-size-" + widgetId, "system");
        return ("compact".equals(pref) || "standard".equals(pref) || "large".equals(pref) || "xlarge".equals(pref)) ? pref : "system";
    }

    static float fontScale(Context context, int widgetId) {
        float system = Math.max(0.85f, context.getResources().getConfiguration().fontScale);
        switch (fontSizePref(context, widgetId)) {
            case "compact": return 0.85f;
            case "standard": return 1.0f;
            case "large": return 1.15f;
            case "xlarge": return 1.35f;
            default: return system;
        }
    }

    static float sp(Context context, int widgetId, float baseSp) {
        String pref = fontSizePref(context, widgetId);
        if ("system".equals(pref)) return baseSp;
        float system = Math.max(0.85f, context.getResources().getConfiguration().fontScale);
        return Math.max(9f, baseSp * (fontScale(context, widgetId) / system));
    }

    static boolean dark(Context context, int widgetId) { return !mode(context, widgetId).equals("light"); }
    static int foreground(boolean dark) { return android.graphics.Color.parseColor(dark ? "#f5f0e8" : "#171717"); }
    static int muted(boolean dark) { return android.graphics.Color.parseColor(dark ? "#cbd5e1" : "#3f3a62"); }
    static Palette palette(Context context, int widgetId) { return palette(context, mode(context, widgetId)); }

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
        final int surface, foreground, muted, tile, primary, onPrimary, accent, border;
        final int paperDrawable, tileDrawable, selectedDrawable, actionDrawable;
        Palette(Context context, boolean dark, int[] colors, int[] drawables) {
            this.dark = dark;
            surface = ContextCompat.getColor(context, colors[0]); foreground = ContextCompat.getColor(context, colors[1]);
            muted = ContextCompat.getColor(context, colors[2]); tile = ContextCompat.getColor(context, colors[3]);
            primary = ContextCompat.getColor(context, colors[4]); onPrimary = ContextCompat.getColor(context, colors[5]);
            accent = ContextCompat.getColor(context, colors[6]); border = ContextCompat.getColor(context, colors[7]);
            paperDrawable = drawables[0]; tileDrawable = drawables[1]; selectedDrawable = drawables[2]; actionDrawable = drawables[3];
        }
    }
}
