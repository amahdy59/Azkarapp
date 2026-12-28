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
    @Test public void keepsAcceptedPlainBenefitsInTheExpandedBody() {
        for (String body : new String[]{
                "العشاء جماعةً كقيام نصف الليل.",
                "Isha in congregation is like half a night’s vigil.",
                "عند النوم: تسبيح ٣٣، وتحميد ٣٣، وتكبير ٣٤.",
                "At bedtime: tasbih 33, praise 33 and takbir 34."}) {
            ReminderTextParts parts = new ReminderTextParts(body);
            assertEquals("", parts.caption);
            assertEquals(body, parts.quotation);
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
