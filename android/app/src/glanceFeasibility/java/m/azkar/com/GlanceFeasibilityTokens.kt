package m.azkar.com

import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Preview design tokens, grouped here for comparison with the approved Figma sizes. */
internal object FeasibilityDimensions {
    val inset = 12.dp
    val gap = 4.dp
    val footerGap = 16.dp
    val cardRadius = 20.dp
    val cellRadius = 10.dp
    val cellHeight = 60.dp
    val iconSize = 16.dp
    val trackHeight = 14.dp
    private const val graphicScale = 2f
    private const val maxGraphicWidthPx = 2048
    private const val maxGraphicHeightPx = 96

    fun graphicSize(widthDp: Float, heightDp: Float, density: Float): Pair<Int, Int> =
        (widthDp * density * graphicScale).toInt().coerceIn(1, maxGraphicWidthPx) to
            (heightDp * density * graphicScale).toInt().coerceIn(1, maxGraphicHeightPx)
    val small = 13.sp
    val label = 15.sp
    val hero = 21.sp
    val countdown = 23.sp
    val fullWidth = 300.dp
    val fullHeight = 150.dp
    val expandedHeight = 252.dp
    val sizes = setOf(
        DpSize(168.dp, 84.dp), DpSize(344.dp, 168.dp), DpSize(344.dp, 252.dp)
    )
}