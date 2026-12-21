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
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import m.azkar.com.widget.domain.MorningStage
import m.azkar.com.widget.domain.MorningWindows
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.PrayerIcon
import org.json.JSONObject

@Composable
fun MorningWidget(context: Context, theme: WidgetTheme, plan: JSONObject, now: Long, language: String,
    mirrored: Boolean, widgetId: Int, size: DpSize, minimal: Boolean = false) {
    val window = MorningWindows.at(GlancePrayerData.timetable(plan, now), now)
    val day = window?.let { GlancePrayerData.presentation(context, plan, it.day.from)?.day }
    val sunrise = day?.sunriseTime
    val duha = day?.duhaTime
    val dhuhr = day?.prayers?.firstOrNull { it.id == "dhuhr" }
    if (window == null || sunrise == null || duha == null || dhuhr == null) {
        FamilyUnavailable(context, theme, widgetId, size)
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
    val space = WidgetSpace(size, context.resources.configuration.fontScale)
    val muted = TextStyle(color = theme.color(context, theme.muted), fontSize = WidgetDimensions.small)
    val gold = TextStyle(color = theme.color(context, theme.goldText), fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold)
    FamilySurface(context, theme, summary, familyAction(context, widgetId, "#/home"), mirrored = mirrored, inset = space.inset, verticalInset = space.compactPadding) {
        val compact = minimal || !space.wide || size.height < 210.dp || space.enlarged
        if (compact) {
            if (!minimal && space.headingFits) Row(verticalAlignment = Alignment.CenterVertically) {
                PrayerIcon(context, theme, "shorouk")
                Spacer(GlanceModifier.width(WidgetDimensions.denseGap))
                Text(title, style = gold, maxLines = 1)
            }
            MorningTimePair(context, theme, mirrored, R.string.glance_shorouk, sunrise,
                upcoming = window.stage == MorningStage.BEFORE_SUNRISE || window.stage == MorningStage.TOMORROW)
            MorningTimePair(context, theme, mirrored, R.string.glance_duha_from, duha, upcoming = window.stage == MorningStage.AFTER_SUNRISE)
        } else {
            DirectionalPair(mirrored, {
                Text(title, style = gold, maxLines = 1)
            }, {
                Text(remaining, style = TextStyle(color = theme.color(context, theme.text),
                    fontSize = WidgetDimensions.denseHero, fontWeight = FontWeight.Bold), maxLines = 1)
            })
            Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
            DirectionalPair(mirrored, {
                Text(context.getString(R.string.glance_next_short, dhuhr.label), style = TextStyle(
                    color = theme.color(context, theme.text), fontSize = WidgetDimensions.hero,
                    fontWeight = FontWeight.Bold), maxLines = 1)
            }, {
                Text(dhuhr.time, style = TextStyle(color = theme.color(context, theme.muted),
                    fontSize = WidgetDimensions.time), maxLines = 1)
            })
            Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
            WirdTrack(context, theme, (size.width.value - 32f).coerceAtLeast(1f).dp,
                window.progress, rtl = language == "ar")
            Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
            Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(GlanceModifier.defaultWeight(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
                    Text(context.getString(R.string.glance_shorouk), style = muted, maxLines = 1)
                    Text(sunrise, style = TextStyle(color = theme.color(context, theme.text),
                        fontSize = WidgetDimensions.time, fontWeight = FontWeight.Bold), maxLines = 1)
                }
                Column(GlanceModifier.defaultWeight(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
                    Text(context.getString(R.string.glance_duha_from), style = muted, maxLines = 1)
                    Text(duha, style = TextStyle(color = theme.color(context, theme.text),
                        fontSize = WidgetDimensions.time, fontWeight = FontWeight.Bold), maxLines = 1)
                }
            }
        }
    }
}

@Composable
private fun MorningTimePair(context: Context, theme: WidgetTheme, mirrored: Boolean, label: Int, time: String, upcoming: Boolean) {
    DirectionalPair(mirrored, {
        Text(context.getString(label), style = TextStyle(color = theme.color(context, theme.muted),
            fontSize = WidgetDimensions.label), maxLines = 1)
    }, {
        Text(time, style = TextStyle(color = theme.color(context, if (upcoming) theme.goldText else theme.text),
            fontSize = WidgetDimensions.time, fontWeight = FontWeight.Bold), maxLines = 1)
    })
}
