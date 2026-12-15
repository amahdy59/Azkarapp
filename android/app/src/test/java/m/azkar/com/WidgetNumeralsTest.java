package m.azkar.com;

import static org.junit.Assert.*;
import org.junit.Test;

public class WidgetNumeralsTest {
    @Test public void allDecimalScriptsFollowArabicOrEnglishWithoutChangingPunctuation() {
        assertEquals("٠١٢٣٤٥٦٧٨٩ · ١٢:٣٤",WidgetNumerals.text("0123456789 · ۱۲:۳۴","ar"));
        assertEquals("0123456789 · 12:34",WidgetNumerals.text("٠١٢٣٤٥٦٧٨٩ · ۱۲:۳۴","en"));
        assertEquals("الظهر ≈ ٢:٠٥ م",WidgetNumerals.text("الظهر ≈ 2:05 م","ar"));
    }
}
