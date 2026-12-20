package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextAlign
import androidx.glance.text.TextStyle
import m.azkar.com.widget.domain.MorningStage
import m.azkar.com.widget.domain.MorningWindows
import m.azkar.com.widget.render.IntervalRing
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import org.json.JSONObject

@Composable
fun MorningWidget(context: Context, theme: WidgetTheme, plan: JSONObject, now: Long, language: String,
    mirrored: Boolean, widgetId: Int, size: DpSize) {
    val window = MorningWindows.at(GlancePrayerData.timetable(plan, now), now)
    val day = window?.let { GlancePrayerData.presentation(context, plan, it.day.from)?.day }
    val sunrise = day?.sunriseTime
    val duha = day?.duhaTime
    val dhuhr = day?.prayers?.firstOrNull { it.id == "dhuhr" }
    if (window == null || sunrise == null || duha == null || dhuhr == null) {
        FamilyUnavailable(context, theme)
        return
    }
    val title = context.getString(when (window.stage) {
        MorningStage.BEFORE_SUNRISE -> R.string.glance_before_sunrise
        MorningStage.AFTER_SUNRISE -> R.string.glance_after_sunrise
        MorningStage.DUHA -> R.string.widget_figma_duha_window
        MorningStage.AFTER_DUHA -> R.string.glance_after_duha
        MorningStage.TOMORROW -> R.string.glance_next_morning
    })
    val remaining = GlanceCountdown.remaining(context, window.dhuhr.at, now, language)
    val summary = context.getString(R.string.glance_morning_summary, title, sunrise, duha, dhuhr.time)
    val ink = TextStyle(color = theme.color(context, theme.text), fontSize = WidgetDimensions.time, fontWeight = FontWeight.Bold)
    val muted = TextStyle(color = theme.color(context, theme.muted), fontSize = WidgetDimensions.small)
    val gold = TextStyle(color = theme.color(context, theme.goldText), fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold)
    FamilySurface(context, theme, summary, familyAction(context, widgetId, "#/home"), mirrored = mirrored) {
        val compact = size.height < WidgetDimensions.overviewSize.height || context.resources.configuration.fontScale > 1f
        if (compact) {
            Text(title, style = gold, maxLines = 1)
            MorningTimePair(context, theme, mirrored, R.string.glance_shorouk, sunrise)
            MorningTimePair(context, theme, mirrored, R.string.glance_duha_from, duha)
        } else {
            Row(GlanceModifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
                if (!mirrored) MorningRing(context, theme, dhuhr.label, dhuhr.time, remaining, window.progress, language)
                Spacer(GlanceModifier.width(WidgetDimensions.sectionGap))
                Column(GlanceModifier.defaultWeight(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start,
                    verticalAlignment = Alignment.CenterVertically) {
                    Text(title, style = TextStyle(color = theme.color(context, theme.text), fontSize = WidgetDimensions.hero,
                        fontWeight = FontWeight.Bold), maxLines = 1)
                    Text(context.getString(R.string.glance_location_date, plan.optString("location"), day!!.date),
                        style = muted, maxLines = 1)
                    Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
                    Spacer(GlanceModifier.fillMaxWidth().height(WidgetDimensions.markerHeight)
                        .background(theme.color(context, theme.track)))
                    Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
                    MorningTimePair(context, theme, mirrored, R.string.glance_shorouk, sunrise)
                    Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
                    MorningTimePair(context, theme, mirrored, R.string.glance_duha_from, duha)
                }
                Spacer(GlanceModifier.width(WidgetDimensions.sectionGap))
                if (mirrored) MorningRing(context, theme, dhuhr.label, dhuhr.time, remaining, window.progress, language)
            }
        }
    }
}

@Composable
private fun MorningRing(context: Context, theme: WidgetTheme, label: String, time: String,
    remaining: String, progress: Float, language: String) {
    val diameter = WidgetDimensions.morningRingDiameter
    Box(GlanceModifier.width(diameter).height(diameter), contentAlignment = Alignment.Center) {
        Image(ImageProvider(IntervalRing.draw(context, diameter.value, progress, theme.track, theme.upcoming, language == "ar")),
            contentDescription = null, modifier = GlanceModifier.fillMaxSize())
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(context.getString(R.string.glance_next_short, label), style = TextStyle(color = theme.color(context, theme.goldText),
                fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center), maxLines = 1)
            Text(remaining, style = TextStyle(color = theme.color(context, theme.text),
                fontSize = WidgetDimensions.denseCountdown, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center), maxLines = 1)
            Text(time, style = TextStyle(color = theme.color(context, theme.text),
                fontSize = WidgetDimensions.time, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center), maxLines = 1)
        }
    }
}

@Composable
private fun MorningTimePair(context: Context, theme: WidgetTheme, mirrored: Boolean, label: Int, time: String) {
    DirectionalPair(mirrored, {
        Text(context.getString(label), style = TextStyle(color = theme.color(context, theme.muted),
            fontSize = WidgetDimensions.label), maxLines = 1)
    }, {
        Text(time, style = TextStyle(color = theme.color(context, theme.text),
            fontSize = WidgetDimensions.time, fontWeight = FontWeight.Bold), maxLines = 1)
    })
}
