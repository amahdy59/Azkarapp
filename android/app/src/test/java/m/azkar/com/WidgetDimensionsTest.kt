package m.azkar.com

import androidx.compose.ui.unit.dp
import m.azkar.com.widget.ui.WidgetDimensions
import org.junit.Assert.assertEquals
import org.junit.Test

class WidgetDimensionsTest {
    @Test
    fun progressTracksUseTheSharedContentWidth() {
        assertEquals(312.dp, WidgetDimensions.contentWidth(344.dp, 16.dp))
        assertEquals(280.dp, WidgetDimensions.contentWidth(300.dp, 10.dp))
        assertEquals(1.dp, WidgetDimensions.contentWidth(12.dp, 16.dp))
    }

    @Test
    fun progressGapAddsBreathingRoomWithoutChangingSectionRhythm() {
        assertEquals(10.dp, WidgetDimensions.progressGap)
        assertEquals(10.dp, WidgetDimensions.sectionGap)
        assertEquals(8.dp, WidgetDimensions.headerGap)
    }
}
