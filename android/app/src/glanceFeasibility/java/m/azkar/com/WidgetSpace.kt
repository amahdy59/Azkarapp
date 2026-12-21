package m.azkar.com

import android.content.Context
import android.os.Build
import android.text.StaticLayout
import android.text.TextPaint
import android.graphics.Typeface
import android.util.TypedValue
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme

/** Reserve room for Arabic font padding. Dimensions are launcher dp, never grid cells. */
internal class WidgetSpace(size: DpSize, scale: Float) {
    val width = size.width.value
    val height = size.height.value
    val enlarged = scale > 1f
    val wide = width >= WidgetDimensions.fullWidth.value
    val inset = if (wide) WidgetDimensions.horizontalInset else WidgetDimensions.pillInset
    val short = height < 96f * scale.coerceAtLeast(1f)
    val summaryOnly = !wide || height < 270f || enlarged
    val headingFits = wide && height >= 112f * scale.coerceAtLeast(1f)
    val timeFitsInStack = height >= 142f * scale.coerceAtLeast(1f)
    val showReadingTitle = height >= 88f * scale.coerceAtLeast(1f)
    val compactPadding = if (short && enlarged) 2.dp else WidgetDimensions.denseInset
}

/** Preserve the full localized description on the parent even for abbreviated visible durations. */
@Composable
internal fun PrayerEssentials(context: Context, theme: WidgetTheme, state: PrayerDisplayState,
    remaining: String, mirrored: Boolean, space: WidgetSpace, emphasizeDuration: Boolean = false) {
    val metrics = context.resources.displayMetrics
    val paint = TextPaint(TextPaint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.DEFAULT_BOLD
        textLocale = context.resources.configuration.locales[0]
    }
    val available = (space.width - 2 * space.inset.value - 6) * metrics.density
    val label = state.next.label
    val language = context.resources.configuration.locales[0].language
    val brief = context.getString(R.string.glance_brief_minutes, WidgetNumerals.text(state.minutes.toString(), language))
    val horizontal = space.short && (space.wide || (space.enlarged && space.height < 100f))
    val heightBudget = (space.height - 2 * space.compactPadding.value - 4) * metrics.density
    fun lineHeight(text: String): Int =
        StaticLayout.Builder.obtain(text, 0, text.length, paint, available.toInt().coerceAtLeast(1))
            .apply { if (Build.VERSION.SDK_INT >= 28) setUseLineSpacingFromFallbacks(true) }
            .build().height
    fun fits(value: String, sp: Int): Boolean {
        paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, sp.toFloat(), metrics)
        val width = if (horizontal) paint.measureText(label) + paint.measureText(value) + 8 * metrics.density
            else maxOf(paint.measureText(label), paint.measureText(value))
        if (width > available) return false
        val titleHeight = lineHeight(label)
        val durationHeight = lineHeight(value)
        return (if (horizontal) maxOf(titleHeight, durationHeight) else titleHeight + durationHeight) <= heightBudget
    }
    val duration = if (fits(remaining, 18)) remaining else brief
    val maxType = if (space.wide) 26 else 24
    val type = (maxType downTo 16).firstOrNull { fits(duration, it) }
        ?: (24 downTo 14).firstOrNull { fits(brief, it) } ?: 14
    val visibleDuration = if (fits(duration, type)) duration else brief
    val nameStyle = TextStyle(color = theme.color(context, theme.goldText), fontSize = (if (emphasizeDuration) type.coerceAtMost(20) else type).sp, fontWeight = FontWeight.Bold)
    val timeStyle = TextStyle(color = theme.color(context, theme.text), fontSize = type.sp, fontWeight = FontWeight.Bold)
    if (horizontal && !fits(visibleDuration, type)) {
        Text("$label\n$brief", style = timeStyle, maxLines = 2)
    } else if (horizontal) DirectionalPair(mirrored, {
        Text(label, style = nameStyle, maxLines = 1)
    }, {
        Text(visibleDuration, style = timeStyle, maxLines = 1)
    }) else {
        Text(label, style = nameStyle, maxLines = 1)
        Text(visibleDuration, style = timeStyle, maxLines = 1)
        if (space.headingFits || space.timeFitsInStack) {
            paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, type.toFloat(), metrics)
            val primaryHeight = lineHeight(label) + lineHeight(visibleDuration)
            paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, WidgetDimensions.small.value, metrics)
            if (paint.measureText(state.next.time) <= available && primaryHeight + lineHeight(state.next.time) <= heightBudget) {
                Text(state.next.time, style = TextStyle(color = theme.color(context, theme.muted),
                    fontSize = WidgetDimensions.small), maxLines = 1)
            }
        }
    }
}
