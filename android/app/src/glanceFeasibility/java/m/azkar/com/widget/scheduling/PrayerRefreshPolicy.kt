package m.azkar.com.widget.scheduling

import m.azkar.com.widget.domain.PrayerTimetable

/** Plans one boundary alarm and one best-effort minute alarm for all placed preview widgets. */
object PrayerRefreshPolicy {
    data class Schedule(val boundary: Long?, val minute: Long?)

    fun next(timetable: PrayerTimetable?, now: Long, hasWidgets: Boolean): Schedule {
        if (!hasWidgets || timetable == null || timetable.days.none { now >= it.from && now < it.until })
            return Schedule(null, null)
        val boundaries = timetable.days.flatMap { day ->
            listOfNotNull(day.from, day.until, day.sunrise, day.duha, day.duhaEnd) + day.prayers.map { it.at }
        }
        val boundary = boundaries.filter { it > now }.minOrNull()
        val hasNext = timetable.days.any { day -> day.prayers.any { it.at > now } }
        val minute = if (hasNext) now - now % 60_000L + 60_000L else null
        return Schedule(boundary, minute)
    }
}
