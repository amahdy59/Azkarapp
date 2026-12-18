package m.azkar.com;

import android.content.Context;
import android.graphics.Typeface;
import android.os.Build;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.TypefaceSpan;
import android.widget.RemoteViews;
import androidx.core.content.res.ResourcesCompat;

/** Keeps widget text live while offering bundled typefaces where the host supports them. */
final class WidgetFont {
    private WidgetFont() {}

    static String choice(Context context, int id) {
        String saved = WidgetAppearance.fontTypePref(context, id);
        return "ibm".equals(saved) || "noto".equals(saved) || "cairo".equals(saved) ? saved : "native";
    }

    static Typeface typeface(Context context, String choice) {
        if ("ibm".equals(choice)) return ResourcesCompat.getFont(context, R.font.ibm_plex_sans_arabic);
        if ("noto".equals(choice)) return ResourcesCompat.getFont(context, R.font.noto_sans_arabic);
        if ("cairo".equals(choice)) return ResourcesCompat.getFont(context, R.font.cairo_variable);
        return Typeface.DEFAULT;
    }

    /** Resolve the generated font variant of a canonical layout, when available. */
    static int layout(Context context, int id, int layout) {
        String font = choice(context, id);
        if (android.os.Build.VERSION.SDK_INT < 28 || "native".equals(font)) return layout;
        android.content.res.Resources resources = context.getResources();
        String name = resources.getResourceEntryName(layout) + "_font_" + font;
        int variant = resources.getIdentifier(name, "layout", resources.getResourcePackageName(layout));
        return variant == 0 ? layout : variant;
    }

    // A font resource in the inflated layout survives the launcher process boundary.
    static boolean usesPrayerLayout(Context context, int id) {
        int actualId = id < -20000 ? -20000 - id : id;
        android.appwidget.AppWidgetProviderInfo info = android.appwidget.AppWidgetManager.getInstance(context)
                .getAppWidgetInfo(actualId);
        if (info == null) return false;
        String provider = info.provider.getClassName();
        return provider.equals(PrayerCountdownWidget.class.getName())
                || provider.equals(NextPrayerWidget.class.getName())
                || provider.equals(PrayerTimetableWidget.class.getName());
    }

    static int prayerLayout(Context context, int id, int layout) {
        return layout(context, id, layout);
    }

    static float widthDp(Context context, int widgetId, CharSequence text, float sp) {
        android.util.DisplayMetrics metrics = context.getResources().getDisplayMetrics();
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTypeface(WidgetAppearance.typeface(context, widgetId, Typeface.NORMAL));
        paint.setTextSize(android.util.TypedValue.applyDimension(android.util.TypedValue.COMPLEX_UNIT_SP, sp, metrics));
        return android.text.Layout.getDesiredWidth(WidgetAppearance.stylizedText(context, widgetId, text), paint)
                / metrics.density;
    }

    static void setText(Context context, int id, RemoteViews views, int viewId, CharSequence value) {
        String choice = choice(context, id);
        if ("native".equals(choice) || Build.VERSION.SDK_INT < Build.VERSION_CODES.P || value.length() == 0) {
            views.setTextViewText(viewId, value);
            return;
        }
        Typeface font = typeface(context, choice);
        if (font == null) {
            views.setTextViewText(viewId, value);
            return;
        }
        SpannableString styled = new SpannableString(value);
        styled.setSpan(new TypefaceSpan(font), 0, styled.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        views.setTextViewText(viewId, styled);
    }
}
