package m.azkar.com.widget.ui

/** Card layouts: compact pill, 4x2 overview with strip, and 4x3+ expanded with Sunrise/Duha. */
enum class PrayerCardLayout {
    COMPACT, OVERVIEW, EXPANDED;

    companion object {
        fun select(width: Float, height: Float, fontScale: Float): PrayerCardLayout = when {
            width < WidgetDimensions.fullWidth.value || height < 156f -> COMPACT
            height >= WidgetDimensions.expandedHeight.value && fontScale <= 1.15f -> EXPANDED
            height >= 240f && fontScale <= 1.60f -> OVERVIEW
            fontScale > 1.25f -> COMPACT
            else -> OVERVIEW
        }
    }
}
