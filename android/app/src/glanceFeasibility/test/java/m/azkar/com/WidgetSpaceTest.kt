package m.azkar.com

import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import org.junit.Assert.*
import org.junit.Test

class WidgetSpaceTest {
    private fun space(w: Int, h: Int, scale: Float) = WidgetSpace(DpSize(w.dp, h.dp), scale)

    @Test fun protectCompactPrayerAndCountdown() {
        for (scale in listOf(1f, 1.15f, 1.3f, 1.5f, 1.8f, 2f)) {
            assertTrue(space(168, 84, scale).short)
            assertTrue(space(300, 84, scale).wide)
            assertFalse(space(168, 84, scale).headingFits)
        }
        assertFalse(space(344, 144, 1.5f).short)
        assertTrue(space(344, 143, 1.5f).short)
    }

    @Test fun protectMorningAndWirdRows() {
        assertFalse(space(300, 132, 1.5f).headingFits)
        assertTrue(space(344, 168, 1.5f).headingFits)
        assertFalse(space(344, 168, 2f).headingFits)
        assertTrue(space(344, 276, 2f).headingFits)
        assertTrue(space(344, 276, 2f).summaryOnly)
        assertTrue(space(344, 269, 1f).summaryOnly)
        assertFalse(space(344, 270, 1f).summaryOnly)
    }

    @Test fun reservesTheClockForTallPrayerLayouts() {
        assertFalse(space(168, 84, 1f).timeFitsInStack)
        assertTrue(space(224, 180, 1f).timeFitsInStack)
        assertFalse(space(224, 180, 2f).timeFitsInStack)
        assertTrue(space(224, 284, 2f).timeFitsInStack)
    }

    @Test fun reserveReadingPositionAndAction() {
        assertTrue(space(300, 180, 2f).showReadingTitle)
        assertFalse(space(300, 150, 2f).showReadingTitle)
    }
}
