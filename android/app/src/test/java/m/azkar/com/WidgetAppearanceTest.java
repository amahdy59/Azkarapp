package m.azkar.com;

import static org.junit.Assert.*;
import org.junit.Test;

public class WidgetAppearanceTest {
    @Test public void mapsFontStylePreferencesToSupportedSystemFamilies() {
        assertEquals("sans-serif", WidgetAppearance.fontFamily("system"));
        assertEquals("serif", WidgetAppearance.fontFamily("classic"));
        assertEquals("sans-serif-condensed", WidgetAppearance.fontFamily("condensed"));
        assertEquals("monospace", WidgetAppearance.fontFamily("mono"));
        assertEquals("sans-serif", WidgetAppearance.fontFamily("unknown"));
    }

    @Test public void mapsFontSizePresetsWithoutCancellingSystemAccessibility() {
        assertEquals(0.85f, WidgetAppearance.scaleForPref("compact", 1.2f), 0.001f);
        assertEquals(1.0f, WidgetAppearance.scaleForPref("standard", 1.2f), 0.001f);
        assertEquals(1.15f, WidgetAppearance.scaleForPref("large", 1.0f), 0.001f);
        assertEquals(1.35f, WidgetAppearance.scaleForPref("xlarge", 1.0f), 0.001f);
        assertEquals(1.3f, WidgetAppearance.scaleForPref("system", 1.3f), 0.001f);
        assertEquals(0.85f, WidgetAppearance.scaleForPref("system", 0.7f), 0.001f);
    }
}
