package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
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

@Composable
fun CountdownWidget(context: Context, theme: WidgetTheme, state: PrayerDisplayState, now: Long,
    language: String, mirrored: Boolean, widgetId: Int, size: DpSize) {
    val remaining = GlanceCountdown.remaining(context, state.next.at, now, language)
    val current = state.previous?.let { context.getString(R.string.widget_figma_now, it.label) }
        ?: context.getString(R.string.widget_figma_between)
    val summary = context.getString(R.string.glance_feasibility_summary, state.next.label, state.next.time, remaining)
    val ring = size.height >= WidgetDimensions.ringHeight && context.resources.configuration.fontScale <= 1f
    FamilySurface(context, theme, summary, prayerAction(context, widgetId, state.next.id),
        inset = WidgetDimensions.pillInset, mirrored = mirrored) {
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
                Box(GlanceModifier.width(WidgetDimensions.ringDiameter).height(WidgetDimensions.ringDiameter),
                    contentAlignment = Alignment.Center) {
                    val bitmap = IntervalRing.draw(context, WidgetDimensions.ringDiameter.value, state.progress,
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
            DirectionalPair(mirrored, {
                Text(current, style = muted, maxLines = 1)
            }, {
                Text(context.getString(R.string.glance_next_short, state.next.label), style = gold, maxLines = 1)
            })
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            DirectionalPair(mirrored, {
                Text(state.next.time, style = ink, maxLines = 1)
            }, {
                Text(remaining, style = hero, maxLines = 1)
            })
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            m.azkar.com.widget.ui.IntervalTrack(context, theme, state.progress, state.urgency,
                language == "ar", size.width, true)
        }
    }
}
