package m.azkar.com;

import android.content.Context;
import android.widget.RemoteViews;

/** One primary action treatment for every native reading/counter family. */
final class WidgetActionStyle {
    private WidgetActionStyle() {}
    static void primary(Context context, RemoteViews views, int widgetId, WidgetAppearance.Palette palette) {
        String mode=WidgetAppearance.mode(context,widgetId);
        views.setInt(R.id.widget_action,"setBackgroundResource",mode.equals("light") ? R.drawable.widget_action_light : mode.equals("dark") ? R.drawable.widget_action_dark : R.drawable.widget_action_midnight);
        if (WidgetAppearance.isDynamic(context, widgetId)) {
            WidgetAppearance.applyDynamicTint(views, R.id.widget_action, palette.primary);
        }
        views.setTextColor(R.id.widget_action,palette.onPrimary);
    }
}
