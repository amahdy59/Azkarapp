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
    private static PendingIntent counterAction(Context context, int id, String action) {
        Intent intent = new Intent(context, WidgetCounterActionReceiver.class).setAction("m.azkar.com.WIDGET_COUNTER_" + action)
                .setData(android.net.Uri.parse("azkar-widget://counter/" + id + "/" + action)).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        return PendingIntent.getBroadcast(context, id, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
    private static String number(int value, Context context) {
        return WidgetNumerals.text(Integer.toString(value),context.getResources().getConfiguration().getLocales().get(0).getLanguage());
    }
    static RemoteViews render(Context original, int family, int id, Bundle options, long now) {
        if (family == 6) return WidgetPrayerRenderer.render(original, id, options, now);
        if (family >= 7) return WidgetCompanionRenderer.render(original, family, id, options, now);
        android.appwidget.AppWidgetProviderInfo provider = AppWidgetManager.getInstance(original).getAppWidgetInfo(id);
        boolean rail = family == 5 || provider != null && PrayerRailWidget.class.getName().equals(provider.provider.getClassName());
        if (family == 5) family = 0;
        JSONObject plan = WidgetNumerals.plan(WidgetPlanStore.read(original));
        String language = plan.optString("language", original.getResources().getConfiguration().getLocales().get(0).getLanguage());
        Context context = WidgetAppearance.localized(original, language);
        String modeName = WidgetAppearance.mode(context, id);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, modeName, WidgetAppearance.glass(context, id, plan));
        int width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320);
        int height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 240);
        float scale = context.getResources().getConfiguration().fontScale;
        int[] layouts = {R.layout.widget_prayer, R.layout.widget_routines, R.layout.widget_reading, R.layout.widget_tasbih, R.layout.widget_hadith};
        int layout = family == 2 && height < 170 ? R.layout.widget_quran_compact
                : family == 3 && width >= 300 && height >= 210 && height < 300 && scale <= 1.3f ? R.layout.widget_tasbih_wide : layouts[family];
        if (rail) layout = R.layout.widget_prayer_rail;
        boolean dense = !"fill".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("density-" + id, "compact"));
        if (family == 0 && height < 140 * scale && !rail) dense = false;
        if (dense) {
            if (rail) layout = R.layout.widget_prayer_rail_dense;
            else if (layout == R.layout.widget_quran_compact) layout = R.layout.widget_quran_compact_dense;
            else if (layout == R.layout.widget_tasbih_wide) layout = R.layout.widget_tasbih_wide_dense;
            else layout = new int[]{R.layout.widget_prayer_dense, R.layout.widget_routines_dense, R.layout.widget_reading_dense, R.layout.widget_tasbih_dense, R.layout.widget_hadith_dense}[family];
        }
        RemoteViews views = new RemoteViews(context.getPackageName(), layout);
        boolean hasCard = (family == 0 && !rail) || (family == 2 && height >= 170);
        int surfaceId = hasCard ? R.id.widget_card : (dense ? R.id.widget_content : R.id.widget_root);
        views.setInt(surfaceId, "setBackgroundResource", palette.paperDrawable);
        if (rail && !WidgetAppearance.glass(context, id, plan)) {
            views.setInt(surfaceId, "setBackgroundResource",
                    WidgetActivityLayout.themed(modeName, R.drawable.widget_rail_action_light, R.drawable.widget_rail_action_dark, R.drawable.widget_rail_action_midnight));
        }
        views.setInt(R.id.widget_root, "setLayoutDirection", language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        WidgetActivityLayout.applyCardPadding(context, views, height, scale, false);
        if (family == 2 && height < 170) views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8), WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8));
        views.setTextColor(R.id.widget_title, palette.primary);
        int[] icons = {R.drawable.widget_icon_clock, R.drawable.widget_icon_sunrise, R.drawable.widget_icon_book, R.drawable.widget_icon_repeat, R.drawable.widget_icon_book};
        views.setImageViewResource(R.id.widget_icon, icons[family]);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        WidgetActivityLayout.configureButton(context, views, id, modeName, true);
        views.setViewVisibility(R.id.widget_icon, width / scale < 160 ? View.GONE : View.VISIBLE);
        if (family != 1) {
            for (int text : new int[]{R.id.widget_body, R.id.widget_subtitle, R.id.widget_details}) views.setTextColor(text, text == R.id.widget_body ? palette.foreground : palette.muted);
        }
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) throw new IllegalStateException();
            if (family == 0) prayer(context, views, plan, id, now, palette, width, height, scale, rail);
            else if (family == 1) routines(context, views, plan, id, now, palette, height, scale);
            else reading(context, views, plan, family, id, now, palette, width, height, scale);
        } catch (Exception ignored) {
            int[] titles = {R.string.widget_prayers, R.string.widget_wirds, R.string.widget_quran, R.string.widget_tasbih, R.string.widget_hadith};
            views.setTextViewText(R.id.widget_title, context.getString(titles[family]));
            if (family == 1) {
                int[] labels = {R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep, R.string.widget_quran_short};
                for (int i = 0; i < 4; i++) {
                    views.setTextViewText(ROUTINE_LABELS[i], context.getString(labels[i]));
                    views.setTextViewText(ROUTINE_STATUSES[i], context.getString(R.string.widget_refresh));
                    views.setTextColor(ROUTINE_LABELS[i], palette.foreground);
                    views.setTextColor(ROUTINE_STATUSES[i], palette.muted);
                    views.setInt(ROUTINE_CELLS[i], "setBackgroundResource", palette.tileDrawable);
                    views.setInt(ROUTINE_ICONS[i], "setColorFilter", palette.primary);
                }
            } else {
                views.setTextViewText(R.id.widget_body, context.getString(family == 0 ? R.string.widget_prayer_refresh : R.string.widget_refresh));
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

    private static void prayer(Context context, RemoteViews views, JSONObject plan, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale, boolean rail) throws Exception {
        JSONObject[] window = WidgetActivityLayout.prayerWindow(plan, now);
        JSONObject today = window[0], next = window[1];
        boolean tiny = height < 140 * scale;
        if (WidgetProgress.prayer(context, views, id, plan, next.getLong("at"), now, !tiny && height >= 160 * scale) && !rail) {
            WidgetActivityLayout.applyCardPadding(context, views, height, scale, true);
        }
        JSONArray prayers = today.getJSONArray("prayers");
        int outerInset = WidgetActivityLayout.dp(context, height < 200 || scale > 1.3f ? 12 : 14);
        int cellInset = WidgetActivityLayout.dp(context, 2);
        // Match Android's separately rounded margins/padding and use the
        // smallest weighted cell's actual pixel allowance.
        int cellPixels = (WidgetActivityLayout.dp(context, width) - 2 * outerInset - 10 * cellInset) / 5 - 2 * cellInset;
        float cellWidth = cellPixels / context.getResources().getDisplayMetrics().density;
        float labelSize = prayerTextSize(context, prayers, false, rail, rail ? 13 : 14, cellWidth, false);
        float timeSize = prayerTextSize(context, prayers, true, true, rail ? 14 : 16, cellWidth, rail);
        boolean full = height >= (rail ? 96 : 200 * scale) && width / scale >= 300 && labelSize >= 12 && timeSize >= 12;
        // RemoteViews can reapply the same layout after a font/size change.
        views.setViewVisibility(R.id.widget_header, View.VISIBLE);
        views.setViewPadding(R.id.widget_body, 0, 0, 0, 0);
        views.setContentDescription(R.id.widget_body, null);
        views.setInt(R.id.widget_prayer_main, "setGravity", android.view.Gravity.BOTTOM);
        views.setTextViewText(R.id.widget_title, context.getString(R.string.widget_next));
        views.setImageViewResource(R.id.widget_icon,next.getString("id").equals("fajr")?R.drawable.widget_icon_sunrise:next.getString("id").equals("maghrib")?R.drawable.widget_icon_sunset:next.getString("id").equals("isha")?R.drawable.widget_icon_moon:next.getString("id").equals("asr")?R.drawable.widget_icon_cloud_sun:R.drawable.widget_icon_sun);
        String nextName = next.getString("label");
        if (next.getLong("at") >= today.getLong("until")) nextName = context.getString(R.string.widget_tomorrow, nextName);
        views.setTextViewText(R.id.widget_body, nextName + "  " + next.getString("time"));
        views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, full ? (height >= 240 ? 34 : 26) : 26);
        if (tiny) {
            int horizontal = WidgetActivityLayout.dp(context, 12), vertical = WidgetActivityLayout.dp(context, 8);
            views.setViewPadding(R.id.widget_content, horizontal, vertical, horizontal, vertical);
            views.setTextViewText(R.id.widget_title, nextName);
            views.setContentDescription(R.id.widget_title, context.getString(R.string.widget_next) + ", " + nextName);
            views.setTextViewText(R.id.widget_body, next.getString("time"));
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
                views.setTextViewText(R.id.widget_body, headline);
                views.setContentDescription(R.id.widget_body, context.getString(R.string.widget_next) + ", " + nextName + ", " + next.getString("time"));
                views.setViewPadding(R.id.widget_body, 0, 0, WidgetActivityLayout.dp(context, 52), 0);
                views.setInt(R.id.widget_prayer_main, "setGravity", android.view.Gravity.CENTER_VERTICAL);
            }
        }
        views.setTextViewText(R.id.widget_subtitle, plan.getString("location"));
        views.setViewVisibility(R.id.widget_subtitle, tiny ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_location_icon, tiny || width / scale < 300 ? View.GONE : View.VISIBLE);
        views.setInt(R.id.widget_location_icon, "setColorFilter", palette.primary);
        views.setViewVisibility(R.id.widget_prayer_row, full ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_details, height >= 210 * scale ? View.VISIBLE : View.GONE);
        if (rail) {
            views.setViewVisibility(R.id.widget_header, full || tiny && scale > 1.3f ? View.GONE : View.VISIBLE);
            views.setViewVisibility(R.id.widget_subtitle, View.GONE);
            views.setViewVisibility(R.id.widget_location_icon, View.GONE);
            views.setViewVisibility(R.id.widget_prayer_main, full ? View.GONE : View.VISIBLE);
            boolean footer = height >= 160 * scale;
            views.setViewVisibility(R.id.widget_rail_footer, footer ? View.VISIBLE : View.GONE);
            views.setViewVisibility(R.id.widget_details, footer ? View.VISIBLE : View.GONE);
            views.setViewVisibility(R.id.widget_configure, footer ? View.VISIBLE : View.GONE);
        }
        boolean hijri = "hijri".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("calendar-" + id, "gregorian"));
        views.setTextViewText(R.id.widget_details, hijri ? today.optString("hijriDate", context.getString(R.string.widget_refresh)) : today.getString("date"));
        for (int p = 0; p < 5; p++) {
            JSONObject prayer = prayers.getJSONObject(p);
            boolean selected = next.getLong("at") == prayer.getLong("at");
            views.setTextViewText(PRAYER_LABELS[p], prayer.getString("label"));
            views.setTextViewText(PRAYER_TIMES[p], prayerTimeLabel(prayer.getString("time"), rail));
            views.setTextViewTextSize(PRAYER_LABELS[p], TypedValue.COMPLEX_UNIT_SP, labelSize);
            views.setTextViewTextSize(PRAYER_TIMES[p], TypedValue.COMPLEX_UNIT_SP, timeSize);
            views.setTextColor(PRAYER_LABELS[p], selected ? palette.primary : palette.muted);
            views.setTextColor(PRAYER_TIMES[p], rail && selected ? palette.primary : palette.foreground);
            views.setInt(PRAYER_CELLS[p], "setBackgroundResource", selected ? (rail ? palette.selectedDrawable : palette.tileDrawable) : android.R.color.transparent);
            views.setViewVisibility(PRAYER_MARKERS[p], selected && !rail ? View.VISIBLE : View.GONE);
            views.setImageViewResource(PRAYER_MARKERS[p], R.drawable.widget_prayer_indicator);
            views.setInt(PRAYER_MARKERS[p], "setBackgroundColor", android.graphics.Color.TRANSPARENT);
            views.setInt(PRAYER_MARKERS[p], "setColorFilter", palette.primary);
            if (rail) {
                views.setInt(PRAYER_ICONS[p], "setColorFilter", selected ? palette.primary : palette.muted);
                views.setViewVisibility(PRAYER_NEXT[p], selected ? View.VISIBLE : View.GONE);
                views.setImageViewResource(PRAYER_NEXT[p], plan.getString("language").equals("ar") ? R.drawable.widget_icon_previous : R.drawable.widget_icon_next);
                views.setInt(PRAYER_NEXT[p], "setColorFilter", palette.primary);
                views.setInt(PRAYER_NEXT[p], "setBackgroundResource", palette.selectedDrawable);
            }
            views.setContentDescription(PRAYER_CELLS[p], prayer.getString("label") + ", " + prayer.getString("time") + (selected ? ", " + context.getString(R.string.widget_next) : ""));
            open(context, views, PRAYER_CELLS[p], id, prayer.getString("route"));
        }
        open(context, views, R.id.widget_root, id, next.getString("route"));
    }

    static CharSequence prayerTimeLabel(String value, boolean period) {
        return prayerTimeLabel(value, period, 0.65f, 0);
    }

    static CharSequence prayerTimeLabel(String value, boolean period, float periodScale, int periodColor) {
        java.util.regex.Matcher parts = java.util.regex.Pattern.compile("^(.*?)\\s*(AM|PM|ص|م)$").matcher(value);
        if (!parts.matches()) return value;
        String number = parts.group(1).trim();
        if (!period) return number;
        android.text.SpannableString text = new android.text.SpannableString(number + "\u2009" + parts.group(2));
        text.setSpan(new android.text.style.RelativeSizeSpan(periodScale), number.length() + 1, text.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        if (periodColor != 0) {
            text.setSpan(new android.text.style.ForegroundColorSpan(periodColor), number.length() + 1, text.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        }
        return text;
    }

    static float prayerTextSize(Context context, JSONArray prayers, boolean time, boolean bold, float maximum, float widthDp, boolean period) throws Exception {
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
        views.setTextViewText(R.id.widget_title, context.getString(R.string.widget_wirds));
        boolean sameZone = TimeZone.getDefault().getID().equals(plan.getString("deviceTimeZone"));
        boolean compact = height < 260 * scale;
        boolean shortLabels = scale > 1.3f && height < 360;
        JSONArray items = plan.getJSONArray("routines");
        int[] labels = {R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep, R.string.widget_quran_short};
        for (int i = 0; i < 4; i++) {
            JSONObject item = items.getJSONObject(i);
            boolean complete = plan.getBoolean("showProgress") && sameZone && now < item.getLong("validUntil") && item.getBoolean("complete");
            String status = context.getString(complete ? R.string.widget_done : i == 3 ? R.string.widget_continue : R.string.widget_start);
            if (!complete && now < item.getLong("validUntil") && item.optBoolean("started")) status = context.getString(R.string.widget_continue);
            JSONObject progress = item.optJSONObject("progress");
            boolean inProgress = !complete && plan.getBoolean("showProgress") && sameZone && now < item.getLong("validUntil")
                    && progress != null && progress.optInt("done") > 0;
            if (inProgress) {
                status = context.getString(R.string.widget_continue) + " · " + number(progress.optInt("done"), context) + "/" + number(progress.optInt("total"), context);
            }
            String label = context.getString(labels[i]);
            if (shortLabels && complete) {
                android.text.SpannableString marked = new android.text.SpannableString("✓ " + label);
                marked.setSpan(new android.text.style.RelativeSizeSpan(0.65f), 0, 2, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                views.setTextViewText(ROUTINE_LABELS[i], marked);
            } else views.setTextViewText(ROUTINE_LABELS[i], label);
            views.setTextViewText(ROUTINE_STATUSES[i], status);
            views.setViewVisibility(ROUTINE_STATUSES[i], shortLabels ? View.GONE : View.VISIBLE);
            views.setViewVisibility(ROUTINE_ICONS[i], compact ? View.GONE : View.VISIBLE);
            views.setViewVisibility(ROUTINE_BADGES[i], compact ? View.GONE : View.VISIBLE);
            String mode = WidgetAppearance.mode(context, id);
            views.setInt(ROUTINE_BADGES[i], "setBackgroundResource", mode.equals("light") ? R.drawable.widget_meta_badge_light : mode.equals("dark") ? R.drawable.widget_meta_badge_dark : R.drawable.widget_meta_badge_midnight);
            views.setTextColor(ROUTINE_LABELS[i], palette.foreground);
            views.setTextColor(ROUTINE_STATUSES[i], complete || inProgress ? palette.primary : palette.muted);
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
        WidgetActionStyle.primary(context,views,id,palette);
        boolean compact = height < 230 * scale;
        boolean enlarged = scale > 1.3f;
        String language = plan.getString("language");
        if (family == 2) {
            WidgetArtwork.apply(context,views,id,2,0,width,height,scale);
            JSONObject quran = plan.getJSONObject("quran");
            views.setViewVisibility(R.id.widget_header, height < 200 ? View.GONE : View.VISIBLE);
            views.setViewVisibility(R.id.widget_configure, height < 200 ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.widget_title, context.getString(R.string.widget_quran_short));
            boolean minimal = enlarged && compact || height < 170 && width < 240;
            if (minimal && enlarged) {
                views.setViewVisibility(R.id.widget_header,View.GONE);
                views.setViewVisibility(R.id.widget_configure,View.GONE);
            }
            views.setTextViewText(R.id.widget_body, minimal ? quran.getString("page") : quran.getString("title"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, enlarged ? 16 : height < 170 ? 20 : width < 240 ? 23 : 26);
            views.setTextViewText(R.id.widget_details, quran.getString("page") + " · " + quran.getString("juz"));
            JSONObject progress = quran.optJSONObject("progress");
            if (height >= 170 && WidgetProgress.apply(context, views, id, !minimal && !compact && plan.getBoolean("showProgress") && now < quran.optLong("validUntil"),
                    progress == null ? 0 : progress.optInt("done"), progress == null ? 0 : progress.optInt("total"))) {
                WidgetActivityLayout.applyCardPadding(context, views, height, scale, true);
            }
            if (!minimal && !compact && plan.getBoolean("showProgress") && now < quran.optLong("validUntil")
                    && progress != null && progress.optInt("total") > 0) {
                views.setTextViewText(R.id.widget_details, quran.getString("page") + " · " + quran.getString("juz")
                        + "\n" + context.getString(R.string.widget_reading_progress, number(progress.optInt("done"), context), number(progress.optInt("total"), context)));
            }
            views.setViewVisibility(R.id.widget_details, minimal ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_continue));
            open(context, views, R.id.widget_root, id, quran.getString("route"));
            open(context, views, R.id.widget_action, id, quran.getString("route"));
        } else if (family == 3) {
            JSONObject counter = plan.getJSONObject("counter");
            JSONObject session = NativeCounterStore.widgetSession(context);
            if (session != null && !session.optString("ownerScope").equals(counter.optString("ownerScope"))) session = null;
            if (session != null && session.optString("ownerScope").equals(counter.optString("ownerScope"))) {
                counter = new JSONObject(counter.toString());
                counter.put("zikrId", session.getString("selectedZikrId"));
                counter.put("count", number(session.getInt("count"), context));
                counter.put("target", number(session.getInt("target"), context));
            }
            JSONObject source = WidgetContent.find(context, "counters", counter.getString("zikrId"));
            views.setTextColor(R.id.widget_subtitle, palette.foreground);
            views.setTextViewText(R.id.widget_title, context.getString(R.string.widget_tasbih));
            views.setTextViewText(R.id.widget_subtitle, source == null ? context.getString(R.string.widget_saved) : source.getString(language));
            views.setViewVisibility(R.id.widget_subtitle, enlarged && compact ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.widget_body, counter.getString("count"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, enlarged ? 22 : compact ? 24 : 26);
            if(height < 230) {
                views.setViewVisibility(R.id.widget_header, View.GONE);
                views.setViewVisibility(R.id.widget_configure, View.GONE);
                views.setTextViewTextSize(R.id.widget_body,TypedValue.COMPLEX_UNIT_SP, enlarged ? 16 : 24);
            }
            views.setTextViewTextSize(R.id.widget_target, TypedValue.COMPLEX_UNIT_SP, enlarged ? 12 : 11.5f);
            views.setTextViewText(R.id.widget_target, context.getString(R.string.widget_of_target, counter.getString("target")));
            if (counter.optInt("rawTarget", 1) == 0) views.setTextViewText(R.id.widget_target, context.getString(R.string.widget_counter_unlimited));
            views.setTextColor(R.id.widget_target, palette.muted);
            String style = context.getSharedPreferences("azkar_widget_instances", 0).getString("counter-style-" + id, "app");
            if ("app".equals(style)) style = counter.optString("style", "minimal");
            views.setImageViewBitmap(R.id.widget_ring, WidgetCounterRing.draw(counter.getString("count"), counter.getString("target"), palette, style));
            views.setTextViewText(R.id.widget_details, context.getString(R.string.widget_saved));
            views.setViewVisibility(R.id.widget_details, View.GONE);
            views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_open_counter));
            open(context, views, R.id.widget_root, id, "#/counter");
            open(context, views, R.id.widget_action, id, "#/counter");
            boolean undoEnabled = session != null && session.optBoolean("active") && now < counter.optLong("expiresAt") && session.optInt("count") > session.optInt("initialCount");
            views.setViewVisibility(R.id.widget_counter_undo, width / Math.max(1f, scale) >= 240 ? View.VISIBLE : View.GONE);
            views.setImageViewResource(R.id.widget_counter_undo, R.drawable.widget_icon_undo);
            views.setInt(R.id.widget_counter_undo, "setColorFilter", undoEnabled ? palette.foreground : palette.muted);
            views.setInt(R.id.widget_counter_undo, "setImageAlpha", undoEnabled ? 235 : 95);
            views.setInt(R.id.widget_counter_undo, "setBackgroundResource", palette.tileDrawable);
            views.setContentDescription(R.id.widget_counter_undo, context.getString(R.string.widget_counter_undo));
            views.setBoolean(R.id.widget_counter_undo, "setEnabled", undoEnabled);
            if (session != null && session.optBoolean("active") && now < counter.optLong("expiresAt")) {
                views.setOnClickPendingIntent(R.id.widget_counter_undo, counterAction(context, id, "UNDO"));
            }
            if (counter.has("ownerScope") && now < counter.optLong("expiresAt")
                    && (session == null || session.optBoolean("active"))
                    && (counter.optInt("rawTarget") == 0 || (session == null ? counter.optInt("rawCount") < counter.optInt("rawTarget") : session.optInt("count") < session.optInt("target")))) {
                views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_counter_add));
                views.setOnClickPendingIntent(R.id.widget_action, counterAction(context, id, "ADD"));
                views.setOnClickPendingIntent(R.id.widget_counter_undo, counterAction(context, id, "UNDO"));
            }
            if (enlarged && height < 300) {
                views.setViewVisibility(R.id.widget_header, View.GONE);
                views.setViewVisibility(R.id.widget_subtitle, View.GONE);
                views.setViewVisibility(R.id.widget_ring, View.GONE);
                views.setViewVisibility(R.id.widget_target, View.GONE);
                views.setInt(R.id.widget_counter_frame, "setMinimumHeight", WidgetActivityLayout.dp(context, 56));
                views.setTextViewText(R.id.widget_body, counter.getString("count") + " / " + counter.getString("target"));
                views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, 16);
                views.setTextViewTextSize(R.id.widget_action, TypedValue.COMPLEX_UNIT_SP, 12);
                views.setViewVisibility(R.id.widget_configure, View.GONE);
                views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8), WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8));
            }
        } else {
            JSONObject reading = null;
            JSONArray windows = plan.getJSONArray("readings");
            for (int i = 0; i < windows.length(); i++) {
                JSONObject entry = windows.getJSONObject(i);
                if (WidgetPolicy.active(entry.getLong("from"), entry.getLong("until"), now)) reading = WidgetContent.find(context, "hadith", entry.getString("id"));
            }
            if (reading == null) throw new IllegalStateException();
            JSONObject text = reading.getJSONObject(language);
            views.setTextViewText(R.id.widget_title, context.getString(enlarged ? R.string.widget_hadith_short : R.string.widget_hadith));
            String grade = text.optString("grade");
            int quoteSize = height >= 300 ? 22 : 20;
            boolean fits = WidgetPolicy.showQuotation(width, height, scale) && grade.length() < 20 && quotationFits(context, text.getString("text"), width, height, quoteSize);
            views.setTextViewText(R.id.widget_body, fits ? text.getString("text") : "");
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, quoteSize);
            views.setViewVisibility(R.id.widget_body, fits ? View.VISIBLE : View.GONE);
            String reference = WidgetNumerals.text(text.getString("reference"),language);
            boolean repeatedGrade = (grade.equals("صحيح") && reference.contains("صحيح")) || (grade.equals("Sahih") && reference.contains("Sahih"));
            views.setTextViewText(R.id.widget_source, reference + (grade.isEmpty() || repeatedGrade ? "" : " · " + grade));
            views.setViewVisibility(R.id.widget_source, View.VISIBLE);
            views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_read_full));
            PendingIntent openReading = PendingIntent.getActivity(context, id,
                    new Intent(context, WidgetReadingActivity.class).setData(android.net.Uri.parse("azkar-widget://reading/" + reading.getString("id"))).putExtra("readingId", reading.getString("id")).putExtra("language", language).putExtra("widgetId", id),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_content, openReading);
            views.setOnClickPendingIntent(R.id.widget_action, openReading);
        }
        views.setViewVisibility(R.id.widget_action, family == 4 || family == 3 || family == 2 && height >= 160 || !compact ? View.VISIBLE : View.GONE);
    }

    private static boolean quotationFits(Context context, String text, int width, int height, int size) {
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTextSize(size * context.getResources().getDisplayMetrics().scaledDensity);
        float density = context.getResources().getDisplayMetrics().density;
        android.text.StaticLayout layout = android.text.StaticLayout.Builder.obtain(text, 0, text.length(), paint, Math.max(1, Math.round((width - 40) * density))).setIncludePad(true).setLineSpacing(2 * density, 1).build();
        return layout.getHeight() <= (height - 170) * density;
    }

    private static void open(Context context, RemoteViews views, int view, int id, String route) {
        if (!WidgetPolicy.validRoute(route)) route = "#/home";
        Intent intent = new Intent(context, MainActivity.class).setData(android.net.Uri.parse("azkar-widget://open/" + id + "/" + android.net.Uri.encode(route))).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", route);
        views.setOnClickPendingIntent(view == R.id.widget_root ? R.id.widget_content : view, PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
    private static final int[] ROUTINE_CELLS = {R.id.routine_cell_0, R.id.routine_cell_1, R.id.routine_cell_2, R.id.routine_cell_3};
    private static final int[] ROUTINE_BADGES = {R.id.routine_badge_0, R.id.routine_badge_1, R.id.routine_badge_2, R.id.routine_badge_3};
    private static final int[] ROUTINE_LABELS = {R.id.routine_label_0, R.id.routine_label_1, R.id.routine_label_2, R.id.routine_label_3};
    private static final int[] ROUTINE_STATUSES = {R.id.routine_status_0, R.id.routine_status_1, R.id.routine_status_2, R.id.routine_status_3};
    private static final int[] ROUTINE_ICONS = {R.id.routine_icon_0, R.id.routine_icon_1, R.id.routine_icon_2, R.id.routine_icon_3};
    private static final int[] PRAYER_MARKERS = {R.id.prayer_marker_0, R.id.prayer_marker_1, R.id.prayer_marker_2, R.id.prayer_marker_3, R.id.prayer_marker_4};
    private static final int[] PRAYER_ICONS = {R.id.prayer_icon_0, R.id.prayer_icon_1, R.id.prayer_icon_2, R.id.prayer_icon_3, R.id.prayer_icon_4};
    private static final int[] PRAYER_NEXT = {R.id.prayer_next_0, R.id.prayer_next_1, R.id.prayer_next_2, R.id.prayer_next_3, R.id.prayer_next_4};
    private static final int[] PRAYER_CELLS = {R.id.prayer_cell_0, R.id.prayer_cell_1, R.id.prayer_cell_2, R.id.prayer_cell_3, R.id.prayer_cell_4};
    private static final int[] PRAYER_LABELS = {R.id.prayer_label_0, R.id.prayer_label_1, R.id.prayer_label_2, R.id.prayer_label_3, R.id.prayer_label_4};
    private static final int[] PRAYER_TIMES = {R.id.prayer_time_0, R.id.prayer_time_1, R.id.prayer_time_2, R.id.prayer_time_3, R.id.prayer_time_4};
}
