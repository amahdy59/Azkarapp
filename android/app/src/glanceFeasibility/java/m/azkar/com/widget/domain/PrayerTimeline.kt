package m.azkar.com.widget.domain

/** Dated instants from the app's validated timetable. All values are epoch milliseconds. */
data class PrayerPoint(val id: String, val at: Long)

data class PrayerDay(
    val from: Long,
    val until: Long,
    val prayers: List<PrayerPoint>,
    val sunrise: Long?,
    val duha: Long?,
    val duhaEnd: Long?
)

data class PrayerTimetable(val days: List<PrayerDay>, val previousPrayerAt: Long?)

enum class PrayerUrgency { UPCOMING, GET_READY, STARTING_SOON }
enum class MorningPeriod { NONE, AFTER_SUNRISE, DUHA }

data class PrayerState(
    val today: PrayerDay,
    val displayDay: PrayerDay,
    val previous: PrayerPoint?,
    val next: PrayerPoint,
    val minutes: Long,
    val progress: Float,
    val urgency: PrayerUrgency,
    val morning: MorningPeriod,
    val tomorrow: Boolean
)

/** A projected last-third start belongs to the night following this day's Maghrib,
 * which can extend beyond civil midnight. Do not derive a new prayer time here. */
fun projectedLastThird(day: PrayerDay, start: Long?, nextFajr: Long?): Long? {
    val maghrib = day.prayers.firstOrNull { it.id == "maghrib" }?.at ?: return null
    if (start == null || nextFajr == null || nextFajr < day.until ||
        nextFajr - day.until > 26 * 3_600_000L) return null
    return start.takeIf { it in maghrib until nextFajr }
}

/** Selection is independent of locale, formatting, storage, and Android scheduling. */
object PrayerTimeline {
    fun stateAt(timetable: PrayerTimetable, now: Long): PrayerState? {
        val today = timetable.days.firstOrNull { now >= it.from && now < it.until } ?: return null
        val points = timetable.days.flatMap { it.prayers }.sortedBy { it.at }
        val next = points.firstOrNull { it.at > now } ?: return null
        val displayDay = timetable.days.firstOrNull { next.at >= it.from && next.at < it.until } ?: return null
        val previous = points.lastOrNull { it.at <= now }
            ?: timetable.previousPrayerAt?.takeIf { it > 0 && it <= now }?.let { PrayerPoint("isha", it) }
        val minutes = ((next.at - now + 59_999L) / 60_000L).coerceAtLeast(0)
        val progress = if (previous == null || next.at <= previous.at) 0f
            else ((now - previous.at).toFloat() / (next.at - previous.at)).coerceIn(0f, 1f)
        val morning = when {
            next.id != "dhuhr" || today.sunrise == null || now < today.sunrise -> MorningPeriod.NONE
            today.duha != null && today.duhaEnd != null && now >= today.duha && now < today.duhaEnd -> MorningPeriod.DUHA
            else -> MorningPeriod.AFTER_SUNRISE
        }
        val urgency = when {
            minutes < 15 -> PrayerUrgency.STARTING_SOON
            minutes <= 30 -> PrayerUrgency.GET_READY
            else -> PrayerUrgency.UPCOMING
        }
        return PrayerState(today, displayDay, previous, next, minutes, progress, urgency, morning, displayDay != today)
    }
}
