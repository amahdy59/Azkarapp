package m.azkar.com;

/** Launcher cells vary by host. Select using actual dp and effective text space. */
final class WidgetPrayerLayout {
    enum Size { COMPACT, FOCUS, STRIP, OVERVIEW, EXPANDED }
    private WidgetPrayerLayout() {}

    static Size select(int width, int height, float scale) {
        return select(width, height, scale, false);
    }

    static Size select(int width, int height, float scale, boolean rail) {
        float safeScale = scale <= 1.55f ? 1f : scale;
        float w = width / safeScale, h = height / safeScale;
        if (w >= 290 && h >= 275) return Size.EXPANDED;
        if (w >= 230 && h >= 175) return Size.OVERVIEW;
        if (rail && w >= 220 && h < 175) return Size.STRIP;
        if (w >= 250 && h >= 64 && h < 140) return Size.STRIP;
        if (w >= 140 && h >= 140) return Size.FOCUS;
        return Size.COMPACT;
    }

    static boolean artwork(Size size, int width, int height, float scale, boolean enabled) {
        return enabled && scale <= 1.3f && width >= 260 && height >= 200
                && (size == Size.FOCUS || size == Size.OVERVIEW);
    }
}
