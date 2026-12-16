package m.azkar.com;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;

final class WidgetPlanStore {
    static final String PREFERENCES = "azkar_widgets";
    private WidgetPlanStore() {}

    static JSONObject read(Context context) {
        try {
            return new JSONObject(context.getSharedPreferences(PREFERENCES, 0).getString("plan-v2", "{}"));
        } catch (Exception ignored) { return new JSONObject(); }
    }

    static boolean valid(Context context, JSONObject plan) {
        try {
            if (plan == null || plan.toString().length() > 131072 || plan.getInt("version") != 2
                    || !plan.getString("language").matches("ar|en") || plan.getLong("updatedAt") <= 0
                    || plan.getString("location").length() > 300) return false;
            if (!plan.optString("material", "solid").matches("solid|glass") || (plan.has("forceSolid") && !(plan.get("forceSolid") instanceof Boolean))) return false;
            if (!plan.optString("theme", "midnight").matches("light|dark|midnight")) return false;
            if (!java.util.Arrays.asList(java.util.TimeZone.getAvailableIDs()).contains(plan.getString("timeZone"))
                    || !java.util.Arrays.asList(java.util.TimeZone.getAvailableIDs()).contains(plan.getString("deviceTimeZone"))) return false;
            JSONArray days = plan.getJSONArray("prayerDays");
            if (days.length() != 8) return false;
            if(plan.has("previousPrayerAt") && (!(plan.get("previousPrayerAt") instanceof Number)
                    || plan.getLong("previousPrayerAt")<=0 || plan.getLong("previousPrayerAt")>=days.getJSONObject(0).getLong("from")
                    || plan.getLong("previousPrayerAt")<days.getJSONObject(0).getLong("from")-86400000L))return false;
            long previous = 0;
            for (int i = 0; i < days.length(); i++) {
                JSONObject day = days.getJSONObject(i);
                if (day.has("hijriDate") && (!(day.get("hijriDate") instanceof String)
                        || day.getString("hijriDate").trim().isEmpty() || day.getString("hijriDate").length() > 150)) return false;
                long from = day.getLong("from"), until = day.getLong("until");
                if (until <= from || until - from > 26 * 3600000L || (i > 0 && from != previous)) return false;
                if (i == 0 && !WidgetPolicy.active(from, until, plan.getLong("updatedAt"))) return false;
                JSONArray prayers = day.getJSONArray("prayers");
                if (prayers.length() != 5) return false;
                String[] names = {"fajr", "dhuhr", "asr", "maghrib", "isha"};
                for (int p = 0; p < 5; p++) {
                    JSONObject prayer = prayers.getJSONObject(p);
                    if (!names[p].equals(prayer.getString("id"))
                            || !prayer.getString("route").equals("#/prayer/" + names[p])
                            || prayer.getString("label").length() > 100 || prayer.getString("time").length() > 60
                            || prayer.getLong("at") < from || prayer.getLong("at") >= until) return false;
                }
                if (day.has("sunrise")) {
                    JSONObject sunrise = day.getJSONObject("sunrise");
                    if (!"shrouk".equals(sunrise.getString("id")) || !"#/prayer/fajr".equals(sunrise.getString("route"))
                            || sunrise.getString("label").length() > 100 || sunrise.getString("time").length() > 60
                            || sunrise.getLong("at") <= prayers.getJSONObject(0).getLong("at")
                            || sunrise.getLong("at") >= prayers.getJSONObject(1).getLong("at")) return false;
                }
                if (day.has("duha")) {
                    JSONObject duha = day.getJSONObject("duha");
                    long opening = duha.getLong("at");
                    if (duha.getString("time").isEmpty() || duha.getString("time").length() > 60
                            || opening <= (day.has("sunrise") ? day.getJSONObject("sunrise").getLong("at") : prayers.getJSONObject(0).getLong("at"))
                            || opening >= prayers.getJSONObject(1).getLong("at") - 30 * 60000L) return false;
                }
                previous = until;
                for (String supporting : new String[]{"sunrise", "dhuha"}) if (day.has(supporting)) {
                    JSONObject sunrise = day.getJSONObject(supporting);
                    if (!supporting.equals(sunrise.getString("id")) || !"#/home".equals(sunrise.getString("route"))
                            || sunrise.getString("label").length() > 100 || sunrise.getString("time").length() > 60
                            || sunrise.getLong("at") < from || sunrise.getLong("at") >= until) return false;
                }
            }
            JSONArray routines = plan.getJSONArray("routines");
            if (routines.length() != 4) return false;
            String[] ids = {"morning", "evening", "before_sleep", "quran"};
            for (int i = 0; i < 4; i++) {
                JSONObject item = routines.getJSONObject(i);
                if (!ids[i].equals(item.getString("id")) || !WidgetPolicy.validRoute(item.getString("route"))
                        || item.getString("label").length() > 120 || item.getLong("validUntil") <= plan.getLong("updatedAt")
                        || item.getLong("validUntil") - plan.getLong("updatedAt") > 26 * 3600000L) return false;
                item.getBoolean("complete");
                if (item.has("progress")) {
                    JSONObject progress = item.getJSONObject("progress");
                    if (progress.getInt("done") < 0 || progress.getInt("total") < 0
                            || progress.getInt("done") > progress.getInt("total") || progress.getInt("total") > 10000) return false;
                }
            }
            JSONObject quran = plan.getJSONObject("quran"), counter = plan.getJSONObject("counter");
            if (!quran.getString("route").matches("#/quran/([1-9]|[1-9][0-9]|[1-5][0-9]{2}|60[0-4])")
                    || quran.getString("title").length() > 150 || quran.getString("page").length() > 100
                    || quran.getString("juz").length() > 100 || counter.getString("count").length() > 20
                    || counter.getString("target").length() > 20
                    || counter.getString("zikrId").length() > 100) return false;
            if (counter.has("ownerScope")) {
                if (!counter.getString("ownerScope").matches("[a-f0-9]{64}")
                        || counter.getLong("rawCount") < 0 || counter.getLong("rawTarget") < 0 || counter.getLong("laps") < 0
                        || !counter.getString("dayKey").matches("\\d{4}-\\d{2}-\\d{2}")
                        || counter.getLong("expiresAt") <= plan.getLong("updatedAt")
                        || counter.getLong("expiresAt") - plan.getLong("updatedAt") > 27 * 3600000L) return false;
            }
            JSONArray readings = plan.getJSONArray("readings");
            if (readings.length() < 1 || readings.length() > 600) return false;
            previous = 0;
            for (int i = 0; i < readings.length(); i++) {
                JSONObject entry = readings.getJSONObject(i);
                long from = entry.getLong("from"), until = entry.getLong("until");
                if (from >= until || (i > 0 && from != previous)
                        || from < plan.getLong("updatedAt") || until > days.getJSONObject(6).getLong("until")
                        || WidgetContent.find(context, "hadith", entry.getString("id")) == null) return false;
                previous = until;
            }
            plan.getBoolean("showProgress");
            return true;
        } catch (Exception ignored) { return false; }
    }

    static synchronized boolean publish(Context context, JSONObject plan) {
        if (!valid(context, plan)) return false;
        if (read(context).optLong("updatedAt") > plan.optLong("updatedAt")) return true;
        return context.getSharedPreferences(PREFERENCES, 0).edit().putString("plan-v2", plan.toString()).commit();
    }
}
