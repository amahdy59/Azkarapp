package m.azkar.com;

/** Presentation boundaries only: never trim, rewrite or normalize reviewed text. */
final class ReminderTextParts {
    final String caption;
    final String quotation;
    ReminderTextParts(String body) {
        int boundary = body.indexOf('\n');
        boolean hasCaption = boundary > 0 && body.charAt(0) != '«';
        caption = hasCaption ? body.substring(0, boundary) : "";
        quotation = hasCaption ? body.substring(boundary + 1) : body;
    }
}
