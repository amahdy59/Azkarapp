package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Box
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import m.azkar.com.widget.domain.WirdPolicy
import m.azkar.com.widget.ui.WidgetTheme
import org.json.JSONObject
import java.util.TimeZone

@Composable
fun WirdTrack(context: Context, theme: WidgetTheme, width: Dp, fraction: Float, rtl: Boolean = false) {
    val value = fraction.coerceIn(0f, 1f)
    Box(GlanceModifier.width(width).height(7.dp).background(theme.color(context, theme.track)).cornerRadius(4.dp),
        contentAlignment = if (rtl) Alignment.CenterEnd else Alignment.CenterStart) {
        if (value > 0f) Box(GlanceModifier.width((width.value * value).dp).height(7.dp)
            .background(theme.color(context, theme.upcoming)).cornerRadius(4.dp)) {}
    }
}

@Composable
fun QuranWirdWidget(context: Context, theme: WidgetTheme, plan: JSONObject, now: Long,
    language: String, mirrored: Boolean, widgetId: Int, size: androidx.compose.ui.unit.DpSize, minimal: Boolean = false) {
    val item = WirdPolicy.quran(plan, now, plan.optString("deviceTimeZone") == TimeZone.getDefault().id)
    val fresh = item != null && now < (plan.optJSONObject("quran")?.optLong("validUntil") ?: 0L) &&
        plan.optString("deviceTimeZone") == TimeZone.getDefault().id
    if (!fresh) {
        FamilySurface(context, theme, context.getString(R.string.glance_quran_wird),
            familyAction(context, widgetId, item?.route ?: "#/quran/1"), mirrored = mirrored) {
            Text(context.getString(R.string.glance_quran_recovery), style = TextStyle(
                color = theme.color(context, theme.text), fontSize = m.azkar.com.widget.ui.WidgetDimensions.label))
        }
        return
    }
    val reading = item
    val translatedChrome = language != plan.optString("language", "en")
    val title = if (translatedChrome) "" else reading.title
    val page = if (translatedChrome) context.getString(R.string.glance_config_page,
        WidgetNumerals.text(reading.route.substringAfterLast('/'), language)) else reading.page
    val remaining = reading.remaining
    val status = when {
        reading.done == null -> context.getString(R.string.glance_quran_open)
        remaining == 0 -> context.getString(R.string.glance_wird_complete)
        reading.done == 0 -> context.getString(R.string.glance_wird_not_started)
        else -> context.getString(R.string.glance_wird_in_progress)
    }
    val summary = listOf(context.getString(R.string.glance_quran_wird), title, page, status).filter(String::isNotBlank).joinToString(", ")
    val compact = minimal || size.width < 344.dp || size.height < 260.dp || context.resources.configuration.fontScale > 1f
    val space = WidgetSpace(size, context.resources.configuration.fontScale)
    val enlarged = space.enlarged || size.width < 320.dp || !space.showReadingTitle
    val trackWidth = (size.width.value - 32f).coerceAtLeast(1f).dp
    FamilySurface(context, theme, summary, familyAction(context, widgetId, reading.route),
        inset = space.inset, verticalInset = space.compactPadding, mirrored = mirrored, topAligned = !compact) {
        if (!compact && !enlarged) Text(context.getString(R.string.glance_quran_wird), style = TextStyle(
            color = theme.color(context, theme.goldText), fontSize = if (enlarged) m.azkar.com.widget.ui.WidgetDimensions.small else m.azkar.com.widget.ui.WidgetDimensions.label,
            fontWeight = FontWeight.Bold), maxLines = 1)
        if (!compact && !enlarged) Spacer(GlanceModifier.height(6.dp))
        if (space.showReadingTitle && (!enlarged || title.isNotBlank())) Text(if (enlarged) title else listOf(page, title).filter { it.isNotBlank() }.joinToString(" · "),
            style = TextStyle(color = theme.color(context, theme.text),
                fontSize = if (enlarged) m.azkar.com.widget.ui.WidgetDimensions.small else m.azkar.com.widget.ui.WidgetDimensions.denseHero,
                fontWeight = FontWeight.Bold), maxLines = if (size.height < 260.dp && compact) 1 else 2)
        if (enlarged || !space.showReadingTitle) Text(page, style = TextStyle(color = theme.color(context, theme.muted),
            fontSize = m.azkar.com.widget.ui.WidgetDimensions.small), maxLines = 1)
        if (!enlarged) Spacer(GlanceModifier.height(6.dp))
        if (!minimal && !enlarged && size.height >= 202.dp) Text(if (remaining == null) status else context.resources.getQuantityString(
            R.plurals.glance_quran_pages_remaining, remaining, m.azkar.com.WidgetNumerals.text(remaining.toString(), language)),
            style = TextStyle(color = theme.color(context, theme.muted), fontSize =
                m.azkar.com.widget.ui.WidgetDimensions.small), maxLines = 1)
        if (!compact && !enlarged) {
            Spacer(GlanceModifier.height(8.dp))
            WirdTrack(context, theme, trackWidth, reading.fraction, rtl = language == "ar")
        }
        if (!compact && !enlarged && reading.done != null && reading.total != null) Text(context.getString(R.string.glance_progress_short,
            WidgetNumerals.text(reading.done.toString(), language), WidgetNumerals.text(reading.total.toString(), language)),
            style = TextStyle(color = theme.color(context, theme.muted), fontSize = m.azkar.com.widget.ui.WidgetDimensions.small))
        Spacer(GlanceModifier.height(8.dp))
        Box(GlanceModifier.fillMaxWidth().background(theme.color(context, theme.raised)).padding(horizontal = 8.dp, vertical = 8.dp)
            .cornerRadius(10.dp), contentAlignment = Alignment.Center) {
            Text(context.getString(if (enlarged) R.string.glance_quran_continue_short else R.string.glance_quran_continue),
                style = TextStyle(color = theme.color(context, theme.goldText),
                    fontSize = if (enlarged) m.azkar.com.widget.ui.WidgetDimensions.small else m.azkar.com.widget.ui.WidgetDimensions.label,
                    fontWeight = FontWeight.Bold), maxLines = 1)
        }
    }
}
