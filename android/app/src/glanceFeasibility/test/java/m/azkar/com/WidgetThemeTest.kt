package m.azkar.com

import androidx.compose.ui.unit.dp
import m.azkar.com.widget.domain.PrayerUrgency
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.PrayerCardLayout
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

    @Test fun newPalettesHaveIndependentOpaqueSurfacesAndStableTokens() {
        val themes = listOf("emerald", "ivory", "graphite", "amoled", "material")
            .map(WidgetTheme::forMode)
        assertEquals(5, themes.map { it.surface }.toSet().size)
        for (theme in themes) {
            assertNotEquals(theme.surface, theme.raised)
            assertNotEquals(theme.text, theme.muted)
            assertNotEquals(theme.selected, theme.selectedText)
        }
    }

    @Test fun dimensionsAndGraphicsStayWithinBounds() {
        assertEquals(3, WidgetDimensions.sizes.size)
        assertEquals(68.dp, WidgetDimensions.chipHeight)
        assertEquals(48.dp, WidgetDimensions.denseChip)
        assertEquals(132.dp, WidgetDimensions.overviewBreakpoint.height)
        assertEquals(1376 to 56, WidgetDimensions.graphicSize(344f, 14f, 2f))
        assertEquals(2048 to 96, WidgetDimensions.graphicSize(1000f, 100f, 4f))
        assertEquals(1 to 1, WidgetDimensions.graphicSize(0f, 0f, 1f))
    }

    @Test fun prayerCardChoosesDesignedSizesAndConstrainedFallback() {
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(344f, 168f, 1f))
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(344f, 219f, 1f))
        assertEquals(PrayerCardLayout.OVERVIEW, PrayerCardLayout.select(344f, 220f, 1f))
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(344f, 168f, 1.2f))
        assertEquals(PrayerCardLayout.EXPANDED, PrayerCardLayout.select(344f, 252f, 1f))
        assertEquals(PrayerCardLayout.OVERVIEW, PrayerCardLayout.select(382f, 251f, 1f))
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(344f, 168f, 1.4f))
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(299f, 252f, 1f))
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(344f, 132f, 1f))
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(344f, 131f, 1f))
        assertEquals(PrayerCardLayout.COMPACT, PrayerCardLayout.select(344f, 252f, 2f))
    }
}
