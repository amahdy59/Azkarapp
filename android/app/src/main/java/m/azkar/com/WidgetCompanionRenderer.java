package m.azkar.com;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/** The same native reading anatomy for contextual readings and daily continuation.
 * Complete source text is shown or opened offline; never ellipsized to fit. */
final class WidgetCompanionRenderer {
    private WidgetCompanionRenderer() {}
    static RemoteViews render(Context original, int family, int id, Bundle options, long now) {
        JSONObject plan = WidgetNumerals.plan(WidgetPlanStore.read(original));
        String language = plan.optString("language", "ar");
        Context context = WidgetAppearance.localized(original, language);
        int width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300);
        int height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 240);
        float scale = context.getResources().getConfiguration().fontScale;
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, WidgetAppearance.mode(context, id), WidgetAppearance.glass(context, id, plan));
        boolean fill = "fill".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("density-" + id, "compact"));
        RemoteViews views = new RemoteViews(context.getPackageName(), fill ? R.layout.widget_reading : R.layout.widget_reading_dense);
        views.setInt(R.id.widget_root, "setLayoutDirection", language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        views.setInt(fill ? R.id.widget_root : R.id.widget_content, "setBackgroundResource", palette.paperDrawable);
        for (int text : new int[]{R.id.widget_body, R.id.widget_subtitle, R.id.widget_details, R.id.widget_source})
            views.setTextColor(text, text == R.id.widget_body ? palette.foreground : palette.muted);
        views.setTextColor(R.id.widget_title, palette.primary);
        views.setTextColor(R.id.widget_action, palette.primary);
        views.setInt(R.id.widget_action, "setBackgroundResource", palette.actionDrawable);
        WidgetActionStyle.primary(context,views,id,palette);
        views.setImageViewResource(R.id.widget_icon, family == 7 ? R.drawable.widget_icon_repeat : family == 8 ? R.drawable.widget_icon_book : R.drawable.widget_icon_sunrise);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        views.setInt(R.id.widget_configure, "setColorFilter", palette.muted);
        views.setContentDescription(R.id.widget_configure, context.getString(R.string.widget_configure));
        views.setOnClickPendingIntent(R.id.widget_configure, PendingIntent.getActivity(context, id,
                new Intent(context, WidgetConfigurationActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        int title = family == 7 ? R.string.widget_dhikr_now : family == 8 ? R.string.widget_ayah : family == 9 ? R.string.widget_companion : R.string.widget_after_prayer;
        views.setTextViewText(R.id.widget_title, context.getString(title));
        for (int text : new int[]{R.id.widget_subtitle, R.id.widget_details, R.id.widget_source}) views.setViewVisibility(text, View.GONE);
        views.setViewVisibility(R.id.widget_artwork, View.GONE);
        views.setViewVisibility(R.id.widget_progress, View.GONE);
        views.setTextViewTextSize(R.id.widget_body, android.util.TypedValue.COMPLEX_UNIT_SP, scale > 1.3f ? 16 : 22);
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) throw new IllegalStateException();
            JSONArray days = plan.getJSONArray("prayerDays");
            JSONObject today = null, next = null;
            for (int d = 0; d < days.length(); d++) {
                JSONObject day = days.getJSONObject(d);
                if (WidgetPolicy.active(day.getLong("from"), day.getLong("until"), now)) today = day;
                JSONArray prayers = day.getJSONArray("prayers");
                for (int p = 0; p < prayers.length(); p++) {
                    JSONObject prayer = prayers.getJSONObject(p);
                    if (prayer.getLong("at") > now && (next == null || prayer.getLong("at") < next.getLong("at"))) next = prayer;
                }
            }
            if (today == null || next == null || now >= days.getJSONObject(6).getLong("until")) throw new IllegalStateException();
            if (family == 7 || family == 8) {
                String collection = family == 7 ? "dhikr" : "ayah";
                JSONArray entries = WidgetContent.load(context).getJSONArray(collection);
                long rotation = context.getSharedPreferences("azkar_widget_instances", 0).getLong("reading-" + id, 0);
                int index = Math.floorMod((int)(now / (family == 7 ? 7200000L : 86400000L) + rotation), entries.length());
                JSONObject entry = entries.getJSONObject(index), reading = entry.getJSONObject(language);
                boolean fits = width >= 280 && height >= 260 && scale <= 1.15f && fits(context, reading.getString("text"), width, height, 22);
                views.setTextViewText(R.id.widget_body, fits ? reading.getString("text") : context.getString(R.string.widget_read_full));
                views.setTextViewText(R.id.widget_source, WidgetNumerals.text(reading.getString("reference"),language) + (reading.optString("attribution").isEmpty() ? "" : " · " + reading.optString("attribution")));
                views.setViewVisibility(R.id.widget_source, height / scale >= 200 ? View.VISIBLE : View.GONE);
                Intent readingIntent = new Intent(context, WidgetReadingActivity.class)
                        .setData(android.net.Uri.parse("azkar-widget://reading/" + id + "/" + collection + "/" + entry.getString("id")))
                        .putExtra("collection", collection).putExtra("readingId", entry.getString("id")).putExtra("language", language).putExtra("widgetId", id);
                PendingIntent open = PendingIntent.getActivity(context, id, readingIntent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                views.setOnClickPendingIntent(R.id.widget_content, open);
                views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_another_reading));
                Intent rotate = new Intent(context, WidgetReadingActionReceiver.class).setAction("m.azkar.com.WIDGET_READING_NEXT")
                        .setData(android.net.Uri.parse("azkar-widget://rotate/" + id)).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
                views.setOnClickPendingIntent(R.id.widget_action, PendingIntent.getBroadcast(context, id, rotate, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
            } else {
                String route = "#/azkar/after-prayer";
                JSONObject previous = null;
                JSONArray todayPrayers = today.getJSONArray("prayers");
                for (int p = 0; p < todayPrayers.length(); p++) {
                    JSONObject prayer = todayPrayers.getJSONObject(p);
                    if (prayer.getLong("at") <= now) previous = prayer;
                }
                if (previous != null) route += "?prayer=" + previous.getString("id");
                views.setTextViewText(R.id.widget_body, context.getString(R.string.widget_after_prayer));
                views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_start_after_prayer));
                if (family == 9) {
                    JSONArray prayers = today.getJSONArray("prayers");
                    int routine = now < prayers.getJSONObject(0).getLong("at") || now >= prayers.getJSONObject(4).getLong("at") ? 2
                            : now >= prayers.getJSONObject(2).getLong("at") ? 1 : 0;
                    String fixed = context.getSharedPreferences("azkar_widget_instances",0).getString("companion-mode-"+id,"smart");
                    if (fixed.equals("morning")) routine=0; else if(fixed.equals("evening"))routine=1;else if(fixed.equals("before_sleep"))routine=2;
                    JSONObject item = plan.getJSONArray("routines").getJSONObject(routine);
                    WidgetArtwork.apply(context,views,id,9,routine,width,height,scale);
                    route = item.getString("route");
                    views.setTextViewText(R.id.widget_body, item.getString("label"));
                    boolean active = now < item.getLong("validUntil") && java.util.TimeZone.getDefault().getID().equals(plan.getString("deviceTimeZone"));
                    views.setTextViewText(R.id.widget_action, context.getString(active && item.optBoolean("complete") ? R.string.widget_read_again : R.string.widget_continue));
                    if (height / scale >= 220) {
                        String detail = "";
                        JSONObject progress = item.optJSONObject("progress");
                        if (progress != null) WidgetProgress.apply(context,views,id,active && plan.getBoolean("showProgress"),
                                item.optBoolean("complete") ? progress.optInt("total") : progress.optInt("done"),progress.optInt("total"));
                        if (active && plan.getBoolean("showProgress") && progress != null && progress.optInt("total") > 0) {
                            java.util.Locale locale = context.getResources().getConfiguration().getLocales().get(0);
                            detail = item.optBoolean("complete") ? context.getString(R.string.widget_done)
                                    : context.getString(R.string.widget_routine_progress, WidgetNumerals.text(Integer.toString(progress.optInt("done")),language), WidgetNumerals.text(Integer.toString(progress.optInt("total")),language));
                        }
                        views.setTextViewText(R.id.widget_details, detail);
                        views.setViewVisibility(R.id.widget_details, detail.isEmpty() ? View.GONE : View.VISIBLE);
                    }
                }
                if(family == 10) WidgetArtwork.apply(context,views,id,10,0,width,height,scale);
                if (height / scale >= 220) {
                    views.setViewVisibility(R.id.widget_subtitle, View.VISIBLE);
                    String nextLabel = next.getLong("at") >= today.getLong("until") ? context.getString(R.string.widget_tomorrow, next.getString("label")) : next.getString("label");
                    views.setTextViewText(R.id.widget_subtitle, context.getString(R.string.widget_next) + " · " + nextLabel + " " + next.getString("time"));
                }
                PendingIntent open = app(context, id, route);
                views.setOnClickPendingIntent(R.id.widget_content, open);
                views.setOnClickPendingIntent(R.id.widget_action, open);
            }
        } catch (Exception unavailable) {
            views.setTextViewText(R.id.widget_body, context.getString(R.string.widget_refresh));
            views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_refresh));
            PendingIntent open = app(context, id, "#/home");
            views.setOnClickPendingIntent(R.id.widget_content, open);
            views.setOnClickPendingIntent(R.id.widget_action, open);
        }
        if (height / Math.max(1f, scale) < 150) {
            views.setViewVisibility(R.id.widget_header, View.GONE);
            views.setViewVisibility(R.id.widget_body, View.GONE);
            views.setViewVisibility(R.id.widget_subtitle, View.GONE);
            views.setViewVisibility(R.id.widget_details, View.GONE);
            views.setTextViewText(R.id.widget_action, context.getString(title));
            views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context,12), WidgetActivityLayout.dp(context,4), WidgetActivityLayout.dp(context,12), WidgetActivityLayout.dp(context,4));
            views.setViewVisibility(R.id.widget_configure, View.GONE);
        }
        return views;
    }
    private static PendingIntent app(Context context, int id, String route) {
        Intent intent = new Intent(context, MainActivity.class).setData(android.net.Uri.parse("azkar-widget://companion/" + id))
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", WidgetPolicy.validRoute(route) ? route : "#/home");
        return PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
    private static boolean fits(Context context, String text, int width, int height, int size) {
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTextSize(android.util.TypedValue.applyDimension(android.util.TypedValue.COMPLEX_UNIT_SP, size, context.getResources().getDisplayMetrics()));
        android.text.StaticLayout layout = android.text.StaticLayout.Builder.obtain(text, 0, text.length(), paint, WidgetActivityLayout.dp(context, width - 32)).setIncludePad(true).build();
        return layout.getHeight() <= WidgetActivityLayout.dp(context, height - 156);
    }
}
