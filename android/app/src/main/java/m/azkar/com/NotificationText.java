package m.azkar.com;

import android.content.Context;
import android.content.res.Configuration;
import java.util.Locale;

/** Explicit app language owns text/direction, independently of the OS locale. */
final class NotificationText {
    private NotificationText() {}
    static Context localized(Context context, String language) {
        Configuration configuration = new Configuration(context.getResources().getConfiguration());
        configuration.setLocale(Locale.forLanguageTag("ar".equals(language) ? "ar" : "en"));
        return context.createConfigurationContext(configuration);
    }
}
