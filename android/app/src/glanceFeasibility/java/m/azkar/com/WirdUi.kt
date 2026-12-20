package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Box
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
fun WirdTrack(context: Context, theme: WidgetTheme, width: Dp, fraction: Float) {
    val value = fraction.coerceIn(0f, 1f)
    Box(GlanceModifier.width(width).height(7.dp).background(theme.color(context, theme.track)).cornerRadius(4.dp)) {
        if (value > 0f) Box(GlanceModifier.width((width.value * value).dp).height(7.dp)
            .background(theme.color(context, theme.upcoming)).cornerRadius(4.dp)) {}
    }
}

@Composable
fun QuranWirdWidget(context: Context, theme: WidgetTheme, plan: JSONObject, now: Long,
    language: String, mirrored: Boolean, widgetId: Int) {
    val item = WirdPolicy.quran(plan, now, plan.optString("deviceTimeZone") == TimeZone.getDefault().id)
    if (item == null) {
        FamilySurface(context, theme, context.getString(R.string.glance_quran_wird),
            familyAction(context, widgetId, "#/quran/1"), mirrored = mirrored) {
            Text(context.getString(R.string.glance_quran_open))
        }
        return
    }
    val remaining = item.remaining
    val status = when {
        item.done == null -> context.getString(R.string.glance_quran_open)
        remaining == 0 -> context.getString(R.string.glance_wird_complete)
        item.done == 0 -> context.getString(R.string.glance_wird_not_started)
        else -> context.getString(R.string.glance_wird_in_progress)
    }
    val summary = listOf(context.getString(R.string.glance_quran_wird), item.title, item.page, status).joinToString(", ")
    FamilySurface(context, theme, summary, familyAction(context, widgetId, item.route), mirrored = mirrored) {
        Text(context.getString(R.string.glance_quran_wird), style = TextStyle(
            color = theme.color(context, theme.goldText), fontSize = m.azkar.com.widget.ui.WidgetDimensions.label,
            fontWeight = FontWeight.Bold), maxLines = 1)
        Spacer(GlanceModifier.height(6.dp))
        Text(listOf(item.title, item.page).filter { it.isNotBlank() }.joinToString(" · "),
            style = TextStyle(color = theme.color(context, theme.text),
                fontSize = m.azkar.com.widget.ui.WidgetDimensions.denseHero, fontWeight = FontWeight.Bold), maxLines = 2)
        Spacer(GlanceModifier.height(6.dp))
        Text(if (remaining == null) status else context.resources.getQuantityString(
            R.plurals.glance_quran_pages_remaining, remaining, m.azkar.com.WidgetNumerals.text(remaining.toString(), language)),
            style = TextStyle(color = theme.color(context, theme.muted),
                fontSize = m.azkar.com.widget.ui.WidgetDimensions.small), maxLines = 1)
        Spacer(GlanceModifier.height(8.dp))
        WirdTrack(context, theme, 312.dp, item.fraction)
        if (item.done != null && item.total != null) Text(context.getString(R.string.glance_progress_short,
            WidgetNumerals.text(item.done.toString(), language), WidgetNumerals.text(item.total.toString(), language)),
            style = TextStyle(color = theme.color(context, theme.muted), fontSize = m.azkar.com.widget.ui.WidgetDimensions.small))
        Text(context.getString(R.string.glance_quran_continue),
            modifier = GlanceModifier.fillMaxWidth().height(44.dp).background(theme.color(context, theme.selected))
                .cornerRadius(10.dp).padding(10.dp),
            style = TextStyle(color = theme.color(context, theme.selectedText),
                fontSize = m.azkar.com.widget.ui.WidgetDimensions.label, fontWeight = FontWeight.Bold))
    }
}
