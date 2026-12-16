package m.azkar.com;

import static org.junit.Assert.*;
import org.junit.Test;

public class WidgetPrayerLayoutTest {
    @Test public void choosesActualAvailableSpaceRatherThanLauncherCellNames() {
        assertEquals(WidgetPrayerLayout.Size.COMPACT, WidgetPrayerLayout.select(160, 100, 1));
        assertEquals(WidgetPrayerLayout.Size.FOCUS, WidgetPrayerLayout.select(160, 180, 1));
        assertEquals(WidgetPrayerLayout.Size.STRIP, WidgetPrayerLayout.select(340, 100, 1));
        assertEquals(WidgetPrayerLayout.Size.OVERVIEW, WidgetPrayerLayout.select(340, 240, 1));
        assertEquals(WidgetPrayerLayout.Size.EXPANDED, WidgetPrayerLayout.select(340, 340, 1));
        assertEquals(WidgetPrayerLayout.Size.EXPANDED, WidgetPrayerLayout.select(340, 280, 1));
    }
    @Test public void enlargedTextRecoversBeforeSqueezingTables() {
        assertEquals(WidgetPrayerLayout.Size.COMPACT, WidgetPrayerLayout.select(340, 240, 2));
        assertEquals(WidgetPrayerLayout.Size.FOCUS, WidgetPrayerLayout.select(340, 340, 2));
        assertEquals(WidgetPrayerLayout.Size.COMPACT, WidgetPrayerLayout.select(128, 80, 2));
    }
    @Test public void decorationNeverCompetesWithCompactTablesOrEnlargedText() {
        for (WidgetPrayerLayout.Size size : WidgetPrayerLayout.Size.values()) {
            assertFalse(WidgetPrayerLayout.artwork(size, 340, 340, 2, true));
            assertFalse(WidgetPrayerLayout.artwork(size, 340, 340, 1, false));
        }
        assertFalse(WidgetPrayerLayout.artwork(WidgetPrayerLayout.Size.EXPANDED, 340, 340, 1, true));
        assertFalse(WidgetPrayerLayout.artwork(WidgetPrayerLayout.Size.STRIP, 340, 100, 1, true));
        assertTrue(WidgetPrayerLayout.artwork(WidgetPrayerLayout.Size.OVERVIEW, 340, 240, 1, true));
    }
    @Test public void choosesRailStripAndStandardLauncherWidthsCleanly() {
        assertEquals(WidgetPrayerLayout.Size.STRIP, WidgetPrayerLayout.select(260, 80, 1, true));
        assertEquals(WidgetPrayerLayout.Size.OVERVIEW, WidgetPrayerLayout.select(260, 200, 1, true));
        assertEquals(WidgetPrayerLayout.Size.STRIP, WidgetPrayerLayout.select(260, 80, 1, false));
        assertEquals(WidgetPrayerLayout.Size.OVERVIEW, WidgetPrayerLayout.select(260, 180, 1, false));
        assertEquals(WidgetPrayerLayout.Size.COMPACT, WidgetPrayerLayout.select(180, 80, 1, true));
    }
    @Test public void largeAndExtraLargeWidgetFontsKeepOverviewOnStandardSizes() {
        assertEquals(WidgetPrayerLayout.Size.OVERVIEW, WidgetPrayerLayout.select(340, 220, 1.15f, false));
        assertEquals(WidgetPrayerLayout.Size.OVERVIEW, WidgetPrayerLayout.select(340, 220, 1.35f, false));
        assertEquals(WidgetPrayerLayout.Size.OVERVIEW, WidgetPrayerLayout.select(340, 220, 1.35f, true));
        assertEquals(WidgetPrayerLayout.Size.OVERVIEW, WidgetPrayerLayout.select(300, 195, 1.35f, false));
        assertEquals(WidgetPrayerLayout.Size.EXPANDED, WidgetPrayerLayout.select(340, 290, 1.35f, false));
    }
}
