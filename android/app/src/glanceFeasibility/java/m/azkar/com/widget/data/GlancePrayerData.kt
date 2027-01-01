package m.azkar.com

import android.content.Context
import m.azkar.com.widget.domain.*
import m.azkar.com.widget.ui.PrayerDisplayDay
import m.azkar.com.widget.ui.PrayerDisplayPoint
import m.azkar.com.widget.ui.PrayerDisplayState
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/** Reads the app's validated projection without using its cached labels or clock strings. */
internal object GlancePrayerData {
    private val ids = listOf("fajr", "dhuhr", "asr", "maghrib", "isha")

    fun timetable(plan: JSONObject, now: Long): PrayerTimetable? = try {
        require(plan.getInt("version") == 2)
        require(plan.getString("language") in setOf("ar", "en"))
        require(plan.getString("timeZone") in TimeZone.getAvailableIDs())
        require(now >= plan.optLong("updatedAt", 0L) - 300_000L)
        val array = plan.getJSONArray("prayerDays")
        require(array.length() in 1..8)
        val days = (0 until array.length()).map { index ->
            val day = array.getJSONObject(index)
            val from = day.getLong("from")
            val until = day.getLong("until")
            require(until > from && until - from <= 26 * 3_600_000L)
            val prayers = day.getJSONArray("prayers")
            require(prayers.length() == ids.size)
            val points = ids.mapIndexed { p, id ->
                val item = prayers.getJSONObject(p)
                val at = item.getLong("at")
                require(item.getString("id") == id && at in from until until)
                PrayerPoint(id, at)
            }
            require(points.zipWithNext().all { (a, b) -> a.at < b.at })
            fun instant(key: String): Long? = day.optJSONObject(key)?.optLong("at")?.takeIf { it in from until until }
            val end = day.optJSONObject("supportingTimes")?.optLong("dhuhaEnd")?.takeIf { it in from until until }
            PrayerDay(from, until, points, instant("sunrise"), instant("dhuha"), end)
        }
        require(days.zipWithNext().all { (a, b) -> a.until == b.from })
        PrayerTimetable(days, plan.optLong("previousPrayerAt").takeIf { it > 0 && it < days.first().from })
    } catch (_: Exception) { null }

    private fun label(context: Context, id: String): String = context.getString(when (id) {
        "fajr" -> R.string.widget_preview_fajr
        "dhuhr" -> R.string.widget_preview_dhuhr
        "asr" -> R.string.widget_preview_asr
        "maghrib" -> R.string.widget_preview_maghrib
        else -> R.string.widget_preview_isha
    })

    fun dateLabel(plan: JSONObject, dayFrom: Long, language: String, format: String = "weekday-date"): String {
        val zone = TimeZone.getTimeZone(plan.optString("timeZone", TimeZone.getDefault().id))
        val pattern = when (format) {
            "long" -> "EEEE, d MMMM yyyy"
            "numeric" -> "dd/MM/yyyy"
            else -> "EEE, d MMM"
        }
        val formatter = SimpleDateFormat(pattern, Locale.forLanguageTag(language)).apply { timeZone = zone }
        return WidgetNumerals.text(formatter.format(Date(dayFrom + 12 * 60 * 60_000L)), language)
    }

    fun formatInstant(context: Context, plan: JSONObject, at: Long, language: String): String {
        val zone = TimeZone.getTimeZone(plan.getString("timeZone"))
        val clock = Calendar.getInstance(zone, Locale.ROOT).apply { timeInMillis = at }
        val hour = clock.get(Calendar.HOUR).let { if (it == 0) 12 else it }
        val period = if (clock.get(Calendar.AM_PM) == Calendar.AM) context.getString(R.string.glance_time_am)
            else context.getString(R.string.glance_time_pm)
        return WidgetNumerals.text("%d:%02d %s".format(Locale.ROOT, hour, clock.get(Calendar.MINUTE), period), language)
    }

    fun presentation(context: Context, plan: JSONObject, now: Long,
        language: String = plan.optString("language", "en"), dateFormat: String = "weekday-date"): PrayerDisplayState? {
        val timetable = timetable(plan, now) ?: return null
        val state = PrayerTimeline.stateAt(timetable, now) ?: return null
        val local = WidgetAppearance.localized(context, language)
        fun time(at: Long): String = formatInstant(local, plan, at, language)
        fun point(p: PrayerPoint) = PrayerDisplayPoint(p.id, label(local, p.id), time(p.at), p.at)
        val day = state.displayDay
        val dayObject = plan.optJSONArray("prayerDays")?.let { days ->
            (0 until days.length()).asSequence().map { days.optJSONObject(it) }
                .firstOrNull { it?.optLong("from", Long.MIN_VALUE) == day.from }
        }
        val supporting = dayObject?.optJSONObject("supportingTimes")
        val nextFajr = timetable.days.firstOrNull { it.from == day.until }
            ?.prayers?.firstOrNull { it.id == "fajr" }?.at
            ?: supporting?.optLong("nextFajr", 0L)
        val lastThird = projectedLastThird(day, supporting?.optLong("lastThirdStart", 0L), nextFajr)
        val display = PrayerDisplayDay(day.prayers.map(::point),
            day.sunrise?.let(::time), day.duha?.let(::time),
            lastThird?.let(::time), dateLabel(plan, day.from, language, dateFormat),
            lastThird != null && lastThird >= day.until)
        return PrayerDisplayState(display, state.previous?.let(::point), point(state.next), state.minutes, state.progress,
            state.urgency, state.morning, state.tomorrow)
    }
}
