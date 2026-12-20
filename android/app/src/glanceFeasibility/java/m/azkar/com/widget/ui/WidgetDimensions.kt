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
    val fullHeight = 150.dp
    val expandedHeight = 252.dp
    val sizes = setOf(DpSize(168.dp, 84.dp), DpSize(344.dp, 168.dp), DpSize(344.dp, 252.dp))

    fun graphicSize(widthDp: Float, heightDp: Float, density: Float): Pair<Int, Int> =
        (widthDp * density * 2).toInt().coerceIn(1, 2048) to
            (heightDp * density * 2).toInt().coerceIn(1, 96)
}
