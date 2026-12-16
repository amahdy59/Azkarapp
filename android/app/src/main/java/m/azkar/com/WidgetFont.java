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
        String saved = context.getSharedPreferences("azkar_widget_instances", 0).getString("font-" + id, "ibm");
        return "ibm".equals(saved) || "noto".equals(saved) ? saved : "native";
    }

    static Typeface typeface(Context context, String choice) {
        if ("ibm".equals(choice)) return ResourcesCompat.getFont(context, R.font.ibm_plex_sans_arabic);
        if ("noto".equals(choice)) return ResourcesCompat.getFont(context, R.font.noto_sans_arabic);
        return Typeface.DEFAULT;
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
