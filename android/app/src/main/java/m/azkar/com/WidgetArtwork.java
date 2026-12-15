package m.azkar.com;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;

/** Owner SVGs imported by the Android SDK as gradient VectorDrawables.
 * Never placed behind functional text or regenerated during timer updates. */
final class WidgetArtwork {
    private WidgetArtwork() {}
    static void apply(Context context, RemoteViews views, int id, int family, int period, int width, int height, float scale) {
        boolean show = width >= 280 && height >= 220 && scale <= 1.15f
                && !"hide".equals(context.getSharedPreferences("azkar_widget_instances",0).getString("artwork-"+id,"show"));
        views.setViewVisibility(R.id.widget_artwork, show ? View.VISIBLE : View.GONE);
        // The reference's minimal reading cards center their primary reading;
        // illustrated cards align it beside the logical trailing artwork column.
        int gravity = show ? android.view.Gravity.START : android.view.Gravity.CENTER_HORIZONTAL;
        views.setInt(R.id.widget_body, "setGravity", gravity);
        views.setInt(R.id.widget_subtitle, "setGravity", gravity);
        views.setInt(R.id.widget_details, "setGravity", gravity);
        views.setInt(R.id.widget_source, "setGravity", gravity);
        if (!show) {
            views.setImageViewResource(R.id.widget_artwork, 0);
            return;
        }
        String mode = WidgetAppearance.mode(context,id);
        int resource;
        if (family == 2) resource = mode.equals("light") ? R.drawable.wz_quran_rehal_light : mode.equals("dark") ? R.drawable.wz_quran_rehal_dark : R.drawable.wz_quran_rehal_midnight;
        else if(family == 10) resource = mode.equals("light") ? R.drawable.wz_mosque_compact_light : mode.equals("dark") ? R.drawable.wz_mosque_compact_dark : R.drawable.wz_mosque_compact_midnight;
        else if(period == 2) resource = mode.equals("light") ? R.drawable.wz_horizon_night_light : mode.equals("dark") ? R.drawable.wz_horizon_night_dark : R.drawable.wz_horizon_night_midnight;
        else if(period == 1) resource = mode.equals("light") ? R.drawable.wz_horizon_sunset_light : mode.equals("dark") ? R.drawable.wz_horizon_sunset_dark : R.drawable.wz_horizon_sunset_midnight;
        else resource = mode.equals("light") ? R.drawable.wz_horizon_sunrise_light : mode.equals("dark") ? R.drawable.wz_horizon_sunrise_dark : R.drawable.wz_horizon_sunrise_midnight;
        views.setImageViewResource(R.id.widget_artwork,resource);
    }
}
