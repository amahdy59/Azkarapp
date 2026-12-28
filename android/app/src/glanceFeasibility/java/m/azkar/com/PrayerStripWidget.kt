package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.layout.Alignment
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.height
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import m.azkar.com.widget.domain.MorningPeriod
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.IntervalTrack
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.PrayerIcon
import m.azkar.com.widget.ui.PrayerStrip
import m.azkar.com.widget.ui.QuickSettingsButton
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography
import m.azkar.com.widget.ui.urgencyLabel

/** Horizontal 5-prayer bar with full localized times and next-prayer highlight. */
@Composable
fun PrayerStripWidget(
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState,
    mirrored: Boolean,
    widgetId: Int,
    size: DpSize,
    minimal: Boolean = false,
    showSettingsButton: Boolean = true,
) {
    val language = if (context.resources.configuration.locales[0].language == "ar") "ar" else "en"
    val remaining = GlanceCountdown.remaining(context, state.next.at, state.next.at - state.minutes * 60_000L, language)
    val summary = context.getString(R.string.glance_feasibility_summary, state.next.label, state.next.time, remaining)
    val current = when (state.morning) {
        MorningPeriod.AFTER_SUNRISE -> context.getString(R.string.widget_figma_between)
        MorningPeriod.DUHA -> context.getString(R.string.widget_figma_duha_window)
        MorningPeriod.NONE -> state.previous?.let { context.getString(R.string.widget_figma_now, it.label) }
            ?: context.getString(R.string.widget_figma_between)
    }
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val effectiveScale = osScale * WidgetTypography.multiplier(textSizePref, osScale)
    val space = WidgetSpace(size, osScale)

    FamilySurface(
        context,
        theme,
        summary,
        prayerAction(context, widgetId, state.next.id),
        inset = space.inset,
        verticalInset = if (size.height < 100.dp) 4.dp else if (size.height < 120.dp) 6.dp else space.compactPadding,
        mirrored = mirrored,
    ) {
        if (minimal || !space.wide || effectiveScale > 1.35f || (size.height < 90.dp && effectiveScale > 1.05f)) {
            PrayerEssentials(context, theme, state, remaining, mirrored, space, emphasizeDuration = true)
            return@FamilySurface
        }
        if (size.height < 120.dp) {
            // Distinct 4x1 strip identity: concise next-prayer line + horizontal prayer bar.
            DirectionalPair(mirrored, {
                GlanceIbmText(
                    context,
                    context.getString(R.string.glance_next_short, state.next.label),
                    theme.goldText,
                    WidgetTypography.CAPTION_SP,
                    FontWeight.Bold,
                )
            }, {
                GlanceIbmText(context, remaining, theme.text, WidgetTypography.CAPTION_SP, FontWeight.Bold)
            })
            Spacer(GlanceModifier.height(2.dp))
            PrayerStrip(
                context,
                theme,
                state,
                mirrored,
                { id -> prayerAction(context, widgetId, id) },
                size.width,
                dense = true,
                showIcons = false,
            )
            return@FamilySurface
        }
        DirectionalPair(mirrored, {
            GlanceIbmText(context, current, theme.goldText, WidgetTypography.BODY_SP, FontWeight.Bold)
        }, {
            Row(verticalAlignment = Alignment.CenterVertically) {
                GlanceIbmText(context, urgencyLabel(context, state.urgency), theme.urgency(state.urgency), WidgetTypography.BODY_SP, FontWeight.Bold)
                QuickSettingsButton(context, theme, widgetId, showSettingsButton)
            }
        })
        Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
        DirectionalPair(mirrored, {
            Row(verticalAlignment = Alignment.CenterVertically) {
                GlanceIbmText(
                    context,
                    context.getString(R.string.glance_next_short, state.next.label),
                    theme.text,
                    WidgetTypography.TITLE_SP,
                    FontWeight.Bold,
                )
                Spacer(GlanceModifier.width(WidgetDimensions.headerGap))
                GlanceIbmText(context, state.next.time, theme.muted, WidgetTypography.BODY_SP, FontWeight.Medium)
            }
        }, {
            GlanceIbmText(context, remaining, theme.text, WidgetTypography.TITLE_SP, FontWeight.Bold)
        })
        Spacer(GlanceModifier.height(WidgetDimensions.progressGap))
        IntervalTrack(context, theme, state.progress, state.urgency, language == "ar", size.width, dense = true, inset = space.inset)
        if (size.height >= 168.dp) {
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            PrayerStrip(context, theme, state, mirrored, { id -> prayerAction(context, widgetId, id) }, size.width, dense = true)
        }
    }
}
