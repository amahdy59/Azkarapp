package m.azkar.com

import androidx.compose.ui.unit.dp
import m.azkar.com.widget.domain.PrayerUrgency
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import org.junit.Assert.*
import org.junit.Test

class WidgetThemeTest {
    @Test fun modesUseDistinctSurfacesAndMapAllUrgencies() {
        val light = WidgetTheme.forMode("light")
        val dark = WidgetTheme.forMode("dark")
        val night = WidgetTheme.forMode("midnight")
        assertEquals(3, setOf(light.surface, dark.surface, night.surface).size)
        for (theme in listOf(light, dark, night)) {
            assertEquals(theme.upcoming, theme.urgency(PrayerUrgency.UPCOMING))
            assertEquals(theme.preparing, theme.urgency(PrayerUrgency.GET_READY))
            assertEquals(theme.soon, theme.urgency(PrayerUrgency.STARTING_SOON))
        }
        assertEquals(night, WidgetTheme.forMode("unknown"))
    }

    @Test fun dimensionsAndGraphicsStayWithinBounds() {
        assertEquals(3, WidgetDimensions.sizes.size)
        assertEquals(52.dp, WidgetDimensions.chipHeight)
        assertEquals(1376 to 56, WidgetDimensions.graphicSize(344f, 14f, 2f))
        assertEquals(2048 to 96, WidgetDimensions.graphicSize(1000f, 100f, 4f))
        assertEquals(1 to 1, WidgetDimensions.graphicSize(0f, 0f, 1f))
    }
}
