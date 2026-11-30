package m.azkar.com;
import static org.junit.Assert.*;
import org.junit.Test;

public class ReminderTextPartsTest {
    @Test public void preservesEveryByteAcrossTheCaptionBoundary() {
        for (String body : new String[]{"التسبيح عند النوم\n«سُبْحَانَ اللَّهِ»", "Caption\n«Exact quote\ncontinuation»"}) {
            ReminderTextParts parts = new ReminderTextParts(body);
            assertEquals(body, parts.caption + "\n" + parts.quotation);
        }
    }
    @Test public void keepsCaptionlessAndMultilineQuotesIntact() {
        for (String body : new String[]{"«Exact\nquote»", "Routine reminder", ""}) {
            ReminderTextParts parts = new ReminderTextParts(body);
            assertEquals("", parts.caption);
            assertEquals(body, parts.quotation);
        }
    }
}
