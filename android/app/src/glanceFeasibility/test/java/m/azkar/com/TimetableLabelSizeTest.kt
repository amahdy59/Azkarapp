package m.azkar.com

import m.azkar.com.widget.ui.PrayerDisplayPoint
import m.azkar.com.widget.ui.timetableLabelSize
import m.azkar.com.widget.ui.visibleTimetablePrayers
import org.junit.Assert.assertEquals
import org.junit.Test

class TimetableLabelSizeTest {
    @Test fun usesTheLargestSizeThatFitsEveryPrayerName() {
        assertEquals(16, timetableLabelSize { true })
        assertEquals(14, timetableLabelSize { it <= 14 })
        assertEquals(13, timetableLabelSize { false })
    }

    @Test fun showsAllFivePrayersAtStandardScaleAndStepsDownCleanlyWhenEnlarged() {
        val prayers = listOf("fajr", "dhuhr", "asr", "maghrib", "isha").mapIndexed { index, id ->
            PrayerDisplayPoint(id, id, "12:00", index.toLong())
        }
        assertEquals(prayers, visibleTimetablePrayers(prayers, "maghrib", 300f, 1f))
        assertEquals(listOf("asr", "maghrib", "isha"),
            visibleTimetablePrayers(prayers, "maghrib", 300f, 1.5f).map { it.id })
        assertEquals(listOf("maghrib", "isha"),
            visibleTimetablePrayers(prayers, "isha", 240f, 2f).map { it.id })
        assertEquals(listOf(prayers[2]), visibleTimetablePrayers(prayers, "asr", 600f, 1f, limit = 1))
    }
}
