package m.azkar.com;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

/** Read-only projections. Counting remains in the app's normalized durable state. */
public abstract class WidgetProvider extends AppWidgetProvider {
    static final Class<?>[] PROVIDERS = {PrayerWidget.class, AzkarWidget.class, QuranWidget.class, TasbihWidget.class, HadithWidget.class, PrayerRailWidget.class, NextPrayerWidget.class, PrayerCountdownWidget.class, PrayerTimetableWidget.class};
    protected abstract int cardIndex();

    static boolean validRoute(String route) {
        return WidgetPolicy.validRoute(route);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) render(context, manager, id);
        WidgetRefreshReceiver.schedule(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        render(context, manager, id);
    }

    private void render(Context context, AppWidgetManager manager, int id) {
        if (WidgetPlanStore.read(context).optInt("version") == 2 || cardIndex() == 4 || this instanceof PrayerRailWidget || this instanceof NextPrayerWidget || this instanceof PrayerCountdownWidget || this instanceof PrayerTimetableWidget
                || !context.getSharedPreferences(WidgetPlanStore.PREFERENCES, 0).contains("snapshot")) {
            manager.updateAppWidget(id, WidgetRenderer.render(context, cardIndex(), id, manager.getAppWidgetOptions(id), System.currentTimeMillis()));
            return;
        }
        String title = context.getString(R.string.app_name);
        String body = context.getString(R.string.widget_open);
        String action = body;
        String route = "#/home";
        boolean arabic = context.getResources().getConfiguration().getLocales().get(0).getLanguage().equals("ar");
        try {
            String raw = context.getSharedPreferences("azkar_widgets", 0).getString("snapshot", "{}");
            JSONObject snapshot = new JSONObject(raw);
            if (snapshot.optInt("version") == 1) {
                arabic = snapshot.optString("language").equals("ar");
                action = arabic ? "افتح التطبيق" : "Open app";
                JSONObject card = snapshot.getJSONArray("cards").getJSONObject(cardIndex());
                title = card.getString("title");
                route = card.getString("route");
                boolean expired = cardIndex() == 0 && snapshot.optLong("validUntil") <= System.currentTimeMillis();
                body = expired ? (arabic ? "افتح لتحديث المواقيت" : "Open to refresh prayer times") : card.getString("body");
            }
        } catch (Exception ignored) {
            // A missing/corrupt projection never affects the application's durable data.
        }
        if (!validRoute(route)) route = "#/home";
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.azkar_widget);
        views.setTextViewText(R.id.widget_title, title);
        views.setTextViewText(R.id.widget_body, body);
        views.setTextViewText(R.id.widget_action, action);
        views.setInt(R.id.widget_root, "setLayoutDirection", arabic ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        int height = manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 180);
        views.setInt(R.id.widget_body, "setMaxLines", height < 180 ? 2 : 6);
        Intent launch = new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("azkarRoute", route);
        views.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(context, id, launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(id, views);
    }

    @Override public void onDeleted(Context context, int[] ids) {
        android.content.SharedPreferences.Editor edit = context.getSharedPreferences("azkar_widget_instances", 0).edit();
        for (int id : ids) edit.remove("theme-" + id).remove("material-" + id).remove("density-" + id).remove("calendar-" + id);
        edit.apply();
        WidgetRefreshReceiver.schedule(context);
    }

    @Override public void onDisabled(Context context) { WidgetRefreshReceiver.schedule(context); }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        WidgetProvider[] providers = {new PrayerWidget(), new AzkarWidget(), new QuranWidget(), new TasbihWidget(), new HadithWidget(), new PrayerRailWidget(), new NextPrayerWidget(), new PrayerCountdownWidget(), new PrayerTimetableWidget()};
        for (WidgetProvider provider : providers) provider.onUpdate(context, manager,
                manager.getAppWidgetIds(new ComponentName(context, provider.getClass())));
    }

    /** A presentation change belongs to one placed instance. */
    static boolean refreshOne(Context context, int id) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        android.appwidget.AppWidgetProviderInfo info = manager.getAppWidgetInfo(id);
        if (info == null || !context.getPackageName().equals(info.provider.getPackageName())) return false;
        WidgetProvider[] providers = {new PrayerWidget(), new AzkarWidget(), new QuranWidget(), new TasbihWidget(), new HadithWidget(), new PrayerRailWidget(), new NextPrayerWidget(), new PrayerCountdownWidget(), new PrayerTimetableWidget()};
        for (WidgetProvider provider : providers) {
            if (provider.getClass().getName().equals(info.provider.getClassName())) {
                provider.render(context, manager, id);
                WidgetRefreshReceiver.schedule(context);
                return true;
            }
        }
        return false;
    }
}
