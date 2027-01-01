package m.azkar.com

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.LocalSize
import androidx.glance.action.clickable
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import m.azkar.com.widget.ui.CountdownHeader
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.IntervalTrack
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.MorningRow
import m.azkar.com.widget.ui.PrayerCardLayout
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.PrayerIcon
import m.azkar.com.widget.ui.PrayerStrip
import m.azkar.com.widget.ui.QuickSettingsButton
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetFooter
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography
import m.azkar.com.widget.ui.urgencyLabel

/** Prayer Overview Card. The optional fixed size is used by picker and matrix specimens. */
@Composable
fun PrayerCard(
    context: Context,
    widgetId: Int,
    language: String,
    mode: String,
    state: PrayerDisplayState,
    now: Long,
    location: String,
    specimenSize: DpSize? = null,
    minimal: Boolean = false,
    showSettingsButton: Boolean = true,
) {
    val theme = WidgetTheme.forMode(mode, context)
    val hostRtl = context.applicationContext.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL
    val mirrored = (language == "ar") != hostRtl
    val size = specimenSize ?: LocalSize.current
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val effectiveScale = osScale * WidgetTypography.multiplier(textSizePref, osScale)
    val space = WidgetSpace(size, osScale)
    val layout = if (minimal) PrayerCardLayout.COMPACT else PrayerCardLayout.select(size.width.value, size.height.value, effectiveScale)
    val dense = layout == PrayerCardLayout.OVERVIEW && size.height < 210.dp
    val showGrid = layout == PrayerCardLayout.EXPANDED && size.height >= 360.dp &&
        size.width >= 340.dp && effectiveScale <= 1f
    val remaining = GlanceCountdown.remaining(context, state.next.at, now, language)
    val bounds = when {
        specimenSize != null && layout == PrayerCardLayout.EXPANDED -> GlanceModifier.width(size.width)
        specimenSize != null -> GlanceModifier.width(size.width).height(size.height)
        layout == PrayerCardLayout.EXPANDED -> GlanceModifier.fillMaxWidth()
        else -> GlanceModifier.fillMaxSize()
    }
    val canShowGear = showSettingsButton && widgetId > 0 && size.height >= 190.dp && size.width >= 260.dp

    fun action(id: String) = actionStartActivity(
        Intent(context, MainActivity::class.java)
            .setData(
                Uri.Builder().scheme("azkar-widget").authority("glance").appendPath(widgetId.toString())
                    .appendPath(id).build(),
            )
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("azkarRoute", if (WidgetPolicy.validRoute("#/prayer/$id")) "#/prayer/$id" else "#/home"),
    )

    val inset = if (layout == PrayerCardLayout.COMPACT) WidgetDimensions.denseInset else WidgetDimensions.horizontalInset
    val verticalInset = if (showGrid) WidgetDimensions.denseInset else if (space.short) space.compactPadding else if (dense) 8.dp else if (size.height >= WidgetDimensions.expandedHeight)
        WidgetDimensions.verticalInset else WidgetDimensions.denseInset
    val surface = bounds.appWidgetBackground().background(theme.color(context, theme.surface))
    val rounded = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S)
        surface.cornerRadius(android.R.dimen.system_app_widget_background_radius)
    else surface.cornerRadius(WidgetDimensions.cardRadius)

    Column(
        rounded
            .padding(horizontal = inset, vertical = verticalInset)
            .semantics {
                val nextLabel = if (state.tomorrow) context.getString(R.string.widget_tomorrow, state.next.label) else state.next.label
                contentDescription = context.getString(R.string.glance_feasibility_summary, nextLabel, state.next.time, remaining)
            }
            .clickable(action(state.next.id)),
        horizontalAlignment = if (layout == PrayerCardLayout.COMPACT && size.width < WidgetDimensions.fullWidth) Alignment.CenterHorizontally
            else if (mirrored) Alignment.End else Alignment.Start,
        verticalAlignment = if (minimal || space.enlarged || (layout == PrayerCardLayout.COMPACT && size.width < WidgetDimensions.fullWidth) ||
            (layout == PrayerCardLayout.EXPANDED && size.height < 320.dp) ||
            (dense && specimenSize == null)
        ) Alignment.CenterVertically else Alignment.Top,
    ) {
        if (layout == PrayerCardLayout.COMPACT) {
            if (minimal || space.short || space.enlarged) {
                PrayerEssentials(context, theme, state, remaining, mirrored, space)
                return@Column
            }
            if (size.width >= WidgetDimensions.fullWidth && size.height < 200.dp) {
                DirectionalPair(mirrored, {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PrayerIcon(context, theme, state.next.id)
                        Spacer(GlanceModifier.width(WidgetDimensions.denseGap))
                        GlanceIbmText(
                            context,
                            context.getString(R.string.glance_next_short, state.next.label),
                            theme.goldText,
                            WidgetTypography.BODY_SP,
                            FontWeight.Bold,
                        )
                    }
                }, {
                    QuickSettingsButton(context, theme, widgetId, canShowGear)
                })
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                GlanceIbmText(context, remaining, theme.text, WidgetTypography.TITLE_SP, FontWeight.Bold)
                if (size.height >= WidgetDimensions.fullHeight) {
                    GlanceIbmText(context, state.next.time, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
                }
                return@Column
            }
            if (size.width < WidgetDimensions.fullWidth && size.height >= 200.dp) {
                PrayerIcon(context, theme, state.next.id)
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                GlanceIbmText(context, state.next.label, theme.goldText, WidgetTypography.BODY_SP, FontWeight.Bold)
                Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
                GlanceIbmText(context, remaining, theme.text, WidgetTypography.HERO_SP, FontWeight.Bold)
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                GlanceIbmText(context, state.next.time, theme.muted, WidgetTypography.TITLE_SP, FontWeight.Medium)
                Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
                IntervalTrack(context, theme, state.progress, state.urgency, language == "ar", size.width, dense = true, inset = inset)
                return@Column
            }
            val constrained = size.width < WidgetDimensions.fullWidth || size.height < WidgetDimensions.fullHeight
            val title = if (constrained) state.next.label else context.getString(R.string.glance_feasibility_next, state.next.label)
            if (!constrained) {
                GlanceIbmText(context, urgencyLabel(context, state.urgency), theme.urgency(state.urgency), WidgetTypography.CAPTION_SP, FontWeight.Bold)
            }
            GlanceIbmText(context, title, theme.text, WidgetTypography.BODY_SP, FontWeight.Bold)
            if (constrained) {
                GlanceIbmText(context, remaining, theme.urgency(state.urgency), WidgetTypography.BODY_SP, FontWeight.Bold)
            } else {
                GlanceIbmText(
                    context,
                    context.getString(R.string.glance_feasibility_compact, state.next.time, remaining),
                    theme.text,
                    WidgetTypography.METRIC_SP,
                    FontWeight.Bold,
                    maxLines = 2,
                )
            }
        } else {
            val gap = if (dense || showGrid) WidgetDimensions.denseGap else WidgetDimensions.sectionGap
            CountdownHeader(
                context,
                theme,
                state,
                remaining,
                mirrored,
                dense = dense || showGrid,
                showStatus = size.height >= 280.dp && !showGrid,
                widgetId = widgetId,
                showSettingsButton = canShowGear,
            )
            Spacer(GlanceModifier.height(if (dense) WidgetDimensions.headerGap else gap))
            IntervalTrack(context, theme, state.progress, state.urgency, language == "ar", size.width, dense || showGrid, inset)
            Spacer(GlanceModifier.height(gap))
            if (showGrid) {
                PrayerTimetableGrid(context, theme, state, mirrored, size.width, inset, ::action)
            } else {
                PrayerStrip(context, theme, state, mirrored, ::action, size.width, dense, showIcons = size.height >= 164.dp)
            }
            if (layout == PrayerCardLayout.EXPANDED && size.height >= 310.dp) {
                if (!showGrid) {
                    Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                    MorningRow(context, theme, state.day, mirrored)
                }
                Spacer(GlanceModifier.height(WidgetDimensions.sectionGap))
                WidgetFooter(context, theme, location, state.day.date, mirrored, WidgetDimensions.contentWidth(size.width, inset))
            }
        }
    }
}

@Composable
internal fun PrayerTimetableGrid(
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState,
    mirrored: Boolean,
    widgetWidth: Dp,
    inset: Dp,
    action: (String) -> androidx.glance.action.Action,
) {
    data class Entry(val id: String, val label: String, val time: String, val prayer: Boolean = false)
    val prayers = state.day.prayers
    val entries = listOf(
        Entry("fajr", prayers[0].label, prayers[0].time, true),
        Entry("sunrise", context.getString(R.string.glance_shorouk), state.day.sunriseTime ?: "—"),
        Entry("duha", context.getString(R.string.glance_duha_from), state.day.duhaTime ?: "—"),
        Entry("dhuhr", prayers[1].label, prayers[1].time, true),
        Entry("asr", prayers[2].label, prayers[2].time, true),
        Entry("maghrib", prayers[3].label, prayers[3].time, true),
        Entry("isha", prayers[4].label, prayers[4].time, true),
        Entry("last-third", context.getString(
            if (state.day.lastThirdNextDay) R.string.glance_last_third_next_day else R.string.widget_last_third
        ), state.day.lastThirdTime ?: "—"),
    )
    val cellTextWidth = WidgetDimensions.contentWidth(widgetWidth, inset) / 2 - WidgetDimensions.denseGap * 2
    Column(GlanceModifier.fillMaxWidth()) {
        entries.chunked(2).forEachIndexed { rowIndex, row ->
            Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                (if (mirrored) row.reversed() else row).forEach { entry ->
                    val next = entry.prayer && !state.tomorrow && entry.id == state.next.id
                    val current = entry.prayer && state.day.prayers.any { it.id == entry.id && it.at == state.previous?.at }
                    val cell = GlanceModifier.defaultWeight()
                        .padding(horizontal = WidgetDimensions.denseGap, vertical = 1.dp)
                    val modifier = if (entry.prayer) {
                        cell
                            .semantics {
                                val label = context.getString(R.string.glance_feasibility_prayer, entry.label, entry.time)
                                contentDescription = when {
                                    next -> context.getString(R.string.glance_prayer_chip_next, label)
                                    current -> context.getString(R.string.glance_prayer_chip_current, label)
                                    else -> label
                                }
                            }
                            .clickable(action(entry.id))
                    } else cell
                    Column(modifier, horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
                        GlanceIbmText(context, entry.label, if (next) theme.goldText else theme.muted,
                            WidgetTypography.CAPTION_SP, if (next || current) FontWeight.Bold else FontWeight.Medium,
                            maxLines = 2, maxWidth = cellTextWidth, includeFontPadding = false)
                        GlanceIbmText(
                            context,
                            entry.time,
                            if (next) theme.goldText else theme.text,
                            WidgetTypography.BODY_SP,
                            FontWeight.Bold,
                            maxWidth = cellTextWidth, includeFontPadding = false,
                        )
                    }
                }
            }
            if (rowIndex < entries.size / 2 - 1) Spacer(GlanceModifier.height(1.dp))
        }
    }
}
