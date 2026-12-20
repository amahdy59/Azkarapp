package m.azkar.com

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.os.Bundle
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.unit.DpSize
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll
import androidx.glance.text.Text
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.runBlocking
import m.azkar.com.widget.ui.WidgetDimensions
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone
import kotlin.math.max

/** Preview-only fixture and the app's existing validated timetable share the same adapter. */
internal object FeasibilityData {
    const val PREFS = "glance_feasibility_preview"
    fun read(context: Context): Pair<JSONObject, Long> {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (!prefs.getBoolean("fixture", false)) return WidgetPlanStore.read(context) to System.currentTimeMillis()
        val language = prefs.getString("language", "en") ?: "en"
        val theme = prefs.getString("theme", "light") ?: "light"
        val minutes = prefs.getInt("minutes", 47)
        val local = WidgetAppearance.localized(context, language)
        val zone = TimeZone.getTimeZone("Africa/Cairo")
        val calendar = Calendar.getInstance(zone, Locale.ROOT).apply {
            clear(); set(2026, Calendar.DECEMBER, 14, 0, 0, 0)
        }
        val start = calendar.timeInMillis
        val target = (calendar.clone() as Calendar).apply { set(Calendar.HOUR_OF_DAY, 14); set(Calendar.MINUTE, 54) }.timeInMillis
        val elapsed = max(0L, System.currentTimeMillis() - prefs.getLong("setAt", System.currentTimeMillis()))
        val clock = when (prefs.getString("scene", null)) {
            "before-sunrise" -> instantForFixture(calendar, 6, 30)
            "after-sunrise" -> instantForFixture(calendar, 6, 50)
            "duha" -> instantForFixture(calendar, 8, 5)
            "after-duha" -> instantForFixture(calendar, 11, 58)
            "next-morning" -> instantForFixture(calendar, 14, 7)
            else -> null
        }
        val now = clock ?: (target - minutes * 60_000L + if (prefs.getBoolean("frozen", false)) 0L else elapsed)
        val times = listOf(5 to 12, 12 to 5, 14 to 54, 17 to 1, 18 to 33)
        val ids = listOf("fajr", "dhuhr", "asr", "maghrib", "isha")
        fun instant(day: Int, hour: Int, minute: Int): Long =
            (calendar.clone() as Calendar).apply {
                add(Calendar.DAY_OF_MONTH, day); set(Calendar.HOUR_OF_DAY, hour); set(Calendar.MINUTE, minute)
            }.timeInMillis
        val days = JSONArray()
        for (day in 0..7) {
            val prayers = JSONArray()
            for (index in ids.indices) {
                prayers.put(JSONObject().put("id", ids[index]).put("at", instant(day, times[index].first, times[index].second)))
            }
            days.put(JSONObject().put("from", instant(day, 0, 0)).put("until", instant(day + 1, 0, 0))
                .put("prayers", prayers).put("sunrise", JSONObject().put("at", instant(day, 6, 42)))
                .put("dhuha", JSONObject().put("at", instant(day, 7, 7)))
                .put("supportingTimes", JSONObject().put("dhuhaEnd", instant(day, 11, 55))))
        }
        val scene = prefs.getString("scene", null)
        val routines = JSONArray()
        val routineIds = listOf("morning", "evening", "before_sleep")
        val paths = listOf("morning", "evening", "before-sleep")
        for (index in routineIds.indices) {
            val complete = scene == "complete" || (scene != "expired" && index == 1)
            routines.put(JSONObject().put("id", routineIds[index])
                .put("route", "#/azkar/${paths[index]}/1?mode=complete")
                .put("validUntil", if (scene == "expired") now - 1 else instant(1, 0, 0))
                .put("complete", complete).put("progress", JSONObject()
                    .put("done", if (complete) 12 else if (index == 0) 5 else 0).put("total", 12)))
        }
        val quranDone = if (scene == "complete") 2 else if (scene == "not-started") 0 else 1
        routines.put(JSONObject().put("id", "quran").put("route", "#/quran/3")
            .put("validUntil", if (scene == "expired") now - 1 else instant(1, 0, 0))
            .put("complete", quranDone == 2).put("progress", JSONObject().put("done", quranDone).put("total", 2)))
        return JSONObject().put("version", 2).put("language", language).put("theme", theme)
            .put("updatedAt", start).put("deviceTimeZone", TimeZone.getDefault().id)
            .put("showProgress", true).put("routines", routines)
            .put("quran", JSONObject().put("title", if (language == "ar") "سورة البقرة" else "Al-Baqarah")
                .put("page", if (language == "ar") "صفحة ٣" else "page 3")
                .put("route", "#/quran/3").put("validUntil", if (scene == "expired") now - 1 else instant(1, 0, 0))
                .put("progress", JSONObject().put("done", quranDone).put("total", 2)))
            .put("timeZone", zone.id).put("location", local.getString(R.string.glance_fixture_location))
            .put("prayerDays", days).put("previousPrayerAt", start - 6 * 3_600_000L) to now
    }

    fun specimenSize(context: Context): DpSize? {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        return if (prefs.getBoolean("fixture", false)) when (prefs.getString("size", null)) {
            "compact" -> WidgetDimensions.compactSize
            "dense" -> WidgetDimensions.overviewBreakpoint
            "overview" -> WidgetDimensions.overviewSize
            "expanded" -> WidgetDimensions.expandedSize
            else -> null
        } else null
    }

    private fun instantForFixture(day: Calendar, hour: Int, minute: Int): Long =
        (day.clone() as Calendar).apply { set(Calendar.HOUR_OF_DAY, hour); set(Calendar.MINUTE, minute) }.timeInMillis
}

internal object FeasibilitySignals {
    val revision = MutableStateFlow(0L)
    fun changed() = revision.update { it + 1 }
}

class GlanceFeasibilityWidget : GlanceAppWidget() {
    override val sizeMode: SizeMode = SizeMode.Responsive(WidgetDimensions.sizes)

    override suspend fun provideGlance(context: Context, id: androidx.glance.GlanceId) {
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
        provideContent {
            val revision by FeasibilitySignals.revision.collectAsState()
            DisposableEffect(context) {
                val listener = android.content.SharedPreferences.OnSharedPreferenceChangeListener { _, _ ->
                    FeasibilitySignals.changed()
                }
                val stores = listOf(WidgetPlanStore.PREFERENCES, FeasibilityData.PREFS)
                    .map { context.getSharedPreferences(it, Context.MODE_PRIVATE) }
                stores.forEach { it.registerOnSharedPreferenceChangeListener(listener) }
                onDispose { stores.forEach { it.unregisterOnSharedPreferenceChangeListener(listener) } }
            }
            val (plan, now) = remember(revision) { FeasibilityData.read(context) }
            val language = plan.optString("language", "en")
            val local = WidgetAppearance.localized(context, language)
            val state = remember(plan, now) { GlancePrayerData.presentation(local, plan, now) }
            val family = context.getSharedPreferences(FeasibilityData.PREFS, Context.MODE_PRIVATE)
                .getString("family", null)?.let { name -> GlanceFamily.entries.firstOrNull { it.name == name } }
            if (family != null) {
                val variant = context.getSharedPreferences(FeasibilityData.PREFS, Context.MODE_PRIVATE).getString("variant", "") ?: ""
                val mirrored = (language == "ar") != (context.applicationContext.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL)
                FamilySpecimen(family, local, m.azkar.com.widget.ui.WidgetTheme.forMode(plan.optString("theme", "midnight")),
                    state, plan, now, language, mirrored, widgetId, variant)
            }
            else if (state == null) Text(local.getString(R.string.widget_prayer_refresh))
            else PrayerCard(local, widgetId, language, plan.optString("theme", "midnight"), state, now,
                plan.optString("location"), FeasibilityData.specimenSize(context))
        }
    }
}

class GlanceFeasibilityReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = GlanceFeasibilityWidget()
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        FeasibilitySignals.changed()
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        GlancePrayerRefreshReceiver.schedule(context)
    }
    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        GlancePrayerRefreshReceiver.schedule(context)
    }
}

class GlanceFeasibilityFixtureActivity : android.app.Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val language = intent.getStringExtra("language")?.takeIf { it == "ar" } ?: "en"
        val theme = intent.getStringExtra("theme")?.takeIf { it in setOf("light", "dark", "midnight") } ?: "light"
        val minutes = intent.getIntExtra("minutes", 47).coerceIn(1, 600)
        getSharedPreferences(FeasibilityData.PREFS, MODE_PRIVATE).edit()
            .putBoolean("fixture", intent.getBooleanExtra("fixture", true))
            .putString("language", language).putString("theme", theme)
            .putString("family", intent.getStringExtra("family")?.uppercase(Locale.ROOT))
            .putString("variant", intent.getStringExtra("variant"))
            .putString("scene", intent.getStringExtra("scene"))
            .putString("size", intent.getStringExtra("size")).putBoolean("frozen", intent.getBooleanExtra("frozen", false))
            .putInt("minutes", minutes).putLong("setAt", System.currentTimeMillis()).commit()
        val app = applicationContext
        try {
            // Keep this no-display test activity alive until the update is queued.
            runBlocking(Dispatchers.IO) {
                FeasibilitySignals.changed()
                updatePreviewWidgets(app)
                GlancePrayerRefreshReceiver.schedule(app)
            }
        } catch (failure: Exception) {
            android.util.Log.w("GlancePreview", "Fixture update failed", failure)
        } finally {
            finish()
        }
    }
}
