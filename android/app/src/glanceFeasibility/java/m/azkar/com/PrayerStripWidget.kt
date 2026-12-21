package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.height
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.compose.ui.unit.sp
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.IntervalTrack
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.PrayerIcon
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.urgencyLabel
import m.azkar.com.widget.domain.MorningPeriod

/** Figma's horizontal prayer strip, with the same dated interval as the prayer card. */
@Composable
fun PrayerStripWidget(context: Context, theme: WidgetTheme, state: PrayerDisplayState, mirrored: Boolean,
    widgetId: Int, size: DpSize, minimal: Boolean = false) {
    val remaining = GlanceCountdown.remaining(context, state.next.at,
        state.next.at - state.minutes * 60_000L, if (context.resources.configuration.locales[0].language == "ar") "ar" else "en")
    val summary = context.getString(R.string.glance_feasibility_summary, state.next.label, state.next.time, remaining)
    val current = when (state.morning) {
        MorningPeriod.AFTER_SUNRISE -> context.getString(R.string.widget_figma_between)
        MorningPeriod.DUHA -> context.getString(R.string.widget_figma_duha_window)
        MorningPeriod.NONE -> state.previous?.let { context.getString(R.string.widget_figma_now, it.label) }
            ?: context.getString(R.string.widget_figma_between)
    }
    val space = WidgetSpace(size, context.resources.configuration.fontScale)
    FamilySurface(context, theme, summary, prayerAction(context, widgetId, state.next.id),
        inset = space.inset, verticalInset = space.compactPadding, mirrored = mirrored) {
        if (minimal || space.short || !space.wide) {
            PrayerEssentials(context, theme, state, remaining, mirrored, space, emphasizeDuration = true)
            return@FamilySurface
        }
        if (space.enlarged) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                PrayerIcon(context, theme, state.next.id)
                Spacer(GlanceModifier.width(WidgetDimensions.denseGap))
                Text(context.getString(R.string.glance_next_short, state.next.label), style = TextStyle(
                color = theme.color(context, theme.goldText), fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
            }
            Text(remaining, style = TextStyle(
                color = theme.color(context, theme.text), fontSize = WidgetDimensions.time,
                fontWeight = FontWeight.Bold), maxLines = 1)
            return@FamilySurface
        }
        DirectionalPair(mirrored, {
            Text(current, style = TextStyle(color = theme.color(context, theme.goldText),
                fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
        }, {
            Text(urgencyLabel(context, state.urgency), style = TextStyle(color = theme.color(context, theme.urgency(state.urgency)),
                fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
        })
        Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
        DirectionalPair(mirrored, {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(context.getString(R.string.glance_next_short, state.next.label), style = TextStyle(
                    color = theme.color(context, theme.text), fontSize = 18.sp, fontWeight = FontWeight.Bold), maxLines = 1)
                Spacer(GlanceModifier.width(WidgetDimensions.headerGap))
                Text(state.next.time, style = TextStyle(color = theme.color(context, theme.muted), fontSize = WidgetDimensions.time), maxLines = 1)
            }
        }, {
            Text(remaining, style = TextStyle(color = theme.color(context, theme.text), fontSize = 20.sp,
                fontWeight = FontWeight.Bold), maxLines = 1)
        })
        Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
        IntervalTrack(context, theme, state.progress, state.urgency,
            context.resources.configuration.locales[0].language == "ar", size.width, dense = true)
    }
}
