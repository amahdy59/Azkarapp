package m.azkar.com

import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import m.azkar.com.widget.render.IntervalRing
import m.azkar.com.widget.ui.WidgetDimensions
import org.junit.Assert.*
import org.junit.Test

class GlanceFamilyTest {
    @Test fun compactTextLayoutActivatesBeforeDoubleFontSize() {
        assertFalse(WidgetDimensions.useTextOnlyCompactLayout(1f))
        assertTrue(WidgetDimensions.useTextOnlyCompactLayout(1.5f))
        assertTrue(WidgetDimensions.useTextOnlyCompactLayout(2f))
    }
    @Test fun declaredSizesAreBoundedAndDistinct() {
        for (family in GlanceFamily.entries) {
            val sizes = FamilySizes.forFamily(family)
            assertTrue(sizes.size in 1..3)
            assertTrue(sizes.all { it.width >= 168.dp && it.height >= 84.dp })
        }
    }

    @Test fun quranSupportsItsDeclaredMinimumHostSize() {
        assertTrue(FamilySizes.quran.contains(androidx.compose.ui.unit.DpSize(280.dp, 140.dp)))
        assertTrue(FamilySizes.quran.contains(androidx.compose.ui.unit.DpSize(300.dp, 168.dp)))
    }

    @Test fun countdownSupportsWidePhonePlacement() {
        assertTrue(FamilySizes.countdown.contains(androidx.compose.ui.unit.DpSize(300.dp, 132.dp)))
    }

    @Test fun standaloneTimetableKeepsAllRowsOrOffersRecovery() {
        assertTrue(ConfigurableGlance.TIMETABLE.usesPrayerTimes)
        assertTrue(TimetableSize.fits(TimetableSize.standard, 1f))
        assertFalse(TimetableSize.fits(DpSize(300.dp, 230.dp), 1f))
        assertFalse(TimetableSize.fits(TimetableSize.standard, 1.5f))
        assertTrue(TimetableSize.fits(DpSize(350.dp, 380.dp), 1.5f))
        assertFalse(TimetableSize.fits(DpSize(350.dp, 455.dp), 2f))
        assertTrue(TimetableSize.fits(DpSize(380.dp, 480.dp), 2f))
    }

    @Test fun ringGraphicsAreBoundedAndProgressIsClamped() {
        assertEquals(371, IntervalRing.pixels(106f, 1.75f))
        assertEquals(512, IntervalRing.pixels(1000f, 4f))
        assertEquals(1, IntervalRing.pixels(0f, 1f))
        assertEquals(0f, IntervalRing.fraction(Float.NaN), 0f)
        assertEquals(0f, IntervalRing.fraction(-1f), 0f)
        assertEquals(1f, IntervalRing.fraction(2f), 0f)
        assertEquals(.42f, IntervalRing.fraction(.42f), 0f)
    }
}
