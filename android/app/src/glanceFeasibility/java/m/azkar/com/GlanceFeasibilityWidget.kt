package m.azkar.com

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.net.Uri
import android.os.Bundle
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.Color
import androidx.glance.ColorFilter
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.ContentScale
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextAlign
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone
import kotlin.math.max

/** Preview-only. The production providers and their stored configuration remain untouched. */
internal data class FeasibilityPrayer(val id: String, val label: String, val time: String, val at: Long)
internal data class FeasibilityDay(
    val from: Long, val until: Long, val prayers: List<FeasibilityPrayer>,
    val sunrise: Long?, val duha: Long?, val duhaEnd: Long?,
    val sunriseTime: String? = null, val duhaTime: String? = null, val date: String = ""
)
internal data class FeasibilityState(
    val day: FeasibilityDay, val previous: FeasibilityPrayer?, val next: FeasibilityPrayer,
    val minutes: Long, val progress: Float, val urgency: Int, val morning: Int, val tomorrow: Boolean
)

internal object FeasibilitySelection {
    // Urgency uses the same rounded-up minute boundaries as the current native preview.
    fun select(days: List<FeasibilityDay>, previous: FeasibilityPrayer?, now: Long): FeasibilityState? {
        val lastSupported = days.getOrNull(6) ?: days.lastOrNull() ?: return null
        if (now >= lastSupported.until) return null
        val today = days.firstOrNull { now >= it.from && now < it.until } ?: return null
        val prayers = days.flatMap { it.prayers }.sortedBy { it.at }
        val next = prayers.firstOrNull { it.at > now } ?: return null
        val nextDay = days.firstOrNull { next.at >= it.from && next.at < it.until } ?: return null
        val last = prayers.lastOrNull { it.at <= now } ?: previous
        val minutes = max(0L, (next.at - now + 59_999L) / 60_000L)
        val progress = if (last == null || next.at <= last.at) 0f
            else ((now - last.at).toFloat() / (next.at - last.at)).coerceIn(0f, 1f)
        val morning = if (next.id == "dhuhr" && today.sunrise != null && now >= today.sunrise) {
            if (today.duha != null && today.duhaEnd != null && now >= today.duha && now < today.duhaEnd) 2 else 1
        } else 0
        return FeasibilityState(nextDay, last, next, minutes, progress,
            if (minutes < 15) 2 else if (minutes <= 30) 1 else 0, morning, nextDay != today)
    }
}

private object FeasibilityData {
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
        val now = target - minutes * 60_000L + elapsed
        val names = local.resources.getStringArray(R.array.glance_fixture_prayers)
        val times = listOf(5 to 12, 12 to 5, 14 to 54, 17 to 1, 18 to 33)
        val ids = listOf("fajr", "dhuhr", "asr", "maghrib", "isha")
        val format = SimpleDateFormat("h:mm a", Locale.forLanguageTag(language)).apply { timeZone = zone }
        fun instant(day: Int, hour: Int, minute: Int): Long =
            (calendar.clone() as Calendar).apply {
                add(Calendar.DAY_OF_MONTH, day); set(Calendar.HOUR_OF_DAY, hour); set(Calendar.MINUTE, minute)
            }.timeInMillis
        fun timeText(at: Long) = WidgetNumerals.text(format.format(java.util.Date(at)), language)
        val days = org.json.JSONArray()
        for (day in 0..7) {
            val prayers = org.json.JSONArray()
            for (index in ids.indices) {
                val at = instant(day, times[index].first, times[index].second)
                prayers.put(JSONObject().put("id", ids[index]).put("label", names[index])
                    .put("time", WidgetNumerals.text(format.format(java.util.Date(at)), language))
                    .put("at", at).put("route", "#/prayer/" + ids[index]))
            }
            days.put(JSONObject().put("from", instant(day, 0, 0)).put("until", instant(day + 1, 0, 0))
                .put("prayers", prayers).put("date", WidgetNumerals.text(SimpleDateFormat("EEE, d MMM", Locale.forLanguageTag(language)).apply { timeZone = zone }.format(java.util.Date(instant(day, 12, 0))), language))
                .put("sunrise", JSONObject().put("at", instant(day, 6, 42)).put("time", timeText(instant(day, 6, 42))))
                .put("dhuha", JSONObject().put("at", instant(day, 7, 2)).put("time", timeText(instant(day, 7, 2))))
                .put("supportingTimes", JSONObject().put("dhuhaEnd", instant(day, 11, 55))))
        }
        return JSONObject().put("version", 2).put("language", language).put("theme", theme)
            .put("timeZone", zone.id).put("location", if (language == "ar") "القاهرة، مصر" else "Cairo, Egypt").put("prayerDays", days)
            .put("previousPrayerAt", start - 6 * 3_600_000L) to now
    }

    fun select(plan: JSONObject, now: Long): FeasibilityState? = try {
        if (plan.optInt("version") != 2 || (plan.optLong("updatedAt") > 0 && now < plan.optLong("updatedAt") - 300_000L)) null else {
            val array = plan.getJSONArray("prayerDays")
            val days = (0 until array.length()).map { index ->
                val day = array.getJSONObject(index)
                val prayers = day.getJSONArray("prayers")
                FeasibilityDay(day.getLong("from"), day.getLong("until"),
                    (0 until prayers.length()).map { p ->
                        val item = prayers.getJSONObject(p)
                        FeasibilityPrayer(item.getString("id"), item.getString("label"), item.getString("time"), item.getLong("at"))
                    }, day.optJSONObject("sunrise")?.optLong("at"), day.optJSONObject("dhuha")?.optLong("at"),
                    day.optJSONObject("supportingTimes")?.takeIf { it.has("dhuhaEnd") }?.optLong("dhuhaEnd"),
                    day.optJSONObject("sunrise")?.optString("time"), day.optJSONObject("dhuha")?.optString("time"), day.optString("date"))
            }
            val previousAt = plan.optLong("previousPrayerAt")
            val previous = if (previousAt > 0) FeasibilityPrayer("isha", "", "", previousAt) else null
            FeasibilitySelection.select(days, previous, now)
        }
    } catch (_: Exception) { null }
}

/** A signal also refreshes an already running Glance composition. */
private object FeasibilitySignals {
    val revision = MutableStateFlow(0L)
    fun changed() = revision.update { it + 1 }
}

class GlanceFeasibilityWidget : GlanceAppWidget() {
    override val sizeMode: SizeMode = SizeMode.Responsive(FeasibilityDimensions.sizes)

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
            val state = remember(plan, now) { FeasibilityData.select(plan, now) }
            val mode = plan.optString("theme", "midnight")
            if (state == null) {
                Text(local.getString(R.string.widget_prayer_refresh), style = TextStyle(
                    color = ColorProvider(Color(WidgetAppearance.palette(local, mode).foreground)),
                    fontSize = FeasibilityDimensions.label))
            } else PrayerCard(local, widgetId, language, mode, state, now, plan.optString("location"))
        }
    }
}
@Composable
private fun DirectionalPair(
    mirrored: Boolean,
    leading: @Composable () -> Unit,
    trailing: @Composable () -> Unit
) {
    Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        if (mirrored) trailing() else leading()
        Spacer(GlanceModifier.defaultWeight())
        if (mirrored) leading() else trailing()
    }
}

@Composable
private fun PrayerCard(
    context: Context, widgetId: Int, language: String, mode: String,
    state: FeasibilityState, now: Long, location: String
) {
    val size = LocalSize.current
    val palette = WidgetAppearance.palette(context, mode)
    val night = mode != "light"
    val hostRtl = context.applicationContext.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL
    val mirrored = (language == "ar") != hostRtl
    fun color(resource: Int) = ColorProvider(Color(context.getColor(resource)))
    val surface = color(when (mode) {
        "light" -> R.color.glance_surface_light
        "dark" -> R.color.glance_surface_dark
        else -> R.color.glance_surface_night
    })
    val accentResource = when (state.urgency) {
        2 -> if (night) R.color.glance_soon_dark else R.color.glance_soon_light
        1 -> if (night) R.color.glance_prepare_dark else R.color.glance_prepare_light
        else -> if (night) R.color.glance_upcoming_dark else R.color.glance_upcoming_light
    }
    val accent = color(accentResource)
    val ink = ColorProvider(Color(palette.foreground))
    val muted = ColorProvider(Color(palette.muted))
    val gold = ColorProvider(Color(palette.primary))
    val status = context.getString(when (state.urgency) {
        2 -> R.string.widget_figma_starting_soon
        1 -> R.string.widget_figma_get_ready
        else -> R.string.widget_figma_upcoming
    })
    val current = when (state.morning) {
        1 -> context.getString(R.string.widget_figma_between)
        2 -> context.getString(R.string.widget_figma_duha_window)
        else -> state.previous?.label?.takeIf { it.isNotBlank() }?.let {
            context.getString(R.string.widget_figma_now, it)
        } ?: if (state.previous?.id == "isha") context.getString(R.string.widget_figma_now, context.getString(R.string.widget_preview_isha))
            else context.getString(R.string.widget_figma_between)
    }
    val nextLabel = if (state.tomorrow) context.getString(R.string.widget_tomorrow, state.next.label) else state.next.label
    val next = context.getString(R.string.glance_feasibility_next, nextLabel)
    val remaining = WidgetNumerals.remaining(context, state.next.at, now, language)
    val compact = size.width < FeasibilityDimensions.fullWidth || size.height < FeasibilityDimensions.fullHeight ||
        context.resources.configuration.fontScale > 1.4f
    fun action(route: String) = actionStartActivity(Intent(context, MainActivity::class.java)
        .setData(Uri.Builder().scheme("azkar-widget").authority("glance").appendPath(widgetId.toString())
            .appendPath(route).build())
        .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        .putExtra("azkarRoute", if (WidgetPolicy.validRoute(route)) route else "#/home"))
    Column(GlanceModifier.fillMaxSize().background(surface)
        .cornerRadius(FeasibilityDimensions.cardRadius).padding(FeasibilityDimensions.inset)
        .semantics { contentDescription = context.getString(R.string.glance_feasibility_summary, nextLabel, state.next.time, remaining) }
        .clickable(action("#/prayer/" + state.next.id))) {
        if (compact) {
            Text(next, style = TextStyle(color = gold, fontSize = FeasibilityDimensions.label,
                fontWeight = FontWeight.Bold), maxLines = 1)
            Text(context.getString(R.string.glance_feasibility_compact, state.next.time, remaining),
                style = TextStyle(color = ink, fontSize = FeasibilityDimensions.hero,
                    fontWeight = FontWeight.Bold), maxLines = 2)
        } else {
            Column(GlanceModifier.fillMaxWidth()) {
                DirectionalPair(mirrored, {
                    Text(current, style = TextStyle(color = gold, fontSize = FeasibilityDimensions.label,
                        fontWeight = FontWeight.Bold), maxLines = 1)
                }, {
                    Text(status, style = TextStyle(color = accent, fontSize = FeasibilityDimensions.small,
                        fontWeight = FontWeight.Bold), maxLines = 1)
                })
                Spacer(GlanceModifier.height(FeasibilityDimensions.gap))
                DirectionalPair(mirrored, {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        if (mirrored) {
                            Text(state.next.time, style = TextStyle(color = muted, fontSize = FeasibilityDimensions.label), maxLines = 1)
                            Spacer(GlanceModifier.width(FeasibilityDimensions.gap))
                        }
                        Text(next, style = TextStyle(color = ink, fontSize = FeasibilityDimensions.hero,
                            fontWeight = FontWeight.Bold), maxLines = 1)
                        if (!mirrored) {
                            Spacer(GlanceModifier.width(FeasibilityDimensions.gap))
                            Text(state.next.time, style = TextStyle(color = muted, fontSize = FeasibilityDimensions.label), maxLines = 1)
                        }
                    }
                }, {
                    Text(remaining, style = TextStyle(color = ink, fontSize = FeasibilityDimensions.countdown,
                        fontWeight = FontWeight.Bold), maxLines = 1)
                })
            }
            Spacer(GlanceModifier.height(FeasibilityDimensions.gap))
            val trackColor = context.getColor(when (mode) {
                "light" -> R.color.glance_track_light
                "dark" -> R.color.glance_track_dark
                else -> R.color.glance_track_night
            })
            val (width, height) = FeasibilityDimensions.graphicSize(size.width.value,
                FeasibilityDimensions.trackHeight.value, context.resources.displayMetrics.density)
            val graphic = progressGraphic(width, height, state.progress, trackColor,
                context.getColor(accentResource), context.getColor(R.color.glance_selected_text), language == "ar")
            Image(ImageProvider(graphic), contentDescription = null,
                modifier = GlanceModifier.fillMaxWidth().height(FeasibilityDimensions.trackHeight),
                contentScale = ContentScale.FillBounds)
            Spacer(GlanceModifier.height(FeasibilityDimensions.gap))
            val prayers = if (mirrored) state.day.prayers.reversed() else state.day.prayers
            Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                for (prayer in prayers) {
                    val selected = prayer.id == state.next.id
                    val cell = GlanceModifier.defaultWeight().height(FeasibilityDimensions.cellHeight)
                        .semantics { contentDescription = context.getString(R.string.glance_feasibility_prayer, prayer.label, prayer.time) }
                        .clickable(action("#/prayer/" + prayer.id))
                    Column(if (selected) cell.background(color(R.color.glance_selected))
                        .cornerRadius(FeasibilityDimensions.cellRadius) else cell,
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalAlignment = Alignment.CenterVertically) {
                        val cellInk = if (selected) color(R.color.glance_selected_text) else ink
                        val icon = when (prayer.id) {
                            "fajr" -> R.drawable.widget_icon_sunrise
                            "dhuhr" -> R.drawable.widget_icon_sun
                            "asr" -> R.drawable.widget_icon_cloud_sun
                            "maghrib" -> R.drawable.widget_icon_sunset
                            else -> R.drawable.widget_icon_moon
                        }
                        Image(ImageProvider(icon), contentDescription = null,
                            modifier = GlanceModifier.width(FeasibilityDimensions.iconSize).height(FeasibilityDimensions.iconSize),
                            colorFilter = ColorFilter.tint(if (selected) cellInk else gold))
                        Text(prayer.label, style = TextStyle(color = cellInk, fontSize = FeasibilityDimensions.small,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal,
                            textAlign = TextAlign.Center), maxLines = 1)
                        Text(prayer.time, style = TextStyle(color = cellInk, fontSize = FeasibilityDimensions.small,
                            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center), maxLines = 1)
                    }
                }
            }
            if (size.height >= FeasibilityDimensions.expandedHeight) {
                Spacer(GlanceModifier.height(FeasibilityDimensions.inset))
                DirectionalPair(mirrored, {
                    state.day.sunriseTime?.let {
                        Text(context.getString(R.string.glance_feasibility_support, context.getString(R.string.widget_sunrise), it),
                            style = TextStyle(color = ink, fontSize = FeasibilityDimensions.small), maxLines = 1)
                    }
                }, {
                    state.day.duhaTime?.let {
                        Text(context.getString(R.string.glance_feasibility_support, context.getString(R.string.widget_duha), it),
                            style = TextStyle(color = ink, fontSize = FeasibilityDimensions.small), maxLines = 1)
                    }
                })
                Spacer(GlanceModifier.defaultWeight())
                DirectionalPair(mirrored, {
                    Text(location, style = TextStyle(color = muted, fontSize = FeasibilityDimensions.small), maxLines = 1)
                }, {
                    Text(state.day.date, style = TextStyle(color = muted, fontSize = FeasibilityDimensions.small), maxLines = 1)
                })
            }
        }
    }
}
private fun progressGraphic(width: Int, height: Int, progress: Float, track: Int, accent: Int,
    center: Int, rtl: Boolean): Bitmap {
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    val y = height / 2f
    val radius = height / 2.5f
    val bar = height / 5f
    paint.color = track
    canvas.drawRoundRect(0f, y - bar, width.toFloat(), y + bar, bar, bar, paint)
    val x = (if (rtl) 1f - progress else progress) * (width - 2 * radius) + radius
    paint.color = accent
    canvas.drawRoundRect(if (rtl) x else 0f, y - bar, if (rtl) width.toFloat() else x, y + bar, bar, bar, paint)
    canvas.drawCircle(x, y, radius, paint)
    paint.color = center
    canvas.drawCircle(x, y, radius / 3f, paint)
    return bitmap
}

class GlanceFeasibilityReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = GlanceFeasibilityWidget()
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        FeasibilitySignals.changed()
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        GlanceFeasibilityTickReceiver.schedule(context)
    }
    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        GlanceFeasibilityTickReceiver.schedule(context)
    }
}

/** Inexact, non-wakeup and limited to the preview provider. Android may defer delivery. */
class GlanceFeasibilityTickReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val pending = goAsync()
        CoroutineScope(Dispatchers.Default).launch {
            try {
                FeasibilitySignals.changed()
                GlanceFeasibilityWidget().updateAll(context)
            } catch (failure: Exception) {
                android.util.Log.w("GlancePreview", "Preview update failed", failure)
            } finally {
                try { schedule(context) } finally { pending.finish() }
            }
        }
    }
    companion object {
        fun schedule(context: Context) {
            val alarms = context.getSystemService(AlarmManager::class.java) ?: return
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, GlanceFeasibilityReceiver::class.java))
            val pending = PendingIntent.getBroadcast(context, 0,
                Intent(context, GlanceFeasibilityTickReceiver::class.java),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val (plan, now) = FeasibilityData.read(context)
            if (ids.isEmpty() || FeasibilityData.select(plan, now) == null) alarms.cancel(pending)
            else {
                val realNow = System.currentTimeMillis()
                alarms.set(AlarmManager.RTC, realNow - realNow % 60_000L + 60_000L, pending)
            }
        }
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
            .putInt("minutes", minutes).putLong("setAt", System.currentTimeMillis()).apply()
        val app = applicationContext
        CoroutineScope(Dispatchers.Default).launch {
            FeasibilitySignals.changed()
            GlanceFeasibilityWidget().updateAll(app)
            GlanceFeasibilityTickReceiver.schedule(app)
        }
        finish()
    }
}