package m.azkar.com;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.net.Uri;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/** Size-aware graphics behind native prayer text and individual actions. */
final class WidgetPrayerHybridOverview {
    private WidgetPrayerHybridOverview() {}

    private static final int[] CELLS = {R.id.hybrid_cell_0, R.id.hybrid_cell_1, R.id.hybrid_cell_2,
            R.id.hybrid_cell_3, R.id.hybrid_cell_4};
    private static final int[] NAMES = {R.id.hybrid_name_0, R.id.hybrid_name_1, R.id.hybrid_name_2,
            R.id.hybrid_name_3, R.id.hybrid_name_4};
    private static final int[] TIMES = {R.id.hybrid_value_0, R.id.hybrid_value_1, R.id.hybrid_value_2,
            R.id.hybrid_value_3, R.id.hybrid_value_4};

    static boolean supports(int width, int height, float scale) {
        if (scale > 1f || width < 320 || width > 440 || height < 168) return false;
        return height <= 190 || (height >= 252 && height <= 320);
    }

    /** Returns null when the dated projection is unavailable; the native recovery layout owns that state. */
    static RemoteViews render(Context original, int id, Bundle options, long now, JSONObject customPlan) {
        JSONObject plan = WidgetNumerals.plan(customPlan != null ? customPlan : WidgetPlanStore.read(original));
        String language = plan.optString("language", "ar");
        Context context = WidgetAppearance.localized(original, language);
        boolean rtl = "ar".equals(language);
        int width = WidgetActivityLayout.widthDp(context, options, 344);
        int height = WidgetActivityLayout.heightDp(context, options, 168);
        if (!supports(width, height, WidgetAppearance.fontScale(context, id))) return null;
        SharedPreferences prefs = context.getSharedPreferences("azkar_widget_instances", 0);
        if (!"fill".equals(prefs.getString("density-" + id, "fill"))
                || WidgetAppearance.isDynamic(context, id) || WidgetAppearance.glass(context, id, plan)) return null;
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) return null;
            JSONObject[] window = WidgetActivityLayout.prayerWindow(plan, now);
            JSONObject today = window[0], next = window[1];
            boolean tomorrow = next.getLong("at") >= today.getLong("until");
            JSONObject displayDay = today;
            if (tomorrow) {
                JSONArray days = plan.getJSONArray("prayerDays");
                for (int d = 0; d < days.length(); d++) {
                    JSONObject day = days.getJSONObject(d);
                    if (WidgetPolicy.active(day.getLong("from"), day.getLong("until"), next.getLong("at"))) {
                        displayDay = day;
                        break;
                    }
                }
            }
            JSONArray prayers = displayDay.getJSONArray("prayers");
            if (prayers.length() != 5) return null;
            boolean roomy = height >= 252;
            WidgetAppearance.Palette palette = WidgetAppearance.palette(context, id, plan);
            int selected = -1;
            for (int p = 0; p < 5; p++) {
                if (prayers.getJSONObject(p).getLong("at") == next.getLong("at")) selected = p;
            }
            long previous = plan.optLong("previousPrayerAt");
            JSONArray days = plan.getJSONArray("prayerDays");
            for (int d = 0; d < days.length(); d++) {
                JSONArray values = days.getJSONObject(d).getJSONArray("prayers");
                for (int p = 0; p < values.length(); p++) {
                    long at = values.getJSONObject(p).getLong("at");
                    if (at <= now && at < next.getLong("at")) previous = Math.max(previous, at);
                }
            }
            int progress = WidgetPrayerInterval.level(previous, next.getLong("at"), now);
            RemoteViews views = new RemoteViews(context.getPackageName(), roomy ? R.layout.widget_prayer_figma_overview_roomy
                    : R.layout.widget_prayer_figma_overview);
            views.setInt(R.id.hybrid_root, "setLayoutDirection", rtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
            views.setImageViewResource(R.id.hybrid_graphics, WidgetActivityLayout.themed(WidgetAppearance.mode(context, id),
                    R.drawable.widget_figma_card_light, R.drawable.widget_figma_card_dark,
                    R.drawable.widget_figma_card_midnight));
            views.setImageViewBitmap(R.id.hybrid_schedule_graphics, graphics(context, width - 32, roomy ? 64 : 60, "schedule", rtl, selected, palette, WidgetAppearance.mode(context, id)));
            String mode = WidgetAppearance.mode(context, id);
            long minutes = Math.max(0, (next.getLong("at") - now + 59999L) / 60000L);
            int urgency = minutes < 15 ? 2 : minutes <= 30 ? 1 : 0;
            int urgencyColor = android.graphics.Color.parseColor(urgency == 2
                    ? ("light".equals(mode) ? "#B3263A" : "#FF918D")
                    : urgency == 1 ? ("light".equals(mode) ? "#805318" : "#E7B552")
                    : ("light".equals(mode) ? "#08664F" : "#5CE0BB"));
            views.setImageViewBitmap(R.id.hybrid_progress_graphics,
                    progressGraphic(context, width - 32, progress, urgencyColor,
                            android.graphics.Color.parseColor("light".equals(mode) ? "#D8CCBD"
                                    : "dark".equals(mode) ? "#555757" : "#45566E")));
            WidgetActivityLayout.configureButton(context, views, id, mode, true);
            views.setViewVisibility(R.id.widget_configure, View.GONE);
            views.setOnClickPendingIntent(R.id.hybrid_location, PendingIntent.getActivity(context, id,
                    new Intent(context, WidgetConfigurationActivity.class)
                            .putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, id),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            // Keep the compact visual pill inside the owner-approved 36dp control.
            views.setInt(R.id.widget_configure, "setBackgroundResource", mode.equals("light")
                    ? R.drawable.widget_hybrid_options_light : mode.equals("dark")
                    ? R.drawable.widget_hybrid_options_dark : R.drawable.widget_hybrid_options_midnight);
            int optionsPadding = WidgetActivityLayout.dp(context, 6);
            views.setViewPadding(R.id.widget_configure, optionsPadding, optionsPadding, optionsPadding, optionsPadding);
            String date = "hijri".equals(prefs.getString("calendar-" + id, "gregorian"))
                    ? displayDay.optString("hijriDate", displayDay.getString("date")) : displayDay.getString("date");
            boolean hideLocation = "hide".equals(prefs.getString("location-" + id, "show"));
            {
                String currentName = null;
                for (int d = 0; d < days.length(); d++) {
                    JSONArray daily = days.getJSONObject(d).getJSONArray("prayers");
                    for (int p = 0; p < daily.length(); p++) {
                        JSONObject prayer = daily.getJSONObject(p);
                        if (prayer.getLong("at") <= now) currentName = prayer.getString("label");
                    }
                }
                JSONObject sunrise = today.optJSONObject("sunrise"), dhuha = today.optJSONObject("dhuha");
                boolean afterSunrise = sunrise != null && now >= sunrise.optLong("at", Long.MAX_VALUE)
                        && next.optString("id").equals("dhuhr");
                String current = afterSunrise
                        ? (dhuha != null && now >= dhuha.optLong("at", Long.MAX_VALUE)
                        ? context.getString(R.string.widget_figma_duha_window) : context.getString(R.string.widget_figma_between))
                        : currentName == null ? context.getString(R.string.widget_figma_between)
                        : context.getString(R.string.widget_figma_now, currentName);
                set(views, context, id, R.id.hybrid_location, current, rtl);
                views.setContentDescription(R.id.hybrid_location,
                        current + ". " + context.getString(R.string.widget_configure));
                set(views, context, id, R.id.hybrid_date, context.getString(urgency == 2
                        ? R.string.widget_figma_starting_soon : urgency == 1
                        ? R.string.widget_figma_get_ready : R.string.widget_figma_upcoming), rtl);
                views.setInt(R.id.hybrid_location, "setBackgroundResource", palette.tileDrawable);
            }
            if (roomy) {
                JSONObject sunrise = today.optJSONObject("sunrise"), dhuha = today.optJSONObject("dhuha");
                String sunriseTime = sunrise == null ? "—" : WidgetPrayerRenderer.format(context, plan, prefs, id, sunrise);
                String dhuhaTime = dhuha == null ? "—" : WidgetPrayerRenderer.format(context, plan, prefs, id, dhuha);
                set(views, context, id, R.id.hybrid_sunrise,
                        context.getString(R.string.widget_sunrise) + "  " + sunriseTime, rtl);
                set(views, context, id, R.id.hybrid_duha,
                        context.getString(R.string.widget_duha) + "  " + dhuhaTime, rtl);
                set(views, context, id, R.id.hybrid_footer_location, plan.getString("location"), rtl);
                set(views, context, id, R.id.hybrid_footer_date, WidgetNumerals.text(date, language), rtl);
                views.setViewVisibility(R.id.hybrid_footer_location, hideLocation ? View.INVISIBLE : View.VISIBLE);
                views.setTextColor(R.id.hybrid_sunrise, palette.foreground);
                views.setTextColor(R.id.hybrid_duha, palette.foreground);
                views.setTextColor(R.id.hybrid_footer_location, palette.muted);
                views.setTextColor(R.id.hybrid_footer_date, palette.muted);
                views.setInt(R.id.hybrid_morning_strip, "setBackgroundResource", palette.tileDrawable);
                for (int target : new int[] {R.id.hybrid_sunrise, R.id.hybrid_duha})
                    views.setTextViewTextSize(target, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
                for (int target : new int[] {R.id.hybrid_footer_location, R.id.hybrid_footer_date})
                    views.setTextViewTextSize(target, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 11));
            }
            String nextLabel = tomorrow ? context.getString(R.string.widget_tomorrow, next.getString("label"))
                    : next.getString("label");
            String nextTime = WidgetPrayerRenderer.format(context, plan, prefs, id, next);
            set(views, context, id, R.id.hybrid_next,
                    context.getString(R.string.widget_figma_next) + " · " + nextLabel, rtl);
            String countdown = WidgetNumerals.remaining(context, next.getLong("at"), now, language);
            set(views, context, id, R.id.hybrid_remaining, countdown, rtl);
            views.setTextColor(R.id.hybrid_location, palette.primary);
            views.setTextColor(R.id.hybrid_date, urgencyColor);
            views.setTextColor(R.id.hybrid_next, palette.foreground);
            views.setTextColor(R.id.hybrid_time, palette.foreground);
            views.setTextColor(R.id.hybrid_remaining, palette.foreground);
            views.setTextViewTextSize(R.id.hybrid_location, TypedValue.COMPLEX_UNIT_SP,
                    WidgetAppearance.sp(context, id, 12));
            views.setTextViewTextSize(R.id.hybrid_date, TypedValue.COMPLEX_UNIT_SP,
                    WidgetAppearance.sp(context, id, 12));
            float countdownSp = WidgetAppearance.sp(context, id, 22);
            float countdownWidth = WidgetFont.widthDp(context, id, countdown, countdownSp);
            float countdownTextSpace = Math.max(1f, width - 171f);
            countdownSp *= Math.min(1f, countdownTextSpace / Math.max(1f, countdownWidth));
            views.setTextViewTextSize(R.id.hybrid_remaining, TypedValue.COMPLEX_UNIT_SP, countdownSp);
            int[] icons = {R.id.hybrid_icon_0, R.id.hybrid_icon_1, R.id.hybrid_icon_2,
                    R.id.hybrid_icon_3, R.id.hybrid_icon_4};
            int[] artwork = {R.drawable.widget_icon_sunrise, R.drawable.widget_icon_sun,
                    R.drawable.widget_icon_cloud_sun, R.drawable.widget_icon_sunset, R.drawable.widget_icon_moon};
            float timeSp = WidgetAppearance.sp(context, id, 13);
            float nameSp = WidgetAppearance.sp(context, id, 12);
            float widestTime = 1;
            float widestName = 1;
            for (int p = 0; p < prayers.length(); p++) {
                String time = WidgetPrayerRenderer.format(context, plan, prefs, id, prayers.getJSONObject(p));
                widestTime = Math.max(widestTime, WidgetFont.widthDp(context, id,
                        WidgetRenderer.prayerTimeLabel(time, true, 0.7f, palette.muted), timeSp));
                widestName = Math.max(widestName, WidgetFont.widthDp(context, id,
                        prayers.getJSONObject(p).getString("label"), nameSp));
            }
            timeSp *= Math.min(1f, ((width - 28) / 5f - 3) / widestTime);
            nameSp *= Math.min(1f, ((width - 32) / 5f - 5) / (widestName * 1.12f));
            for (int p = 0; p < 5; p++) {
                JSONObject prayer = prayers.getJSONObject(p);
                String label = prayer.getString("label");
                String time = WidgetPrayerRenderer.format(context, plan, prefs, id, prayer);
                set(views, context, id, NAMES[p], label, rtl);
                boolean active = p == selected;
                int selectedInk = android.graphics.Color.parseColor("#201B17");
                WidgetAppearance.setText(views, context, id, TIMES[p], WidgetRenderer.prayerTimeLabel(time, true, 0.7f,
                        active ? selectedInk : palette.muted), rtl);
                views.setTextColor(NAMES[p], active ? selectedInk : palette.foreground);
                views.setTextColor(TIMES[p], active ? selectedInk : palette.foreground);
                views.setTextViewTextSize(NAMES[p], TypedValue.COMPLEX_UNIT_SP, nameSp);
                views.setTextViewTextSize(TIMES[p], TypedValue.COMPLEX_UNIT_SP,
                        timeSp);
                views.setContentDescription(CELLS[p], label + ", " + time
                        + (active ? ", " + context.getString(R.string.widget_next) : ""));
                open(context, views, CELLS[p], id, prayer.getString("route"));
            }
            String heroLabel = context.getString(R.string.widget_figma_next) + " · " + nextLabel;
            float heroLabelSp = WidgetAppearance.sp(context, id, 16);
            float heroLabelWidth = WidgetFont.widthDp(context, id, heroLabel, heroLabelSp) * 1.10f;
            float heroTimeSp = WidgetAppearance.sp(context, id, 12);
            CharSequence styledTime = WidgetRenderer.prayerTimeLabel(nextTime, true, 0.75f, palette.muted);
            WidgetAppearance.setText(views, context, id, R.id.hybrid_time, styledTime, rtl);
            float heroTimeWidth = WidgetFont.widthDp(context, id, styledTime, heroTimeSp) * 1.10f;
            float pillWidth = Math.min((width - 32f) * 0.42f,
                    WidgetFont.widthDp(context, id, countdown, countdownSp) * 1.10f + 36f);
            float heroSpace = Math.max(1f, width - 32f - 8f - pillWidth);
            heroLabelSp *= Math.min(1f, heroSpace / Math.max(1f, heroLabelWidth));
            heroTimeSp *= Math.min(1f, heroSpace / Math.max(1f, heroTimeWidth));
            heroLabelSp *= Math.min(1f, 72f / Math.max(1f, heroLabelWidth));
            heroTimeSp *= Math.min(1f, 50f / Math.max(1f, heroTimeWidth));
            views.setTextViewTextSize(R.id.hybrid_time, TypedValue.COMPLEX_UNIT_SP, heroTimeSp);
            views.setTextViewTextSize(R.id.hybrid_next, TypedValue.COMPLEX_UNIT_SP,
                    heroLabelSp);
            views.setContentDescription(R.id.hybrid_hero, context.getString(R.string.widget_next_prayer)
                    + ", " + nextLabel + ", " + nextTime + ", " + countdown);
            open(context, views, R.id.hybrid_hero, id, next.getString("route"));
            return views;
        } catch (Exception unavailable) {
            android.util.Log.w("WidgetPrayerHybridOverview", "Prayer overview unavailable", unavailable);
            return null;
        }
    }

    private static Bitmap progressGraphic(Context context, int width, int level, int accent, int track) {
        float density = context.getResources().getDisplayMetrics().density;
        int pixelsWide = Math.max(1, Math.round(width * density));
        int pixelsHigh = Math.max(1, Math.round(18 * density));
        Bitmap bitmap = Bitmap.createBitmap(pixelsWide, pixelsHigh, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        canvas.scale(density, density);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setColor(track);
        canvas.drawRoundRect(new RectF(0, 6, width, 12), 3, 3, paint);
        float position = Math.max(7, Math.min(width - 7, width * Math.max(0, level) / 10000f));
        paint.setColor(accent);
        canvas.drawRoundRect(new RectF(0, 6, position, 12), 3, 3, paint);
        // Keep the progress marker quiet and non-interactive, like a timeline tick.
        canvas.drawCircle(position, 9, 4, paint);
        return bitmap;
    }

    private static void set(RemoteViews views, Context context, int id, int target, String value, boolean rtl) {
        WidgetAppearance.setText(views, context, id, target, value, rtl);
    }

    private static Bitmap graphics(Context context, int width, int height, String part, boolean rtl, int selected,
            WidgetAppearance.Palette palette, String mode) {
        float density = context.getResources().getDisplayMetrics().density;
        Bitmap bitmap = Bitmap.createBitmap(Math.round(width * density), Math.round(height * density),
                Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        canvas.scale(density, density);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        if ("surface".equals(part)) {
            paint.setColor(palette.surface);
            canvas.drawRoundRect(new RectF(0, 0, width, height), 16, 16, paint);
        } else if ("schedule".equals(part)) {
            if (selected >= 0) {
                float cellWidth = width / 5f;
                int slot = rtl ? 4 - selected : selected;
                float left = slot * cellWidth;
                // Leave visible breathing room above and below the selected prayer.
                RectF bounds = new RectF(left + 2, 8, left + cellWidth - 2, height - 8);
                paint.setColor("light".equals(mode) ? android.graphics.Color.parseColor("#EBC16B")
                        : "dark".equals(mode) ? android.graphics.Color.parseColor("#E8B447")
                        : android.graphics.Color.parseColor("#E7B552"));
                canvas.drawRoundRect(bounds, 7, 7, paint);
            }
        }
        return bitmap;
    }

    private static void open(Context context, RemoteViews views, int target, int id, String route) {
        if (!WidgetPolicy.validRoute(route)) route = "#/home";
        Intent intent = new Intent(context, MainActivity.class)
                .setData(Uri.parse("azkar-widget://hybrid/" + id + "/" + target))
                .putExtra("azkarRoute", route)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        views.setOnClickPendingIntent(target, PendingIntent.getActivity(context, id + target, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
}
