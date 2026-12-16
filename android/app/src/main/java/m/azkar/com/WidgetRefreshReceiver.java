package m.azkar.com;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import org.json.JSONArray;
import org.json.JSONObject;

/** One inexact boundary alarm for all placed instances; no polling or permission. */
public class WidgetRefreshReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if ("m.azkar.com.WIDGET_MINUTE".equals(action)) {
            AppWidgetManager manager=AppWidgetManager.getInstance(context);
            for(int family:new int[]{0,5,6,11,12})for(int id:manager.getAppWidgetIds(new ComponentName(context,WidgetProvider.PROVIDERS[family])))
                manager.updateAppWidget(id,WidgetRenderer.render(context,family,id,manager.getAppWidgetOptions(id),System.currentTimeMillis()));
            scheduleMinute(context,manager);
            return;
        }
        if (!Intent.ACTION_BOOT_COMPLETED.equals(action) && !Intent.ACTION_DATE_CHANGED.equals(action)
                && !Intent.ACTION_TIME_CHANGED.equals(action) && !Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(action) && !"m.azkar.com.WIDGET_BOUNDARY".equals(action)) return;
        WidgetProvider.refreshAll(context);
    }

    static void schedule(Context context) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        Intent intent = new Intent(context, WidgetRefreshReceiver.class).setAction("m.azkar.com.WIDGET_BOUNDARY");
        PendingIntent pending = PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        boolean placed = false;
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        scheduleMinute(context,manager);
        for (Class<?> provider : WidgetProvider.PROVIDERS) {
            if (manager.getAppWidgetIds(new ComponentName(context, provider)).length > 0) placed = true;
        }
        if (!placed) { alarms.cancel(pending); return; }
        long now = System.currentTimeMillis(), next = Long.MAX_VALUE;
        JSONObject plan = WidgetPlanStore.read(context);
        for (String key : new String[]{"prayerDays", "routines", "readings"}) {
            JSONArray entries = plan.optJSONArray(key);
            if (entries == null) continue;
            for (int i = 0; i < entries.length(); i++) {
                JSONObject entry = entries.optJSONObject(i);
                if (entry == null) continue;
                for (String field : new String[]{"from", "until", "validUntil"}) {
                    long at = entry.optLong(field);
                    if (at > now) next = Math.min(next, at);
                }
                JSONArray prayers = entry.optJSONArray("prayers");
                if (prayers != null) for (int p = 0; p < prayers.length(); p++) {
                    JSONObject prayer = prayers.optJSONObject(p);
                    long at = prayer.optLong("at");
                    if (at > now) next = Math.min(next, at);
                    // Auto-hide the morning Shorouk/Dhuha sub-strip 1 hour before Dhuhr.
                    if ("dhuhr".equals(prayer.optString("id")) && at - 3_600_000L > now) {
                        next = Math.min(next, at - 3_600_000L);
                    }
                }
            }
        }
        if (next == Long.MAX_VALUE) { alarms.cancel(pending); return; }
        // Android/OEM can defer this alarm. Periodic callbacks and opening the
        // app also reconcile the same time-bounded model, never exact promises.
        alarms.setAndAllowWhileIdle(AlarmManager.RTC, Math.max(now + 1000, next), pending);
    }

    /** One non-wakeup, inexact minute refresh for all countdown instances.
     * Android coalesces/defer this during idle. No second-level wakeups or service. */
    private static void scheduleMinute(Context context,AppWidgetManager manager) {
        AlarmManager alarms=(AlarmManager)context.getSystemService(Context.ALARM_SERVICE);
        if(alarms==null)return;
        PendingIntent pending=PendingIntent.getBroadcast(context,1,new Intent(context,WidgetRefreshReceiver.class).setAction("m.azkar.com.WIDGET_MINUTE"),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        boolean placed=false;for(int family:new int[]{0,5,6,11,12})if(manager.getAppWidgetIds(new ComponentName(context,WidgetProvider.PROVIDERS[family])).length>0)placed=true;
        if(!placed){alarms.cancel(pending);return;}
        long now=System.currentTimeMillis();
        org.json.JSONObject plan=WidgetPlanStore.read(context);
        org.json.JSONArray days=plan.optJSONArray("prayerDays");
        if(plan.optInt("version")!=2 || days==null || days.length()==0
                || days.optJSONObject(days.length()-1)==null || days.optJSONObject(days.length()-1).optLong("until")<=now){alarms.cancel(pending);return;}
        alarms.set(AlarmManager.RTC,now-now%60000L+60000L,pending);
    }
}
