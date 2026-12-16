package m.azkar.com;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

/** Native layouts share the product's generated semantic colours and icons.
 * Rendering never writes application progress, reading positions or counts. */
final class WidgetRenderer {
    private WidgetRenderer() {}
    static RemoteViews render(Context original, int family, int id, Bundle options, long now) {
        android.appwidget.AppWidgetProviderInfo provider = AppWidgetManager.getInstance(original).getAppWidgetInfo(id);
        boolean rail = family == 5 || provider != null && PrayerRailWidget.class.getName().equals(provider.provider.getClassName());
        boolean nextOnly = family == 6 || provider != null && NextPrayerWidget.class.getName().equals(provider.provider.getClassName());
        boolean countdown = family == 7 || provider != null && PrayerCountdownWidget.class.getName().equals(provider.provider.getClassName());
        boolean timetable = family == 8 || provider != null && PrayerTimetableWidget.class.getName().equals(provider.provider.getClassName());
        if (family == 5 || family == 6 || family == 7 || family == 8) family = 0;
        JSONObject plan = WidgetPlanStore.read(original);
        String language = plan.optString("language", original.getResources().getConfiguration().getLocales().get(0).getLanguage());
        Context context = WidgetAppearance.localized(original, language);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, WidgetAppearance.mode(context, id), WidgetAppearance.glass(context, id, plan));
        int width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320);
        int height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 240);
        float scale = context.getResources().getConfiguration().fontScale;
        boolean overview = family == 0 && width / scale >= 300 && height >= 150 * scale && (rail || height < 200 * scale);
        int[] layouts = {R.layout.widget_prayer, R.layout.widget_routines, R.layout.widget_reading, R.layout.widget_tasbih, R.layout.widget_hadith};
        int layout = family == 2 && height < 170 ? R.layout.widget_quran_compact
                : family == 3 && width >= 300 && height >= 210 && height < 300 && scale <= 1.3f ? R.layout.widget_tasbih_wide : layouts[family];
        if (rail) layout = R.layout.widget_prayer_rail;
        if (nextOnly) layout = R.layout.widget_next_prayer;
        if (countdown) layout = R.layout.widget_prayer_countdown;
        if (timetable) layout = R.layout.widget_prayer_timetable;
        if (overview) layout = R.layout.widget_prayer_overview_v2;
        boolean dense = !"fill".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("density-" + id, "compact"));
        if (rail || family == 0 && height < 140 * scale) dense = false;
        if (dense && !nextOnly && !countdown && !timetable && !overview) {
            if (rail) layout = R.layout.widget_prayer_rail_dense;
            else if (layout == R.layout.widget_quran_compact) layout = R.layout.widget_quran_compact_dense;
            else if (layout == R.layout.widget_tasbih_wide) layout = R.layout.widget_tasbih_wide_dense;
            else layout = new int[]{R.layout.widget_prayer_dense, R.layout.widget_routines_dense, R.layout.widget_reading_dense, R.layout.widget_tasbih_dense, R.layout.widget_hadith_dense}[family];
        }
        RemoteViews views = new RemoteViews(context.getPackageName(), layout);
        views.setInt(nextOnly || countdown || timetable || overview ? R.id.widget_root : dense ? R.id.widget_content : R.id.widget_root,
                "setBackgroundResource", palette.paperDrawable);
        if (rail && !WidgetAppearance.glass(context, id, plan)) {
            String mode = WidgetAppearance.mode(context, id);
            views.setInt(dense ? R.id.widget_content : R.id.widget_root, "setBackgroundResource",
                    mode.equals("light") ? R.drawable.widget_rail_action_light : mode.equals("dark") ? R.drawable.widget_rail_action_dark : R.drawable.widget_rail_action_midnight);
        }
        views.setInt(R.id.widget_root, "setLayoutDirection", language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        int pad = WidgetActivityLayout.dp(context, height < 200 || scale > 1.3f ? 12 : 16);
        int verticalPad = WidgetActivityLayout.dp(context, 8);
        views.setViewPadding(R.id.widget_content, pad, verticalPad, pad, verticalPad);
        if (timetable) views.setViewPadding(R.id.widget_content,
                WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, height < 228 * scale ? 8 : 20),
                WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, height < 228 * scale ? 8 : 20));
        if (nextOnly) views.setViewPadding(R.id.widget_content, pad, WidgetActivityLayout.dp(context, 2), pad, WidgetActivityLayout.dp(context, 2));
        if (overview) views.setViewPadding(R.id.widget_content, pad, WidgetActivityLayout.dp(context, 8), pad, WidgetActivityLayout.dp(context, 4));
        if (family == 2 && height < 170) views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8), WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8));
        views.setTextColor(R.id.widget_title, palette.primary);
        int[] icons = {R.drawable.widget_icon_clock, R.drawable.widget_icon_sunrise, R.drawable.widget_icon_book, R.drawable.widget_icon_repeat, R.drawable.widget_icon_book};
        views.setImageViewResource(R.id.widget_icon, icons[family]);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        views.setInt(R.id.widget_configure, "setColorFilter", palette.muted);
        views.setViewVisibility(R.id.widget_icon, width / scale < 160 ? View.GONE : View.VISIBLE);
        if (overview || timetable) views.setViewVisibility(R.id.widget_icon, View.GONE);
        Intent configure = new Intent(context, WidgetConfigurationActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        views.setOnClickPendingIntent(R.id.widget_configure, PendingIntent.getActivity(context, id, configure, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        views.setContentDescription(R.id.widget_configure, context.getString(R.string.widget_configure));
        if (family != 1) {
            for (int text : new int[]{R.id.widget_body, R.id.widget_subtitle, R.id.widget_details}) views.setTextColor(text, text == R.id.widget_body ? palette.foreground : palette.muted);
        }
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) throw new IllegalStateException();
            if (nextOnly || countdown) nextPrayer(context, views, plan, id, now, palette, width, height, scale, countdown);
            else if (timetable) timetable(context, views, plan, id, now, palette, width, height, scale);
            else if (overview) overview(context, views, plan, id, now, palette);
            else if (family == 0) prayer(context, views, plan, id, now, palette, width, height, scale, rail);
            else if (family == 1) routines(context, views, plan, id, now, palette, height, scale);
            else reading(context, views, plan, family, id, now, palette, width, height, scale);
        } catch (Exception ignored) {
            int[] titles = {R.string.widget_prayers, R.string.widget_wirds, R.string.widget_quran, R.string.widget_tasbih, R.string.widget_hadith};
            WidgetFont.setText(context, id, views, R.id.widget_title, context.getString(titles[family]));
            if (nextOnly || countdown || timetable || overview) {
                WidgetFont.setText(context, id, views, R.id.widget_title, context.getString(timetable ? R.string.widget_prayer_timetable : countdown ? R.string.widget_prayer_countdown : R.string.widget_next_prayer));
                WidgetFont.setText(context, id, views, R.id.widget_body, context.getString(R.string.widget_prayer_refresh));
                views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, 14);
                views.setViewVisibility(R.id.widget_body, View.VISIBLE);
                views.setViewVisibility(R.id.widget_details, View.GONE);
                views.setViewVisibility(R.id.widget_progress, View.GONE);
                if (timetable) for (int row : TIMETABLE_ROWS) views.setViewVisibility(row, View.GONE);
                if (overview) views.setViewVisibility(R.id.widget_prayer_row, View.GONE);
            } else if (family == 1) {
                int[] labels = {R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep, R.string.widget_quran_short};
                for (int i = 0; i < 4; i++) {
                    WidgetFont.setText(context, id, views, ROUTINE_LABELS[i], context.getString(labels[i]));
                    WidgetFont.setText(context, id, views, ROUTINE_STATUSES[i], context.getString(R.string.widget_refresh));
                    views.setTextColor(ROUTINE_LABELS[i], palette.foreground);
                    views.setTextColor(ROUTINE_STATUSES[i], palette.muted);
                    views.setInt(ROUTINE_CELLS[i], "setBackgroundResource", palette.tileDrawable);
                    views.setInt(ROUTINE_ICONS[i], "setColorFilter", palette.primary);
                }
            } else {
                WidgetFont.setText(context, id, views, R.id.widget_body, context.getString(family == 0 ? R.string.widget_prayer_refresh : R.string.widget_refresh));
                views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, 16);
                views.setViewVisibility(R.id.widget_subtitle, View.GONE);
                views.setViewVisibility(R.id.widget_details, View.GONE);
                if (family == 0) views.setViewVisibility(R.id.widget_prayer_row, View.GONE);
                if (rail) { views.setViewVisibility(R.id.widget_header, View.VISIBLE); views.setViewVisibility(R.id.widget_prayer_main, View.VISIBLE); }
                else {
                    views.setViewVisibility(R.id.widget_source, View.GONE);
                    views.setViewVisibility(R.id.widget_action, View.GONE);
                    if (family == 3) { views.setViewVisibility(R.id.widget_ring, View.GONE); views.setViewVisibility(R.id.widget_target, View.GONE); }
                }
            }
            open(context, views, R.id.widget_root, id, "#/home");
        }
        return views;
    }

    private static void overview(Context context, RemoteViews views, JSONObject plan, int id, long now,
            WidgetAppearance.Palette palette) throws Exception {
        JSONArray days = plan.getJSONArray("prayerDays");
        JSONObject today = null, next = null, previous = null;
        int todayIndex = -1;
        for (int d = 0; d < days.length(); d++) {
            JSONObject day = days.getJSONObject(d);
            if (WidgetPolicy.active(day.getLong("from"), day.getLong("until"), now)) { today = day; todayIndex = d; }
            JSONArray prayers = day.getJSONArray("prayers");
            for (int p = 0; p < prayers.length(); p++) {
                JSONObject prayer = prayers.getJSONObject(p);
                long at = prayer.getLong("at");
                if (at > now && (next == null || at < next.getLong("at"))) next = prayer;
                if (at <= now && (previous == null || at > previous.getLong("at"))) previous = prayer;
            }
        }
        if (today == null || next == null || now >= days.getJSONObject(6).getLong("until")) throw new IllegalStateException();
        JSONObject scheduleDay = next.getLong("at") >= today.getLong("until") && todayIndex + 1 < days.length()
                ? days.getJSONObject(todayIndex + 1) : today;
        String mode = WidgetAppearance.mode(context, id);
        int pill = mode.equals("light") ? R.drawable.widget_tile_light
                : mode.equals("dark") ? R.drawable.widget_tile_dark : R.drawable.widget_tile_midnight;
        views.setInt(R.id.widget_countdown_pill, "setBackgroundResource", pill);
        views.setInt(R.id.widget_date_icon, "setColorFilter", palette.primary);
        views.setInt(R.id.widget_location_icon, "setColorFilter", palette.muted);
        views.setInt(R.id.widget_remaining_icon, "setColorFilter", palette.primary);
        boolean hijri = "hijri".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("calendar-" + id, "gregorian"));
        WidgetFont.setText(context, id, views, R.id.widget_title, hijri ? scheduleDay.optString("hijriDate", context.getString(R.string.widget_refresh)) : scheduleDay.getString("date"));
        views.setTextColor(R.id.widget_title, palette.foreground);
        WidgetFont.setText(context, id, views, R.id.widget_subtitle, plan.getString("location"));
        WidgetFont.setText(context, id, views, R.id.widget_next_label, context.getString(R.string.widget_next_prayer) + " · " + next.getString("label"));
        views.setTextColor(R.id.widget_next_label, palette.primary);
        WidgetFont.setText(context, id, views, R.id.widget_body, next.getString("time"));
        long minutes = Math.max(1, (next.getLong("at") - now + 59999) / 60000);
        java.util.Locale locale = context.getResources().getConfiguration().getLocales().get(0);
        android.icu.text.MeasureFormat measure = android.icu.text.MeasureFormat.getInstance(locale, android.icu.text.MeasureFormat.FormatWidth.SHORT);
        String duration = minutes >= 60
                ? measure.formatMeasures(new android.icu.util.Measure(minutes / 60, android.icu.util.MeasureUnit.HOUR),
                        new android.icu.util.Measure(minutes % 60, android.icu.util.MeasureUnit.MINUTE))
                : measure.format(new android.icu.util.Measure(minutes, android.icu.util.MeasureUnit.MINUTE));
        WidgetFont.setText(context, id, views, R.id.widget_details, context.getString(R.string.widget_left_after, duration));
        views.setTextColor(R.id.widget_details, palette.primary);
        JSONArray prayers = scheduleDay.getJSONArray("prayers");
        for (int i = 0; i < 5; i++) {
            JSONObject prayer = prayers.getJSONObject(i);
            boolean selected = next.getLong("at") == prayer.getLong("at");
            WidgetFont.setText(context, id, views, PRAYER_LABELS[i], prayer.getString("label"));
            WidgetFont.setText(context, id, views, PRAYER_TIMES[i], prayerTimeLabel(prayer.getString("time"), true));
            views.setTextColor(PRAYER_LABELS[i], selected ? palette.onPrimary : palette.foreground);
            views.setTextColor(PRAYER_TIMES[i], selected ? palette.onPrimary : palette.foreground);
            views.setInt(PRAYER_ICONS[i], "setColorFilter", selected ? palette.onPrimary : palette.primary);
            if (selected) views.setInt(PRAYER_CELLS[i], "setBackgroundResource", palette.selectedDrawable);
            views.setContentDescription(PRAYER_CELLS[i], prayer.getString("label") + ", " + prayer.getString("time")
                    + (selected ? ", " + context.getString(R.string.widget_next) : ""));
            open(context, views, PRAYER_CELLS[i], id, prayer.getString("route"));
        }
        if (previous != null && next.getLong("at") > previous.getLong("at")) {
            long total = next.getLong("at") - previous.getLong("at");
            int progress = (int) Math.max(0, Math.min(10000, (now - previous.getLong("at")) * 10000 / total));
            views.setImageViewResource(R.id.widget_progress_fill, locale.getLanguage().equals("ar") ? R.drawable.widget_progress_rtl : R.drawable.widget_progress_ltr);
            views.setInt(R.id.widget_progress_fill, "setImageLevel", progress);
            views.setInt(R.id.widget_progress_fill, "setColorFilter", palette.primary);
            views.setInt(R.id.widget_progress_track, "setColorFilter", palette.track);
            views.setViewVisibility(R.id.widget_progress, View.VISIBLE);
        } else views.setViewVisibility(R.id.widget_progress, View.GONE);
        views.setContentDescription(R.id.widget_root, context.getString(R.string.widget_next_prayer) + ", " + next.getString("label") + ", " + next.getString("time"));
        open(context, views, R.id.widget_root, id, next.getString("route"));
    }

    private static void timetable(Context context, RemoteViews views, JSONObject plan, int id, long now,
            WidgetAppearance.Palette palette, int width, int height, float scale) throws Exception {
        JSONArray days = plan.getJSONArray("prayerDays");
        JSONObject today = null, next = null, previous = null;
        int todayIndex = -1;
        for (int d = 0; d < days.length(); d++) {
            JSONObject day = days.getJSONObject(d);
            if (WidgetPolicy.active(day.getLong("from"), day.getLong("until"), now)) { today = day; todayIndex = d; }
            JSONArray prayers = day.getJSONArray("prayers");
            for (int p = 0; p < prayers.length(); p++) {
                JSONObject prayer = prayers.getJSONObject(p);
                long at = prayer.getLong("at");
                if (at > now && (next == null || at < next.getLong("at"))) next = prayer;
                if (at <= now && (previous == null || at > previous.getLong("at"))) previous = prayer;
            }
        }
        if (today == null || next == null || now >= days.getJSONObject(6).getLong("until")) throw new IllegalStateException();
        JSONObject scheduleDay = next.getLong("at") >= today.getLong("until") && todayIndex + 1 < days.length()
                ? days.getJSONObject(todayIndex + 1) : today;
        boolean compact = height < 228 * scale || width / scale < 300;
        WidgetFont.setText(context, id, views, R.id.widget_details, plan.getString("location"));
        boolean hijri = "hijri".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("calendar-" + id, "gregorian"));
        WidgetFont.setText(context, id, views, R.id.widget_title, hijri ? scheduleDay.optString("hijriDate", context.getString(R.string.widget_refresh)) : scheduleDay.getString("date"));
        views.setTextColor(R.id.widget_title, palette.foreground);
        views.setInt(R.id.widget_date_icon, "setColorFilter", palette.primary);
        views.setInt(R.id.widget_location_icon, "setColorFilter", palette.muted);
        views.setViewVisibility(R.id.widget_details, compact ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_location_icon, compact ? View.GONE : View.VISIBLE);
        views.setContentDescription(R.id.widget_root, context.getString(R.string.widget_prayer_timetable) + ", " + plan.getString("location"));
        if (compact) {
            for (int row : TIMETABLE_ROWS) views.setViewVisibility(row, View.GONE);
            WidgetFont.setText(context, id, views, R.id.widget_body, context.getString(R.string.widget_next_prayer) + " · " + next.getString("label") + "\n" + next.getString("time"));
            views.setViewVisibility(R.id.widget_body, View.VISIBLE);
            views.setViewVisibility(R.id.widget_progress, View.GONE);
            open(context, views, R.id.widget_root, id, next.getString("route"));
            return;
        }
        views.setViewVisibility(R.id.widget_body, View.GONE);
        for (int row : TIMETABLE_ROWS) views.setViewVisibility(row, View.VISIBLE);
        String mode = WidgetAppearance.mode(context, id);
        int band = mode.equals("light") ? R.drawable.widget_timetable_band_light
                : mode.equals("dark") ? R.drawable.widget_timetable_band_dark : R.drawable.widget_timetable_band_midnight;
        int active = mode.equals("light") ? R.drawable.widget_timetable_active_light
                : mode.equals("dark") ? R.drawable.widget_timetable_active_dark : R.drawable.widget_timetable_active_midnight;
        views.setInt(R.id.timetable_row_1, "setBackgroundResource", band);
        views.setInt(R.id.timetable_row_3, "setBackgroundResource", band);
        JSONArray prayers = scheduleDay.getJSONArray("prayers");
        JSONObject sunrise = scheduleDay.optJSONObject("sunrise");
        for (int i = 0; i < 8; i++) {
            JSONObject item = switch (i) {
                case 0 -> prayers.getJSONObject(0);
                case 1 -> prayers.getJSONObject(2);
                case 2 -> sunrise;
                case 3 -> prayers.getJSONObject(3);
                case 4 -> scheduleDay.has("duha") ? new JSONObject(scheduleDay.getJSONObject("duha").toString())
                        .put("label", context.getString(R.string.widget_duha)).put("route", "#/home") : null;
                case 5 -> prayers.getJSONObject(4);
                case 6 -> prayers.getJSONObject(1);
                default -> new JSONObject().put("label", context.getString(R.string.widget_left))
                        .put("time", Math.max(1, (next.getLong("at") - now + 59999) / 60000) + " " + context.getString(R.string.widget_minutes_short))
                        .put("route", next.getString("route"));
            };
            if (item == null) {
                views.setViewVisibility(TIMETABLE_CELLS[i], View.INVISIBLE);
                continue;
            }
            views.setViewVisibility(TIMETABLE_CELLS[i], View.VISIBLE);
            boolean selected = i != 7 && next.getLong("at") == item.getLong("at") && i != 2;
            WidgetFont.setText(context, id, views, TIMETABLE_LABELS[i], item.getString("label"));
            WidgetFont.setText(context, id, views, TIMETABLE_TIMES[i], item.getString("time"));
            views.setTextColor(TIMETABLE_LABELS[i], selected ? palette.onPrimary : i == 7 ? palette.primary : palette.foreground);
            views.setTextColor(TIMETABLE_TIMES[i], selected ? palette.onPrimary : i == 7 ? palette.primary : palette.foreground);
            views.setInt(TIMETABLE_ICONS[i], "setColorFilter", selected ? palette.onPrimary : palette.primary);
            if (selected) views.setInt(TIMETABLE_CELLS[i], "setBackgroundResource", active);
            views.setContentDescription(TIMETABLE_CELLS[i], item.getString("label") + ", " + item.getString("time")
                    + (selected ? ", " + context.getString(R.string.widget_next) : ""));
            open(context, views, TIMETABLE_CELLS[i], id, item.getString("route"));
        }
        if (previous != null && next.getLong("at") > previous.getLong("at")) {
            long elapsed = now - previous.getLong("at"), total = next.getLong("at") - previous.getLong("at");
            int progress = (int) Math.max(0, Math.min(10000, elapsed * 10000 / total));
            views.setImageViewResource(R.id.widget_progress_fill, plan.getString("language").equals("ar") ? R.drawable.widget_progress_rtl : R.drawable.widget_progress_ltr);
            views.setInt(R.id.widget_progress_fill, "setImageLevel", progress);
            views.setInt(R.id.widget_progress_fill, "setColorFilter", palette.primary);
            views.setInt(R.id.widget_progress_track, "setColorFilter", palette.track);
            views.setViewVisibility(R.id.widget_progress, View.VISIBLE);
        } else views.setViewVisibility(R.id.widget_progress, View.GONE);
        open(context, views, R.id.widget_root, id, next.getString("route"));
    }

    private static void nextPrayer(Context context, RemoteViews views, JSONObject plan, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale, boolean countdown) throws Exception {
        JSONArray days = plan.getJSONArray("prayerDays");
        JSONObject today = null, next = null, previous = null;
        for (int d = 0; d < days.length(); d++) {
            JSONObject day = days.getJSONObject(d);
            if (WidgetPolicy.active(day.getLong("from"), day.getLong("until"), now)) today = day;
            JSONArray prayers = day.getJSONArray("prayers");
            for (int p = 0; p < prayers.length(); p++) {
                JSONObject prayer = prayers.getJSONObject(p);
                long at = prayer.getLong("at");
                if (at > now && (next == null || at < next.getLong("at"))) next = prayer;
                if (at <= now
                        && (previous == null || at > previous.getLong("at"))) previous = prayer;
            }
        }
        if (today == null || next == null || now >= days.getJSONObject(6).getLong("until")) throw new IllegalStateException();
        String name = next.getString("label");
        if (next.getLong("at") >= today.getLong("until")) name = context.getString(R.string.widget_tomorrow, name);
        String time = next.getString("time");
        long minutes = Math.max(1, (next.getLong("at") - now + 59999) / 60000);
        java.util.Locale locale = context.getResources().getConfiguration().getLocales().get(0);
        android.icu.text.MeasureFormat measure = android.icu.text.MeasureFormat.getInstance(locale, android.icu.text.MeasureFormat.FormatWidth.SHORT);
        String duration = minutes >= 60
                ? measure.formatMeasures(new android.icu.util.Measure(minutes / 60, android.icu.util.MeasureUnit.HOUR),
                        new android.icu.util.Measure(minutes % 60, android.icu.util.MeasureUnit.MINUTE))
                : measure.format(new android.icu.util.Measure(minutes, android.icu.util.MeasureUnit.MINUTE));
        String remaining = context.getString(R.string.widget_remaining, duration);
        WidgetFont.setText(context, id, views, R.id.widget_title, name);
        WidgetFont.setText(context, id, views, R.id.widget_body, time);
        WidgetFont.setText(context, id, views, R.id.widget_details, remaining);
        views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, countdown ? 28 : 20);
        if (!countdown) views.setTextViewTextSize(R.id.widget_details, TypedValue.COMPLEX_UNIT_SP, 10);
        if (countdown) {
            String mode = WidgetAppearance.mode(context, id);
            views.setInt(R.id.widget_countdown_pill, "setBackgroundResource",
                    mode.equals("light") ? R.drawable.widget_countdown_pill_light
                            : mode.equals("dark") ? R.drawable.widget_countdown_pill_dark : R.drawable.widget_countdown_pill_midnight);
            views.setInt(R.id.widget_remaining_icon, "setColorFilter", palette.primary);
        }
        views.setContentDescription(R.id.widget_root, context.getString(R.string.widget_next_prayer) + ", " + name + ", " + time + ", " + remaining);
        boolean compact = scale > 1.3f || width / scale < 160 || height < (countdown ? 140 : 84) * scale;
        if (compact) {
            views.setViewVisibility(R.id.widget_title, View.GONE);
            views.setViewVisibility(R.id.widget_icon, View.GONE);
            views.setViewVisibility(R.id.widget_details, View.GONE);
            if (countdown) views.setViewVisibility(R.id.widget_countdown_pill, View.GONE);
            WidgetFont.setText(context, id, views, R.id.widget_body, name + "\n" + time);
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, 14);
            views.setInt(R.id.widget_body, "setMaxLines", 2);
            views.setViewVisibility(R.id.widget_progress, View.GONE);
            open(context, views, R.id.widget_root, id, next.getString("route"));
            return;
        }
        views.setInt(R.id.widget_body, "setMaxLines", 1);
        if (previous != null && next.getLong("at") > previous.getLong("at")) {
            long elapsed = now - previous.getLong("at"), total = next.getLong("at") - previous.getLong("at");
            int progress = (int) Math.max(0, Math.min(10000, elapsed * 10000 / total));
            views.setImageViewResource(R.id.widget_progress_fill, locale.getLanguage().equals("ar") ? R.drawable.widget_progress_rtl : R.drawable.widget_progress_ltr);
            views.setInt(R.id.widget_progress_fill, "setImageLevel", progress);
            views.setInt(R.id.widget_progress_fill, "setColorFilter", palette.primary);
            views.setInt(R.id.widget_progress_track, "setColorFilter", palette.track);
            views.setViewVisibility(R.id.widget_progress, View.VISIBLE);
        } else views.setViewVisibility(R.id.widget_progress, View.GONE);
        open(context, views, R.id.widget_root, id, next.getString("route"));
    }

    private static void prayer(Context context, RemoteViews views, JSONObject plan, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale, boolean rail) throws Exception {
        JSONObject today = null, next = null;
        int todayIndex = -1;
        JSONArray days = plan.getJSONArray("prayerDays");
        for (int d = 0; d < days.length(); d++) {
            JSONObject day = days.getJSONObject(d);
            if (WidgetPolicy.active(day.getLong("from"), day.getLong("until"), now)) { today = day; todayIndex = d; }
            JSONArray prayers = day.getJSONArray("prayers");
            for (int p = 0; p < prayers.length(); p++) {
                JSONObject prayer = prayers.getJSONObject(p);
                if (prayer.getLong("at") > now && (next == null || prayer.getLong("at") < next.getLong("at"))) next = prayer;
            }
        }
        if (today == null || next == null || now >= days.getJSONObject(6).getLong("until")) throw new IllegalStateException();
        boolean tiny = height < 140 * scale;
        JSONObject scheduleDay = next.getLong("at") >= today.getLong("until") && todayIndex + 1 < days.length()
                ? days.getJSONObject(todayIndex + 1) : today;
        JSONArray prayers = scheduleDay.getJSONArray("prayers");
        int outerInset = WidgetActivityLayout.dp(context, height < 200 || scale > 1.3f ? 12 : 16);
        int cellInset = WidgetActivityLayout.dp(context, 2);
        // Match Android's separately rounded margins/padding and use the
        // smallest weighted cell's actual pixel allowance.
        int cellPixels = (WidgetActivityLayout.dp(context, width) - 2 * outerInset - 10 * cellInset) / 5 - 2 * cellInset;
        float cellWidth = cellPixels / context.getResources().getDisplayMetrics().density;
        float labelSize = prayerTextSize(context, prayers, false, false, rail ? 11 : 14, cellWidth, false);
        float timeSize = prayerTextSize(context, prayers, true, true, rail ? 12 : 16, cellWidth, rail);
        boolean full = height >= (rail ? 80 : 200 * scale) && width / scale >= 300
                && labelSize >= (rail ? 10 : 12) && timeSize >= (rail ? 10 : 12);
        // RemoteViews can reapply the same layout after a font/size change.
        views.setViewVisibility(R.id.widget_header, View.VISIBLE);
        views.setViewPadding(R.id.widget_body, 0, 0, 0, 0);
        views.setContentDescription(R.id.widget_body, null);
        views.setInt(R.id.widget_prayer_main, "setGravity", android.view.Gravity.BOTTOM);
        WidgetFont.setText(context, id, views, R.id.widget_title, context.getString(R.string.widget_next));
        String nextName = next.getString("label");
        if (next.getLong("at") >= today.getLong("until")) nextName = context.getString(R.string.widget_tomorrow, nextName);
        WidgetFont.setText(context, id, views, R.id.widget_body, nextName + "  " + next.getString("time"));
        views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, full ? (height >= 240 ? 34 : 26) : 26);
        if (tiny) {
            int horizontal = WidgetActivityLayout.dp(context, 12), vertical = WidgetActivityLayout.dp(context, 8);
            views.setViewPadding(R.id.widget_content, horizontal, vertical, horizontal, vertical);
            WidgetFont.setText(context, id, views, R.id.widget_title, nextName);
            views.setContentDescription(R.id.widget_title, context.getString(R.string.widget_next) + ", " + nextName);
            WidgetFont.setText(context, id, views, R.id.widget_body, next.getString("time"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, scale > 1.3f ? 16 : 28);
            if (scale > 1.3f) {
                // One native text layout avoids stacking two independent
                // Arabic line boxes into the minimum-height launcher slot.
                // Keep the time enlarged and reserve the physical-right
                // configuration target instead of painting beneath it.
                android.text.SpannableString headline = new android.text.SpannableString(nextName + "\n" + next.getString("time"));
                headline.setSpan(new android.text.style.RelativeSizeSpan(0.65f), 0, nextName.length() + 1, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                headline.setSpan(new android.text.style.ForegroundColorSpan(palette.primary), 0, nextName.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                views.setViewVisibility(R.id.widget_header, View.GONE);
                WidgetFont.setText(context, id, views, R.id.widget_body, headline);
                views.setContentDescription(R.id.widget_body, context.getString(R.string.widget_next) + ", " + nextName + ", " + next.getString("time"));
                views.setViewPadding(R.id.widget_body, 0, 0, WidgetActivityLayout.dp(context, 52), 0);
                views.setInt(R.id.widget_prayer_main, "setGravity", android.view.Gravity.CENTER_VERTICAL);
            }
        }
        WidgetFont.setText(context, id, views, R.id.widget_subtitle, plan.getString("location"));
        views.setViewVisibility(R.id.widget_subtitle, tiny ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_location_icon, tiny || width / scale < 300 ? View.GONE : View.VISIBLE);
        views.setInt(R.id.widget_location_icon, "setColorFilter", palette.primary);
        views.setViewVisibility(R.id.widget_prayer_row, full ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_details, height >= 210 * scale ? View.VISIBLE : View.GONE);
        if (rail) {
            views.setViewVisibility(R.id.widget_header, full ? View.GONE : View.VISIBLE);
            views.setViewVisibility(R.id.widget_subtitle, View.GONE);
            views.setViewVisibility(R.id.widget_location_icon, View.GONE);
            views.setViewVisibility(R.id.widget_prayer_main, full ? View.GONE : View.VISIBLE);
            views.setViewVisibility(R.id.widget_rail_footer, View.GONE);
            views.setViewVisibility(R.id.widget_details, View.GONE);
            views.setViewVisibility(R.id.widget_configure, View.GONE);
        }
        boolean hijri = "hijri".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("calendar-" + id, "gregorian"));
        WidgetFont.setText(context, id, views, R.id.widget_details, hijri ? today.optString("hijriDate", context.getString(R.string.widget_refresh)) : today.getString("date"));
        for (int p = 0; p < 5; p++) {
            JSONObject prayer = prayers.getJSONObject(p);
            boolean selected = next.getLong("at") == prayer.getLong("at");
            WidgetFont.setText(context, id, views, PRAYER_LABELS[p], prayer.getString("label"));
            WidgetFont.setText(context, id, views, PRAYER_TIMES[p], prayerTimeLabel(prayer.getString("time"), rail));
            views.setTextViewTextSize(PRAYER_LABELS[p], TypedValue.COMPLEX_UNIT_SP, labelSize);
            views.setTextViewTextSize(PRAYER_TIMES[p], TypedValue.COMPLEX_UNIT_SP, timeSize);
            views.setTextColor(PRAYER_LABELS[p], selected ? (rail ? palette.onPrimary : palette.primary) : palette.foreground);
            views.setTextColor(PRAYER_TIMES[p], rail && selected ? palette.onPrimary : palette.foreground);
            views.setInt(PRAYER_CELLS[p], "setBackgroundResource", selected ? (rail ? palette.selectedDrawable : palette.tileDrawable) : android.R.color.transparent);
            views.setViewVisibility(PRAYER_MARKERS[p], selected && !rail ? View.VISIBLE : View.GONE);
            views.setImageViewResource(PRAYER_MARKERS[p], R.drawable.widget_prayer_indicator);
            views.setInt(PRAYER_MARKERS[p], "setBackgroundColor", android.graphics.Color.TRANSPARENT);
            views.setInt(PRAYER_MARKERS[p], "setColorFilter", palette.primary);
            if (rail) {
                views.setInt(PRAYER_ICONS[p], "setColorFilter", selected ? palette.onPrimary : palette.foreground);
                views.setViewVisibility(PRAYER_NEXT[p], View.GONE);
                views.setImageViewResource(PRAYER_NEXT[p], plan.getString("language").equals("ar") ? R.drawable.widget_icon_previous : R.drawable.widget_icon_next);
                views.setInt(PRAYER_NEXT[p], "setColorFilter", palette.primary);
                views.setInt(PRAYER_NEXT[p], "setBackgroundResource", palette.selectedDrawable);
            }
            views.setContentDescription(PRAYER_CELLS[p], prayer.getString("label") + ", " + prayer.getString("time") + (selected ? ", " + context.getString(R.string.widget_next) : ""));
            open(context, views, PRAYER_CELLS[p], id, prayer.getString("route"));
        }
        open(context, views, R.id.widget_root, id, next.getString("route"));
    }

    private static CharSequence prayerTimeLabel(String value, boolean period) {
        java.util.regex.Matcher parts = java.util.regex.Pattern.compile("^(.*?)\\s*(AM|PM|ص|م)$").matcher(value);
        if (!parts.matches()) return value;
        String number = parts.group(1).trim();
        if (!period) return number;
        android.text.SpannableString text = new android.text.SpannableString(number + "\u2009" + parts.group(2));
        text.setSpan(new android.text.style.RelativeSizeSpan(0.65f), number.length() + 1, text.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        return text;
    }

    private static float prayerTextSize(Context context, JSONArray prayers, boolean time, boolean bold, float maximum, float widthDp, boolean period) throws Exception {
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTypeface(android.graphics.Typeface.create("sans-serif", bold ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL));
        float pixels = Math.max(1, widthDp * context.getResources().getDisplayMetrics().density);
        paint.setTextSize(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, maximum, context.getResources().getDisplayMetrics()));
        if (prayerTextWidth(paint, prayers, time, period) <= pixels) return maximum;
        // Measure each candidate: hinted glyph advances do not scale linearly.
        float lower = 0, upper = maximum;
        for (int attempt = 0; attempt < 12; attempt++) {
            float size = (lower + upper) / 2;
            paint.setTextSize(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, size, context.getResources().getDisplayMetrics()));
            if (prayerTextWidth(paint, prayers, time, period) <= pixels) lower = size;
            else upper = size;
        }
        return (float) Math.floor(lower * 20) / 20f;
    }

    private static float prayerTextWidth(android.text.TextPaint paint, JSONArray prayers, boolean time, boolean period) throws Exception {
        float widest = 1;
        for (int i = 0; i < prayers.length(); i++) {
            String text = prayers.getJSONObject(i).getString(time ? "time" : "label");
            if (time) {
                java.util.regex.Matcher parts = java.util.regex.Pattern.compile("^(.*?)\\s*(AM|PM|ص|م)$").matcher(text);
                if (parts.matches()) {
                    widest = Math.max(widest, paint.measureText(parts.group(1).trim()) + (period ? paint.measureText("\u2009") + paint.measureText(parts.group(2)) * 0.65f : 0));
                    continue;
                }
            }
            widest = Math.max(widest, paint.measureText(text));
        }
        return widest;
    }

    private static void routines(Context context, RemoteViews views, JSONObject plan, int id, long now, WidgetAppearance.Palette palette, int height, float scale) throws Exception {
        WidgetFont.setText(context, id, views, R.id.widget_title, context.getString(R.string.widget_wirds));
        boolean sameZone = TimeZone.getDefault().getID().equals(plan.getString("deviceTimeZone"));
        boolean compact = height < 260 * scale;
        boolean shortLabels = scale > 1.3f && height < 360;
        JSONArray items = plan.getJSONArray("routines");
        int[] labels = {R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep, R.string.widget_quran_short};
        for (int i = 0; i < 4; i++) {
            JSONObject item = items.getJSONObject(i);
            boolean complete = plan.getBoolean("showProgress") && sameZone && now < item.getLong("validUntil") && item.getBoolean("complete");
            String status = context.getString(complete ? R.string.widget_done : i == 3 ? R.string.widget_continue : R.string.widget_start);
            String label = context.getString(labels[i]);
            if (shortLabels && complete) {
                android.text.SpannableString marked = new android.text.SpannableString("✓ " + label);
                marked.setSpan(new android.text.style.RelativeSizeSpan(0.65f), 0, 2, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                WidgetFont.setText(context, id, views, ROUTINE_LABELS[i], marked);
            } else WidgetFont.setText(context, id, views, ROUTINE_LABELS[i], label);
            WidgetFont.setText(context, id, views, ROUTINE_STATUSES[i], status);
            views.setViewVisibility(ROUTINE_STATUSES[i], shortLabels ? View.GONE : View.VISIBLE);
            views.setViewVisibility(ROUTINE_ICONS[i], compact ? View.GONE : View.VISIBLE);
            views.setTextColor(ROUTINE_LABELS[i], palette.foreground);
            views.setTextColor(ROUTINE_STATUSES[i], complete ? palette.primary : palette.muted);
            views.setInt(ROUTINE_ICONS[i], "setColorFilter", palette.primary);
            views.setInt(ROUTINE_CELLS[i], "setBackgroundResource", complete ? palette.selectedDrawable : palette.tileDrawable);
            int inset = WidgetActivityLayout.dp(context, shortLabels ? 4 : compact ? 8 : 12);
            int verticalInset = WidgetActivityLayout.dp(context, shortLabels ? 2 : 4);
            views.setViewPadding(ROUTINE_CELLS[i], inset, verticalInset, inset, verticalInset);
            views.setContentDescription(ROUTINE_CELLS[i], item.getString("label") + ", " + status);
            open(context, views, ROUTINE_CELLS[i], id, item.getString("route"));
        }
    }

    private static void reading(Context context, RemoteViews views, JSONObject plan, int family, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale) throws Exception {
        for (int view : new int[]{R.id.widget_subtitle, R.id.widget_details, R.id.widget_source}) views.setViewVisibility(view, View.GONE);
        views.setTextColor(R.id.widget_source, palette.muted);
        views.setTextColor(R.id.widget_action, palette.primary);
        views.setInt(R.id.widget_action, "setBackgroundResource", palette.actionDrawable);
        boolean compact = height < 230 * scale;
        boolean enlarged = scale > 1.3f;
        String language = plan.getString("language");
        if (family == 2) {
            JSONObject quran = plan.getJSONObject("quran");
            views.setViewVisibility(R.id.widget_header, height < 130 ? View.GONE : View.VISIBLE);
            WidgetFont.setText(context, id, views, R.id.widget_title, context.getString(R.string.widget_quran_short));
            boolean minimal = enlarged && compact || height < 170 && width < 240;
            WidgetFont.setText(context, id, views, R.id.widget_body, minimal ? quran.getString("page") : quran.getString("title"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, enlarged ? 16 : height < 170 ? 20 : width < 240 ? 23 : 26);
            WidgetFont.setText(context, id, views, R.id.widget_details, quran.getString("page") + " · " + quran.getString("juz"));
            views.setViewVisibility(R.id.widget_details, minimal ? View.GONE : View.VISIBLE);
            WidgetFont.setText(context, id, views, R.id.widget_action, context.getString(R.string.widget_continue));
            open(context, views, R.id.widget_root, id, quran.getString("route"));
            open(context, views, R.id.widget_action, id, quran.getString("route"));
        } else if (family == 3) {
            JSONObject counter = plan.getJSONObject("counter");
            JSONObject source = WidgetContent.find(context, "counters", counter.getString("zikrId"));
            views.setTextColor(R.id.widget_subtitle, palette.foreground);
            WidgetFont.setText(context, id, views, R.id.widget_title, context.getString(R.string.widget_tasbih));
            WidgetFont.setText(context, id, views, R.id.widget_subtitle, source == null ? context.getString(R.string.widget_saved) : source.getString(language));
            views.setViewVisibility(R.id.widget_subtitle, enlarged && compact ? View.GONE : View.VISIBLE);
            WidgetFont.setText(context, id, views, R.id.widget_body, counter.getString("count"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, enlarged ? 24 : compact ? 30 : 36);
            WidgetFont.setText(context, id, views, R.id.widget_target, context.getString(R.string.widget_of_target, counter.getString("target")));
            views.setTextColor(R.id.widget_target, palette.muted);
            views.setImageViewBitmap(R.id.widget_ring, WidgetCounterRing.draw(counter.getString("count"), counter.getString("target"), palette));
            WidgetFont.setText(context, id, views, R.id.widget_details, context.getString(R.string.widget_saved));
            views.setViewVisibility(R.id.widget_details, View.GONE);
            WidgetFont.setText(context, id, views, R.id.widget_action, context.getString(R.string.widget_open_counter));
            open(context, views, R.id.widget_root, id, "#/counter");
            open(context, views, R.id.widget_action, id, "#/counter");
        } else {
            JSONObject reading = null;
            JSONArray windows = plan.getJSONArray("readings");
            for (int i = 0; i < windows.length(); i++) {
                JSONObject entry = windows.getJSONObject(i);
                if (WidgetPolicy.active(entry.getLong("from"), entry.getLong("until"), now)) reading = WidgetContent.find(context, "hadith", entry.getString("id"));
            }
            if (reading == null) throw new IllegalStateException();
            JSONObject text = reading.getJSONObject(language);
            WidgetFont.setText(context, id, views, R.id.widget_title, context.getString(enlarged ? R.string.widget_hadith_short : R.string.widget_hadith));
            String grade = text.optString("grade");
            int quoteSize = height >= 300 ? 22 : 20;
            boolean fits = WidgetPolicy.showQuotation(width, height, scale) && grade.length() < 20 && quotationFits(context, text.getString("text"), width, height, quoteSize);
            WidgetFont.setText(context, id, views, R.id.widget_body, fits ? text.getString("text") : "");
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, quoteSize);
            views.setViewVisibility(R.id.widget_body, fits ? View.VISIBLE : View.GONE);
            String reference = text.getString("reference");
            boolean repeatedGrade = (grade.equals("صحيح") && reference.contains("صحيح")) || (grade.equals("Sahih") && reference.contains("Sahih"));
            WidgetFont.setText(context, id, views, R.id.widget_source, reference + (grade.isEmpty() || repeatedGrade ? "" : " · " + grade));
            views.setViewVisibility(R.id.widget_source, View.VISIBLE);
            WidgetFont.setText(context, id, views, R.id.widget_action, context.getString(R.string.widget_read_full));
            PendingIntent openReading = PendingIntent.getActivity(context, id,
                    new Intent(context, WidgetReadingActivity.class).setData(android.net.Uri.parse("azkar-widget://reading/" + reading.getString("id"))).putExtra("readingId", reading.getString("id")).putExtra("language", language).putExtra("widgetId", id),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_content, openReading);
            views.setOnClickPendingIntent(R.id.widget_action, openReading);
        }
        views.setViewVisibility(R.id.widget_action, family == 4 || !compact ? View.VISIBLE : View.GONE);
    }

    private static boolean quotationFits(Context context, String text, int width, int height, int size) {
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTextSize(size * context.getResources().getDisplayMetrics().scaledDensity);
        float density = context.getResources().getDisplayMetrics().density;
        android.text.StaticLayout layout = android.text.StaticLayout.Builder.obtain(text, 0, text.length(), paint, Math.max(1, Math.round((width - 40) * density))).setIncludePad(true).setLineSpacing(0, 1).build();
        return layout.getHeight() <= (height - 170) * density;
    }

    private static void open(Context context, RemoteViews views, int view, int id, String route) {
        if (!WidgetPolicy.validRoute(route)) route = "#/home";
        Intent intent = new Intent(context, MainActivity.class).setData(android.net.Uri.parse("azkar-widget://open/" + id + "/" + android.net.Uri.encode(route))).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", route);
        views.setOnClickPendingIntent(view == R.id.widget_root ? R.id.widget_content : view, PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
    private static final int[] ROUTINE_CELLS = {R.id.routine_cell_0, R.id.routine_cell_1, R.id.routine_cell_2, R.id.routine_cell_3};
    private static final int[] ROUTINE_LABELS = {R.id.routine_label_0, R.id.routine_label_1, R.id.routine_label_2, R.id.routine_label_3};
    private static final int[] ROUTINE_STATUSES = {R.id.routine_status_0, R.id.routine_status_1, R.id.routine_status_2, R.id.routine_status_3};
    private static final int[] ROUTINE_ICONS = {R.id.routine_icon_0, R.id.routine_icon_1, R.id.routine_icon_2, R.id.routine_icon_3};
    private static final int[] PRAYER_MARKERS = {R.id.prayer_marker_0, R.id.prayer_marker_1, R.id.prayer_marker_2, R.id.prayer_marker_3, R.id.prayer_marker_4};
    private static final int[] PRAYER_ICONS = {R.id.prayer_icon_0, R.id.prayer_icon_1, R.id.prayer_icon_2, R.id.prayer_icon_3, R.id.prayer_icon_4};
    private static final int[] PRAYER_NEXT = {R.id.prayer_next_0, R.id.prayer_next_1, R.id.prayer_next_2, R.id.prayer_next_3, R.id.prayer_next_4};
    private static final int[] PRAYER_CELLS = {R.id.prayer_cell_0, R.id.prayer_cell_1, R.id.prayer_cell_2, R.id.prayer_cell_3, R.id.prayer_cell_4};
    private static final int[] PRAYER_LABELS = {R.id.prayer_label_0, R.id.prayer_label_1, R.id.prayer_label_2, R.id.prayer_label_3, R.id.prayer_label_4};
    private static final int[] PRAYER_TIMES = {R.id.prayer_time_0, R.id.prayer_time_1, R.id.prayer_time_2, R.id.prayer_time_3, R.id.prayer_time_4};
    private static final int[] TIMETABLE_ROWS = {R.id.timetable_row_0, R.id.timetable_row_1, R.id.timetable_row_2, R.id.timetable_row_3};
    private static final int[] TIMETABLE_CELLS = {R.id.timetable_cell_0, R.id.timetable_cell_1, R.id.timetable_cell_2, R.id.timetable_cell_3, R.id.timetable_cell_4, R.id.timetable_cell_5, R.id.timetable_cell_6, R.id.timetable_cell_7};
    private static final int[] TIMETABLE_LABELS = {R.id.timetable_label_0, R.id.timetable_label_1, R.id.timetable_label_2, R.id.timetable_label_3, R.id.timetable_label_4, R.id.timetable_label_5, R.id.timetable_label_6, R.id.timetable_label_7};
    private static final int[] TIMETABLE_TIMES = {R.id.timetable_time_0, R.id.timetable_time_1, R.id.timetable_time_2, R.id.timetable_time_3, R.id.timetable_time_4, R.id.timetable_time_5, R.id.timetable_time_6, R.id.timetable_time_7};
    private static final int[] TIMETABLE_ICONS = {R.id.timetable_icon_0, R.id.timetable_icon_1, R.id.timetable_icon_2, R.id.timetable_icon_3, R.id.timetable_icon_4, R.id.timetable_icon_5, R.id.timetable_icon_6, R.id.timetable_icon_7};
}
