package m.azkar.com

import m.azkar.com.widget.domain.*
import m.azkar.com.widget.scheduling.PrayerRefreshPolicy
import org.junit.Assert.*
import org.junit.Test

class PrayerTimelineTest {
    private val minute = 60_000L
    private val hour = 60 * minute
    private val day = 24 * hour
    private val base = 1_700_000_000_000L
    private fun fixture(index: Int): PrayerDay {
        val start = base + index * day
        val ids = listOf("fajr", "dhuhr", "asr", "maghrib", "isha")
        return PrayerDay(start, start + day,
            ids.zip(listOf(5, 12, 15, 18, 20)).map { (id, h) -> PrayerPoint(id, start + h * hour) },
            start + 6 * hour + 30 * minute, start + 7 * hour, start + 11 * hour + 50 * minute)
    }
    private val days = listOf(fixture(0), fixture(1))
    private val timetable = PrayerTimetable(days, base - 4 * hour)
    private fun state(now: Long) = PrayerTimeline.stateAt(timetable, now)!!

    @Test fun projectedNightTimeCanCrossCivilMidnight() {
        val today = days.first()
        val dawn = days[1].prayers.first().at
        val afterMidnight = today.until + hour
        assertEquals(afterMidnight, projectedLastThird(today, afterMidnight, dawn))
        assertNull(projectedLastThird(today, today.from, dawn))
        assertNull(projectedLastThird(today, dawn, dawn))
        assertNull(projectedLastThird(today, afterMidnight, null))
    }

    @Test fun everyPrayerBoundaryAndMidnight() {
        val expected = listOf("dhuhr", "asr", "maghrib", "isha", "fajr")
        for ((index, point) in days.first().prayers.withIndex()) {
            assertEquals(point.id, state(point.at - 1).next.id)
            val after = state(point.at)
            assertEquals(point.id, after.previous!!.id)
            assertEquals(expected[index], after.next.id)
            assertEquals(0f, after.progress, 0.0001f)
        }
        val midnight = state(days.first().until)
        assertEquals("fajr", midnight.next.id)
        assertEquals("isha", midnight.previous!!.id)
        assertEquals(300L, midnight.minutes)
        assertFalse(midnight.tomorrow)
    }

    @Test fun roundedUrgencyAndProgress() {
        val asr = days.first().prayers[2].at
        assertEquals(PrayerUrgency.UPCOMING, state(asr - 30 * minute - 1).urgency)
        assertEquals(PrayerUrgency.GET_READY, state(asr - 30 * minute).urgency)
        assertEquals(PrayerUrgency.GET_READY, state(asr - 14 * minute - 1).urgency)
        assertEquals(PrayerUrgency.STARTING_SOON, state(asr - 14 * minute).urgency)
        assertEquals(15L, state(asr - 14 * minute - 1).minutes)
        assertTrue(state(asr - 8 * minute).progress in 0f..1f)
    }

    @Test fun morningBoundaries() {
        val d = days.first()
        assertEquals(MorningPeriod.NONE, state(d.sunrise!! - 1).morning)
        assertEquals(MorningPeriod.AFTER_SUNRISE, state(d.sunrise).morning)
        assertEquals(MorningPeriod.DUHA, state(d.duha!!).morning)
        assertEquals(MorningPeriod.AFTER_SUNRISE, state(d.duhaEnd!!).morning)
    }

    @Test fun expiredMissingAndPreviousData() {
        assertNull(PrayerTimeline.stateAt(PrayerTimetable(emptyList(), null), base))
        assertNull(PrayerTimeline.stateAt(timetable, base - 1))
        assertNull(PrayerTimeline.stateAt(timetable, days.last().until))
        assertNull(PrayerTimeline.stateAt(timetable, days.last().prayers.last().at))
        assertEquals(base - 4 * hour, state(base).previous!!.at)
        assertTrue(state(base + 21 * hour).tomorrow)
        assertEquals(days[1], state(base + 21 * hour).displayDay)
        assertEquals(days[0], state(base + 21 * hour).today)
    }

    @Test fun schedulesEachBoundaryAndStopsWithoutPlacedWidgets() {
        val d = days.first()
        val boundaries = listOf(d.sunrise!!, d.duha!!, d.duhaEnd!!, d.until) + d.prayers.map { it.at }
        for (at in boundaries) {
            val schedule = PrayerRefreshPolicy.next(timetable, at - 1, true)
            assertEquals(at, schedule.boundary)
            assertNull(schedule.minute)
        }
        assertEquals(PrayerRefreshPolicy.Schedule(null, null), PrayerRefreshPolicy.next(timetable, base, false))
        assertEquals(PrayerRefreshPolicy.Schedule(null, null), PrayerRefreshPolicy.next(null, base, true))
        assertEquals(PrayerRefreshPolicy.Schedule(null, null), PrayerRefreshPolicy.next(timetable, days.last().until, true))
    }

    @Test fun schedulingUsesDatedInstantsAcrossShortAndLongDays() {
        for (length in listOf(23 * hour, 25 * hour)) {
            val first = days.first().copy(until = base + length)
            val second = fixture(1).copy(from = first.until, until = first.until + day,
                prayers = fixture(1).prayers.map { it.copy(at = it.at + length - day) })
            val schedule = PrayerRefreshPolicy.next(PrayerTimetable(listOf(first, second), null), first.until - 1, true)
            assertEquals(first.until, schedule.boundary)
        }
    }

    @Test fun minuteRefreshAlignsToMinuteAndBoundaryIsStrictlyFuture() {
        val now = base + 15 * hour + 1234
        val schedule = PrayerRefreshPolicy.next(timetable, now, true)
        assertEquals(now - now % minute + minute, schedule.minute)
        assertTrue(schedule.boundary!! > now)
    }

    @Test fun boundaryReplacesSameMinuteUpdateButNotEarlierMinute() {
        val now = days.first().prayers[2].at - minute - 1000L
        val beforeBoundary = PrayerRefreshPolicy.next(timetable, now, true)
        assertEquals(now - now % minute + minute, beforeBoundary.minute)
        val nearBoundary = PrayerRefreshPolicy.next(timetable, days.first().prayers[2].at - 1000L, true)
        assertEquals(days.first().prayers[2].at, nearBoundary.boundary)
        assertNull(nearBoundary.minute)
    }

    @Test fun routineExpirySchedulesWithoutPrayerData() {
        assertEquals(PrayerRefreshPolicy.Schedule(base + minute, null),
            PrayerRefreshPolicy.next(null, base, true, listOf(base - 1, base + minute)))
        assertEquals(PrayerRefreshPolicy.Schedule(null, null),
            PrayerRefreshPolicy.next(null, base, false, listOf(base + minute)))
    }

    @Test fun readingOnlyWidgetsDoNotRequestPrayerMinuteAlarms() {
        val schedule = PrayerRefreshPolicy.next(timetable, base + 15 * hour, true,
            listOf(base + 16 * hour), hasPrayerWidgets = false)
        assertEquals(base + 16 * hour, schedule.boundary)
        assertNull(schedule.minute)
    }
}
