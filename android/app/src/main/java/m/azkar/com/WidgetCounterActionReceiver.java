package m.azkar.com;

import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONObject;

/** Explicit actions share the existing durable journal and app handoff. */
public class WidgetCounterActionReceiver extends BroadcastReceiver {
    private static final java.util.concurrent.ExecutorService actions = java.util.concurrent.Executors.newSingleThreadExecutor();
    @Override public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        int id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, -1);
        android.appwidget.AppWidgetProviderInfo info = AppWidgetManager.getInstance(context).getAppWidgetInfo(id);
        if (info == null || !TasbihWidget.class.getName().equals(info.provider.getClassName())) return;
        PendingResult pending = goAsync();
        actions.execute(() -> {
        try {
            JSONObject plan = WidgetPlanStore.read(context), counter = plan.getJSONObject("counter");
            if ("m.azkar.com.WIDGET_COUNTER_ADD".equals(intent.getAction())) NativeCounterStore.widgetAdd(context, counter, plan.optString("language", "ar"));
            else if ("m.azkar.com.WIDGET_COUNTER_UNDO".equals(intent.getAction())) {
                JSONObject session = NativeCounterStore.widgetSession(context);
                if (session != null && session.optString("ownerScope").equals(counter.optString("ownerScope")))
                    NativeCounterStore.action(context, session.getString("sessionId"), "counter-undo");
            }
        } catch (Exception unavailable) { /* Keep the journal for app recovery. */ }
        finally { pending.finish(); }
        });
    }
}
