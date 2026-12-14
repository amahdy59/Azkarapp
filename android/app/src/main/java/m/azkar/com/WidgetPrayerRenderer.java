package m.azkar.com;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

/** Native live countdown and responsive timetable. Never writes worship state. */
final class WidgetPrayerRenderer {
    private WidgetPrayerRenderer() {}
    private static final int[] LABELS = {R.id.countdown_label_0, R.id.countdown_label_1, R.id.countdown_label_2, R.id.countdown_label_3, R.id.countdown_label_4};
    private static final int[] TIMES = {R.id.countdown_time_0, R.id.countdown_time_1, R.id.countdown_time_2, R.id.countdown_time_3, R.id.countdown_time_4};
    private static final int[] CELLS = {R.id.countdown_cell_0, R.id.countdown_cell_1, R.id.countdown_cell_2, R.id.countdown_cell_3, R.id.countdown_cell_4};
    private static final int[] ROWS = {R.id.timetable_row_0, R.id.timetable_row_1, R.id.timetable_row_2, R.id.timetable_row_3, R.id.timetable_row_4, R.id.timetable_row_5, R.id.timetable_row_6};
    private static final int[] ROW_LABELS = {R.id.timetable_label_0, R.id.timetable_label_1, R.id.timetable_label_2, R.id.timetable_label_3, R.id.timetable_label_4, R.id.timetable_label_5, R.id.timetable_label_6};
    private static final int[] ROW_TIMES = {R.id.timetable_time_0, R.id.timetable_time_1, R.id.timetable_time_2, R.id.timetable_time_3, R.id.timetable_time_4, R.id.timetable_time_5, R.id.timetable_time_6};
    private static final int[] ROW_ICONS = {R.id.timetable_icon_0, R.id.timetable_icon_1, R.id.timetable_icon_2, R.id.timetable_icon_3, R.id.timetable_icon_4, R.id.timetable_icon_5, R.id.timetable_icon_6};
    private static final int[] ICONS = {R.drawable.widget_icon_sunrise, R.drawable.widget_icon_sunrise, R.drawable.widget_icon_sun, R.drawable.widget_icon_sun, R.drawable.widget_icon_cloud_sun, R.drawable.widget_icon_sunset, R.drawable.widget_icon_moon};
    private static final int[] LAYOUTS = {R.layout.widget_countdown_compact, R.layout.widget_countdown_focus, R.layout.widget_countdown_strip, R.layout.widget_countdown_overview, R.layout.widget_countdown_expanded};
    private static final int[] FILL_LAYOUTS = {R.layout.widget_countdown_compact_fill, R.layout.widget_countdown_focus_fill, R.layout.widget_countdown_strip_fill, R.layout.widget_countdown_overview_fill, R.layout.widget_countdown_expanded_fill};

    static RemoteViews render(Context original, int id, Bundle options, long now) {
        JSONObject plan = WidgetNumerals.plan(WidgetPlanStore.read(original));
        String language = plan.optString("language", "ar");
        Context context = WidgetAppearance.localized(original, language);
        SharedPreferences prefs = context.getSharedPreferences("azkar_widget_instances", 0);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, WidgetAppearance.mode(context, id), WidgetAppearance.glass(context, id, plan));
        int width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 160);
        int height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 160);
        float scale = context.getResources().getConfiguration().fontScale;
        WidgetPrayerLayout.Size size = WidgetPrayerLayout.select(width, height, scale);
        boolean fill = "fill".equals(prefs.getString("density-" + id, "compact"));
        boolean compactRow = size == WidgetPrayerLayout.Size.COMPACT && width >= 180 && height >= 100 && scale <= 1.15f;
        RemoteViews views = new RemoteViews(context.getPackageName(), compactRow
                ? (fill ? R.layout.widget_countdown_compact_row_fill : R.layout.widget_countdown_compact_row)
                : (fill ? FILL_LAYOUTS : LAYOUTS)[size.ordinal()]);
        views.setInt(R.id.widget_root, "setLayoutDirection", language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        views.setInt(R.id.widget_content, "setBackgroundResource", palette.paperDrawable);
        views.setTextColor(R.id.prayer_recovery, palette.foreground);
        views.setTextViewText(R.id.prayer_recovery, context.getString(R.string.widget_prayer_refresh));
        boolean metadata = size == WidgetPrayerLayout.Size.OVERVIEW || size == WidgetPrayerLayout.Size.EXPANDED;
        if (metadata) {
            views.setContentDescription(R.id.widget_configure, context.getString(R.string.widget_configure));
            views.setInt(R.id.widget_configure, "setColorFilter", palette.muted);
            views.setOnClickPendingIntent(R.id.widget_configure, PendingIntent.getActivity(context, id,
                    new Intent(context, WidgetConfigurationActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        }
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
            JSONArray prayers = today.getJSONArray("prayers");
            WidgetProgress.prayer(context,views,id,plan,next.getLong("at"),now,height/Math.max(1f,scale)>=100);
            if (metadata) {
                boolean hijri = "hijri".equals(prefs.getString("calendar-" + id, "gregorian"));
                views.setTextViewText(R.id.prayer_date, WidgetNumerals.text(hijri ? today.optString("hijriDate", context.getString(R.string.widget_refresh)) : today.getString("date"),language));
                views.setTextViewText(R.id.prayer_location, plan.getString("location"));
                views.setViewVisibility(R.id.prayer_location, "hide".equals(prefs.getString("location-" + id, "show")) ? View.GONE : View.VISIBLE);
                views.setTextColor(R.id.prayer_date, palette.muted);
                views.setTextColor(R.id.prayer_location, palette.muted);
            }
            if (size == WidgetPrayerLayout.Size.EXPANDED) {
                // An odd physical-pixel remainder otherwise makes weighted columns unequal.
                int remainder = Math.floorMod(dp(context, width) - 2 * dp(context, 12) - 2 * dp(context, 4), 2);
                views.setViewPadding(R.id.prayer_timetable, 0, 0, remainder, 0);
                int[] order = {0, -1, -2, 1, 2, 3, 4};
                for (int row = 0; row < order.length; row++) {
                    JSONObject entry = order[row] >= 0 ? prayers.getJSONObject(order[row]) : today.optJSONObject(order[row] == -1 ? "sunrise" : "dhuha");
                    String label = entry != null ? entry.getString("label") : context.getString(order[row] == -1 ? R.string.widget_sunrise : R.string.widget_dhuha);
                    String time = entry != null ? format(context, plan, prefs, id, entry) : "—";
                    boolean selected = entry != null && next.getLong("at") == entry.getLong("at") && order[row] >= 0;
                    views.setTextViewText(ROW_LABELS[row], label);
                    views.setTextViewText(ROW_TIMES[row], WidgetRenderer.prayerTimeLabel(time, true));
                    views.setTextColor(ROW_LABELS[row], selected ? palette.onPrimary : palette.foreground);
                    views.setTextColor(ROW_TIMES[row], selected ? palette.onPrimary : palette.foreground);
                    views.setInt(ROWS[row], "setBackgroundResource", selected ? emphasis(context, id) : android.R.color.transparent);
                    views.setImageViewResource(ROW_ICONS[row], ICONS[row]);
                    views.setViewVisibility(ROW_ICONS[row], width < 340 ? View.GONE : View.VISIBLE);
                    views.setInt(ROW_ICONS[row], "setColorFilter", selected ? palette.onPrimary : palette.primary);
                    views.setContentDescription(ROWS[row], label + ", " + (entry == null ? context.getString(R.string.widget_time_unavailable) : time) + (selected ? ", " + context.getString(R.string.widget_next) : ""));
                    open(context, views, ROWS[row], id, entry == null ? "#/home" : entry.optString("route", "#/home"));
                }
            } else {
                if (size != WidgetPrayerLayout.Size.STRIP) {
                    String label = next.getString("label");
                    if (next.getLong("at") >= today.getLong("until")) label = context.getString(R.string.widget_tomorrow, label);
                    views.setTextViewText(R.id.prayer_next_label, label);
                    views.setTextViewText(R.id.prayer_next_time, WidgetRenderer.prayerTimeLabel(format(context, plan, prefs, id, next), true));
                    views.setTextColor(R.id.prayer_next_label, palette.primary);
                    views.setTextColor(R.id.prayer_next_time, palette.foreground);
                    int nextIcon=next.getString("id").equals("fajr")?R.drawable.widget_icon_sunrise:next.getString("id").equals("maghrib")?R.drawable.widget_icon_sunset:next.getString("id").equals("isha")?R.drawable.widget_icon_moon:next.getString("id").equals("asr")?R.drawable.widget_icon_cloud_sun:R.drawable.widget_icon_sun;
                    views.setImageViewResource(R.id.prayer_next_icon,nextIcon);
                    views.setInt(R.id.prayer_next_icon,"setColorFilter",palette.primary);
                    views.setViewVisibility(R.id.prayer_next_icon,size!=WidgetPrayerLayout.Size.COMPACT || width/Math.max(1f,scale)>=180?View.VISIBLE:View.GONE);
                    if (size == WidgetPrayerLayout.Size.COMPACT && (scale > 1.3f || height < 100)) {
                        views.setViewPadding(R.id.widget_content, dp(context, 8), dp(context, 4), dp(context, 8), dp(context, 4));
                        views.setTextViewTextSize(R.id.prayer_next_label, android.util.TypedValue.COMPLEX_UNIT_SP, 12);
                        views.setTextViewTextSize(R.id.prayer_next_time, android.util.TypedValue.COMPLEX_UNIT_SP,
                                height / Math.max(1, scale) < 50 ? 12 : 16);
                        if (height / Math.max(1, scale) < 50) {
                            views.setViewPadding(R.id.widget_content, dp(context, 8), dp(context, 2), dp(context, 8), dp(context, 2));
                            // One native text layout avoids paying for two large Arabic line boxes.
                            android.text.SpannableStringBuilder headline = new android.text.SpannableStringBuilder(label + "\n");
                            headline.append(WidgetRenderer.prayerTimeLabel(format(context, plan, prefs, id, next), true));
                            headline.setSpan(new android.text.style.RelativeSizeSpan(0.65f), 0, label.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                            headline.setSpan(new android.text.style.ForegroundColorSpan(palette.primary), 0, label.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                            views.setViewVisibility(R.id.prayer_next_label, View.GONE);
                            views.setTextViewText(R.id.prayer_next_time, headline);
                        }
                    }
                    views.setContentDescription(R.id.prayer_summary, context.getString(R.string.widget_next) + ", " + label + ", " + format(context, plan, prefs, id, next));
                    boolean art = WidgetPrayerLayout.artwork(size, width, height, scale, "show".equals(prefs.getString("artwork-" + id, "hide")));
                    views.setViewVisibility(R.id.prayer_artwork, art ? View.VISIBLE : View.GONE);
                    String mode = WidgetAppearance.mode(context,id);
                    views.setImageViewResource(R.id.prayer_artwork, mode.equals("light") ? R.drawable.wz_mosque_arch_light : mode.equals("dark") ? R.drawable.wz_mosque_arch_dark : R.drawable.wz_mosque_arch_midnight);
                    // Transparent SRC_ATOP removes the earlier monochrome tint
                    // when a host reapplies these views; SVG gradients remain intact.
                    views.setInt(R.id.prayer_artwork, "setColorFilter", android.graphics.Color.TRANSPARENT);
                    views.setViewPadding(R.id.prayer_summary_text, 0, 0, 0, 0);
                    if (art && size==WidgetPrayerLayout.Size.OVERVIEW) {
                        views.setTextViewTextSize(R.id.prayer_next_label,android.util.TypedValue.COMPLEX_UNIT_SP,14);
                        views.setTextViewTextSize(R.id.prayer_next_time,android.util.TypedValue.COMPLEX_UNIT_SP,22);
                    }
                }
                if (size == WidgetPrayerLayout.Size.STRIP || size == WidgetPrayerLayout.Size.OVERVIEW) {
                    JSONArray measured = new JSONArray();
                    for (int p = 0; p < 5; p++) measured.put(new JSONObject().put("label", prayers.getJSONObject(p).getString("label"))
                            .put("time", format(context, plan, prefs, id, prayers.getJSONObject(p))));
                    float cellWidth = (width - 24) / 5f - 8;
                    float labelSize = WidgetRenderer.prayerTextSize(context, measured, false, false, 12, cellWidth, true);
                    float timeSize = WidgetRenderer.prayerTextSize(context, measured, true, true, 14, cellWidth, true);
                    for (int p = 0; p < 5; p++) {
                        JSONObject entry = prayers.getJSONObject(p);
                        boolean selected = next.getLong("at") == entry.getLong("at");
                        String time = format(context, plan, prefs, id, entry);
                        views.setTextViewText(LABELS[p], entry.getString("label"));
                        views.setTextViewText(TIMES[p], WidgetRenderer.prayerTimeLabel(time, true));
                        views.setTextViewTextSize(LABELS[p], android.util.TypedValue.COMPLEX_UNIT_SP, labelSize);
                        views.setTextViewTextSize(TIMES[p], android.util.TypedValue.COMPLEX_UNIT_SP, timeSize);
                        views.setInt(TIMES[p],"setPaintFlags",android.graphics.Paint.ANTI_ALIAS_FLAG | (selected?android.graphics.Paint.FAKE_BOLD_TEXT_FLAG:0));
                        views.setTextColor(LABELS[p], selected ? palette.onPrimary : palette.foreground);
                        views.setTextColor(TIMES[p], selected ? palette.onPrimary : palette.foreground);
                        views.setInt(CELLS[p], "setBackgroundResource", selected ? emphasis(context, id) : android.R.color.transparent);
                        views.setContentDescription(CELLS[p], entry.getString("label") + ", " + time + (selected ? ", " + context.getString(R.string.widget_next) : ""));
                        open(context, views, CELLS[p], id, entry.getString("route"));
                    }
                }
            }
            if (size != WidgetPrayerLayout.Size.STRIP) {
                views.setTextColor(R.id.prayer_remaining_label, palette.muted);
                views.setTextViewText(R.id.prayer_remaining_label,
                        size == WidgetPrayerLayout.Size.EXPANDED && next.getLong("at") >= today.getLong("until")
                                ? context.getString(R.string.widget_tomorrow, next.getString("label")) : context.getString(R.string.widget_remaining));
                views.setContentDescription(R.id.prayer_countdown_group, context.getString(R.string.widget_remaining)
                        + ", " + next.getString("label") + ", " + format(context, plan, prefs, id, next));
                views.setTextColor(R.id.prayer_countdown, palette.primary);
                views.setTextViewText(R.id.prayer_countdown,WidgetNumerals.remaining(context,next.getLong("at"),now,language));
                views.setViewVisibility(R.id.prayer_countdown_group, !compactRow && height / Math.max(1, scale) < 140 ? View.GONE : View.VISIBLE);
            }
            open(context, views, R.id.widget_content, id, next.getString("route"));
        } catch (Exception unavailable) {
            android.util.Log.w("WidgetPrayerRenderer", "Prayer projection unavailable", unavailable);
            if (metadata) views.setViewVisibility(R.id.prayer_metadata, View.GONE);
            if (size == WidgetPrayerLayout.Size.EXPANDED) views.setViewVisibility(R.id.prayer_timetable, View.GONE);
            else {
                if (size != WidgetPrayerLayout.Size.STRIP) views.setViewVisibility(R.id.prayer_summary, View.GONE);
                if (size == WidgetPrayerLayout.Size.STRIP || size == WidgetPrayerLayout.Size.OVERVIEW) views.setViewVisibility(R.id.prayer_strip, View.GONE);
            }
            views.setViewVisibility(R.id.widget_progress, View.GONE);
            views.setViewVisibility(R.id.prayer_recovery, View.VISIBLE);
            open(context, views, R.id.widget_content, id, "#/home");
        }
        return views;
    }

    private static String format(Context context, JSONObject plan, SharedPreferences prefs, int id, JSONObject entry) throws Exception {
        String clock = prefs.getString("clock-" + id, "app");
        String language = plan.getString("language");
        if ("app".equals(clock)) return WidgetNumerals.text(entry.getString("time"),language);
        Locale locale = Locale.forLanguageTag(language);
        boolean full = "24".equals(clock) || "app".equals(clock) && !entry.getString("time").trim().matches(".*(AM|PM|ص|م)$");
        DateFormat format = new SimpleDateFormat(full ? "HH:mm" : "h:mm a", locale);
        format.setTimeZone(TimeZone.getTimeZone(plan.getString("timeZone")));
        return WidgetNumerals.text(format.format(new Date(entry.getLong("at"))),language);
    }

    private static int emphasis(Context context, int id) {
        String mode = WidgetAppearance.mode(context, id);
        return mode.equals("light") ? R.drawable.widget_action_light : mode.equals("dark") ? R.drawable.widget_action_dark : R.drawable.widget_action_midnight;
    }
    private static int dp(Context context, int value) { return WidgetActivityLayout.dp(context, value); }
    private static void open(Context context, RemoteViews views, int target, int id, String route) {
        if (!WidgetPolicy.validRoute(route)) route = "#/home";
        Intent intent = new Intent(context, MainActivity.class).setData(android.net.Uri.parse("azkar-widget://open/" + id + "/" + target))
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", route);
        views.setOnClickPendingIntent(target, PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
}
