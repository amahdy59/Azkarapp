package m.azkar.com.widget.ui

/** The two designed cards and the fallback for constrained or enlarged-text hosts. */
enum class PrayerCardLayout {
    COMPACT, OVERVIEW, EXPANDED;

    companion object {
        fun select(width: Float, height: Float, fontScale: Float): PrayerCardLayout = when {
            width < WidgetDimensions.fullWidth.value || height < WidgetDimensions.fullHeight.value || fontScale > 1f -> COMPACT
            height >= WidgetDimensions.expandedHeight.value -> EXPANDED
            else -> OVERVIEW
        }
    }
}
