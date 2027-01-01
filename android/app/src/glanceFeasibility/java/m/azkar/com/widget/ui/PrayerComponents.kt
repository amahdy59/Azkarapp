package m.azkar.com.widget.ui

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.util.TypedValue
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.glance.ColorFilter
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.Action
import androidx.glance.action.clickable
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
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
import androidx.glance.text.TextAlign
import m.azkar.com.GlanceConfigurationActivity
import m.azkar.com.R
import m.azkar.com.widget.domain.MorningPeriod
import m.azkar.com.widget.domain.PrayerUrgency
import kotlin.math.roundToInt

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

fun localizedDigits(value: String, language: String): String =
    if (language == "ar") value.map { ch -> if (ch in '0'..'9') ('٠' + (ch - '0')) else ch }.joinToString("")
    else value

fun settingsAction(context: Context, widgetId: Int): Action =
    actionStartActivity(
        Intent(context, GlanceConfigurationActivity::class.java)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP),
    )

/** Subtle quick-settings icon shown only on live placed medium/large widgets when enabled. */
@Composable
fun QuickSettingsButton(context: Context, theme: WidgetTheme, widgetId: Int, show: Boolean) {
    if (!show || widgetId <= 0) return
    val label = context.getString(R.string.glance_widget_settings)
    Box(
        modifier = GlanceModifier
            .width(WidgetDimensions.tapTarget)
            .height(WidgetDimensions.tapTarget)
            .semantics { contentDescription = label }
            .clickable(settingsAction(context, widgetId)),
        contentAlignment = Alignment.Center,
    ) {
        Image(
            provider = ImageProvider(R.drawable.glance_ic_settings),
            contentDescription = null,
            modifier = GlanceModifier.width(18.dp).height(18.dp),
            colorFilter = ColorFilter.tint(theme.color(context, theme.muted)),
        )
    }
}

@Composable
fun CountdownHeader(
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState,
    remaining: String,
    mirrored: Boolean,
    dense: Boolean = false,
    showStatus: Boolean = true,
    widgetId: Int = 0,
    showSettingsButton: Boolean = false,
) {
    val status = urgencyLabel(context, state.urgency)
    val current = when (state.morning) {
        MorningPeriod.AFTER_SUNRISE -> context.getString(R.string.widget_figma_between)
        MorningPeriod.DUHA -> context.getString(R.string.widget_figma_duha_window)
        MorningPeriod.NONE -> state.previous?.let { context.getString(R.string.widget_figma_now, it.label) }
            ?: context.getString(R.string.widget_figma_between)
    }
    val next = if (state.tomorrow) context.getString(R.string.widget_tomorrow, state.next.label) else state.next.label
    Column(GlanceModifier.fillMaxWidth(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
        if (showStatus) {
            DirectionalPair(mirrored, {
                Column(
                    GlanceModifier.background(theme.color(context, theme.raised))
                        .cornerRadius(WidgetDimensions.pillRadius)
                        .padding(
                            horizontal = WidgetDimensions.pillInset,
                            vertical = if (dense) WidgetDimensions.densePillInset else WidgetDimensions.pillVerticalInset,
                        ),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    GlanceIbmText(context, current, theme.goldText, WidgetTypography.BODY_SP, FontWeight.Bold)
                }
            }, {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    GlanceIbmText(context, status, theme.urgency(state.urgency), WidgetTypography.BODY_SP, FontWeight.Bold)
                    QuickSettingsButton(context, theme, widgetId, showSettingsButton)
                }
            })
            Spacer(GlanceModifier.height(if (dense) WidgetDimensions.denseGap else WidgetDimensions.headerGap))
        }
        if (!showStatus && showSettingsButton && widgetId > 0) {
            DirectionalPair(mirrored, {
                GlanceIbmText(
                    context,
                    context.getString(R.string.glance_feasibility_next, next),
                    theme.text,
                    if (dense) WidgetTypography.TITLE_SP else WidgetTypography.METRIC_SP,
                    FontWeight.Bold,
                )
            }, {
                QuickSettingsButton(context, theme, widgetId, true)
            })
        } else {
            GlanceIbmText(
                context,
                context.getString(R.string.glance_feasibility_next, next),
                theme.text,
                if (dense) WidgetTypography.TITLE_SP else WidgetTypography.METRIC_SP,
                FontWeight.Bold,
            )
        }
        DirectionalPair(mirrored, {
            GlanceIbmText(context, state.next.time, theme.muted, WidgetTypography.BODY_SP, FontWeight.Medium)
        }, {
            GlanceIbmText(
                context,
                remaining,
                theme.text,
                if (dense) WidgetTypography.METRIC_SP else WidgetTypography.HERO_SP,
                FontWeight.Bold,
            )
        })
    }
}

@Composable
fun PrayerChip(
    context: Context,
    theme: WidgetTheme,
    prayer: PrayerDisplayPoint,
    selected: Boolean,
    current: Boolean,
    action: Action,
    modifier: GlanceModifier,
    labelSize: Float,
    timeSize: Float,
    dense: Boolean,
    showIcon: Boolean = true,
) {
    val base = modifier.padding(vertical = 2.dp)
        .semantics {
            val label = context.getString(R.string.glance_feasibility_prayer, prayer.label, prayer.time)
            contentDescription = when {
                selected -> context.getString(R.string.glance_prayer_chip_next, label)
                current -> context.getString(R.string.glance_prayer_chip_current, label)
                else -> label
            }
        }
        .clickable(action)
    val chipModifier = if (selected) base.background(ImageProvider(roundedFill(context, theme.selected, 64, 80, 14f))) else base
    val ink = if (selected) theme.selectedText else theme.text
    Column(chipModifier, horizontalAlignment = Alignment.CenterHorizontally, verticalAlignment = Alignment.CenterVertically) {
        if (showIcon) PrayerIcon(context, theme, prayer.id, selected, if (dense) 14 else 18)
        GlanceIbmText(
            context,
            prayer.label,
            ink,
            labelSize,
            if (selected || current) FontWeight.Bold else FontWeight.Medium,
            align = TextAlign.Center,
        )
        GlanceIbmText(context, prayer.time, ink, timeSize, FontWeight.Bold, align = TextAlign.Center)
        if (current && !selected) {
            Spacer(GlanceModifier.height(3.dp))
            Spacer(
                GlanceModifier.width(WidgetDimensions.markerWidth).height(WidgetDimensions.markerHeight)
                    .background(ImageProvider(roundedFill(context, theme.goldText, 26, 3, 1.5f))),
            )
        }
    }
}

private fun roundedFill(context: Context, colorResource: Int, widthDp: Int, heightDp: Int, radiusDp: Float): Bitmap {
    val density = context.resources.displayMetrics.density
    val width = (widthDp * density).toInt().coerceAtLeast(1)
    val height = (heightDp * density).toInt().coerceAtLeast(1)
    return Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).also { bitmap ->
        Canvas(bitmap).drawRoundRect(
            RectF(0f, 0f, width.toFloat(), height.toFloat()),
            radiusDp * density,
            radiusDp * density,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = context.getColor(colorResource) },
        )
    }
}

internal fun timetableLabelSize(fits: (Int) -> Boolean): Int =
    (16 downTo 13).firstOrNull(fits) ?: 13

/** Show all 5 prayers when readable in IBM Plex Sans Arabic, stepping down cleanly as scale/width requires. */
internal fun visibleTimetablePrayers(
    prayers: List<PrayerDisplayPoint>,
    nextId: String,
    widthDp: Float,
    fontScale: Float,
    limit: Int = prayers.size,
): List<PrayerDisplayPoint> {
    if (prayers.size <= 1) return prayers
    val count = when {
        widthDp >= 290f && fontScale <= 1.25f -> prayers.size
        widthDp >= 290f -> minOf(3, prayers.size)
        else -> minOf(2, prayers.size)
    }.coerceAtMost(limit)
    val next = prayers.indexOfFirst { it.id == nextId }.coerceAtLeast(0)
    val start = (next - if (count > 1) 1 else 0).coerceIn(0, prayers.size - count)
    return prayers.subList(start, start + count)
}

@Composable
fun PrayerStrip(
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState,
    mirrored: Boolean,
    action: (String) -> Action,
    cardWidth: Dp,
    dense: Boolean = false,
    showIcons: Boolean = true,
) {
    val metrics = context.resources.displayMetrics
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val paint = WidgetTypography.textPaint(context, FontWeight.Bold)
    val day = state.day.prayers.map { if (it.id == state.next.id) state.next else it }
    if (day.isEmpty()) return
    val available = cardWidth.value - 2 * WidgetDimensions.horizontalInset.value
    val minEffectiveSp = WidgetTypography.sp(WidgetTypography.CAPTION_SP, textSizePref, osScale)
    paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, minEffectiveSp, metrics)
    val widest = day.maxOf { maxOf(paint.measureText(it.label), paint.measureText(it.time)) }
    val limit = (available / (widest / metrics.density + 4)).toInt().coerceAtLeast(1)
    val visible = visibleTimetablePrayers(day, state.next.id, cardWidth.value, osScale * WidgetTypography.multiplier(textSizePref, osScale), limit)
    val prayers = if (mirrored) visible.reversed() else visible
    val labelBudget = (available / prayers.size - 4) * metrics.density
    val maxStripSp = if (dense && osScale * WidgetTypography.multiplier(textSizePref, osScale) > 1.1f) 14 else 16
    val labelBase = (maxStripSp downTo 13).firstOrNull { size ->
        val effective = WidgetTypography.sp(size.toFloat(), textSizePref, osScale)
        paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, effective, metrics)
        prayers.all { paint.measureText(it.label) <= labelBudget }
    }?.toFloat() ?: 13f
    val timeBase = (minOf(maxStripSp, if (dense) 14 else 15) downTo 13).firstOrNull { size ->
        val effective = WidgetTypography.sp(size.toFloat(), textSizePref, osScale)
        paint.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, effective, metrics)
        prayers.all { paint.measureText(it.time) <= labelBudget }
    }?.toFloat() ?: 13f
    Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        for (prayer in prayers) {
            PrayerChip(
                context,
                theme,
                prayer,
                prayer.id == state.next.id,
                prayer.id == state.previous?.id,
                action(prayer.id),
                GlanceModifier.defaultWeight(),
                labelBase,
                timeBase,
                dense,
                showIcon = showIcons,
            )
        }
    }
}

@Composable
fun MorningRow(context: Context, theme: WidgetTheme, day: PrayerDisplayDay, mirrored: Boolean) {
    Column(
        GlanceModifier.fillMaxWidth().background(theme.color(context, theme.raised))
            .cornerRadius(WidgetDimensions.chipRadius).padding(WidgetDimensions.pillInset),
    ) {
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
        if (mirrored) {
            GlanceIbmText(context, time, theme.text, WidgetTypography.BODY_SP, FontWeight.Bold)
            Spacer(GlanceModifier.width(WidgetDimensions.headerGap))
            GlanceIbmText(context, context.getString(label), theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
        } else {
            GlanceIbmText(context, context.getString(label), theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
            Spacer(GlanceModifier.width(WidgetDimensions.headerGap))
            GlanceIbmText(context, time, theme.text, WidgetTypography.BODY_SP, FontWeight.Bold)
        }
    }
}

@Composable
fun WidgetFooter(
    context: Context,
    theme: WidgetTheme,
    location: String,
    date: String,
    mirrored: Boolean,
    contentWidth: Dp,
) {
    val columnWidth = (contentWidth - WidgetDimensions.denseGap) / 2
    DirectionalPair(mirrored, {
        GlanceIbmText(context, location, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium,
            maxLines = 2, maxWidth = columnWidth)
    }, {
        GlanceIbmText(context, date, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium,
            maxLines = 2, maxWidth = columnWidth)
    })
}

@Composable
fun IntervalTrack(
    context: Context,
    theme: WidgetTheme,
    progress: Float,
    urgency: PrayerUrgency,
    rtl: Boolean,
    cardWidth: Dp = LocalSize.current.width,
    dense: Boolean = false,
    inset: Dp = WidgetDimensions.horizontalInset,
) {
    val widthDp = WidgetDimensions.contentWidth(cardWidth, inset).value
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
    val percent = (value * 100f).roundToInt().coerceIn(0, 100)
    val language = context.resources.configuration.locales[0].language
    val progressLabel = context.getString(R.string.glance_interval_progress, localizedDigits(percent.toString(), language))
    Image(
        ImageProvider(bitmap),
        contentDescription = progressLabel,
        modifier = GlanceModifier.fillMaxWidth().height(trackHeight),
        contentScale = ContentScale.FillBounds,
    )
}
