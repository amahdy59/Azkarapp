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
        JSONObject plan = WidgetPlanStore.read(original);
        String language = plan.optString("language", original.getResources().getConfiguration().getLocales().get(0).getLanguage());
        Context context = WidgetAppearance.localized(original, language);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, WidgetAppearance.mode(context, id), WidgetAppearance.glass(context, id, plan));
        int width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320);
        int height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 240);
        float scale = context.getResources().getConfiguration().fontScale;
        int[] layouts = {R.layout.widget_prayer, R.layout.widget_routines, R.layout.widget_reading, R.layout.widget_tasbih, R.layout.widget_hadith};
        int layout = family == 2 && height < 170 ? R.layout.widget_quran_compact
                : family == 3 && width >= 300 && height >= 210 && height < 300 && scale <= 1.3f ? R.layout.widget_tasbih_wide : layouts[family];
        boolean dense = !"fill".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("density-" + id, "compact"));
        if (family == 0 && height < 140 * scale) dense = false;
        if (dense) {
            if (layout == R.layout.widget_quran_compact) layout = R.layout.widget_quran_compact_dense;
            else if (layout == R.layout.widget_tasbih_wide) layout = R.layout.widget_tasbih_wide_dense;
            else layout = new int[]{R.layout.widget_prayer_dense, R.layout.widget_routines_dense, R.layout.widget_reading_dense, R.layout.widget_tasbih_dense, R.layout.widget_hadith_dense}[family];
        }
        RemoteViews views = new RemoteViews(context.getPackageName(), layout);
        views.setInt(dense ? R.id.widget_content : R.id.widget_root, "setBackgroundResource", palette.paperDrawable);
        views.setInt(R.id.widget_root, "setLayoutDirection", language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        int pad = WidgetActivityLayout.dp(context, height < 200 || scale > 1.3f ? 12 : 16);
        int verticalPad = WidgetActivityLayout.dp(context, 8);
        views.setViewPadding(R.id.widget_content, pad, verticalPad, pad, verticalPad);
        if (family == 2 && height < 170) views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8), WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8));
        views.setTextColor(R.id.widget_title, palette.primary);
        int[] icons = {R.drawable.widget_icon_clock, R.drawable.widget_icon_sunrise, R.drawable.widget_icon_book, R.drawable.widget_icon_repeat, R.drawable.widget_icon_book};
        views.setImageViewResource(R.id.widget_icon, icons[family]);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        views.setInt(R.id.widget_configure, "setColorFilter", palette.muted);
        views.setViewVisibility(R.id.widget_icon, width / scale < 160 ? View.GONE : View.VISIBLE);
        Intent configure = new Intent(context, WidgetConfigurationActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        views.setOnClickPendingIntent(R.id.widget_configure, PendingIntent.getActivity(context, id, configure, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        views.setContentDescription(R.id.widget_configure, context.getString(R.string.widget_configure));
        if (family != 1) {
            for (int text : new int[]{R.id.widget_body, R.id.widget_subtitle, R.id.widget_details}) views.setTextColor(text, text == R.id.widget_body ? palette.foreground : palette.muted);
        }
        try {
            if (plan.optInt("version") != 2 || now < plan.optLong("updatedAt") - 300000) throw new IllegalStateException();
            if (family == 0) prayer(context, views, plan, id, now, palette, width, height, scale);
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

    private static void prayer(Context context, RemoteViews views, JSONObject plan, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale) throws Exception {
        JSONObject today = null, next = null;
        JSONArray days = plan.getJSONArray("prayerDays");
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
        boolean tiny = height < 140 * scale;
        boolean full = height >= 200 * scale && width / scale >= 300;
        views.setTextViewText(R.id.widget_title, context.getString(R.string.widget_next));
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
        }
        views.setTextViewText(R.id.widget_subtitle, plan.getString("location"));
        views.setViewVisibility(R.id.widget_subtitle, tiny ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_location_icon, tiny || width / scale < 300 ? View.GONE : View.VISIBLE);
        views.setInt(R.id.widget_location_icon, "setColorFilter", palette.primary);
        views.setViewVisibility(R.id.widget_prayer_row, full ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_details, height >= 210 * scale ? View.VISIBLE : View.GONE);
        views.setTextViewText(R.id.widget_details, today.getString("date"));
        JSONArray prayers = today.getJSONArray("prayers");
        for (int p = 0; p < 5; p++) {
            JSONObject prayer = prayers.getJSONObject(p);
            boolean selected = next.getLong("at") == prayer.getLong("at");
            views.setTextViewText(PRAYER_LABELS[p], prayer.getString("label"));
            views.setTextViewText(PRAYER_TIMES[p], prayer.getString("time").replaceFirst("\\s*(AM|PM|ص|م)$", "").trim());
            views.setTextColor(PRAYER_LABELS[p], selected ? palette.primary : palette.muted);
            views.setTextColor(PRAYER_TIMES[p], palette.foreground);
            views.setInt(PRAYER_CELLS[p], "setBackgroundResource", selected ? palette.tileDrawable : android.R.color.transparent);
            views.setViewVisibility(PRAYER_MARKERS[p], selected ? View.VISIBLE : View.GONE);
            views.setInt(PRAYER_MARKERS[p], "setBackgroundColor", palette.primary);
            views.setContentDescription(PRAYER_CELLS[p], prayer.getString("label") + ", " + prayer.getString("time") + (selected ? ", " + context.getString(R.string.widget_next) : ""));
            open(context, views, PRAYER_CELLS[p], id, prayer.getString("route"));
        }
        open(context, views, R.id.widget_root, id, next.getString("route"));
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
            String label = context.getString(labels[i]);
            if (shortLabels && complete) {
                android.text.SpannableString marked = new android.text.SpannableString("✓ " + label);
                marked.setSpan(new android.text.style.RelativeSizeSpan(0.65f), 0, 2, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                views.setTextViewText(ROUTINE_LABELS[i], marked);
            } else views.setTextViewText(ROUTINE_LABELS[i], label);
            views.setTextViewText(ROUTINE_STATUSES[i], status);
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
            views.setTextViewText(R.id.widget_title, context.getString(R.string.widget_quran_short));
            boolean minimal = enlarged && compact || height < 170 && width < 240;
            views.setTextViewText(R.id.widget_body, minimal ? quran.getString("page") : quran.getString("title"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, enlarged ? 16 : height < 170 ? 20 : width < 240 ? 23 : 26);
            views.setTextViewText(R.id.widget_details, quran.getString("page") + " · " + quran.getString("juz"));
            views.setViewVisibility(R.id.widget_details, minimal ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_continue));
            open(context, views, R.id.widget_root, id, quran.getString("route"));
            open(context, views, R.id.widget_action, id, quran.getString("route"));
        } else if (family == 3) {
            JSONObject counter = plan.getJSONObject("counter");
            JSONObject source = WidgetContent.find(context, "counters", counter.getString("zikrId"));
            views.setTextViewText(R.id.widget_title, context.getString(R.string.widget_tasbih));
            views.setTextViewText(R.id.widget_subtitle, source == null ? context.getString(R.string.widget_saved) : source.getString(language));
            views.setViewVisibility(R.id.widget_subtitle, enlarged && compact ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.widget_body, counter.getString("count"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, enlarged ? 24 : compact ? 30 : 36);
            views.setTextViewText(R.id.widget_target, context.getString(R.string.widget_of_target, counter.getString("target")));
            views.setTextColor(R.id.widget_target, palette.muted);
            views.setImageViewBitmap(R.id.widget_ring, WidgetCounterRing.draw(counter.getString("count"), counter.getString("target"), palette));
            views.setTextViewText(R.id.widget_details, context.getString(R.string.widget_saved));
            views.setViewVisibility(R.id.widget_details, View.GONE);
            views.setTextViewText(R.id.widget_action, context.getString(R.string.widget_open_counter));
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
            views.setTextViewText(R.id.widget_title, context.getString(enlarged ? R.string.widget_hadith_short : R.string.widget_hadith));
            String grade = text.optString("grade");
            int quoteSize = height >= 300 ? 22 : 20;
            boolean fits = WidgetPolicy.showQuotation(width, height, scale) && grade.length() < 20 && quotationFits(context, text.getString("text"), width, height, quoteSize);
            views.setTextViewText(R.id.widget_body, fits ? text.getString("text") : "");
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, quoteSize);
            views.setViewVisibility(R.id.widget_body, fits ? View.VISIBLE : View.GONE);
            String reference = text.getString("reference");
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
    private static final int[] PRAYER_CELLS = {R.id.prayer_cell_0, R.id.prayer_cell_1, R.id.prayer_cell_2, R.id.prayer_cell_3, R.id.prayer_cell_4};
    private static final int[] PRAYER_LABELS = {R.id.prayer_label_0, R.id.prayer_label_1, R.id.prayer_label_2, R.id.prayer_label_3, R.id.prayer_label_4};
    private static final int[] PRAYER_TIMES = {R.id.prayer_time_0, R.id.prayer_time_1, R.id.prayer_time_2, R.id.prayer_time_3, R.id.prayer_time_4};
}
