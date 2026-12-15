package m.azkar.com;

import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Local explicit rotation only; never marks devotional progress. */
public class WidgetReadingActionReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (intent == null || !"m.azkar.com.WIDGET_READING_NEXT".equals(intent.getAction())) return;
        int id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, -1);
        android.appwidget.AppWidgetProviderInfo info = AppWidgetManager.getInstance(context).getAppWidgetInfo(id);
        if (info == null || !context.getPackageName().equals(info.provider.getPackageName())
                || !(info.provider.getClassName().equals(DhikrWidget.class.getName()) || info.provider.getClassName().equals(AyahWidget.class.getName()))) return;
        android.content.SharedPreferences prefs = context.getSharedPreferences("azkar_widget_instances", 0);
        prefs.edit().putLong("reading-" + id, (prefs.getLong("reading-" + id, 0) + 1) % 1000000).apply();
        WidgetProvider.refreshAll(context);
    }
}
