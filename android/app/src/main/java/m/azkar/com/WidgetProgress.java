package m.azkar.com;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;

/** Native level drawable; numerical progress remains the accessible source. */
final class WidgetProgress {
    private WidgetProgress() {}
    static boolean apply(Context context, RemoteViews views, int id, boolean show, int done, int total) {
        boolean visible = show && total > 0;
        views.setViewVisibility(R.id.widget_progress, visible ? View.VISIBLE : View.GONE);
        if (!visible) return false;
        String mode=WidgetAppearance.mode(context,id);
        views.setImageViewResource(R.id.widget_progress,mode.equals("light") ? R.drawable.widget_progress_light : mode.equals("dark") ? R.drawable.widget_progress_dark : R.drawable.widget_progress_midnight);
        views.setInt(R.id.widget_progress,"setImageLevel",(int)Math.min(10000,Math.max(0,10000L*done/total)));
        return true;
    }
    static boolean prayer(Context context,RemoteViews views,int id,org.json.JSONObject plan,long next,long now,boolean show) {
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
        return apply(context,views,id,show && level>=0,Math.max(0,level),10000);
    }
}
