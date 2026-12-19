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
    private static final int[] STRIP_ICONS = {R.id.countdown_icon_0, R.id.countdown_icon_1, R.id.countdown_icon_2, R.id.countdown_icon_3, R.id.countdown_icon_4};
    private static final int[] STRIP_PHASE_ICONS = {R.drawable.widget_icon_sunrise, R.drawable.widget_icon_sun, R.drawable.widget_icon_cloud_sun, R.drawable.widget_icon_sunset, R.drawable.widget_icon_moon};
    private static final int[] CELLS = {R.id.countdown_cell_0, R.id.countdown_cell_1, R.id.countdown_cell_2, R.id.countdown_cell_3, R.id.countdown_cell_4};
    private static final int[] BANDS = {R.id.timetable_band_0, R.id.timetable_band_1, R.id.timetable_band_2, R.id.timetable_band_3};
    private static final int[] ROWS = {R.id.timetable_row_0, R.id.timetable_row_1, R.id.timetable_row_2, R.id.timetable_row_3, R.id.timetable_row_4, R.id.timetable_row_5, R.id.timetable_row_6, R.id.timetable_row_7};
    private static final int[] ROW_LABELS = {R.id.timetable_label_0, R.id.timetable_label_1, R.id.timetable_label_2, R.id.timetable_label_3, R.id.timetable_label_4, R.id.timetable_label_5, R.id.timetable_label_6, R.id.timetable_label_7};
    private static final int[] ROW_TIMES = {R.id.timetable_time_0, R.id.timetable_time_1, R.id.timetable_time_2, R.id.timetable_time_3, R.id.timetable_time_4, R.id.timetable_time_5, R.id.timetable_time_6, R.id.timetable_time_7};
    private static final int[] ROW_ICONS = {R.id.timetable_icon_0, R.id.timetable_icon_1, R.id.timetable_icon_2, R.id.timetable_icon_3, R.id.timetable_icon_4, R.id.timetable_icon_5, R.id.timetable_icon_6, R.id.timetable_icon_7};
    private static final int[] ICONS = {R.drawable.widget_icon_sunrise, R.drawable.widget_icon_sunrise, R.drawable.widget_icon_sun, R.drawable.widget_icon_sun, R.drawable.widget_icon_cloud_sun, R.drawable.widget_icon_sunset, R.drawable.widget_icon_moon, R.drawable.widget_icon_moon};
    private static final int[] TABLE_ORDER = {0, -1, -2, 1, 2, 3, 4, -3};
    private static final int[] LAYOUTS = {R.layout.widget_countdown_compact, R.layout.widget_countdown_focus, R.layout.widget_countdown_strip, R.layout.widget_countdown_overview, R.layout.widget_countdown_expanded};
    private static final int[] FILL_LAYOUTS = {R.layout.widget_countdown_compact_fill, R.layout.widget_countdown_focus_fill, R.layout.widget_countdown_strip_fill, R.layout.widget_countdown_overview_fill, R.layout.widget_countdown_expanded_fill};

    static RemoteViews render(Context original, int id, Bundle options, long now) {
        return render(original, id, options, now, false);
    }

    static RemoteViews render(Context original, int id, Bundle options, long now, boolean rail) {
        return renderWithPlan(original, id, options, now, rail, null);
    }

    static RemoteViews renderWithPlan(Context original, int id, Bundle options, long now, boolean rail, JSONObject customPlan) {
        JSONObject plan = WidgetNumerals.plan(customPlan != null ? customPlan : WidgetPlanStore.read(original));
        String language = plan.optString("language", "ar");
        Context context = WidgetAppearance.localized(original, language);
        SharedPreferences prefs = context.getSharedPreferences("azkar_widget_instances", 0);
        String mode = WidgetAppearance.mode(context, id);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, id, plan);
        int width = WidgetActivityLayout.widthDp(context, options, rail ? 300 : 160);
        int height = WidgetActivityLayout.heightDp(context, options, rail ? 80 : 160);
        float systemScale = Math.max(0.85f, context.getResources().getConfiguration().fontScale);
        float scale = WidgetAppearance.fontScale(context, id);
        WidgetPrayerLayout.Size size = WidgetPrayerLayout.select(width, height, scale, rail);
        boolean fill = "fill".equals(prefs.getString("density-" + id, "fill"));
        boolean compactRow = size == WidgetPrayerLayout.Size.COMPACT && width >= 180 && height >= 100 && scale <= 1.15f;
        boolean art = WidgetPrayerLayout.artwork(size, width, height, scale, "show".equals(prefs.getString("artwork-" + id, "hide")));
        int layoutId = compactRow
                ? (fill ? R.layout.widget_countdown_compact_row_fill : R.layout.widget_countdown_compact_row)
                : (size == WidgetPrayerLayout.Size.OVERVIEW && !art
                        ? (fill ? R.layout.widget_countdown_overview_minimal_fill : R.layout.widget_countdown_overview_minimal)
                        : (fill ? FILL_LAYOUTS : LAYOUTS)[size.ordinal()]);
        // Keep the artwork and the full time in separate columns on narrow overview hosts.
        boolean stackedArtwork = size == WidgetPrayerLayout.Size.OVERVIEW && art && width < 330;
        if (stackedArtwork) layoutId = fill ? R.layout.widget_countdown_overview_fill_art_stacked
                : R.layout.widget_countdown_overview_art_stacked;
        boolean shortOverview = size == WidgetPrayerLayout.Size.OVERVIEW && !art && height < 210;
        boolean rtl = language.equals("ar");
        RemoteViews views = new RemoteViews(context.getPackageName(), WidgetFont.layout(context, id, layoutId));
        views.setInt(R.id.widget_root, "setLayoutDirection", rtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        views.setInt(R.id.widget_card, "setBackgroundResource", palette.paperDrawable);
        if (WidgetAppearance.isDynamic(context, id)) {
            int tint = WidgetAppearance.glass(context, id, plan) ? ((palette.surface & 0x00FFFFFF) | 0xCC000000) : palette.surface;
            WidgetAppearance.applyDynamicTint(views, R.id.widget_card, tint);
        }
        views.setTextColor(R.id.prayer_recovery, palette.foreground);
        WidgetAppearance.setText(views, context, id, R.id.prayer_recovery, context.getString(R.string.widget_prayer_refresh), rtl);
        views.setTextViewTextSize(R.id.prayer_recovery, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 16));
        boolean metadata = size == WidgetPrayerLayout.Size.OVERVIEW || size == WidgetPrayerLayout.Size.EXPANDED;
        if (metadata || size == WidgetPrayerLayout.Size.FOCUS) {
            WidgetActivityLayout.configureButton(context, views, id, mode, true);
        }
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) throw new IllegalStateException();
            JSONObject[] window = WidgetActivityLayout.prayerWindow(plan, now);
            JSONObject today = window[0], next = window[1];
            JSONArray prayers = today.getJSONArray("prayers");
            boolean showBar = WidgetProgress.prayer(context, views, id, plan, next.getLong("at"), now, height / Math.max(1f, scale) >= 100, palette);
            // RemoteViews can be reapplied to an existing host. Restore the
            // ordinary padding before applying any compact text overrides.
            int horizontalPadding = dp(context, metadata ? 14 : 12);
            views.setViewPadding(R.id.widget_content, horizontalPadding, dp(context, 8),
                    horizontalPadding, dp(context, 10));
            if (shortOverview) {
                // Reserve a complete countdown line below the hero on short launcher rows.
                views.setViewPadding(R.id.widget_content, horizontalPadding, dp(context, 4),
                        horizontalPadding, dp(context, 6));
            }
            if (!metadata && !showBar) {
                views.setViewPadding(R.id.widget_content, dp(context, 12), dp(context, 8), dp(context, 12), dp(context, 8));
            }
            if (metadata) {
                boolean hijri = "hijri".equals(prefs.getString("calendar-" + id, "gregorian"));
                boolean hideLocation = "hide".equals(prefs.getString("location-" + id, "show"));
                WidgetAppearance.setText(views, context, id, R.id.prayer_date, WidgetNumerals.text(hijri ? today.optString("hijriDate", context.getString(R.string.widget_refresh)) : today.getString("date"),language), rtl);
                WidgetAppearance.setText(views, context, id, R.id.prayer_location, plan.getString("location"), rtl);
                views.setViewVisibility(R.id.prayer_location, hideLocation ? View.GONE : View.VISIBLE);
                views.setViewVisibility(R.id.prayer_location_badge, hideLocation ? View.GONE : View.VISIBLE);
                views.setViewVisibility(R.id.prayer_location_icon, hideLocation ? View.GONE : View.VISIBLE);
                int badgeRes = WidgetActivityLayout.themed(mode, R.drawable.widget_meta_badge_light, R.drawable.widget_meta_badge_dark, R.drawable.widget_meta_badge_midnight);
                views.setInt(R.id.prayer_location_badge, "setBackgroundResource", badgeRes);
                views.setInt(R.id.prayer_date_badge, "setBackgroundResource", badgeRes);
                views.setInt(R.id.prayer_location_icon, "setColorFilter", palette.primary);
                views.setInt(R.id.prayer_location_icon, "setImageAlpha", 225);
                views.setInt(R.id.prayer_date_icon, "setColorFilter", palette.primary);
                views.setInt(R.id.prayer_date_icon, "setImageAlpha", 225);
                views.setTextColor(R.id.prayer_date, palette.muted);
                views.setTextColor(R.id.prayer_location, palette.muted);
                views.setTextViewTextSize(R.id.prayer_date, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 11));
                views.setTextViewTextSize(R.id.prayer_location, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 11));
            }
            boolean isTomorrow = next.getLong("at") >= today.getLong("until");
            if (size == WidgetPrayerLayout.Size.EXPANDED) {
                // An odd physical-pixel remainder otherwise makes weighted columns unequal.
                int remainder = Math.floorMod(dp(context, width) - 2 * dp(context, 14) - 2 * dp(context, 3), 2);
                views.setViewPadding(R.id.prayer_timetable, dp(context, 3), dp(context, 3), dp(context, 3) + remainder, 0);
                views.setInt(R.id.prayer_timetable, "setBackgroundResource", WidgetActivityLayout.themed(mode, R.drawable.widget_table_tray_light, R.drawable.widget_table_tray_dark, R.drawable.widget_table_tray_midnight));
                int altRes = WidgetActivityLayout.themed(mode, R.drawable.widget_row_alt_light, R.drawable.widget_row_alt_dark, R.drawable.widget_row_alt_midnight);
                for (int band = 0; band < BANDS.length; band++) {
                    views.setInt(BANDS[band], "setBackgroundResource", band == 1 || band == 3 ? altRes : android.R.color.transparent);
                }
                boolean prefer24 = prayers.length() > 0 && !prayers.getJSONObject(0).optString("time").trim().matches(".*(AM|PM|ص|م)$");
                JSONObject supportingTimes = today.optJSONObject("supportingTimes");
                long lastThirdAt = supportingTimes != null ? supportingTimes.optLong("lastThirdStart", 0L) : 0L;
                int onPrimaryMuted = (palette.onPrimary & 0x00FFFFFF) | 0xCC000000;
                int tableEmphRes = WidgetActivityLayout.themed(mode, R.drawable.widget_prayer_table_active_light, R.drawable.widget_prayer_table_active_dark, R.drawable.widget_prayer_table_active_midnight);
                int rowActionRes = WidgetActivityLayout.themed(mode, R.drawable.widget_table_row_action_light, R.drawable.widget_table_row_action_dark, R.drawable.widget_table_row_action_midnight);
                String nextHeroLabel = isTomorrow ? context.getString(R.string.widget_tomorrow, next.getString("label")) : next.getString("label");
                WidgetAppearance.setText(views, context, id, R.id.prayer_next_label, nextHeroLabel, rtl);
                WidgetAppearance.setText(views, context, id, R.id.prayer_next_time, WidgetRenderer.prayerTimeLabel(format(context, plan, prefs, id, next), true, 0.7f, palette.muted), rtl);
                views.setTextColor(R.id.prayer_next_label, palette.primary);
                views.setTextColor(R.id.prayer_next_time, palette.foreground);
                int heroIcon = next.getString("id").equals("fajr") ? R.drawable.widget_icon_sunrise : next.getString("id").equals("maghrib") ? R.drawable.widget_icon_sunset : next.getString("id").equals("isha") ? R.drawable.widget_icon_moon : next.getString("id").equals("asr") ? R.drawable.widget_icon_cloud_sun : R.drawable.widget_icon_sun;
                views.setImageViewResource(R.id.prayer_next_icon, heroIcon);
                views.setInt(R.id.prayer_next_icon, "setColorFilter", palette.primary);
                views.setTextViewTextSize(R.id.prayer_next_label, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 15));
                views.setTextViewTextSize(R.id.prayer_next_time, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 17));
                views.setContentDescription(R.id.prayer_expanded_hero, context.getString(R.string.widget_next) + ", " + nextHeroLabel + ", " + format(context, plan, prefs, id, next));
                int rowPadX = dp(context, scale > 1.05f ? 6 : 10);
                float rowWidth = Math.max(120f, (width - 34f) / 2f);
                float rowHeight = Math.max(44f, (height - 76f) / 4f);
                boolean hideRowIcons = width < 330 || (scale > 1.2f && rowWidth < 180);
                float baseTableLabel = rowHeight >= 60 ? 13.5f : 12.5f;
                float baseTableTime = rowHeight >= 60 ? 14.5f : 13.5f;
                float tableScaleFactor = scale / systemScale;
                float availableRowWidth = rowWidth - (scale > 1.05f ? 14f : 22f) - (hideRowIcons ? 0f : 21f) - 6f;
                JSONArray tableEntries = new JSONArray();
                for (int row = 0; row < TABLE_ORDER.length; row++) {
                    int key = TABLE_ORDER[row];
                    JSONObject entry = key >= 0 ? prayers.getJSONObject(key)
                            : (key == -1 ? today.optJSONObject("sunrise") : key == -2 ? today.optJSONObject("dhuha") : null);
                    String lbl = entry != null ? entry.getString("label")
                            : context.getString(key == -1 ? R.string.widget_sunrise : key == -2 ? R.string.widget_dhuha : R.string.widget_last_third);
                    String tm = key == -3
                            ? (lastThirdAt > 0L ? formatInstant(context, plan, prefs, id, lastThirdAt, prefer24) : "—")
                            : (entry != null ? format(context, plan, prefs, id, entry) : "—");
                    tableEntries.put(new JSONObject().put("label", lbl).put("time", tm));
                }
                android.graphics.Typeface tableLabelFace = WidgetAppearance.typeface(context, id, android.graphics.Typeface.BOLD);
                android.graphics.Typeface tableTimeFace = WidgetAppearance.typeface(context, id, android.graphics.Typeface.BOLD);
                float fittedTableTime = WidgetRenderer.prayerTextSize(context, tableEntries, true, true, baseTableTime * tableScaleFactor, availableRowWidth * 0.44f, true, tableTimeFace);
                float fittedTableLabel = WidgetRenderer.prayerTextSize(context, tableEntries, false, true, baseTableLabel * tableScaleFactor, availableRowWidth * 0.56f, true, tableLabelFace);
                float tableLabelSp = fittedTableLabel;
                for (int row = 0; row < TABLE_ORDER.length; row++) {
                    int key = TABLE_ORDER[row];
                    JSONObject entry = key >= 0 ? prayers.getJSONObject(key)
                            : (key == -1 ? today.optJSONObject("sunrise") : key == -2 ? today.optJSONObject("dhuha") : null);
                    String label = entry != null ? entry.getString("label")
                            : context.getString(key == -1 ? R.string.widget_sunrise : key == -2 ? R.string.widget_dhuha : R.string.widget_last_third);
                    String time = key == -3
                            ? (lastThirdAt > 0L ? formatInstant(context, plan, prefs, id, lastThirdAt, prefer24) : "—")
                            : (entry != null ? format(context, plan, prefs, id, entry) : "—");
                    boolean selected = entry != null && next.getLong("at") == entry.getLong("at") && key >= 0;
                    boolean supporting = key < 0;
                    boolean dynamic = WidgetAppearance.isDynamic(context, id);
                    views.setViewPadding(ROWS[row], rowPadX, dp(context, 4), rowPadX, dp(context, 4));
                    WidgetAppearance.setText(views, context, id, ROW_LABELS[row], label, rtl);
                    WidgetAppearance.setText(views, context, id, ROW_TIMES[row], WidgetRenderer.prayerTimeLabel(time, true, 0.72f, selected && dynamic ? onPrimaryMuted : palette.muted), rtl);
                    views.setTextViewTextSize(ROW_LABELS[row], android.util.TypedValue.COMPLEX_UNIT_SP, tableLabelSp);
                    views.setTextViewTextSize(ROW_TIMES[row], android.util.TypedValue.COMPLEX_UNIT_SP, fittedTableTime);
                    views.setInt(ROW_LABELS[row], "setPaintFlags", android.graphics.Paint.ANTI_ALIAS_FLAG | (selected ? android.graphics.Paint.FAKE_BOLD_TEXT_FLAG : 0));
                    views.setTextColor(ROW_LABELS[row], selected ? (dynamic ? palette.onPrimary : palette.primary) : (supporting ? palette.muted : palette.foreground));
                    views.setTextColor(ROW_TIMES[row], selected ? (dynamic ? palette.onPrimary : palette.foreground) : (supporting ? palette.muted : palette.foreground));
                    views.setInt(ROWS[row], "setBackgroundResource", selected ? tableEmphRes : rowActionRes);
                    if (selected && dynamic) {
                        WidgetAppearance.applyDynamicTint(views, ROWS[row], palette.primary);
                    }
                    views.setImageViewResource(ROW_ICONS[row], ICONS[row]);
                    views.setViewVisibility(ROW_ICONS[row], hideRowIcons ? View.GONE : View.VISIBLE);
                    views.setInt(ROW_ICONS[row], "setColorFilter", selected ? (dynamic ? palette.onPrimary : palette.primary) : (supporting ? palette.muted : palette.primary));
                    boolean available = key == -3 ? lastThirdAt > 0L : entry != null;
                    views.setContentDescription(ROWS[row], label + ", " + (!available ? context.getString(R.string.widget_time_unavailable) : time) + (selected ? ", " + context.getString(R.string.widget_next) : ""));
                    open(context, views, ROWS[row], id, entry == null ? "#/home" : entry.optString("route", "#/home"));
                }
            } else {
                if (size != WidgetPrayerLayout.Size.STRIP) {
                    String label = isTomorrow ? context.getString(R.string.widget_tomorrow, next.getString("label")) : next.getString("label");
                    views.setViewVisibility(R.id.prayer_next_label, View.VISIBLE);
                    WidgetAppearance.setText(views, context, id, R.id.prayer_next_label, label, rtl);
                    WidgetAppearance.setText(views, context, id, R.id.prayer_next_time, WidgetRenderer.prayerTimeLabel(format(context, plan, prefs, id, next), true, 0.7f, palette.muted), rtl);
                    views.setTextColor(R.id.prayer_next_label, palette.primary);
                    views.setTextColor(R.id.prayer_next_time, palette.foreground);
                    int nextIcon=next.getString("id").equals("fajr")?R.drawable.widget_icon_sunrise:next.getString("id").equals("maghrib")?R.drawable.widget_icon_sunset:next.getString("id").equals("isha")?R.drawable.widget_icon_moon:next.getString("id").equals("asr")?R.drawable.widget_icon_cloud_sun:R.drawable.widget_icon_sun;
                    views.setImageViewResource(R.id.prayer_next_icon,nextIcon);
                    views.setInt(R.id.prayer_next_icon,"setColorFilter",palette.primary);
                    views.setViewVisibility(R.id.prayer_next_icon,size!=WidgetPrayerLayout.Size.COMPACT || width/Math.max(1f,scale)>=180?View.VISIBLE:View.GONE);
                    views.setTextViewTextSize(R.id.prayer_next_label, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, compactRow ? 12 : size == WidgetPrayerLayout.Size.OVERVIEW ? (art ? 15 : 12) : size == WidgetPrayerLayout.Size.FOCUS ? 18 : 14));
                    views.setTextViewTextSize(R.id.prayer_next_time, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, compactRow ? 20 : size == WidgetPrayerLayout.Size.OVERVIEW ? (art ? 23 : 22) : size == WidgetPrayerLayout.Size.FOCUS ? 30 : 24));
                    if (size == WidgetPrayerLayout.Size.COMPACT && height / Math.max(1f, scale) < 90) {
                        views.setViewPadding(R.id.widget_content, dp(context, 12), dp(context, 8), dp(context, 12), dp(context, 8));
                        views.setTextViewTextSize(R.id.prayer_next_label, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
                        views.setTextViewTextSize(R.id.prayer_next_time, android.util.TypedValue.COMPLEX_UNIT_SP,
                                WidgetAppearance.sp(context, id, height / Math.max(1, scale) < 50 ? 12 : 16));
                        if (height / Math.max(1, scale) <= 50) {
                            views.setViewPadding(R.id.widget_content, dp(context, 12), dp(context, 1), dp(context, 12), dp(context, 1));
                            // One native text layout avoids paying for two large Arabic line boxes.
                            android.text.SpannableStringBuilder headline = new android.text.SpannableStringBuilder(label + "\n");
                            headline.append(WidgetRenderer.prayerTimeLabel(format(context, plan, prefs, id, next), true, 0.7f, palette.muted));
                            headline.setSpan(new android.text.style.RelativeSizeSpan(0.65f), 0, label.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                            headline.setSpan(new android.text.style.ForegroundColorSpan(palette.primary), 0, label.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                            views.setViewVisibility(R.id.prayer_next_label, View.GONE);
                            WidgetAppearance.setText(views, context, id, R.id.prayer_next_time, headline, rtl);
                        }
                    }
                    views.setContentDescription(R.id.prayer_summary, context.getString(R.string.widget_next) + ", " + label + ", " + format(context, plan, prefs, id, next));
                    views.setViewVisibility(R.id.prayer_artwork, art ? View.VISIBLE : View.GONE);
                    views.setImageViewResource(R.id.prayer_artwork, art
                            ? WidgetActivityLayout.themed(mode, R.drawable.wz_mosque_arch_light, R.drawable.wz_mosque_arch_dark, R.drawable.wz_mosque_arch_midnight)
                            : 0);
                    views.setViewPadding(R.id.prayer_summary_text, 0, 0, 0, 0);
                    if (size == WidgetPrayerLayout.Size.OVERVIEW && !art && isTomorrow) {
                        views.setTextViewTextSize(R.id.prayer_next_label, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
                        views.setTextViewTextSize(R.id.prayer_next_time, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 20));
                        views.setTextViewTextSize(R.id.prayer_remaining_label, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
                        views.setTextViewTextSize(R.id.prayer_countdown, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 13));
                    }
                }
                if (size == WidgetPrayerLayout.Size.STRIP || size == WidgetPrayerLayout.Size.OVERVIEW) {
                    views.setInt(R.id.prayer_strip, "setBackgroundResource", size == WidgetPrayerLayout.Size.STRIP ? android.R.color.transparent
                            : WidgetActivityLayout.themed(mode, R.drawable.widget_strip_tray_light, R.drawable.widget_strip_tray_dark, R.drawable.widget_strip_tray_midnight));
                    JSONArray measured = new JSONArray();
                    for (int p = 0; p < 5; p++) measured.put(new JSONObject().put("label", prayers.getJSONObject(p).getString("label"))
                            .put("time", format(context, plan, prefs, id, prayers.getJSONObject(p))));
                    int horizontalPad = scale > 1.2f ? 2 : scale > 1.05f ? 3 : 5;
                    // Reserve a small allowance for launcher pixel rounding and font hinting.
                    float cellWidth = (size == WidgetPrayerLayout.Size.STRIP ? (width - 24) : (width - 36)) / 5f - (horizontalPad * 2f) - 2f;
                    float scaleFactor = scale / systemScale;
                    android.graphics.Typeface stripLabelFace = WidgetAppearance.typeface(context, id, android.graphics.Typeface.NORMAL);
                    android.graphics.Typeface stripTimeFace = WidgetAppearance.typeface(context, id, android.graphics.Typeface.BOLD);
                    float labelSize = WidgetRenderer.prayerTextSize(context, measured, false, false, 12.5f * scaleFactor, cellWidth, true, stripLabelFace);
                    float timeWithPeriodSize = WidgetRenderer.prayerTextSize(context, measured, true, true, 14.5f * scaleFactor, cellWidth, true, stripTimeFace);
                    // ColorOS can grant a one-row rail only 87dp high. Its five
                    // time cells need the full width for the clock digits.
                    boolean showStripPeriod = !(rail && size == WidgetPrayerLayout.Size.STRIP && height < 100)
                            && timeWithPeriodSize >= 12.5f * Math.min(scaleFactor, 1.35f);
                    float timeSize = showStripPeriod ? timeWithPeriodSize
                            : WidgetRenderer.prayerTextSize(context, measured, true, true, 14.5f * scaleFactor, cellWidth, false, stripTimeFace);
                    if (rail && size == WidgetPrayerLayout.Size.STRIP && height < 100) {
                        labelSize = Math.min(labelSize, WidgetAppearance.sp(context, id, 10.5f));
                        timeSize = Math.min(timeSize, WidgetAppearance.sp(context, id, 10.5f));
                    }
                    int emphRes = WidgetActivityLayout.themed(mode, R.drawable.widget_prayer_active_light, R.drawable.widget_prayer_active_dark, R.drawable.widget_prayer_active_midnight);
                    int stripRowActionRes = WidgetActivityLayout.themed(mode, R.drawable.widget_table_row_action_light, R.drawable.widget_table_row_action_dark, R.drawable.widget_table_row_action_midnight);
                    JSONObject sunrise = today.optJSONObject("sunrise");
                    JSONObject dhuha = today.optJSONObject("dhuha");
                    boolean morningEnabled = !"hide".equals(prefs.getString("morning-strip-" + id, "auto"));
                    boolean inMorningWindow = "dhuhr".equals(next.getString("id")) && !isTomorrow && (next.getLong("at") - now) > 3_600_000L;
                    boolean showMorningStrip = morningEnabled && inMorningWindow && sunrise != null && dhuha != null
                            && !(stackedArtwork && height < 240)
                            && scale <= 1.45f && ((size == WidgetPrayerLayout.Size.OVERVIEW && height >= 220)
                            || (size == WidgetPrayerLayout.Size.STRIP && height >= 106));
                    views.setViewVisibility(R.id.prayer_morning_strip, showMorningStrip ? View.VISIBLE : View.GONE);
                    if (showMorningStrip) {
                        views.setInt(R.id.prayer_morning_strip, "setBackgroundResource", WidgetActivityLayout.themed(mode, R.drawable.widget_morning_strip_light, R.drawable.widget_morning_strip_dark, R.drawable.widget_morning_strip_midnight));
                        if (WidgetAppearance.isDynamic(context, id)) {
                            WidgetAppearance.applyDynamicTint(views, R.id.prayer_morning_strip, palette.tile);
                        }
                        views.setInt(R.id.prayer_sunrise_icon, "setColorFilter", palette.primary);
                        views.setInt(R.id.prayer_dhuha_icon, "setColorFilter", palette.primary);
                        views.setTextColor(R.id.prayer_sunrise_text, palette.foreground);
                        views.setTextColor(R.id.prayer_dhuha_text, palette.foreground);
                        float morningSp = WidgetAppearance.sp(context, id, 11.5f);
                        String sunriseLabel = sunrise.optString("label", context.getString(R.string.widget_sunrise));
                        String sunriseTime = format(context, plan, prefs, id, sunrise);
                        String dhuhaLabel = context.getString(R.string.widget_dhuha_short);
                        String dhuhaTime = format(context, plan, prefs, id, dhuha);
                        float morningSpace = Math.max(32f, (width - 28f - 20f) / 2f - 24f);
                        float morningWidth = Math.max(WidgetFont.widthDp(context, id, sunriseLabel + " " + sunriseTime, morningSp),
                                WidgetFont.widthDp(context, id, dhuhaLabel + " " + dhuhaTime, morningSp));
                        morningSp *= Math.min(1f, morningSpace / Math.max(1f, morningWidth * 1.18f));
                        views.setTextViewTextSize(R.id.prayer_sunrise_text, android.util.TypedValue.COMPLEX_UNIT_SP, morningSp);
                        views.setTextViewTextSize(R.id.prayer_dhuha_text, android.util.TypedValue.COMPLEX_UNIT_SP, morningSp);
                        WidgetAppearance.setText(views, context, id, R.id.prayer_sunrise_text, sunriseLabel + " " + sunriseTime, rtl);
                        WidgetAppearance.setText(views, context, id, R.id.prayer_dhuha_text, dhuhaLabel + " " + dhuhaTime, rtl);
                        views.setContentDescription(R.id.prayer_morning_strip, sunriseLabel + ", " + sunriseTime + ", " + dhuhaLabel + ", " + dhuhaTime);
                    }
                    boolean dynamic = WidgetAppearance.isDynamic(context, id);
                    for (int p = 0; p < 5; p++) {
                        JSONObject entry = prayers.getJSONObject(p);
                        boolean selected = next.optString("id").equals(entry.optString("id"));
                        JSONObject displayed = selected && isTomorrow ? next : entry;
                        String time = format(context, plan, prefs, id, displayed);
                        boolean showIcon = rail && size == WidgetPrayerLayout.Size.STRIP && (!showMorningStrip || height >= 115);
                        views.setViewVisibility(STRIP_ICONS[p], showIcon ? View.VISIBLE : View.GONE);
                        if (showIcon) {
                            views.setImageViewResource(STRIP_ICONS[p], STRIP_PHASE_ICONS[p]);
                            views.setInt(STRIP_ICONS[p], "setColorFilter", selected ? palette.onPrimary : palette.muted);
                        }
                        views.setViewPadding(CELLS[p], dp(context, horizontalPad), dp(context, shortOverview ? 2 : 4), dp(context, horizontalPad), dp(context, shortOverview ? 2 : 4));
                        WidgetAppearance.setText(views, context, id, LABELS[p], entry.getString("label"), rtl);
                        WidgetAppearance.setText(views, context, id, TIMES[p], WidgetRenderer.prayerTimeLabel(time, showStripPeriod, 0.65f, selected && dynamic ? ((palette.onPrimary & 0x00FFFFFF) | 0xD8000000) : palette.muted), rtl);
                        views.setTextViewTextSize(LABELS[p], android.util.TypedValue.COMPLEX_UNIT_SP, labelSize);
                        views.setTextViewTextSize(TIMES[p], android.util.TypedValue.COMPLEX_UNIT_SP, timeSize);
                        views.setInt(TIMES[p],"setPaintFlags",android.graphics.Paint.ANTI_ALIAS_FLAG | (selected?android.graphics.Paint.FAKE_BOLD_TEXT_FLAG:0));
                        views.setTextColor(LABELS[p], selected ? palette.onPrimary : palette.muted);
                        views.setTextColor(TIMES[p], selected ? palette.onPrimary : palette.foreground);
                        views.setInt(CELLS[p], "setBackgroundResource", selected ? emphRes : stripRowActionRes);
                        if (selected && dynamic) {
                            WidgetAppearance.applyDynamicTint(views, CELLS[p], palette.primary);
                        }
                        views.setContentDescription(CELLS[p], entry.getString("label") + ", " + time + (selected ? ", " + context.getString(R.string.widget_next) : ""));
                        open(context, views, CELLS[p], id, displayed.getString("route"));
                    }
                }
            }
            if (size == WidgetPrayerLayout.Size.FOCUS || size == WidgetPrayerLayout.Size.OVERVIEW) {
                // Artwork and the countdown share the hero's available space. Fit the
                // complete time, including the period, before measuring the vertical stack.
                float heroSp = WidgetAppearance.sp(context, id, size == WidgetPrayerLayout.Size.FOCUS
                        ? 30 : art ? 23 : isTomorrow ? 20 : 22);
                if (shortOverview) {
                    heroSp = WidgetAppearance.sp(context, id, 20);
                    views.setTextViewTextSize(R.id.prayer_next_label, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
                }
                CharSequence heroTime = WidgetRenderer.prayerTimeLabel(format(context, plan, prefs, id, next),
                        true, 0.7f, palette.muted);
                float available = width - 28f - (art ? (size == WidgetPrayerLayout.Size.OVERVIEW ? 104f : 86f) : 0f);
                if (size == WidgetPrayerLayout.Size.OVERVIEW && !art) {
                    // The Figma overview keeps the time on its own line beside a compact countdown pill.
                    available -= 124f;
                } else if (size == WidgetPrayerLayout.Size.OVERVIEW && !stackedArtwork) {
                    String label = isTomorrow ? context.getString(R.string.widget_tomorrow, next.getString("label")) : next.getString("label");
                    float labelSp = WidgetAppearance.sp(context, id, isTomorrow ? 14 : art ? 15 : 16);
                    available -= 32f + 1.12f * WidgetFont.widthDp(context, id, label, labelSp);
                }
                available = Math.max(32f, available);
                float measured = WidgetFont.widthDp(context, id, heroTime, heroSp) * 1.10f;
                heroSp *= Math.min(1f, available / Math.max(1f, measured));
                views.setTextViewTextSize(R.id.prayer_next_time, android.util.TypedValue.COMPLEX_UNIT_SP, heroSp);
                views.setInt(R.id.prayer_next_time, "setMaxLines", 1);
            }
            if (size != WidgetPrayerLayout.Size.STRIP) {
                views.setInt(R.id.prayer_countdown_group, "setBackgroundResource", (size == WidgetPrayerLayout.Size.OVERVIEW && !art) || size == WidgetPrayerLayout.Size.FOCUS
                        ? WidgetActivityLayout.themed(mode, R.drawable.widget_countdown_tonal_light, R.drawable.widget_countdown_tonal_dark, R.drawable.widget_countdown_tonal_midnight)
                        : WidgetActivityLayout.themed(mode, R.drawable.widget_countdown_pill_light, R.drawable.widget_countdown_pill_dark, R.drawable.widget_countdown_pill_midnight));
                if (size == WidgetPrayerLayout.Size.FOCUS)
                    views.setViewPadding(R.id.prayer_countdown_group, dp(context, 10), dp(context, 8),
                            dp(context, 10), dp(context, 8));
                if (WidgetAppearance.isDynamic(context, id)) {
                    WidgetAppearance.applyDynamicTint(views, R.id.prayer_countdown_group, palette.tile);
                }
                views.setInt(R.id.prayer_countdown_clock, "setColorFilter", palette.primary);
                views.setTextColor(R.id.prayer_remaining_label, palette.muted);
                WidgetAppearance.setText(views, context, id, R.id.prayer_remaining_label, context.getString(R.string.widget_remaining), rtl);
                views.setContentDescription(R.id.prayer_countdown_group, context.getString(R.string.widget_remaining)
                        + ", " + next.getString("label") + ", " + format(context, plan, prefs, id, next));
                views.setTextColor(R.id.prayer_countdown, palette.primary);
                WidgetAppearance.setText(views, context, id, R.id.prayer_countdown, WidgetNumerals.remaining(context, next.getLong("at"), now, language), rtl);
                if (!(size == WidgetPrayerLayout.Size.OVERVIEW && !art && isTomorrow)) {
                    boolean expandedOrOverviewMin = size == WidgetPrayerLayout.Size.EXPANDED || (size == WidgetPrayerLayout.Size.OVERVIEW && !art);
                    views.setTextViewTextSize(R.id.prayer_remaining_label, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, compactRow || size == WidgetPrayerLayout.Size.OVERVIEW || size == WidgetPrayerLayout.Size.EXPANDED ? 12 : 11));
                    views.setTextViewTextSize(R.id.prayer_countdown, android.util.TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, expandedOrOverviewMin ? 13 : (size == WidgetPrayerLayout.Size.OVERVIEW && art ? 14 : 13)));
                }
                boolean showCountdown = size == WidgetPrayerLayout.Size.EXPANDED
                        ? width / Math.max(1f, scale) >= 220
                        : (compactRow || height / Math.max(1f, scale) >= 140);
                if (size == WidgetPrayerLayout.Size.EXPANDED) {
                    // Give the next prayer and its time room on narrow expanded hosts.
                    views.setViewVisibility(R.id.prayer_remaining_label, width < 370 ? View.GONE : View.VISIBLE);
                    views.setContentDescription(R.id.prayer_countdown_group, context.getString(R.string.widget_remaining)
                            + ", " + WidgetNumerals.remaining(context, next.getLong("at"), now, language));
                }
                if (size == WidgetPrayerLayout.Size.FOCUS || size == WidgetPrayerLayout.Size.OVERVIEW
                        || size == WidgetPrayerLayout.Size.EXPANDED) {
                    boolean hideRemainingLabel = (art && width < 300)
                            || (size == WidgetPrayerLayout.Size.FOCUS && width < 220)
                            || (size == WidgetPrayerLayout.Size.EXPANDED && width < 370);
                    views.setViewVisibility(R.id.prayer_remaining_label, hideRemainingLabel ? View.GONE : View.VISIBLE);
                    if (stackedArtwork) {
                        views.setViewPadding(R.id.prayer_countdown_group, dp(context, 5), dp(context, 2),
                                dp(context, 5), dp(context, 2));
                        views.setTextViewTextSize(R.id.prayer_countdown, android.util.TypedValue.COMPLEX_UNIT_SP,
                                WidgetAppearance.sp(context, id, 12));
                    }
                    views.setContentDescription(R.id.prayer_countdown_group, context.getString(R.string.widget_remaining)
                            + ", " + WidgetNumerals.remaining(context, next.getLong("at"), now, language));
                }
                views.setViewVisibility(R.id.prayer_countdown_group, showCountdown ? View.VISIBLE : View.GONE);
            }
            open(context, views, R.id.widget_content, id, next.getString("route"));
        } catch (Exception unavailable) {
            android.util.Log.w("WidgetPrayerRenderer", "Prayer projection unavailable", unavailable);
            if (metadata) views.setViewVisibility(R.id.prayer_metadata, View.GONE);
            if (size == WidgetPrayerLayout.Size.EXPANDED) {
                views.setViewVisibility(R.id.prayer_expanded_hero, View.GONE);
                views.setViewVisibility(R.id.prayer_timetable, View.GONE);
            }
            else {
                if (size != WidgetPrayerLayout.Size.STRIP) views.setViewVisibility(R.id.prayer_summary, View.GONE);
                if (size == WidgetPrayerLayout.Size.STRIP || size == WidgetPrayerLayout.Size.OVERVIEW) {
                    views.setViewVisibility(R.id.prayer_strip, View.GONE);
                    views.setViewVisibility(R.id.prayer_morning_strip, View.GONE);
                }
            }
            views.setViewVisibility(R.id.widget_progress, View.GONE);
            views.setViewVisibility(R.id.prayer_recovery, View.VISIBLE);
            open(context, views, R.id.widget_content, id, "#/home");
        }
        return views;
    }

    static String format(Context context, JSONObject plan, SharedPreferences prefs, int id, JSONObject entry) throws Exception {
        String clock = prefs.getString("clock-" + id, "app");
        String language = plan.getString("language");
        if ("app".equals(clock)) return WidgetNumerals.text(entry.getString("time"), language);
        return formatInstant(context, plan, prefs, id, entry.getLong("at"), "app".equals(clock) && !entry.getString("time").trim().matches(".*(AM|PM|ص|م)$"));
    }

    static String formatInstant(Context context, JSONObject plan, SharedPreferences prefs, int id, long at, boolean appPrefer24) throws Exception {
        String clock = prefs.getString("clock-" + id, "app");
        String language = plan.getString("language");
        Locale locale = Locale.forLanguageTag(language);
        boolean full = "24".equals(clock) || ("app".equals(clock) && appPrefer24);
        DateFormat format = new SimpleDateFormat(full ? "HH:mm" : "h:mm a", locale);
        format.setTimeZone(TimeZone.getTimeZone(plan.getString("timeZone")));
        return WidgetNumerals.text(format.format(new Date(at)), language);
    }

    private static int dp(Context context, int value) { return WidgetActivityLayout.dp(context, value); }
    private static void open(Context context, RemoteViews views, int target, int id, String route) {
        if (!WidgetPolicy.validRoute(route)) route = "#/home";
        Intent intent = new Intent(context, MainActivity.class).setData(android.net.Uri.parse("azkar-widget://open/" + id + "/" + target))
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", route);
        views.setOnClickPendingIntent(target, PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
}
