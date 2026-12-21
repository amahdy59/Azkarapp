package m.azkar.com

import m.azkar.com.widget.ui.timetableLabelSize
import m.azkar.com.widget.ui.visibleTimetablePrayers
import m.azkar.com.widget.ui.PrayerDisplayPoint
import org.junit.Assert.assertEquals
import org.junit.Test

class TimetableLabelSizeTest {
    @Test fun usesTheLargestSizeThatFitsEveryPrayerName() {
        assertEquals(20, timetableLabelSize { true })
        assertEquals(18, timetableLabelSize { it <= 18 })
        assertEquals(18, timetableLabelSize { false })
    }

    @Test fun showsNearbyPrayersBeforeShrinkingLabels() {
        val prayers = listOf("fajr", "dhuhr", "asr", "maghrib", "isha").mapIndexed { index, id ->
            PrayerDisplayPoint(id, id, "12:00", index.toLong())
        }
        assertEquals(listOf("asr", "maghrib", "isha"),
            visibleTimetablePrayers(prayers, "maghrib", 344f, 1f).map { it.id })
        assertEquals(listOf("maghrib", "isha"),
            visibleTimetablePrayers(prayers, "isha", 344f, 2f).map { it.id })
        assertEquals(prayers, visibleTimetablePrayers(prayers, "asr", 600f, 1f))
        assertEquals(listOf(prayers[2]), visibleTimetablePrayers(prayers, "asr", 600f, 1f, limit = 1))
    }
}
