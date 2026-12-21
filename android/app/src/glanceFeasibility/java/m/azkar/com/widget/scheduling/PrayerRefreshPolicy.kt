package m.azkar.com.widget.scheduling

import m.azkar.com.widget.domain.PrayerTimetable

/** Plans one boundary alarm and one best-effort minute alarm for all placed preview widgets. */
object PrayerRefreshPolicy {
    data class Schedule(val boundary: Long?, val minute: Long?)

    fun next(timetable: PrayerTimetable?, now: Long, hasWidgets: Boolean, extraBoundaries: List<Long> = emptyList(),
        hasPrayerWidgets: Boolean = hasWidgets): Schedule {
        if (!hasWidgets) return Schedule(null, null)
        val active = timetable?.takeIf { it.days.any { day -> now >= day.from && now < day.until } }
        val boundaries = (if (hasPrayerWidgets) active?.days.orEmpty() else emptyList()).flatMap { day ->
            listOfNotNull(day.from, day.until, day.sunrise, day.duha, day.duhaEnd) + day.prayers.map { it.at }
        } + extraBoundaries
        val boundary = boundaries.filter { it > now }.minOrNull()
        val hasNext = active?.days?.any { day -> day.prayers.any { it.at > now } } == true
        val nextMinute = now - now % 60_000L + 60_000L
        val minute = if (hasPrayerWidgets && hasNext && (boundary == null || nextMinute < boundary)) nextMinute else null
        return Schedule(boundary, minute)
    }
}
