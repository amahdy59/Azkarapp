package m.azkar.com;

import static org.junit.Assert.*;
import org.junit.Test;

public class WidgetPolicyTest {
    @Test public void independentRoutineAndPrayerDestinationsAreAllowlisted() {
        for (String route : new String[]{"#/azkar/morning", "#/azkar/evening", "#/azkar/before-sleep", "#/prayer/fajr", "#/prayer/isha", "#/quran/42"}) assertTrue(route, WidgetPolicy.validRoute(route));
        for (String route : new String[]{"#/azkar/travel", "#/prayer/sunrise", "#/quran/605", "#/azkar/morning?token=secret", "#/prayer/fajr/../../settings", "javascript:alert(1)", "https://example.com"}) assertFalse(route, WidgetPolicy.validRoute(route));
    }

    @Test public void exactEndOfWindowIsExpired() {
        assertFalse(WidgetPolicy.active(100, 200, 99));
        assertTrue(WidgetPolicy.active(100, 200, 100));
        assertTrue(WidgetPolicy.active(100, 200, 199));
        assertFalse(WidgetPolicy.active(100, 200, 200));
    }

    @Test public void insufficientSpaceUsesCompleteReadingRecovery() {
        assertTrue(WidgetPolicy.showQuotation(320, 260, 1));
        assertTrue(WidgetPolicy.showQuotation(320, 260, 1.35f));
        assertFalse(WidgetPolicy.showQuotation(240, 260, 1));
        assertFalse(WidgetPolicy.showQuotation(320, 180, 1));
        assertFalse(WidgetPolicy.showQuotation(320, 260, 2));
    }
}
