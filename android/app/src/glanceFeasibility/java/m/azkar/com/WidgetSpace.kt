package m.azkar.com

import android.content.Context
import android.os.Build
import android.text.StaticLayout
import android.util.TypedValue
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.text.FontWeight
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography

/** Reserve room for IBM Plex Sans Arabic diacritic height. Dimensions are launcher dp. */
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
    val contentWidth = WidgetDimensions.contentWidth(size.width, inset)
}

/** Preserve the full localized description on the parent even for abbreviated visible durations. */
@Composable
internal fun PrayerEssentials(
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState,
    remaining: String,
    mirrored: Boolean,
    space: WidgetSpace,
    emphasizeDuration: Boolean = false,
) {
    val metrics = context.resources.displayMetrics
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val paint = WidgetTypography.textPaint(context, FontWeight.Bold)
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

    fun effectiveSp(baseSp: Int): Float = WidgetTypography.sp(baseSp.toFloat(), textSizePref, osScale)

    fun fits(value: String, baseSp: Int): Boolean {
        paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, effectiveSp(baseSp), metrics)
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
        ?: (24 downTo 13).firstOrNull { fits(brief, it) } ?: 13
    val visibleDuration = if (fits(duration, type)) duration else brief
    val labelBase = (if (emphasizeDuration) type.coerceAtMost(20) else type).toFloat()
    val timeBase = type.toFloat()

    if (horizontal && !fits(visibleDuration, type)) {
        GlanceIbmText(context, "$label\n$brief", theme.text, timeBase, FontWeight.Bold, maxLines = 2)
    } else if (horizontal) {
        DirectionalPair(mirrored, {
            GlanceIbmText(context, label, theme.goldText, labelBase, FontWeight.Bold)
        }, {
            GlanceIbmText(context, visibleDuration, theme.text, timeBase, FontWeight.Bold)
        })
    } else {
        GlanceIbmText(context, label, theme.goldText, labelBase, FontWeight.Bold)
        GlanceIbmText(context, visibleDuration, theme.text, timeBase, FontWeight.Bold)
        if (space.headingFits || space.timeFitsInStack) {
            paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, effectiveSp(type), metrics)
            val primaryHeight = lineHeight(label) + lineHeight(visibleDuration)
            val captionEffective = WidgetTypography.sp(WidgetTypography.CAPTION_SP, textSizePref, osScale)
            paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, captionEffective, metrics)
            if (paint.measureText(state.next.time) <= available && primaryHeight + lineHeight(state.next.time) <= heightBudget) {
                GlanceIbmText(context, state.next.time, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
            }
        }
    }
}
