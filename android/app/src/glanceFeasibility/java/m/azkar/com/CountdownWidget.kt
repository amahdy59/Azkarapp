package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextAlign
import androidx.glance.text.TextStyle
import m.azkar.com.widget.render.IntervalRing
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.PrayerIcon
import m.azkar.com.widget.ui.PrayerStrip

@Composable
fun CountdownWidget(context: Context, theme: WidgetTheme, state: PrayerDisplayState, now: Long,
    language: String, mirrored: Boolean, widgetId: Int, size: DpSize, minimal: Boolean = false) {
    val remaining = GlanceCountdown.remaining(context, state.next.at, now, language)
    val current = state.previous?.let { context.getString(R.string.widget_figma_now, it.label) }
        ?: context.getString(R.string.widget_figma_between)
    val summary = context.getString(R.string.glance_feasibility_summary, state.next.label, state.next.time, remaining)
    val ringDiameter = minOf(size.width - 32.dp, size.height - 120.dp, 184.dp)
    val ring = ringDiameter >= 160.dp && state.minutes < 60 && context.resources.configuration.fontScale <= 1f
    val space = WidgetSpace(size, context.resources.configuration.fontScale)
    val wide = space.wide
    val enlarged = context.resources.configuration.fontScale >= 1.5f
    FamilySurface(context, theme, summary, prayerAction(context, widgetId, state.next.id),
        inset = space.inset, verticalInset = space.compactPadding,
        mirrored = mirrored, topAligned = wide && !space.short, centerContent = !wide) {
        if (minimal || space.short || (space.enlarged && !wide)) {
            PrayerEssentials(context, theme, state, remaining, mirrored, space, emphasizeDuration = true)
            return@FamilySurface
        }
        val muted = TextStyle(color = theme.color(context, theme.muted), fontSize = WidgetDimensions.small)
        val gold = TextStyle(color = theme.color(context, theme.goldText), fontSize = WidgetDimensions.label,
            fontWeight = FontWeight.Bold)
        val ink = TextStyle(color = theme.color(context, theme.text), fontSize = WidgetDimensions.time,
            fontWeight = FontWeight.Bold)
        val hero = TextStyle(color = theme.color(context, theme.text), fontSize = WidgetDimensions.denseCountdown,
            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        if (ring) {
            Column(GlanceModifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally,
                verticalAlignment = Alignment.CenterVertically) {
                Text(current, style = gold, maxLines = 1)
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                Box(GlanceModifier.width(ringDiameter).height(ringDiameter),
                    contentAlignment = Alignment.Center) {
                    val bitmap = IntervalRing.draw(context, ringDiameter.value, state.progress,
                        theme.track, theme.goldText, language == "ar")
                    Image(ImageProvider(bitmap), contentDescription = null, modifier = GlanceModifier.fillMaxSize())
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(context.getString(R.string.glance_next_short, state.next.label), style = ink, maxLines = 1)
                        Text(remaining, style = hero, maxLines = 1)
                    }
                }
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                Text(state.next.time, style = ink, maxLines = 1)
            }
        } else {
            if (wide && size.height >= 120.dp && !enlarged) Text(current, style = muted, maxLines = 1)
            Row(verticalAlignment = Alignment.CenterVertically) {
                PrayerIcon(context, theme, state.next.id)
                Spacer(GlanceModifier.width(WidgetDimensions.denseGap))
                Text(if (enlarged) state.next.label else context.getString(R.string.glance_next_short, state.next.label),
                    style = gold, maxLines = 1)
            }
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            if (wide && size.height >= 120.dp && !enlarged) DirectionalPair(mirrored, {
                Text(state.next.time, style = ink, maxLines = 1)
            }, {
                Text(remaining, style = hero, maxLines = 1)
            }) else Text(remaining, style = hero, maxLines = 1)
            if (!wide && size.height >= 160.dp && !enlarged) {
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                Text(state.next.time, style = ink, maxLines = 1)
            }
            if (size.height >= 160.dp && wide && !enlarged) {
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                m.azkar.com.widget.ui.IntervalTrack(context, theme, state.progress, state.urgency,
                    language == "ar", size.width, true)
            }
            if (wide && size.height >= 220.dp && !enlarged) {
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                PrayerStrip(context, theme, state, mirrored,
                    { id -> prayerAction(context, widgetId, id) }, size.width, dense = true)
            }
        }
    }
}
