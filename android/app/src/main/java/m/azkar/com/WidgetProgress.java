package m.azkar.com;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;

/** Native level drawable; numerical progress remains the accessible source. */
final class WidgetProgress {
    private WidgetProgress() {}
    static void edge(RemoteViews views, boolean rtl, int level, WidgetAppearance.Palette palette) {
        views.setViewVisibility(R.id.widget_progress, level < 0 ? View.GONE : View.VISIBLE);
        if (level < 0) return;
        views.setImageViewResource(R.id.widget_progress_fill,
                rtl ? R.drawable.widget_progress_rtl : R.drawable.widget_progress_ltr);
        views.setInt(R.id.widget_progress_fill, "setImageLevel", level);
        views.setInt(R.id.widget_progress_fill, "setColorFilter", palette.primary);
        views.setInt(R.id.widget_progress_track, "setColorFilter", palette.track);
    }
    static boolean apply(Context context, RemoteViews views, int id, boolean show, int done, int total,
            WidgetAppearance.Palette palette) {
        boolean visible = show && total > 0;
        boolean rtl = "ar".equals(context.getResources().getConfiguration().getLocales().get(0).getLanguage());
        edge(views, rtl, visible ? (int)Math.min(10000, Math.max(0, 10000L * done / total)) : -1, palette);
        return visible;
    }
    static void bindImage(Context context, RemoteViews views, int id, int target, int level) {
        String mode = WidgetAppearance.mode(context, id);
        boolean rtl = "ar".equals(context.getResources().getConfiguration().getLocales().get(0).getLanguage());
        int resource;
        if ("light".equals(mode)) resource = rtl ? R.drawable.widget_progress_light_rtl : R.drawable.widget_progress_light_ltr;
        else if ("dark".equals(mode)) resource = rtl ? R.drawable.widget_progress_dark_rtl : R.drawable.widget_progress_dark_ltr;
        else resource = rtl ? R.drawable.widget_progress_midnight_rtl : R.drawable.widget_progress_midnight_ltr;
        views.setImageViewResource(target, resource);
        views.setInt(target, "setImageLevel", Math.max(0, Math.min(10000, level)));
    }

    static boolean prayer(Context context, RemoteViews views, int id, org.json.JSONObject plan, long next, long now,
            boolean show, WidgetAppearance.Palette palette) {
        long previous=plan.optLong("previousPrayerAt");
        org.json.JSONArray days=plan.optJSONArray("prayerDays");
        if(days!=null)for(int d=0;d<days.length();d++) {
            org.json.JSONArray prayers=days.optJSONObject(d).optJSONArray("prayers");
            if(prayers!=null)for(int p=0;p<prayers.length();p++) {
                long at=prayers.optJSONObject(p).optLong("at");
                if(at<next && at<=now)previous=Math.max(previous,at);
            }
        }
        int level=WidgetPrayerInterval.level(previous,next,now);
        return apply(context, views, id, show && level >= 0, Math.max(0, level), 10000, palette);
    }
}
