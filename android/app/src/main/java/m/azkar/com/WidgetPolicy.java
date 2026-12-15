package m.azkar.com;

/** Pure policy: never trusts a route from an Intent or presentation snapshot. */
final class WidgetPolicy {
    private WidgetPolicy() {}

    static boolean validRoute(String route) {
        return route != null && (route.equals("#/home") || route.equals("#/azkar")
                || route.equals("#/counter")
                || route.matches("#/azkar/(morning|evening|before-sleep|after-prayer)")
                || route.matches("#/azkar/after-prayer\\?prayer=(fajr|dhuhr|asr|maghrib|isha)")
                || route.matches("#/azkar/(morning|evening|before-sleep)/[1-9][0-9]{0,2}\\?mode=(core|complete)")
                || route.matches("#/prayer/(fajr|dhuhr|asr|maghrib|isha)")
                || route.matches("#/quran/([1-9]|[1-9][0-9]|[1-5][0-9]{2}|60[0-4])"));
    }

    static boolean active(long from, long until, long now) {
        return from <= now && now < until;
    }

    static boolean showQuotation(int widthDp, int heightDp, float fontScale) {
        // Insufficient space opens the complete offline reading instead of
        // truncating a sacred quotation or hiding its attribution/reference.
        return widthDp >= 280 && heightDp >= 220 && fontScale <= 1.15f;
    }
}
