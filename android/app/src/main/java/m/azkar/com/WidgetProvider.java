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
    static final String PINNED = "m.azkar.com.WIDGET_PINNED";
    static final Class<?>[] PROVIDERS = {PrayerWidget.class, AzkarWidget.class, QuranWidget.class, TasbihWidget.class, HadithWidget.class, PrayerRailWidget.class, PrayerCountdownWidget.class, DhikrWidget.class, AyahWidget.class, DailyCompanionWidget.class, AfterPrayerWidget.class, NextPrayerWidget.class, PrayerTimetableWidget.class};
    protected abstract int cardIndex();

    @Override public void onReceive(Context context, Intent intent) {
        if (PINNED.equals(intent.getAction())) {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            int id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
            android.appwidget.AppWidgetProviderInfo info = manager.getAppWidgetInfo(id);
            String theme = intent.getStringExtra("theme"), artwork = intent.getStringExtra("artwork");
            if (info == null || !info.provider.equals(new ComponentName(context,getClass()))
                    || !("light".equals(theme) || "dark".equals(theme) || "midnight".equals(theme))
                    || !("show".equals(artwork) || "hide".equals(artwork))) return;
            android.content.SharedPreferences prefs=context.getSharedPreferences("azkar_widget_instances",0);
            // A delayed pin callback must not overwrite later configuration.
            if (!prefs.contains("pin-configured-"+id)) {
                android.content.SharedPreferences.Editor editor = prefs.edit()
                        .putString("theme-"+id,theme)
                        .putString("artwork-"+id,artwork)
                        .putBoolean("pin-configured-"+id,true);
                String fontSize = intent.getStringExtra("fontSize");
                String fontType = intent.getStringExtra("fontType");
                String renderer = intent.getStringExtra("fontRenderer");
                if ("live".equals(renderer) || "exact".equals(renderer)) editor.putString("font-renderer-" + id, renderer);
                if (fontSize != null && !fontSize.isEmpty()) editor.putString("font-size-" + id, fontSize);
                if (fontType != null && !fontType.isEmpty()) editor.putString("font-type-" + id, fontType);
                editor.commit();
                render(context,manager,id);
            }
            return;
        }
        super.onReceive(context,intent);
    }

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
        if (WidgetPlanStore.read(context).optInt("version") == 2 || cardIndex() == 0 || cardIndex() >= 4
                || this instanceof PrayerWidget || this instanceof PrayerRailWidget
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
        RemoteViews views = new RemoteViews(context.getPackageName(), WidgetFont.layout(context, id, R.layout.azkar_widget));
        WidgetAppearance.setText(views, context, id, R.id.widget_title, title, arabic);
        WidgetAppearance.setText(views, context, id, R.id.widget_body, body, arabic);
        WidgetAppearance.setText(views, context, id, R.id.widget_action, action, arabic);
        views.setInt(R.id.widget_root, "setLayoutDirection", arabic ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        int height = manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 180);
        views.setInt(R.id.widget_body, "setMaxLines", height < 180 ? 2 : 6);
        Intent launch = new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("azkarRoute", route);
        views.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(context, id, launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(id, WidgetExactRenderer.applyIfSelected(context, id, manager.getAppWidgetOptions(id), views));
    }

    @Override public void onDeleted(Context context, int[] ids) {
        android.content.SharedPreferences.Editor edit = context.getSharedPreferences("azkar_widget_instances", 0).edit();
        for (int id : ids) {
            for (String key : new String[]{"theme", "material", "density", "font-size", "font-type", "font-renderer", "calendar", "location", "artwork", "morning-strip", "clock", "numerals", "reading", "counter-style", "companion-mode", "pin-configured"}) edit.remove(key + "-" + id);
        }
        edit.apply();
        WidgetRefreshReceiver.schedule(context);
    }

    @Override public void onDisabled(Context context) { WidgetRefreshReceiver.schedule(context); }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        WidgetProvider[] providers = {new PrayerWidget(), new AzkarWidget(), new QuranWidget(), new TasbihWidget(), new HadithWidget(), new PrayerRailWidget(), new PrayerCountdownWidget(), new DhikrWidget(), new AyahWidget(), new DailyCompanionWidget(), new AfterPrayerWidget(), new NextPrayerWidget(), new PrayerTimetableWidget()};
        for (WidgetProvider provider : providers) provider.onUpdate(context, manager,
                manager.getAppWidgetIds(new ComponentName(context, provider.getClass())));
        WidgetPickerPreviews.publish(context);
    }
    static void refreshInstance(Context context, int id) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        android.appwidget.AppWidgetProviderInfo info = manager.getAppWidgetInfo(id);
        if (info == null || !context.getPackageName().equals(info.provider.getPackageName())) {
            throw new IllegalArgumentException("Widget instance is unavailable");
        }
        WidgetProvider[] providers = {new PrayerWidget(), new AzkarWidget(), new QuranWidget(), new TasbihWidget(), new HadithWidget(), new PrayerRailWidget(), new PrayerCountdownWidget(), new DhikrWidget(), new AyahWidget(), new DailyCompanionWidget(), new AfterPrayerWidget(), new NextPrayerWidget(), new PrayerTimetableWidget()};
        for (WidgetProvider provider : providers) {
            if (provider.getClass().getName().equals(info.provider.getClassName())) {
                provider.onUpdate(context, manager, new int[]{id});
                return;
            }
        }
        throw new IllegalArgumentException("Widget provider is unavailable");
    }
    static void refreshCounter(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        new TasbihWidget().onUpdate(context, manager, manager.getAppWidgetIds(new ComponentName(context, TasbihWidget.class)));
    }
}
