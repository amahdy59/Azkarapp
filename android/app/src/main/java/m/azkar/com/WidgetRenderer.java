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
        return renderWithPlan(original, family, id, options, now, null);
    }

    static RemoteViews renderWithPlan(Context original, int family, int id, Bundle options, long now, JSONObject customPlan) {
        RemoteViews content = renderAdaptive(original, family, id, options, now, customPlan);
        if (WidgetExactRenderer.selected(original, id))
            return WidgetExactRenderer.applyIfSelected(original, id, options, content);
        return content;
    }

    private static RemoteViews renderAdaptive(Context original, int family, int id, Bundle options, long now, JSONObject customPlan) {
        // Preserve the existing countdown receiver and its per-instance settings.
        // The focused renderer shares the validated prayer projection and recovery path.
        if (family == 6) return WidgetFigmaPrayerRenderer.renderWithPlan(original, 11, id, options, now, customPlan);
        // A rail enlarged to timetable dimensions can use the full timetable.
        if (family == 5 && WidgetActivityLayout.widthDp(original, options, 250) >= 300
                && WidgetActivityLayout.heightDp(original, options, 56) >= 210) {
            return WidgetFigmaPrayerRenderer.renderWithPlan(original, 12, id, options, now, customPlan);
        }
        if (family == 11 || family == 12) return WidgetFigmaPrayerRenderer.renderWithPlan(original, family, id, options, now, customPlan);
        if (family >= 7) return WidgetCompanionRenderer.renderWithPlan(original, family, id, options, now, customPlan);
        if (family == 6) {
            RemoteViews hybrid = WidgetPrayerHybridOverview.render(original, id, options, now, customPlan);
            if (hybrid != null) return hybrid;
        }
        android.appwidget.AppWidgetProviderInfo provider = id > 0 ? AppWidgetManager.getInstance(original).getAppWidgetInfo(id) : null;
        boolean rail = family == 5 || provider != null && PrayerRailWidget.class.getName().equals(provider.provider.getClassName());
        if (family == 0 || family == 5 || family == 6) {
            return WidgetPrayerRenderer.renderWithPlan(original, id, options, now, rail, customPlan);
        }
        JSONObject plan = WidgetNumerals.plan(customPlan != null ? customPlan : WidgetPlanStore.read(original));
        String language = plan.optString("language", original.getResources().getConfiguration().getLocales().get(0).getLanguage());
        Context context = WidgetAppearance.localized(original, language);
        String modeName = WidgetAppearance.mode(context, id);
        WidgetAppearance.Palette palette = WidgetAppearance.palette(context, id, plan);
        int width = WidgetActivityLayout.widthDp(context, options, 320);
        int height = WidgetActivityLayout.heightDp(context, options, 240);
        float scale = WidgetAppearance.fontScale(context, id);
        int[] layouts = {R.layout.widget_prayer, R.layout.widget_routines, R.layout.widget_reading, R.layout.widget_tasbih, R.layout.widget_hadith};
        int layout = family == 2 && height < 170 ? R.layout.widget_quran_compact
                : family == 3 && width >= 300 && height >= 210 && height < 300 ? R.layout.widget_tasbih_wide : layouts[family];
        boolean dense = !"fill".equals(context.getSharedPreferences("azkar_widget_instances", 0).getString("density-" + id, "fill"));
        if (dense) {
            if (layout == R.layout.widget_quran_compact) layout = R.layout.widget_quran_compact_dense;
            else if (layout == R.layout.widget_tasbih_wide) layout = R.layout.widget_tasbih_wide_dense;
            else layout = new int[]{R.layout.widget_prayer_dense, R.layout.widget_routines_dense, R.layout.widget_reading_dense, R.layout.widget_tasbih_dense, R.layout.widget_hadith_dense}[family];
        }
        RemoteViews views = new RemoteViews(context.getPackageName(), WidgetFont.layout(context, id, layout));
        boolean hasCard = family == 2 && height >= 170;
        int surfaceId = hasCard ? R.id.widget_card : (dense ? R.id.widget_content : R.id.widget_root);
        views.setInt(surfaceId, "setBackgroundResource", palette.paperDrawable);
        if (WidgetAppearance.isDynamic(context, id)) {
            int tint = WidgetAppearance.glass(context, id, plan) ? ((palette.surface & 0x00FFFFFF) | 0xCC000000) : palette.surface;
            WidgetAppearance.applyDynamicTint(views, surfaceId, tint);
        }
        boolean rtl = language.equals("ar");
        views.setInt(R.id.widget_root, "setLayoutDirection", rtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        WidgetActivityLayout.applyCardPadding(context, views, height, scale, false);
        if (family == 2 && height < 170) views.setViewPadding(R.id.widget_content, WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8), WidgetActivityLayout.dp(context, 12), WidgetActivityLayout.dp(context, 8));
        views.setTextColor(R.id.widget_title, palette.primary);
        views.setTextViewTextSize(R.id.widget_title, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 14));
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
            if (family == 1) routines(context, views, plan, id, now, palette, height, scale);
            else reading(context, views, plan, family, id, now, palette, width, height, scale);
        } catch (Exception ignored) {
            int[] titles = {R.string.widget_prayers, R.string.widget_wirds, R.string.widget_quran, R.string.widget_tasbih, R.string.widget_hadith};
            WidgetAppearance.setText(views, context, id, R.id.widget_title, context.getString(titles[family]), rtl);
            if (family == 1) {
                int[] labels = {R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep, R.string.widget_quran_short};
                for (int i = 0; i < 4; i++) {
                    WidgetAppearance.setText(views, context, id, ROUTINE_LABELS[i], context.getString(labels[i]), rtl);
                    WidgetAppearance.setText(views, context, id, ROUTINE_STATUSES[i], context.getString(R.string.widget_refresh), rtl);
                    views.setTextViewTextSize(ROUTINE_LABELS[i], TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 14));
                    views.setTextViewTextSize(ROUTINE_STATUSES[i], TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
                    views.setTextColor(ROUTINE_LABELS[i], palette.foreground);
                    views.setTextColor(ROUTINE_STATUSES[i], palette.muted);
                    views.setViewVisibility(ROUTINE_COUNTS[i], View.GONE);
                    views.setViewVisibility(ROUTINE_PROGRESS[i], View.GONE);
                    views.setInt(ROUTINE_CELLS[i], "setBackgroundResource", palette.tileDrawable);
                    views.setInt(ROUTINE_ICONS[i], "setColorFilter", palette.primary);
                }
            } else {
                WidgetAppearance.setText(views, context, id, R.id.widget_body, context.getString(R.string.widget_refresh), rtl);
                views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 16));
                views.setViewVisibility(R.id.widget_subtitle, View.GONE);
                views.setViewVisibility(R.id.widget_details, View.GONE);
                views.setViewVisibility(R.id.widget_source, View.GONE);
                views.setViewVisibility(R.id.widget_action, View.GONE);
                if (family == 3) { views.setViewVisibility(R.id.widget_ring, View.GONE); views.setViewVisibility(R.id.widget_target, View.GONE); }
            }
            open(context, views, R.id.widget_root, id, "#/home");
        }
        return views;
    }

    static CharSequence prayerTimeLabel(String value, boolean period) {
        return prayerTimeLabel(value, period, 0.65f, 0);
    }

    static CharSequence prayerTimeLabel(String value, boolean period, float periodScale, int periodColor) {
        java.util.regex.Matcher parts = java.util.regex.Pattern.compile("^(.*?)\\s*(AM|PM|ص|م)$").matcher(value);
        if (!parts.matches()) return value;
        String number = parts.group(1).trim();
        if (!period) return number;
        android.text.SpannableString text = new android.text.SpannableString(number + "\u00A0" + parts.group(2));
        text.setSpan(new android.text.style.RelativeSizeSpan(periodScale), number.length(), text.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        if (periodColor != 0) {
            text.setSpan(new android.text.style.ForegroundColorSpan(periodColor), number.length(), text.length(), android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        }
        return text;
    }

    static float prayerTextSize(Context context, JSONArray prayers, boolean time, boolean bold, float maximum, float widthDp, boolean period) throws Exception {
        return prayerTextSize(context, prayers, time, bold, maximum, widthDp, period,
                android.graphics.Typeface.create("sans-serif", bold ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL));
    }

    static float prayerTextSize(Context context, JSONArray prayers, boolean time, boolean bold, float maximum, float widthDp, boolean period, android.graphics.Typeface typeface) throws Exception {
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTypeface(typeface);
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
                    widest = Math.max(widest, paint.measureText(parts.group(1).trim()) + (period ? (paint.measureText("\u00A0") + paint.measureText(parts.group(2))) * 0.65f : 0));
                    continue;
                }
            }
            widest = Math.max(widest, paint.measureText(text));
        }
        return widest;
    }

    private static void routines(Context context, RemoteViews views, JSONObject plan, int id, long now, WidgetAppearance.Palette palette, int height, float scale) throws Exception {
        boolean rtl = "ar".equals(plan.optString("language", "ar"));
        WidgetAppearance.setText(views, context, id, R.id.widget_title, context.getString(R.string.widget_wirds), rtl);
        boolean sameZone = TimeZone.getDefault().getID().equals(plan.getString("deviceTimeZone"));
        boolean compact = (height / Math.max(1f, scale)) < 190;
        boolean shortLabels = (height / Math.max(1f, scale)) < 145;
        boolean showBars = (height / Math.max(1f, scale)) >= 165;
        int suggested = -1;
        try {
            JSONObject[] window = WidgetActivityLayout.prayerWindow(plan, now);
            JSONArray todayPrayers = window[0].getJSONArray("prayers");
            long fajr = todayPrayers.getJSONObject(0).getLong("at");
            long asr = todayPrayers.getJSONObject(2).getLong("at");
            long isha = todayPrayers.getJSONObject(4).getLong("at");
            suggested = (now < fajr || now >= isha) ? 2 : (now >= asr ? 1 : 0);
        } catch (Exception ignored) {
        }
        String mode = WidgetAppearance.mode(context, id);
        int badgeRes = mode.equals("light") ? R.drawable.widget_meta_badge_light : mode.equals("dark") ? R.drawable.widget_meta_badge_dark : R.drawable.widget_meta_badge_midnight;
        JSONArray items = plan.getJSONArray("routines");
        JSONObject quran = plan.optJSONObject("quran");
        int[] labels = {R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep, R.string.widget_quran_short};
        for (int i = 0; i < 4; i++) {
            JSONObject item = items.getJSONObject(i);
            boolean valid = now < item.getLong("validUntil");
            boolean showProgress = plan.getBoolean("showProgress") && sameZone && valid;
            boolean complete = showProgress && item.getBoolean("complete");
            JSONObject progress = item.optJSONObject("progress");
            int done = progress == null ? 0 : progress.optInt("done");
            int total = progress == null ? 0 : progress.optInt("total");
            boolean inProgress = !complete && showProgress && done > 0 && total > 0;
            String status = context.getString(complete ? R.string.widget_done : i == 3 ? R.string.widget_continue : R.string.widget_start);
            if (!complete && valid && item.optBoolean("started")) status = context.getString(R.string.widget_continue);
            if (i == 3 && !complete && quran != null && !compact && !shortLabels) {
                String surah = quran.optString("title", "");
                String page = quran.optString("page", "");
                if (!surah.isEmpty()) {
                    String combined = page.isEmpty() ? surah : surah + " · " + page;
                    android.text.TextPaint tp = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
                    tp.setTypeface(WidgetAppearance.typeface(context, id, android.graphics.Typeface.NORMAL));
                    tp.setTextSize(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12), context.getResources().getDisplayMetrics()));
                    float maxPx = WidgetActivityLayout.dp(context, 122);
                    status = tp.measureText(combined) <= maxPx ? combined : surah;
                }
            }
            if (shortLabels && inProgress) {
                status = context.getString(R.string.widget_continue) + " · " + number(done, context) + "/" + number(total, context);
            }
            String countBadge = "";
            if (!shortLabels && !compact) {
                if (complete) countBadge = "✓";
                else if (showProgress && total > 0) countBadge = number(done, context) + "/" + number(total, context);
                else if (i == suggested && valid) countBadge = context.getString(R.string.widget_now_badge);
            }
            views.setViewVisibility(ROUTINE_COUNTS[i], countBadge.isEmpty() ? View.GONE : View.VISIBLE);
            if (!countBadge.isEmpty()) {
                WidgetAppearance.setText(views, context, id, ROUTINE_COUNTS[i], countBadge, rtl);
                views.setTextViewTextSize(ROUTINE_COUNTS[i], TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 11.5f));
                views.setTextColor(ROUTINE_COUNTS[i], complete || inProgress || i == suggested ? palette.primary : palette.muted);
            }
            String label = context.getString(labels[i]);
            if (shortLabels && complete) {
                android.text.SpannableString marked = new android.text.SpannableString("✓ " + label);
                marked.setSpan(new android.text.style.RelativeSizeSpan(0.65f), 0, 2, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                WidgetAppearance.setText(views, context, id, ROUTINE_LABELS[i], marked, rtl);
            } else WidgetAppearance.setText(views, context, id, ROUTINE_LABELS[i], label, rtl);
            WidgetAppearance.setText(views, context, id, ROUTINE_STATUSES[i], status, rtl);
            views.setTextViewTextSize(ROUTINE_LABELS[i], TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 14.5f));
            views.setTextViewTextSize(ROUTINE_STATUSES[i], TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 12));
            views.setViewVisibility(ROUTINE_STATUSES[i], shortLabels ? View.GONE : View.VISIBLE);
            views.setViewVisibility(ROUTINE_ICONS[i], compact ? View.GONE : View.VISIBLE);
            views.setViewVisibility(ROUTINE_BADGES[i], compact ? View.GONE : View.VISIBLE);
            views.setInt(ROUTINE_BADGES[i], "setBackgroundResource", badgeRes);
            views.setTextColor(ROUTINE_LABELS[i], palette.foreground);
            views.setTextColor(ROUTINE_STATUSES[i], complete || inProgress ? palette.primary : palette.muted);
            views.setInt(ROUTINE_ICONS[i], "setColorFilter", palette.primary);
            boolean emphasized = i == suggested && valid && !complete && !shortLabels;
            views.setInt(ROUTINE_CELLS[i], "setBackgroundResource", emphasized ? palette.selectedDrawable : palette.tileDrawable);
            if (WidgetAppearance.isDynamic(context, id)) {
                WidgetAppearance.applyDynamicTint(views, ROUTINE_CELLS[i], palette.tile);
            }
            boolean showBar = showBars && showProgress && total > 0;
            views.setViewVisibility(ROUTINE_PROGRESS[i], showBar ? View.VISIBLE : View.GONE);
            if (showBar) {
                int level = complete ? 10000 : (int) Math.min(10000, Math.max(0, 10000L * done / total));
                WidgetProgress.bindImage(context, views, id, ROUTINE_PROGRESS[i], level);
            }
            int inset = WidgetActivityLayout.dp(context, shortLabels ? 6 : compact ? 8 : 10);
            int verticalInset = WidgetActivityLayout.dp(context, shortLabels ? 2 : height < 260 ? 5 : 7);
            views.setViewPadding(ROUTINE_CELLS[i], inset, verticalInset, inset, verticalInset);
            String desc = item.getString("label") + ", " + status + (showProgress && total > 0 && !complete ? ", " + number(done, context) + "/" + number(total, context) : "");
            views.setContentDescription(ROUTINE_CELLS[i], desc);
            open(context, views, ROUTINE_CELLS[i], id, item.getString("route"));
        }
    }

    private static void reading(Context context, RemoteViews views, JSONObject plan, int family, int id, long now, WidgetAppearance.Palette palette, int width, int height, float scale) throws Exception {
        for (int view : new int[]{R.id.widget_subtitle, R.id.widget_details, R.id.widget_source}) views.setViewVisibility(view, View.GONE);
        views.setTextColor(R.id.widget_source, palette.muted);
        views.setTextColor(R.id.widget_action, palette.primary);
        views.setInt(R.id.widget_action, "setBackgroundResource", palette.actionDrawable);
        WidgetActionStyle.primary(context,views,id,palette);
        boolean compact = height < 190;
        boolean enlarged = scale > 1.3f;
        // Compact launcher actions occupy a fixed-height row. Keep a single
        // size action so the same geometry is used on inflation and reapplication.
        boolean constrainedAction = width < 240 || enlarged;
        views.setTextViewTextSize(R.id.widget_action, constrainedAction ? TypedValue.COMPLEX_UNIT_DIP : TypedValue.COMPLEX_UNIT_SP,
                width < 240 ? 16 : enlarged ? 18 : WidgetAppearance.sp(context, id, 13));
        String language = plan.getString("language");
        boolean rtl = language.equals("ar");
        if (family == 2) {
            WidgetArtwork.apply(context,views,id,2,0,width,height,scale);
            JSONObject quran = plan.getJSONObject("quran");
            views.setViewVisibility(R.id.widget_header, height < 150 ? View.GONE : View.VISIBLE);
            views.setViewVisibility(R.id.widget_configure, height < 150 ? View.GONE : View.VISIBLE);
            WidgetAppearance.setText(views, context, id, R.id.widget_title, context.getString(R.string.widget_quran_short), rtl);
            boolean minimal = height < 150 && width < 220;
            boolean largeCompact = enlarged && height < 200;
            WidgetAppearance.setText(views, context, id, R.id.widget_body, minimal || largeCompact ? quran.getString("page") : quran.getString("title"), rtl);
            if (largeCompact) views.setContentDescription(R.id.widget_body,
                    quran.getString("title") + ", " + quran.getString("page"));
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, height < 170 || largeCompact ? 19 : width < 240 ? 22 : 24));
            if (width < 240) views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_DIP, largeCompact ? 18 : 20);
            else views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, height < 170 || largeCompact ? 19 : 24));
            views.setTextViewTextSize(R.id.widget_details, width < 240 ? TypedValue.COMPLEX_UNIT_DIP : TypedValue.COMPLEX_UNIT_SP,
                    width < 240 ? 13 : WidgetAppearance.sp(context, id, enlarged ? 10 : 12));
            if (largeCompact) {
                views.setContentDescription(R.id.widget_action, context.getString(R.string.widget_continue));
            }
            WidgetAppearance.setText(views, context, id, R.id.widget_details, quran.getString("page") + " · " + quran.getString("juz"), rtl);
            JSONObject progress = quran.optJSONObject("progress");
            if (height >= 170 && WidgetProgress.apply(context, views, id, !minimal && !compact && plan.getBoolean("showProgress") && now < quran.optLong("validUntil"),
                    progress == null ? 0 : progress.optInt("done"), progress == null ? 0 : progress.optInt("total"), palette)) {
                WidgetActivityLayout.applyCardPadding(context, views, height, scale, true);
            }
            if (!minimal && !compact && plan.getBoolean("showProgress") && now < quran.optLong("validUntil")
                    && progress != null && progress.optInt("total") > 0) {
                String progressText = context.getString(R.string.widget_reading_progress, number(progress.optInt("done"), context), number(progress.optInt("total"), context));
                String pageDetails = quran.getString("page") + " · " + quran.getString("juz");
                // Keep the page and juz visible when enlarged text leaves room for only two lines.
                WidgetAppearance.setText(views, context, id, R.id.widget_details,
                        enlarged ? pageDetails : pageDetails + "\n" + progressText, rtl);
                views.setContentDescription(R.id.widget_details, pageDetails + ", " + progressText);
            }
            // A launcher cannot scroll; at large system text, omit the secondary
            // page/juz line in short cards and keep the continuation action clear.
            views.setViewVisibility(R.id.widget_details, minimal || (enlarged && height < 200)
                    || (width < 220 && height <= 180) ? View.GONE : View.VISIBLE);
            WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_continue), rtl);
            if (largeCompact) WidgetAppearance.setText(views, context, id, R.id.widget_action,
                    context.getString(R.string.widget_open_short), rtl);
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
            views.setContentDescription(R.id.widget_counter_frame, null);
            views.setTextColor(R.id.widget_subtitle, palette.foreground);
            WidgetAppearance.setText(views, context, id, R.id.widget_title, context.getString(R.string.widget_tasbih), rtl);
            WidgetAppearance.setText(views, context, id, R.id.widget_subtitle, source == null ? context.getString(R.string.widget_saved) : source.getString(language), rtl);
            views.setViewVisibility(R.id.widget_subtitle, height < 165 ? View.GONE : View.VISIBLE);
            views.setTextViewTextSize(R.id.widget_subtitle, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 14));
            boolean narrowEnlarged = enlarged && width < 240 && height < 280;
            if (narrowEnlarged) {
                // Preserve the count, ring and action at large text sizes.
                // The complete selected dhikr remains available to accessibility services.
                views.setViewVisibility(R.id.widget_subtitle, View.GONE);
                views.setViewVisibility(R.id.widget_icon, View.GONE);
                views.setTextViewTextSize(R.id.widget_title, TypedValue.COMPLEX_UNIT_DIP, 16);
                views.setContentDescription(R.id.widget_counter_frame,
                        source == null ? context.getString(R.string.widget_saved) : source.getString(language));
            }
            WidgetAppearance.setText(views, context, id, R.id.widget_body, counter.getString("count"), rtl);
            int ringBoxDp = width >= 300 && height >= 210 && height < 300 ? 108 : Math.min(Math.max(72, width - 48), Math.max(72, height - 118));
            // Use pixel sizes derived from the physical ring bounds: SP is scaled
            // again by Android when RemoteViews is applied, which clipped the
            // count at large system text despite the earlier scale adjustment.
            float countPx = android.util.TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP,
                    Math.min(compact ? 24 : 26, ringBoxDp * 0.24f), context.getResources().getDisplayMetrics());
            float targetPx = android.util.TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP,
                    Math.min(12, ringBoxDp * 0.12f), context.getResources().getDisplayMetrics());
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_PX, countPx);
            if (height < 165) {
                views.setViewVisibility(R.id.widget_header, View.GONE);
                views.setViewVisibility(R.id.widget_configure, View.GONE);
            }
            views.setTextViewTextSize(R.id.widget_target, TypedValue.COMPLEX_UNIT_PX, targetPx);
            WidgetAppearance.setText(views, context, id, R.id.widget_target, context.getString(R.string.widget_of_target, counter.getString("target")), rtl);
            if (counter.optInt("rawTarget", 1) == 0) WidgetAppearance.setText(views, context, id, R.id.widget_target, context.getString(R.string.widget_counter_unlimited), rtl);
            if (enlarged && (height < 210 || width < 240 || scale > 1.6f)) {
                // Keep the counter's goal available to assistive technology while
                // giving the count and primary action the compact card's space.
                views.setContentDescription(R.id.widget_counter_frame,
                        (source == null ? context.getString(R.string.widget_saved) : source.getString(language)) + ", "
                                + (counter.optInt("rawTarget", 1) == 0 ? context.getString(R.string.widget_counter_unlimited)
                                : context.getString(R.string.widget_of_target, counter.getString("target"))));
                views.setViewVisibility(R.id.widget_target, View.GONE);
            }
            views.setTextColor(R.id.widget_target, palette.muted);
            String style = context.getSharedPreferences("azkar_widget_instances", 0).getString("counter-style-" + id, "app");
            if ("app".equals(style)) style = counter.optString("style", "minimal");
            views.setImageViewBitmap(R.id.widget_ring, WidgetCounterRing.draw(counter.getString("count"), counter.getString("target"), palette, style));
            WidgetAppearance.setText(views, context, id, R.id.widget_details, context.getString(R.string.widget_saved), rtl);
            views.setViewVisibility(R.id.widget_details, View.GONE);
            WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_open_counter), rtl);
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
                WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_counter_add), rtl);
                views.setOnClickPendingIntent(R.id.widget_action, counterAction(context, id, "ADD"));
                views.setOnClickPendingIntent(R.id.widget_counter_undo, counterAction(context, id, "UNDO"));
            }
            if (height < 155) {
                views.setViewVisibility(R.id.widget_header, View.GONE);
                views.setViewVisibility(R.id.widget_subtitle, View.GONE);
                views.setViewVisibility(R.id.widget_ring, View.GONE);
                views.setViewVisibility(R.id.widget_target, View.GONE);
                views.setInt(R.id.widget_counter_frame, "setMinimumHeight", WidgetActivityLayout.dp(context, 56));
                WidgetAppearance.setText(views, context, id, R.id.widget_body, counter.getString("count") + " / " + counter.getString("target"), rtl);
                views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, 18));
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
            WidgetAppearance.setText(views, context, id, R.id.widget_title, context.getString(enlarged ? R.string.widget_hadith_short : R.string.widget_hadith), rtl);
            String grade = text.optString("grade");
            int quoteSize = 0;
            if (WidgetPolicy.showQuotation(width, height, scale) && grade.length() < 20) {
                android.graphics.Typeface bodyFace = WidgetAppearance.typeface(context, id, android.graphics.Typeface.NORMAL);
                for (int candidate : new int[]{height >= 300 ? 22 : 20, 18, 16}) {
                    if (quotationFits(context, text.getString("text"), width, height, WidgetAppearance.sp(context, id, candidate), bodyFace)) {
                        quoteSize = candidate;
                        break;
                    }
                }
            }
            boolean fits = quoteSize > 0;
            WidgetAppearance.setText(views, context, id, R.id.widget_body, fits ? text.getString("text") : "", rtl);
            views.setTextViewTextSize(R.id.widget_body, TypedValue.COMPLEX_UNIT_SP, WidgetAppearance.sp(context, id, Math.max(16, quoteSize)));
            boolean compactSource = enlarged && width < 240 && height < 240;
            views.setTextViewTextSize(R.id.widget_source, compactSource ? TypedValue.COMPLEX_UNIT_DIP : TypedValue.COMPLEX_UNIT_SP,
                    compactSource ? 13 : WidgetAppearance.sp(context, id, 12));
            if (compactSource) views.setTextViewTextSize(R.id.widget_title, TypedValue.COMPLEX_UNIT_DIP, 16);
            views.setViewVisibility(R.id.widget_body, fits ? View.VISIBLE : View.GONE);
            String reference = WidgetNumerals.text(text.getString("reference"),language);
            boolean repeatedGrade = (grade.equals("صحيح") && reference.contains("صحيح")) || (grade.equals("Sahih") && reference.contains("Sahih"));
            WidgetAppearance.setText(views, context, id, R.id.widget_source, reference + (grade.isEmpty() || repeatedGrade ? "" : " · " + grade), rtl);
            views.setViewVisibility(R.id.widget_source, View.VISIBLE);
            WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_read_full), rtl);
            PendingIntent openReading = PendingIntent.getActivity(context, id,
                    new Intent(context, WidgetReadingActivity.class).setData(android.net.Uri.parse("azkar-widget://reading/" + reading.getString("id"))).putExtra("readingId", reading.getString("id")).putExtra("language", language).putExtra("widgetId", id),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_content, openReading);
            views.setOnClickPendingIntent(R.id.widget_action, openReading);
        }
        if (width < 240) {
            // A launcher action has a fixed one-line height. Fit the label to
            // that height at large system text sizes, retaining its full name
            // for accessibility when the shorter label is needed.
            if (family == 4 || (family == 2 && width < 180)) {
                WidgetAppearance.setText(views, context, id, R.id.widget_action, context.getString(R.string.widget_open_short), rtl);
                views.setContentDescription(R.id.widget_action, context.getString(
                        family == 4 ? R.string.widget_read_full : R.string.widget_continue));
            }
        }
        views.setViewVisibility(R.id.widget_action, family == 4 || family == 3 || family == 2 && height >= 160 || !compact ? View.VISIBLE : View.GONE);
    }

    private static boolean quotationFits(Context context, String text, int width, int height, float spSize, android.graphics.Typeface typeface) {
        android.text.TextPaint paint = new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTypeface(typeface);
        float density = context.getResources().getDisplayMetrics().density;
        paint.setTextSize(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, spSize, context.getResources().getDisplayMetrics()));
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
    private static final int[] ROUTINE_COUNTS = {R.id.routine_count_0, R.id.routine_count_1, R.id.routine_count_2, R.id.routine_count_3};
    private static final int[] ROUTINE_PROGRESS = {R.id.routine_progress_0, R.id.routine_progress_1, R.id.routine_progress_2, R.id.routine_progress_3};
}
