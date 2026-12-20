package m.azkar.com.widget.ui

import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Shared dimensions for the Figma widget family. */
object WidgetDimensions {
    val horizontalInset = 16.dp
    val verticalInset = 12.dp
    val cardRadius = 22.dp
    val chipRadius = 12.dp
    val pillRadius = 13.dp
    val pillInset = 8.dp
    val pillHeight = 25.dp
    val headerGap = 6.dp
    val sectionGap = 6.dp
    val trackHeight = 14.dp
    val chipHeight = 52.dp
    val markerWidth = 26.dp
    val markerHeight = 3.dp
    val small = 13.sp
    val label = 14.sp
    val time = 15.sp
    val hero = 22.sp
    val countdown = 28.sp
    val fullWidth = 300.dp
    val fullHeight = 132.dp
    val expandedHeight = 252.dp
    val denseInset = 6.dp
    val denseGap = 3.dp
    val densePillInset = 1.dp
    val denseTrack = 8.dp
    val denseChip = 48.dp
    val denseHero = 18.sp
    val denseCountdown = 22.sp
    val compactSize = DpSize(168.dp, 84.dp)
    val overviewSize = DpSize(344.dp, 168.dp)
    val overviewBreakpoint = DpSize(344.dp, fullHeight)
    val expandedSize = DpSize(344.dp, expandedHeight)
    val ringDiameter = 106.dp
    val ringHeight = 168.dp
    val morningRingDiameter = 130.dp
    val adhkarTileHeight = 72.dp
    val adhkarCompactTileHeight = 52.dp
    val sizes = setOf(compactSize, overviewBreakpoint, expandedSize)

    fun graphicSize(widthDp: Float, heightDp: Float, density: Float): Pair<Int, Int> =
        (widthDp * density * 2).toInt().coerceIn(1, 2048) to
            (heightDp * density * 2).toInt().coerceIn(1, 96)
}
