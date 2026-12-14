package m.azkar.com;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;

/** Native level drawable; numerical progress remains the accessible source. */
final class WidgetProgress {
    private WidgetProgress() {}
    static void apply(Context context, RemoteViews views, int id, boolean show, int done, int total) {
        views.setViewVisibility(R.id.widget_progress, show && total > 0 ? View.VISIBLE : View.GONE);
        if (!show || total <= 0) return;
        String mode=WidgetAppearance.mode(context,id);
        views.setImageViewResource(R.id.widget_progress,mode.equals("light") ? R.drawable.widget_progress_light : mode.equals("dark") ? R.drawable.widget_progress_dark : R.drawable.widget_progress_midnight);
        views.setInt(R.id.widget_progress,"setImageLevel",(int)Math.min(10000,Math.max(0,10000L*done/total)));
    }
}
