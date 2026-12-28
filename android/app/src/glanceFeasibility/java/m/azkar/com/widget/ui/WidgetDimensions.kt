package m.azkar.com.widget.ui

import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Unified spacing, corner, and breakpoint dimensions shared across all six Glance widgets. */
object WidgetDimensions {
    fun useTextOnlyCompactLayout(fontScale: Float): Boolean = fontScale >= 1.5f

    val horizontalInset = 16.dp
    val verticalInset = 14.dp
    val denseInset = 10.dp
    val cardRadius = 24.dp
    val chipRadius = 14.dp
    val pillRadius = 10.dp
    val pillInset = 12.dp
    val pillVerticalInset = 4.dp
    val headerGap = 8.dp
    /** Extra breathing room before a progress indicator. */
    val progressGap = 10.dp
    val sectionGap = 10.dp
    val denseGap = 4.dp
    val densePillInset = 2.dp
    val trackHeight = 12.dp
    val denseTrack = 8.dp
    val trackCornerRadius = 4.dp
    val markerWidth = 26.dp
    val markerHeight = 3.dp
    val tapTarget = 44.dp

    // Baseline sp wrappers mapped directly to WidgetTypography tokens.
    val small = WidgetTypography.CAPTION_SP.sp
    val label = WidgetTypography.BODY_SP.sp
    val time = WidgetTypography.TITLE_SP.sp
    val hero = WidgetTypography.METRIC_SP.sp
    val countdown = WidgetTypography.HERO_SP.sp

    val fullWidth = 300.dp
    val fullHeight = 132.dp
    val expandedHeight = 252.dp
    val compactSize = DpSize(168.dp, 84.dp)
    val overviewSize = DpSize(344.dp, 168.dp)
    val overviewBreakpoint = DpSize(344.dp, fullHeight)
    val expandedSize = DpSize(344.dp, expandedHeight)
    val adhkarTileHeight = 76.dp
    val adhkarCompactTileHeight = 56.dp

    fun contentWidth(width: Dp, inset: Dp): Dp =
        (width.value - (inset.value * 2f)).coerceAtLeast(1f).dp

    fun graphicSize(widthDp: Float, heightDp: Float, density: Float): Pair<Int, Int> =
        (widthDp * density * 2).toInt().coerceIn(1, 2048) to
            (heightDp * density * 2).toInt().coerceIn(1, 96)
}
