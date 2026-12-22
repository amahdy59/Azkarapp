package m.azkar.com.widget.ui

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.util.TypedValue
import androidx.compose.ui.unit.sp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.Dp
import androidx.compose.runtime.Composable
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.Action
import androidx.glance.action.clickable
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.ContentScale
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextAlign
import androidx.glance.text.TextStyle
import m.azkar.com.R
import m.azkar.com.widget.domain.MorningPeriod
import m.azkar.com.widget.domain.PrayerUrgency

/** Mirrors logical start/end when the widget language differs from the host direction. */
@Composable
fun DirectionalPair(mirrored: Boolean, start: @Composable () -> Unit, end: @Composable () -> Unit) {
    Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        if (mirrored) end() else start()
        Spacer(GlanceModifier.defaultWeight())
        if (mirrored) start() else end()
    }
}

fun urgencyLabel(context: Context, urgency: PrayerUrgency): String =
    context.getString(when (urgency) {
        PrayerUrgency.UPCOMING -> R.string.widget_figma_upcoming
        PrayerUrgency.GET_READY -> R.string.widget_figma_get_ready
        PrayerUrgency.STARTING_SOON -> R.string.widget_figma_starting_soon
    })

@Composable
fun CountdownHeader(context: Context, theme: WidgetTheme, state: PrayerDisplayState, remaining: String, mirrored: Boolean,
    dense: Boolean = false, showStatus: Boolean = true) {
    val status = urgencyLabel(context, state.urgency)
    val current = when (state.morning) {
        MorningPeriod.AFTER_SUNRISE -> context.getString(R.string.widget_figma_between)
        MorningPeriod.DUHA -> context.getString(R.string.widget_figma_duha_window)
        MorningPeriod.NONE -> state.previous?.let { context.getString(R.string.widget_figma_now, it.label) }
            ?: context.getString(R.string.widget_figma_between)
    }
    val next = if (state.tomorrow) context.getString(R.string.widget_tomorrow, state.next.label) else state.next.label
    Column(GlanceModifier.fillMaxWidth(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
        if (showStatus) DirectionalPair(mirrored, {
            Column(GlanceModifier.background(theme.color(context, theme.raised)).cornerRadius(WidgetDimensions.pillRadius)
                .padding(horizontal = WidgetDimensions.pillInset, vertical = if (dense) WidgetDimensions.densePillInset else WidgetDimensions.markerHeight),
                horizontalAlignment = Alignment.CenterHorizontally) {
                Text(current, style = TextStyle(color = theme.color(context, theme.goldText),
                    fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
            }
        }, {
            Text(status, style = TextStyle(color = theme.color(context, theme.urgency(state.urgency)),
                fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
        })
        if (showStatus) Spacer(GlanceModifier.height(if (dense) WidgetDimensions.denseGap else WidgetDimensions.headerGap))
        Text(context.getString(R.string.glance_feasibility_next, next), style = TextStyle(
            color = theme.color(context, theme.text), fontSize = if (dense) WidgetDimensions.denseHero else WidgetDimensions.hero,
            fontWeight = FontWeight.Bold), maxLines = 1)
        DirectionalPair(mirrored, {
            Text(state.next.time, style = TextStyle(color = theme.color(context, theme.muted),
                fontSize = WidgetDimensions.time), maxLines = 1)
        }, {
            Text(remaining, style = TextStyle(color = theme.color(context, theme.text), fontSize = if (dense) WidgetDimensions.denseCountdown else WidgetDimensions.countdown,
                fontWeight = FontWeight.Bold), maxLines = 1)
        })
    }
}

@Composable
fun PrayerChip(context: Context, theme: WidgetTheme, prayer: PrayerDisplayPoint, selected: Boolean, current: Boolean, action: Action, modifier: GlanceModifier,
    labelSize: Int, timeSize: Int, dense: Boolean) {
    val base = modifier.padding(vertical = if (selected) 1.dp else WidgetDimensions.denseGap)
        .semantics {
            val label = context.getString(R.string.glance_feasibility_prayer, prayer.label, prayer.time)
            contentDescription = when {
                selected -> context.getString(R.string.glance_prayer_chip_next, label)
                current -> context.getString(R.string.glance_prayer_chip_current, label)
                else -> label
            }
        }
        .clickable(action)
    val modifier = if (selected) base.background(ImageProvider(roundedFill(context, theme.selected, 64, 80, 12f))) else base
    val ink = theme.color(context, if (selected) theme.selectedText else theme.text)
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalAlignment = Alignment.CenterVertically) {
        PrayerIcon(context, theme, prayer.id, selected, if (dense) 14 else 18)
        Text(prayer.label, style = TextStyle(color = ink, fontSize = labelSize.sp,
            fontWeight = if (selected || current) FontWeight.Bold else FontWeight.Normal, textAlign = TextAlign.Center), maxLines = 1)
        Text(prayer.time, style = TextStyle(color = ink, fontSize = timeSize.sp,
            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center), maxLines = 1)
        if (current && !selected) {
            Spacer(GlanceModifier.height(5.dp))
            Spacer(GlanceModifier.width(WidgetDimensions.markerWidth).height(WidgetDimensions.markerHeight)
                .background(ImageProvider(roundedFill(context, theme.goldText, 26, 3, 1.5f))))
        }
    }
}

private fun roundedFill(context: Context, colorResource: Int, widthDp: Int, heightDp: Int, radiusDp: Float): Bitmap {
    val density = context.resources.displayMetrics.density
    val width = (widthDp * density).toInt().coerceAtLeast(1)
    val height = (heightDp * density).toInt().coerceAtLeast(1)
    return Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).also { bitmap ->
        Canvas(bitmap).drawRoundRect(RectF(0f, 0f, width.toFloat(), height.toFloat()),
            radiusDp * density, radiusDp * density,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = context.getColor(colorResource) })
    }
}

internal fun timetableLabelSize(fits: (Int) -> Boolean): Int =
    (20 downTo 18).firstOrNull(fits) ?: 18

/** Preserve a useful text floor by showing nearby prayers before compressing all five. */
internal fun visibleTimetablePrayers(
    prayers: List<PrayerDisplayPoint>, nextId: String, widthDp: Float, fontScale: Float, limit: Int = prayers.size,
): List<PrayerDisplayPoint> {
    if (prayers.size <= 1) return prayers
    val count = when {
        widthDp >= 520f * fontScale -> prayers.size
        widthDp >= 300f * fontScale -> minOf(3, prayers.size)
        else -> minOf(2, prayers.size)
    }.coerceAtMost(limit)
    val next = prayers.indexOfFirst { it.id == nextId }.coerceAtLeast(0)
    val start = (next - if (count > 1) 1 else 0).coerceIn(0, prayers.size - count)
    return prayers.subList(start, start + count)
}

@Composable
fun PrayerStrip(context: Context, theme: WidgetTheme, state: PrayerDisplayState, mirrored: Boolean, action: (String) -> Action,
    cardWidth: Dp, dense: Boolean = false) {
    val metrics = context.resources.displayMetrics
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { typeface = Typeface.DEFAULT_BOLD }
    val day = state.day.prayers.map { if (it.id == state.next.id) state.next else it }
    if (day.isEmpty()) return
    val available = cardWidth.value - 2 * WidgetDimensions.horizontalInset.value
    paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 18f, metrics)
    val widest = day.maxOf { maxOf(paint.measureText(it.label), paint.measureText(it.time)) }
    val limit = (available / (widest / metrics.density + 6)).toInt().coerceAtLeast(1)
    val visible = visibleTimetablePrayers(day, state.next.id, cardWidth.value,
        context.resources.configuration.fontScale, limit)
    val prayers = if (mirrored) visible.reversed() else visible
    val labelBudget = (available / prayers.size - 4) * metrics.density
    val labelSize = timetableLabelSize { size ->
        paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, size.toFloat(), metrics)
        prayers.all { paint.measureText(it.label) <= labelBudget }
    }
    val timeSize = timetableLabelSize { size ->
        paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, size.toFloat(), metrics)
        prayers.all { paint.measureText(it.time) <= labelBudget }
    }
    Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        for (prayer in prayers) PrayerChip(context, theme, prayer, prayer.id == state.next.id,
            prayer.id == state.previous?.id, action(prayer.id), GlanceModifier.defaultWeight(), labelSize, timeSize, dense)
    }
}

@Composable
fun MorningRow(context: Context, theme: WidgetTheme, day: PrayerDisplayDay, mirrored: Boolean) {
    Column(GlanceModifier.fillMaxWidth().background(theme.color(context, theme.raised))
        .cornerRadius(WidgetDimensions.chipRadius).padding(WidgetDimensions.pillInset)) {
        DirectionalPair(mirrored, {
            day.sunriseTime?.let { MorningTime(context, theme, R.string.glance_shorouk, it, mirrored) }
        }, {
            day.duhaTime?.let { MorningTime(context, theme, R.string.glance_duha_from, it, mirrored) }
        })
    }
}

@Composable
private fun MorningTime(context: Context, theme: WidgetTheme, label: Int, time: String, mirrored: Boolean) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        val labelStyle = TextStyle(color = theme.color(context, theme.muted), fontSize = WidgetDimensions.small)
        val timeStyle = TextStyle(color = theme.color(context, theme.text), fontSize = WidgetDimensions.small, fontWeight = FontWeight.Bold)
        if (mirrored) {
            Text(time, style = timeStyle, maxLines = 1)
            Spacer(GlanceModifier.width(WidgetDimensions.headerGap))
            Text(context.getString(label), style = labelStyle, maxLines = 1)
        } else {
            Text(context.getString(label), style = labelStyle, maxLines = 1)
            Spacer(GlanceModifier.width(WidgetDimensions.headerGap))
            Text(time, style = timeStyle, maxLines = 1)
        }
    }
}

@Composable
fun WidgetFooter(context: Context, theme: WidgetTheme, location: String, date: String, mirrored: Boolean) {
    val style = TextStyle(color = theme.color(context, theme.muted), fontSize = WidgetDimensions.small)
    DirectionalPair(mirrored, { Text(location, style = style, maxLines = 1) }, { Text(date, style = style, maxLines = 1) })
}

@Composable
fun IntervalTrack(context: Context, theme: WidgetTheme, progress: Float, urgency: PrayerUrgency, rtl: Boolean,
    cardWidth: Dp = LocalSize.current.width, dense: Boolean = false) {
    val widthDp = (cardWidth.value - 2 * WidgetDimensions.horizontalInset.value).coerceAtLeast(1f)
    val trackHeight = if (dense) WidgetDimensions.denseTrack else WidgetDimensions.trackHeight
    val (width, height) = WidgetDimensions.graphicSize(widthDp, trackHeight.value, context.resources.displayMetrics.density)
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    val y = height / 2f
    val radius = height / 2.5f
    val bar = height / 5f
    paint.color = context.getColor(theme.track)
    canvas.drawRoundRect(0f, y - bar, width.toFloat(), y + bar, bar, bar, paint)
    val value = progress.coerceIn(0f, 1f)
    val x = (if (rtl) 1f - value else value) * (width - 2 * radius) + radius
    paint.color = context.getColor(theme.urgency(urgency))
    canvas.drawRoundRect(if (rtl) x else 0f, y - bar, if (rtl) width.toFloat() else x, y + bar, bar, bar, paint)
    canvas.drawCircle(x, y, radius, paint)
    paint.color = context.getColor(theme.surface)
    canvas.drawCircle(x, y, radius / 3f, paint)
    val percent = kotlin.math.round(value * 100f).toInt().coerceIn(0, 100)
    val language = context.resources.configuration.locales[0].language
    val formattedPercent = percent.toString().let { digits ->
        if (language == "ar") digits.map { ch -> if (ch in '0'..'9') ('٠' + (ch - '0')) else ch }.joinToString("")
        else digits
    }
    val progressLabel = context.getString(R.string.glance_interval_progress, formattedPercent)
    Image(ImageProvider(bitmap), contentDescription = progressLabel,
        modifier = GlanceModifier.fillMaxWidth().height(trackHeight), contentScale = ContentScale.FillBounds)
}
