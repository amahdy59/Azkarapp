package m.azkar.com;

import static org.junit.Assert.*;
import org.junit.Test;

public class WidgetPrayerIntervalTest {
    @Test public void fillsMonotonicallyUntilTheDatedNextPrayerWithoutInventingProgress() {
        long previous=1000000L,next=previous+4*3600000L;
        assertEquals(0,WidgetPrayerInterval.level(previous,next,previous));
        assertEquals(5000,WidgetPrayerInterval.level(previous,next,previous+2*3600000L));
        assertEquals(10000,WidgetPrayerInterval.level(previous,next,next));
        assertEquals(10000,WidgetPrayerInterval.level(previous,next,next+60000L));
        assertEquals(0,WidgetPrayerInterval.level(previous,next,previous-60000L));
        assertEquals(-1,WidgetPrayerInterval.level(0,next,previous));
        assertEquals(-1,WidgetPrayerInterval.level(next,previous,previous));
    }
}
