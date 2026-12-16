package m.azkar.com;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Bundle;
import android.widget.RemoteViews;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

/** Publishes real non-personal RemoteViews previews to the Android 15+ widget picker. */
final class WidgetPickerPreviews {
    private static final String PREF_KEY = "picker-preview-signature-v2";
    private static final int[] PREVIEW_FAMILIES = {0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12};

    private WidgetPickerPreviews() {}

    static void publish(Context original) {
        if (Build.VERSION.SDK_INT < 35) return;
        AppWidgetManager manager = AppWidgetManager.getInstance(original);
        if (manager == null) return;

        JSONObject stored = WidgetPlanStore.read(original);
        String language = stored.optString("language", original.getResources().getConfiguration().getLocales().get(0).getLanguage());
        if (!"ar".equals(language) && !"en".equals(language)) language = "ar";
        String theme = stored.optString("theme", "midnight");
        if (!"light".equals(theme) && !"dark".equals(theme) && !"midnight".equals(theme)) theme = "midnight";
        String material = stored.optString("material", "solid");
        boolean forceSolid = stored.optBoolean("forceSolid", false);
        long versionCode = 0L;
        try {
            versionCode = original.getPackageManager().getPackageInfo(original.getPackageName(), 0).getLongVersionCode();
        } catch (Exception ignored) {
        }
        String signature = language + ":" + theme + ":" + material + ":" + forceSolid + ":" + versionCode;

        SharedPreferences prefs = original.getSharedPreferences("azkar_widget_instances", 0);
        if (signature.equals(prefs.getString(PREF_KEY, ""))) return;

        try {
            long baseNow = 1_765_800_000_000L; // Static illustrative timestamp (never reads personal data)
            JSONObject sample = samplePlan(original, language, theme, material, forceSolid, baseNow);
            long sampleRenderNow = baseNow + 9 * 3600_000L; // Morning/Dhuhr upcoming so strip & progress look realistic
            for (int family : PREVIEW_FAMILIES) {
                int previewId = -30000 - family;
                prefs.edit()
                        .putString("theme-" + previewId, theme)
                        .putString("material-" + previewId, forceSolid ? "solid" : material)
                        .putString("density-" + previewId, "fill")
                        .putString("font-size-" + previewId, "standard")
                        .putString("font-type-" + previewId, "ibm")
                        .putString("artwork-" + previewId, family == 0 || family == 5 || family == 6 ? "hide" : "show")
                        .commit();
                try {
                    Bundle opts = new Bundle();
                    int w = family == 12 ? 344 : (family == 0 || family == 1 || family == 4 || family == 5) ? 320 : 180;
                    int h = family == 5 || family == 11 ? 92 : (family == 12 ? 236 : family == 4 ? 260 : (family == 0 || family == 1 ? 210 : 185));
                    opts.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, w);
                    opts.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, h);
                    RemoteViews preview = WidgetRenderer.renderWithPlan(original, family, previewId, opts, sampleRenderNow, sample);
                    manager.setWidgetPreview(
                            new ComponentName(original, WidgetProvider.PROVIDERS[family]),
                            AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN,
                            preview
                    );
                } finally {
                    prefs.edit()
                            .remove("theme-" + previewId)
                            .remove("material-" + previewId)
                            .remove("density-" + previewId)
                            .remove("font-size-" + previewId)
                            .remove("font-type-" + previewId)
                            .remove("artwork-" + previewId)
                            .apply();
                }
            }
            manager.removeWidgetPreview(
                    new ComponentName(original, AyahWidget.class),
                    AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN
            );
            prefs.edit().putString(PREF_KEY, signature).apply();
        } catch (Exception ignored) {
            // Rate-limited or unsupported launcher preview publishing never disrupts app startup.
        }
    }

    private static JSONObject samplePlan(Context original, String language, String theme, String material, boolean forceSolid, long baseNow) throws Exception {
        Context strings = WidgetAppearance.localized(original, language);
        String zone = TimeZone.getDefault().getID();
        JSONObject plan = new JSONObject();
        plan.put("version", 2);
        plan.put("language", language);
        plan.put("theme", theme);
        plan.put("material", material);
        plan.put("forceSolid", forceSolid);
        plan.put("updatedAt", baseNow);
        plan.put("timeZone", zone);
        plan.put("deviceTimeZone", zone);
        plan.put("previousPrayerAt", baseNow - 3 * 3600_000L);
        plan.put("location", strings.getString(R.string.widget_preview_location));
        plan.put("showProgress", true);

        String[] ids = {"fajr", "dhuhr", "asr", "maghrib", "isha"};
        int[] labels = {R.string.widget_preview_fajr, R.string.widget_preview_dhuhr, R.string.widget_preview_asr, R.string.widget_preview_maghrib, R.string.widget_preview_isha};
        int[] times = {R.string.widget_preview_prayer_time_0, R.string.widget_preview_prayer_time_1, R.string.widget_preview_prayer_time_2, R.string.widget_preview_prayer_time_3, R.string.widget_preview_prayer_time_4};
        long[] offsets = {5 * 3600_000L, 11 * 3600_000L + 46 * 60_000L, 14 * 3600_000L + 36 * 60_000L, 16 * 3600_000L + 55 * 60_000L, 18 * 3600_000L + 17 * 60_000L};

        JSONArray days = new JSONArray();
        for (int d = 0; d < 8; d++) {
            long dayStart = baseNow + d * 86_400_000L;
            JSONObject day = new JSONObject();
            day.put("from", dayStart);
            day.put("until", dayStart + 86_400_000L);
            day.put("date", strings.getString(R.string.widget_preview_date));
            day.put("hijriDate", strings.getString(R.string.widget_preview_date));
            JSONArray prayers = new JSONArray();
            for (int p = 0; p < 5; p++) {
                prayers.put(new JSONObject()
                        .put("id", ids[p])
                        .put("label", strings.getString(labels[p]))
                        .put("time", strings.getString(times[p]))
                        .put("at", dayStart + offsets[p])
                        .put("route", "#/prayer/" + ids[p]));
            }
            day.put("prayers", prayers);
            day.put("sunrise", new JSONObject()
                    .put("id", "sunrise")
                    .put("label", strings.getString(R.string.widget_sunrise))
                    .put("time", "ar".equals(language) ? "٦:٣٥ ص" : "6:35 AM")
                    .put("at", dayStart + 6 * 3600_000L + 35 * 60_000L)
                    .put("route", "#/home"));
            day.put("dhuha", new JSONObject()
                    .put("id", "dhuha")
                    .put("label", strings.getString(R.string.widget_dhuha))
                    .put("time", "ar".equals(language) ? "٦:٥٥ ص" : "6:55 AM")
                    .put("at", dayStart + 6 * 3600_000L + 55 * 60_000L)
                    .put("route", "#/home"));
            day.put("supportingTimes", new JSONObject()
                    .put("lastThirdStart", dayStart + 3600_000L)
                    .put("nextFajr", dayStart + 86_400_000L + offsets[0]));
            days.put(day);
        }
        plan.put("prayerDays", days);

        JSONArray routines = new JSONArray();
        String[] rIds = {"morning", "evening", "before_sleep", "quran"};
        int[] rLabels = {R.string.widget_morning, R.string.widget_evening, R.string.widget_sleep, R.string.widget_quran_short};
        boolean[] rDone = {true, false, false, false};
        int[] rCountDone = {24, 12, 0, 2};
        int[] rCountTotal = {24, 24, 15, 4};
        String[] rRoutes = {"#/azkar/morning", "#/azkar/evening", "#/azkar/before-sleep", "#/quran/42"};
        for (int i = 0; i < 4; i++) {
            routines.put(new JSONObject()
                    .put("id", rIds[i])
                    .put("label", strings.getString(rLabels[i]))
                    .put("complete", rDone[i])
                    .put("started", rCountDone[i] > 0)
                    .put("validUntil", baseNow + 86_400_000L)
                    .put("route", rRoutes[i])
                    .put("progress", new JSONObject().put("done", rCountDone[i]).put("total", rCountTotal[i])));
        }
        plan.put("routines", routines);

        plan.put("quran", new JSONObject()
                .put("title", strings.getString(R.string.widget_preview_surah))
                .put("page", "ar".equals(language) ? "الصفحة ٤٢" : "Page 42")
                .put("juz", "ar".equals(language) ? "الجزء ٣" : "Juz 3")
                .put("route", "#/quran/42")
                .put("validUntil", baseNow + 86_400_000L)
                .put("progress", new JSONObject().put("done", 2).put("total", 4)));

        plan.put("counter", new JSONObject()
                .put("count", strings.getString(R.string.widget_preview_count))
                .put("target", "ar".equals(language) ? "٣٣" : "33")
                .put("rawCount", 12)
                .put("rawTarget", 33)
                .put("zikrId", "auth_subhanallah_wabihamdihi")
                .put("style", "beads"));

        JSONArray readings = new JSONArray();
        readings.put(new JSONObject()
                .put("from", baseNow)
                .put("until", baseNow + 7 * 86_400_000L)
                .put("id", "N02"));
        plan.put("readings", readings);
        return plan;
    }
}
