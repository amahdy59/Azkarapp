package m.azkar.com

import m.azkar.com.widget.domain.*
import org.junit.Assert.*
import org.junit.Test

class MorningWindowsTest {
    private fun day(start: Long) = PrayerDay(start, start + 1000,
        listOf(PrayerPoint("fajr", start + 100), PrayerPoint("dhuhr", start + 600),
            PrayerPoint("asr", start + 700)), start + 200, start + 250, start + 550)
    private val table = PrayerTimetable(listOf(day(1000), day(2000)), null)
    @Test fun stagesAndRollover() {
        fun stage(now: Long) = MorningWindows.at(table, now)!!.stage
        assertEquals(MorningStage.BEFORE_SUNRISE, stage(1199))
        assertEquals(MorningStage.AFTER_SUNRISE, stage(1200))
        assertEquals(MorningStage.DUHA, stage(1250))
        assertEquals(MorningStage.AFTER_DUHA, stage(1550))
        assertEquals(MorningStage.TOMORROW, stage(1600))
        assertEquals(2000L, MorningWindows.at(table, 1999)!!.day.from)
        assertEquals(MorningStage.BEFORE_SUNRISE, stage(2000))
        assertNull(MorningWindows.at(table, 2600))
        assertEquals(0f, MorningWindows.at(table, 1100)!!.progress, 0f)
    }
    @Test fun rejectsMissingAndInvalidSupportingTimes() {
        assertNull(MorningWindows.at(null, 1200))
        for (bad in listOf(day(1000).copy(sunrise = null), day(1000).copy(duha = null),
            day(1000).copy(duhaEnd = 1250), day(1000).copy(duhaEnd = 1700))) {
            assertNull(MorningWindows.at(PrayerTimetable(listOf(bad), null), 1200))
        }
    }
}
