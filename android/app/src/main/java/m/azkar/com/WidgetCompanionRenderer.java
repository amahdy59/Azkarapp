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
        return renderWithPlan(original, family, id, options, now, null);
    }

    static RemoteViews renderWithPlan(Context original, int family, int id, Bundle options, long now, JSONObject customPlan) {
        JSONObject plan = WidgetNumerals.plan(customPlan != null ? customPlan : WidgetPlanStore.read(original));
        String language = plan.optString("language", "ar");
        Context context = WidgetAppearance.localized(original, language);
        int width = WidgetActivityLayout.widthDp(context, options, 300);
        int height = WidgetActivityLayout.heightDp(context, options, 240);
        float scale = WidgetAppearance.fontScale(context, id);
        String mode = WidgetAppearance.mode(context, id);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, id, plan);
        boolean fill = "fill".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("density-" + id, "fill"));
        RemoteViews views = new RemoteViews(context.getPackageName(), WidgetFont.layout(context, id, fill ? R.layout.widget_reading : R.layout.widget_reading_dense));
        boolean rtl = language.equals("ar");
        views.setInt(R.id.widget_root, "setLayoutDirection", rtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        views.setInt(R.id.widget_card, "setBackgroundResource", palette.paperDrawable);
        if (WidgetAppearance.isDynamic(context, id)) {
            int tint = WidgetAppearance.glass(context, id, plan) ? ((palette.surface & 0x00FFFFFF) | 0xCC000000) : palette.surface;
            WidgetAppearance.applyDynamicTint(views, R.id.widget_card, tint);
        }
        WidgetActivityLayout.applyCardPadding(context, views, height, scale, false);
        if (height >= 200 && height < 300) {
            int horizontal = WidgetActivityLayout.dp(context, 14);
            int vertical = WidgetActivityLayout.dp(context, 10);
            views.setViewPadding(R.id.widget_content, horizontal, vertical, horizontal,
                    vertical + WidgetActivityLayout.dp(context, 4));
        }
        for (int text : new int[]{R.id.widget_body, R.id.widget_subtitle, R.id.widget_details, R.id.widget_source})
            views.setTextColor(text, text == R.id.widget_body ? palette.foreground : palette.muted);
        views.setTextColor(R.id.widget_title, palette.primary);
        views.setTextColor(R.id.widget_action, palette.primary);
        views.setInt(R.id.widget_action, "setBackgroundResource", palette.actionDrawable);
        WidgetActionStyle.primary(context,views,id,palette);
        views.setImageViewResource(R.id.widget_icon, family == 7 ? R.drawable.widget_icon_repeat : family == 8 ? R.drawable.widget_icon_book : R.drawable.widget_icon_sunrise);
        views.setViewVisibility(R.id.widget_icon, View.VISIBLE);
        views.setViewVisibility(R.id.widget_body, View.VISIBLE);
        views.setContentDescription(R.id.widget_content, null);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        WidgetActivityLayout.configureButton(context, views, id, mode, true);
        int title = family == 7 ? R.string.widget_dhikr_now : family == 8 ? R.string.widget_ayah : family == 9 ? R.string.widget_companion : R.string.widget_after_prayer;
        WidgetAppearance.setText(views, context, id, R.id.widget_title, context.getString(title), rtl);
        views.setTextViewTextSize(R.id.widget_title, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 14));
        views.setTextViewTextSize(R.id.widget_subtitle, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 13));
        views.setTextViewTextSize(R.id.widget_details, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
        views.setTextViewTextSize(R.id.widget_source, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
        views.setTextViewTextSize(R.id.widget_action, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 13));
        if (height < 190 && scale > 1.3f) views.setTextViewTextSize(R.id.widget_action,
                android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 10));
        for (int text : new int[]{R.id.widget_subtitle, R.id.widget_details, R.id.widget_source}) views.setViewVisibility(text, View.GONE);
        views.setViewVisibility(R.id.widget_artwork, View.GONE);
        views.setViewVisibility(R.id.widget_progress, View.GONE);
        // A launcher cannot scroll. Reserve room for the action and use a smaller
        // reading prompt only when enlarged system text leaves little space in a short card.
        float bodySize = (width < 240 ? 19 : 22) / (height < 210 && scale > 1.3f ? scale : 1f);
        views.setTextViewTextSize(R.id.widget_body, android.util.TypedValue.COMPLEX_UNIT_SP,
                WidgetAppearance.sp(context, id, Math.max(10f, bodySize)));
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) throw new IllegalStateException();
            JSONObject[] window = WidgetActivityLayout.prayerWindow(plan, now);
            JSONObject today = window[0], next = window[1];
            if (family == 7 || family == 8) {
                String collection = family == 7 ? "dhikr" : "ayah";
                JSONArray entries = WidgetContent.load(context).getJSONArray(collection);
                long rotation = context.getSharedPreferences("azkar_widget_instances", 0).getLong("reading-" + id, 0);
                int index = Math.floorMod((int)(now / (family == 7 ? 7200000L : 86400000L) + rotation), entries.length());
                JSONObject entry = entries.getJSONObject(index), reading = entry.getJSONObject(language);
                boolean fits = width >= 280 && height >= 250 && scale <= 1.6f && fits(context, reading.getString("text"), width, height, 22, scale, WidgetAppearance.typeface(context, id, android.graphics.Typeface.NORMAL));
                WidgetAppearance.setText(views, context, id, R.id.widget_body, fits ? reading.getString("text") : context.getString(family == 8 ? R.string.widget_read_ayah : R.string.widget_read_dhikr), rtl);
                if (!fits) {
                    views.setTextViewTextSize(R.id.widget_body, android.util.TypedValue.COMPLEX_UNIT_SP,
                            WidgetAppearance.sp(context, id, height < 200 && scale > 1.3f ? 11 : 14));
                }
                // Short, enlarged cards cannot show even the fallback sentence
                // without clipping. The card still opens the complete reading.
                if (!fits && scale > 1.3f && height < 190) {
                    views.setViewVisibility(R.id.widget_body, View.GONE);
                    views.setContentDescription(R.id.widget_content,
                            context.getString(family == 8 ? R.string.widget_read_ayah : R.string.widget_read_dhikr));
                }
                String source = WidgetNumerals.text(reading.getString("reference"),language) + (reading.optString("attribution").isEmpty() ? "" : " · " + reading.optString("attribution"));
                WidgetAppearance.setText(views, context, id, R.id.widget_source, source, rtl);
                views.setViewVisibility(R.id.widget_source, height >= 190 && height >= 300 ? View.VISIBLE : View.GONE);
                if (height < 300) views.setContentDescription(R.id.widget_content, source);
                Intent readingIntent = new Intent(context, WidgetReadingActivity.class)
                        .setData(android.net.Uri.parse("azkar-widget://reading/" + id + "/" + collection + "/" + entry.getString("id")))
                        .putExtra("collection", collection).putExtra("readingId", entry.getString("id")).putExtra("language", language).putExtra("widgetId", id);
                PendingIntent open = PendingIntent.getActivity(context, id, readingIntent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                views.setOnClickPendingIntent(R.id.widget_content, open);
                WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_another_reading), rtl);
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
                if (family == 10) {
                    views.setViewVisibility(R.id.widget_body, previous == null ? View.GONE : View.VISIBLE);
                    if (previous != null) WidgetAppearance.setText(views, context, id, R.id.widget_body, previous.getString("label"), rtl);
                } else {
                    WidgetAppearance.setText(views, context, id, R.id.widget_body, context.getString(R.string.widget_after_prayer), rtl);
                }
                if (family == 10 && height < 190 && scale > 1.3f) {
                    views.setViewVisibility(R.id.widget_body, View.GONE);
                    views.setContentDescription(R.id.widget_content, context.getString(R.string.widget_after_prayer));
                }
                WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_start_after_prayer), rtl);
                if (family == 9) {
                    JSONArray prayers = today.getJSONArray("prayers");
                    int routine = now < prayers.getJSONObject(0).getLong("at") || now >= prayers.getJSONObject(4).getLong("at") ? 2
                            : now >= prayers.getJSONObject(2).getLong("at") ? 1 : 0;
                    String fixed = context.getSharedPreferences("azkar_widget_instances",0).getString("companion-mode-"+id,"smart");
                    if (fixed.equals("morning")) routine=0; else if(fixed.equals("evening"))routine=1;else if(fixed.equals("before_sleep"))routine=2;
                    JSONObject item = plan.getJSONArray("routines").getJSONObject(routine);
                    WidgetArtwork.apply(context,views,id,9,routine,width,height,scale);
                    route = item.getString("route");
                    WidgetAppearance.setText(views, context, id, R.id.widget_body, item.getString("label"), rtl);
                    if (height < 190 && scale > 1.3f) {
                        // A short launcher card cannot fit the routine label at
                        // enlarged text; keep the primary action and announce the
                        // selected routine on the tappable card instead.
                        views.setViewVisibility(R.id.widget_body, View.GONE);
                        views.setContentDescription(R.id.widget_content, item.getString("label"));
                    }
                    boolean active = now < item.getLong("validUntil") && java.util.TimeZone.getDefault().getID().equals(plan.getString("deviceTimeZone"));
                    WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(active && item.optBoolean("complete") ? R.string.widget_read_again : R.string.widget_continue), rtl);
                    if (height >= 200) {
                        String detail = "";
                        JSONObject progress = item.optJSONObject("progress");
                        if (progress != null && WidgetProgress.apply(context, views, id, active && plan.getBoolean("showProgress"),
                                item.optBoolean("complete") ? progress.optInt("total") : progress.optInt("done"), progress.optInt("total"), palette)) {
                            WidgetActivityLayout.applyCardPadding(context, views, height, scale, true);
                        }
                        if (active && plan.getBoolean("showProgress") && progress != null && progress.optInt("total") > 0) {
                            java.util.Locale locale = context.getResources().getConfiguration().getLocales().get(0);
                            detail = item.optBoolean("complete") ? context.getString(R.string.widget_done)
                                    : context.getString(R.string.widget_routine_progress, WidgetNumerals.text(Integer.toString(progress.optInt("done")),language), WidgetNumerals.text(Integer.toString(progress.optInt("total")),language));
                        }
                        WidgetAppearance.setText(views, context, id, R.id.widget_details, detail, rtl);
                        views.setViewVisibility(R.id.widget_details, detail.isEmpty() ? View.GONE : View.VISIBLE);
                        if (height < 300) {
                            // At this size, keep the selected routine and its action
                            // ahead of secondary progress chrome.
                            views.setViewVisibility(R.id.widget_details, View.GONE);
                        }
                    }
                }
                if(family == 10) WidgetArtwork.apply(context,views,id,10,0,width,height,scale);
                if (height >= 200 && (family != 10 || height >= 300)) {
                    views.setViewVisibility(R.id.widget_subtitle, View.VISIBLE);
                    String nextLabel = next.getLong("at") >= today.getLong("until") ? context.getString(R.string.widget_tomorrow, next.getString("label")) : next.getString("label");
                    WidgetAppearance.setText(views, context, id, R.id.widget_subtitle, context.getString(R.string.widget_next) + " · " + nextLabel + " " + next.getString("time"), rtl);
                }
                PendingIntent open = app(context, id, route);
                views.setOnClickPendingIntent(R.id.widget_content, open);
                views.setOnClickPendingIntent(R.id.widget_action, open);
            }
        } catch (Exception unavailable) {
            WidgetAppearance.setText(views, context, id, R.id.widget_body, context.getString(R.string.widget_refresh), rtl);
            WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_refresh), rtl);
            PendingIntent open = app(context, id, "#/home");
            views.setOnClickPendingIntent(R.id.widget_content, open);
            views.setOnClickPendingIntent(R.id.widget_action, open);
        }
        if (width < 260 && height < 280 && scale > 1.3f) {
            // Keep large-text cards within the launcher bounds. The header,
            // selected reading and action take priority over secondary chrome.
            views.setViewVisibility(R.id.widget_icon, View.GONE);
            views.setViewVisibility(R.id.widget_subtitle, View.GONE);
            views.setViewVisibility(R.id.widget_artwork, View.GONE);
            views.setViewVisibility(R.id.widget_details, View.GONE);
            views.setViewVisibility(R.id.widget_progress, View.GONE);
            views.setTextViewTextSize(R.id.widget_title, android.util.TypedValue.COMPLEX_UNIT_DIP, 16);
            views.setTextViewTextSize(R.id.widget_body, android.util.TypedValue.COMPLEX_UNIT_DIP, 20);
            views.setTextViewTextSize(R.id.widget_action, android.util.TypedValue.COMPLEX_UNIT_DIP, 16);
        }
        if (height < 190 && scale > 1.3f) {
            WidgetAppearance.setText(views, context, id, R.id.widget_action,
                    context.getString(R.string.widget_open_short), rtl);
            views.setContentDescription(R.id.widget_action, context.getString(title));
        }
        if (height < 140) {
            views.setViewVisibility(R.id.widget_header, View.GONE);
            views.setViewVisibility(R.id.widget_body, View.GONE);
            views.setViewVisibility(R.id.widget_subtitle, View.GONE);
            views.setViewVisibility(R.id.widget_details, View.GONE);
            WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(title), rtl);
            views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8), WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8));
            views.setViewVisibility(R.id.widget_configure, View.GONE);
        }
        return views;
    }
    private static PendingIntent app(Context context, int id, String route) {
        Intent intent = new Intent(context, MainActivity.class).setData(android.net.Uri.parse("azkar-widget://companion/" + id))
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", WidgetPolicy.validRoute(route) ? route : "#/home");
        return PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
    private static boolean fits(Context context, String text, int width, int height, int size, float fontScale, android.graphics.Typeface typeface) {
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTypeface(typeface);
        float density = context.getResources().getDisplayMetrics().density;
        paint.setTextSize(size * density * fontScale);
        android.text.StaticLayout layout = android.text.StaticLayout.Builder.obtain(text, 0, text.length(), paint, WidgetActivityLayout.dp(context, width - 32)).setIncludePad(true).build();
        return layout.getHeight() <= WidgetActivityLayout.dp(context, height - 156);
    }
}
