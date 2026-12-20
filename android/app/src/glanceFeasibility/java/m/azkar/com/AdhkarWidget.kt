package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import m.azkar.com.widget.domain.*
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import org.json.JSONObject
import java.util.TimeZone

internal object AdhkarData {
    fun tiles(plan: JSONObject, now: Long): List<AdhkarTile>? = try {
        require(plan.getInt("version") == 2 && plan.getLong("updatedAt") in 1..(now + 300_000L))
        val routines = plan.getJSONArray("routines")
        val records = (0 until routines.length()).mapNotNull { index ->
            val item = routines.getJSONObject(index)
            val kind = AdhkarKind.entries.firstOrNull { it.id == item.getString("id") } ?: return@mapNotNull null
            val progress = item.optJSONObject("progress")?.let {
                AdhkarProgress(it.optInt("done", -1), it.optInt("total", -1))
            }
            AdhkarRecord(kind, item.optString("route"), item.optLong("validUntil"),
                item.optBoolean("complete"), progress)
        }
        DailyAdhkar.tiles(records, now, plan.optBoolean("showProgress"),
            plan.optString("deviceTimeZone") == TimeZone.getDefault().id)
    } catch (_: Exception) { null }
}

private fun label(context: Context, kind: AdhkarKind) = context.getString(when (kind) {
    AdhkarKind.MORNING -> R.string.widget_morning
    AdhkarKind.EVENING -> R.string.widget_evening
    AdhkarKind.SLEEP -> R.string.glance_sleep_adhkar
    AdhkarKind.QURAN -> R.string.glance_quran_wird
})

@Composable
fun AdhkarWidget(context: Context, theme: WidgetTheme, plan: JSONObject, now: Long, language: String,
    mirrored: Boolean, widgetId: Int, size: DpSize) {
    val tiles = AdhkarData.tiles(plan, now)
    val title = context.getString(R.string.glance_adhkar_name)
    if (tiles == null) {
        FamilySurface(context, theme, title, familyAction(context, widgetId, "#/azkar")) {
            Text(context.getString(R.string.glance_adhkar_recovery), style = TextStyle(
                color = theme.color(context, theme.text), fontSize = WidgetDimensions.time))
        }
        return
    }
    val compact = size.width < WidgetDimensions.fullWidth || context.resources.configuration.fontScale > 1f
    FamilySurface(context, theme, title, if (compact) familyAction(context, widgetId, "#/azkar") else null,
        mirrored = mirrored) {
        if (compact) {
            Text(title, style = TextStyle(color = theme.color(context, theme.text), fontSize = WidgetDimensions.hero,
                fontWeight = FontWeight.Bold), maxLines = 2)
            Text(context.getString(R.string.glance_adhkar_open), style = TextStyle(
                color = theme.color(context, theme.goldText), fontSize = WidgetDimensions.label), maxLines = 2)
        } else {
            Text(title, style = TextStyle(color = theme.color(context, theme.text), fontSize = WidgetDimensions.hero,
                fontWeight = FontWeight.Bold), maxLines = 1)
            Spacer(GlanceModifier.height(WidgetDimensions.sectionGap))
            if (size.height >= WidgetDimensions.expandedHeight) {
                AdhkarTileRow(context, theme, tiles.take(2), language, mirrored, widgetId, WidgetDimensions.adhkarTileHeight)
                Spacer(GlanceModifier.height(WidgetDimensions.sectionGap))
                AdhkarTileRow(context, theme, tiles.drop(2), language, mirrored, widgetId, WidgetDimensions.adhkarTileHeight)
            } else {
                AdhkarTileRow(context, theme, tiles.take(2), language, mirrored, widgetId, WidgetDimensions.adhkarCompactTileHeight)
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                AdhkarTileRow(context, theme, tiles.drop(2), language, mirrored, widgetId, WidgetDimensions.adhkarCompactTileHeight)
            }
        }
    }
}

@Composable
private fun AdhkarTileRow(context: Context, theme: WidgetTheme, tiles: List<AdhkarTile>, language: String,
    mirrored: Boolean, widgetId: Int, tileHeight: androidx.compose.ui.unit.Dp) {
    Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        val ordered = if (mirrored) tiles.reversed() else tiles
        for ((index, tile) in ordered.withIndex()) {
            if (index > 0) Spacer(GlanceModifier.width(WidgetDimensions.sectionGap))
            val progress = tile.progress?.let {
                context.getString(R.string.widget_routine_progress, WidgetNumerals.text(it.done.toString(), language),
                    WidgetNumerals.text(it.total.toString(), language))
            }
            val detail = if (tile.complete) context.getString(R.string.widget_done) else progress
            val shortProgress = tile.progress?.let {
                context.getString(R.string.glance_progress_short, WidgetNumerals.text(it.done.toString(), language),
                    WidgetNumerals.text(it.total.toString(), language))
            }
            val visibleDetail = if (tile.complete) context.getString(R.string.widget_done) else shortProgress
            val name = label(context, tile.kind)
            Column(GlanceModifier.defaultWeight().height(tileHeight)
                .background(theme.color(context, theme.raised)).cornerRadius(WidgetDimensions.chipRadius)
                .semantics { contentDescription = listOfNotNull(name, detail).joinToString(", ") }
                .clickable(familyAction(context, widgetId, tile.route)).padding(WidgetDimensions.pillInset),
                horizontalAlignment = Alignment.CenterHorizontally, verticalAlignment = Alignment.CenterVertically) {
                Text(name, style = TextStyle(color = theme.color(context, theme.goldText),
                    fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 2)
                if (visibleDetail != null) Text(visibleDetail, style = TextStyle(color = theme.color(context, theme.muted),
                    fontSize = WidgetDimensions.small), maxLines = 2)
            }
        }
    }
}
