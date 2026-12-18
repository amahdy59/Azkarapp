package m.azkar.com;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

/** The two focused Figma prayer layouts share the validated projection and appearance settings. */
final class WidgetFigmaPrayerRenderer {
    private WidgetFigmaPrayerRenderer() {}
    private static final int[] ROWS = {R.id.timetable_row_0, R.id.timetable_row_1, R.id.timetable_row_2, R.id.timetable_row_3};
    private static final int[] CELLS = {R.id.timetable_cell_0, R.id.timetable_cell_1, R.id.timetable_cell_2, R.id.timetable_cell_3, R.id.timetable_cell_4, R.id.timetable_cell_5, R.id.timetable_cell_6, R.id.timetable_cell_7};
    private static final int[] LABELS = {R.id.timetable_label_0, R.id.timetable_label_1, R.id.timetable_label_2, R.id.timetable_label_3, R.id.timetable_label_4, R.id.timetable_label_5, R.id.timetable_label_6, R.id.timetable_label_7};
    private static final int[] TIMES = {R.id.timetable_time_0, R.id.timetable_time_1, R.id.timetable_time_2, R.id.timetable_time_3, R.id.timetable_time_4, R.id.timetable_time_5, R.id.timetable_time_6, R.id.timetable_time_7};
    private static final int[] ICONS = {R.id.timetable_icon_0, R.id.timetable_icon_1, R.id.timetable_icon_2, R.id.timetable_icon_3, R.id.timetable_icon_4, R.id.timetable_icon_5, R.id.timetable_icon_6, R.id.timetable_icon_7};

    static RemoteViews renderWithPlan(Context original, int family, int id, Bundle options, long now, JSONObject customPlan) {
        JSONObject plan = WidgetNumerals.plan(customPlan != null ? customPlan : WidgetPlanStore.read(original));
        String language = plan.optString("language", original.getResources().getConfiguration().getLocales().get(0).getLanguage());
        Context context = WidgetAppearance.localized(original, language);
        boolean rtl = "ar".equals(language), timetable = family == 12;
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, id, plan);
        int width = WidgetActivityLayout.widthDp(context, options, timetable ? 344 : 180);
        int height = WidgetActivityLayout.heightDp(context, options, timetable ? 236 : 92);
        float scale = WidgetAppearance.fontScale(context, id);
        RemoteViews views = new RemoteViews(context.getPackageName(), WidgetFont.prayerLayout(context, id, timetable ? R.layout.widget_prayer_timetable : R.layout.widget_next_prayer));
        views.setInt(R.id.widget_root, "setBackgroundResource", palette.paperDrawable);
        views.setInt(R.id.widget_root, "setLayoutDirection", rtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        WidgetActivityLayout.configureButton(context, views, id, WidgetAppearance.mode(context, id),
                timetable ? width >= 320 : width >= 180 && height >= 84);
        views.setTextColor(R.id.widget_title, palette.foreground);
        views.setTextColor(R.id.widget_body, palette.foreground);
        views.setTextColor(R.id.widget_details, palette.muted);
        views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context, timetable ? 14 : 12), WidgetActivityLayout.dp(context, timetable ? 10 : 3), WidgetActivityLayout.dp(context, timetable ? 14 : 12), WidgetActivityLayout.dp(context, timetable ? 10 : 3));
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) throw new IllegalStateException("Projection unavailable");
            JSONArray days = plan.getJSONArray("prayerDays");
            JSONObject today = null, next = null, previous = null;
            int dayIndex = -1;
            for (int d = 0; d < days.length(); d++) {
                JSONObject day = days.getJSONObject(d);
                if (WidgetPolicy.active(day.getLong("from"), day.getLong("until"), now)) { today = day; dayIndex = d; }
                JSONArray prayers = day.getJSONArray("prayers");
                for (int p = 0; p < prayers.length(); p++) {
                    JSONObject prayer = prayers.getJSONObject(p);
                    long at = prayer.getLong("at");
                    if (at > now && (next == null || at < next.getLong("at"))) next = prayer;
                    if (at <= now && (previous == null || at > previous.getLong("at"))) previous = prayer;
                }
            }
            if (today == null || next == null || dayIndex < 0) throw new IllegalStateException("No current prayer");
            if (timetable) renderTimetable(context, views, plan, today, dayIndex, next, id, now, palette, width, height, scale, rtl);
            else renderNext(context, views, plan, today, next, id, now, palette, width, height, scale, rtl);
            long previousAt = previous == null ? plan.optLong("previousPrayerAt") : previous.getLong("at");
            WidgetProgress.edge(views, rtl, WidgetPrayerInterval.level(previousAt, next.getLong("at"), now), palette);
        } catch (Exception unavailable) {
            android.util.Log.w("WidgetFigmaPrayerRenderer", "Prayer projection unavailable", unavailable);
            WidgetAppearance.setText(views, context, id, R.id.widget_title, context.getString(R.string.widget_prayer_refresh), rtl);
            WidgetAppearance.setText(views, context, id, R.id.widget_body, context.getString(R.string.widget_open), rtl);
            views.setViewVisibility(R.id.widget_progress, View.GONE);
            if (timetable) for (int row : ROWS) views.setViewVisibility(row, View.GONE);
            open(context, views, R.id.widget_content, id, "#/home");
        }
        return views;
    }

    private static void renderNext(Context context, RemoteViews views, JSONObject plan, JSONObject today, JSONObject next, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale, boolean rtl) throws Exception {
        String label = next.getString("label");
        if (next.getLong("at") >= today.getLong("until")) label = context.getString(R.string.widget_tomorrow, label);
        String time = time(context, plan, id, next);
        String remaining = WidgetNumerals.remaining(context, next.getLong("at"), now, plan.getString("language"));
        WidgetAppearance.setText(views, context, id, R.id.widget_title,
                context.getString(R.string.widget_next_prayer) + " · " + label, rtl);
        WidgetAppearance.setText(views, context, id, R.id.widget_body, time, rtl);
        WidgetAppearance.setText(views, context, id, R.id.widget_details,
                context.getString(R.string.widget_countdown_remaining, remaining), rtl);
        views.setTextColor(R.id.widget_title, palette.primary);
        float timeSp = WidgetAppearance.sp(context, id, height / scale >= 140 ? 30 : 22);
        float timeWidth = WidgetFont.widthDp(context, id, time, timeSp);
        timeSp *= Math.min(1f, Math.max(1f, width - 28f) / Math.max(1f, timeWidth * 1.1f));
        views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, timeSp);
        views.setTextViewTextSize(R.id.widget_details, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 13));
        if (width / scale < 160 || height < 84 * scale) {
            views.setViewVisibility(R.id.widget_title, View.GONE);
            views.setViewVisibility(R.id.widget_icon, View.GONE);
            views.setViewVisibility(R.id.widget_details, View.GONE);
            WidgetAppearance.setText(views, context, id, R.id.widget_body, label + "\n" + time, rtl);
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 14));
        }
        views.setContentDescription(R.id.widget_root, context.getString(R.string.widget_next_prayer) + ", " + label + ", " + time + ", " + remaining);
        open(context, views, R.id.widget_content, id, next.getString("route"));
    }

    private static void renderTimetable(Context context, RemoteViews views, JSONObject plan, JSONObject today, int dayIndex, JSONObject next, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale, boolean rtl) throws Exception {
        JSONArray days = plan.getJSONArray("prayerDays");
        JSONObject day = next.getLong("at") >= today.getLong("until") && dayIndex + 1 < days.length() ? days.getJSONObject(dayIndex + 1) : today;
        SharedPreferences prefs = context.getSharedPreferences("azkar_widget_instances", 0);
        boolean hijri = "hijri".equals(prefs.getString("calendar-" + id, "gregorian"));
        WidgetAppearance.setText(views, context, id, R.id.widget_title, hijri ? day.optString("hijriDate", day.getString("date")) : day.getString("date"), rtl);
        WidgetAppearance.setText(views, context, id, R.id.widget_details, plan.getString("location"), rtl);
        views.setInt(R.id.widget_date_icon, "setColorFilter", palette.primary);
        views.setInt(R.id.widget_location_icon, "setColorFilter", palette.muted);
        boolean compact = height < 228 * scale || width / scale < 300;
        views.setViewVisibility(R.id.widget_details, compact || "hide".equals(prefs.getString("location-" + id, "show")) ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_location_icon, compact || "hide".equals(prefs.getString("location-" + id, "show")) ? View.GONE : View.VISIBLE);
        if (compact) {
            for (int row : ROWS) views.setViewVisibility(row, View.GONE);
            WidgetAppearance.setText(views, context, id, R.id.widget_body, context.getString(R.string.widget_next_prayer) + " · " + next.getString("label") + "\n" + time(context, plan, id, next), rtl);
            views.setViewVisibility(R.id.widget_body, View.VISIBLE);
            open(context, views, R.id.widget_content, id, next.getString("route"));
            return;
        }
        views.setViewVisibility(R.id.widget_body, View.GONE);
        for (int row : ROWS) views.setViewVisibility(row, View.VISIBLE);
        String mode = WidgetAppearance.mode(context, id);
        int band = WidgetActivityLayout.themed(mode, R.drawable.widget_timetable_band_light, R.drawable.widget_timetable_band_dark, R.drawable.widget_timetable_band_midnight);
        int active = WidgetActivityLayout.themed(mode, R.drawable.widget_timetable_active_light, R.drawable.widget_timetable_active_dark, R.drawable.widget_timetable_active_midnight);
        views.setInt(R.id.timetable_row_1, "setBackgroundResource", band);
        views.setInt(R.id.timetable_row_3, "setBackgroundResource", band);
        JSONArray prayers = day.getJSONArray("prayers");
        JSONObject[] entries = {prayers.getJSONObject(0), prayers.getJSONObject(2), day.optJSONObject("sunrise"), prayers.getJSONObject(3), day.optJSONObject("dhuha"), prayers.getJSONObject(4), prayers.getJSONObject(1), null};
        for (int i = 0; i < entries.length; i++) {
            JSONObject item = entries[i];
            if (i == 7) {
                JSONObject supporting = day.optJSONObject("supportingTimes");
                long at = supporting == null ? 0 : supporting.optLong("lastThirdStart");
                boolean prefer24 = !prayers.getJSONObject(0).optString("time").trim().matches(".*(AM|PM|ص|م)$");
                String value = at > 0 ? WidgetPrayerRenderer.formatInstant(context, plan, prefs, id, at, prefer24) : "—";
                item = new JSONObject().put("label", context.getString(R.string.widget_last_third))
                        .put("time", value).put("route", "#/home");
            }
            if (item == null) { views.setViewVisibility(CELLS[i], View.INVISIBLE); continue; }
            views.setViewVisibility(CELLS[i], View.VISIBLE);
            boolean selected = i != 7 && next.getLong("at") == item.getLong("at") && !"sunrise".equals(item.optString("id")) && !"dhuha".equals(item.optString("id"));
            String label = i == 4 ? context.getString(R.string.widget_duha) : item.getString("label");
            String displayTime = i == 7 ? item.getString("time") : time(context, plan, id, item);
            WidgetAppearance.setText(views, context, id, LABELS[i], label, rtl);
            CharSequence styledTime = WidgetRenderer.prayerTimeLabel(displayTime, true, 0.7f,
                    selected ? palette.onPrimary : palette.muted);
            WidgetAppearance.setText(views, context, id, TIMES[i], styledTime, rtl);
            float timeSp = WidgetAppearance.sp(context, id, 16);
            float labelSp = WidgetAppearance.sp(context, id, 15);
            float timeWidth = WidgetFont.widthDp(context, id, styledTime, timeSp);
            float labelWidth = WidgetFont.widthDp(context, id, label, labelSp);
            // Subtract card insets, cell margins/padding and text gaps before reserving an icon.
            float available = (width - 28) / 2f - 24 - timeWidth;
            boolean iconFits = available >= labelWidth + 16;
            views.setViewVisibility(ICONS[i], iconFits ? View.VISIBLE : View.GONE);
            float labelSpace = iconFits ? available - 16 : available;
            views.setTextViewTextSize(LABELS[i], TypedValue.COMPLEX_UNIT_SP,
                    labelSp * Math.min(1f, Math.max(1f, labelSpace) / Math.max(1f, labelWidth)));
            views.setTextViewTextSize(TIMES[i], TypedValue.COMPLEX_UNIT_SP, timeSp);
            views.setTextColor(LABELS[i], selected ? palette.onPrimary : palette.foreground);
            views.setTextColor(TIMES[i], selected ? palette.onPrimary : palette.foreground);
            views.setInt(ICONS[i], "setColorFilter", selected ? palette.onPrimary : palette.primary);
            views.setInt(CELLS[i], "setBackgroundResource", selected ? active : android.R.color.transparent);
            views.setContentDescription(CELLS[i], label + ", " + displayTime + (selected ? ", " + context.getString(R.string.widget_next) : ""));
            open(context, views, CELLS[i], id, item.getString("route"));
        }
        views.setContentDescription(R.id.widget_root, context.getString(R.string.widget_prayer_timetable) + ", " + plan.getString("location"));
        open(context, views, R.id.widget_content, id, next.getString("route"));
    }

    private static String time(Context context, JSONObject plan, int id, JSONObject entry) throws Exception {
        String language = plan.getString("language");
        String clock = context.getSharedPreferences("azkar_widget_instances", 0).getString("clock-" + id, "app");
        if ("app".equals(clock)) return WidgetNumerals.text(entry.getString("time"), language);
        DateFormat format = new SimpleDateFormat("24".equals(clock) ? "HH:mm" : "h:mm a", Locale.forLanguageTag(language));
        format.setTimeZone(TimeZone.getTimeZone(plan.getString("timeZone")));
        return WidgetNumerals.text(format.format(new Date(entry.getLong("at"))), language);
    }

    private static void open(Context context, RemoteViews views, int target, int id, String route) {
        if (!WidgetPolicy.validRoute(route)) route = "#/home";
        Intent intent = new Intent(context, MainActivity.class).setData(android.net.Uri.parse("azkar-widget://open/" + id + "/" + target))
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", route);
        views.setOnClickPendingIntent(target, PendingIntent.getActivity(context, id + target, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
}
