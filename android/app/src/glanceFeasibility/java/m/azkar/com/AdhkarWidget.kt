package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.action.clickable
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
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
import m.azkar.com.widget.domain.*
import m.azkar.com.widget.render.IntervalRing
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.QuickSettingsButton
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography
import m.azkar.com.widget.ui.localizedDigits
import org.json.JSONObject
import java.util.TimeZone
import kotlin.math.roundToInt

internal object AdhkarData {
    fun fresh(plan: JSONObject, now: Long, deviceZone: String = TimeZone.getDefault().id): Boolean = try {
        if (plan.getInt("version") != 2 || plan.getLong("updatedAt") !in 1..(now + 300_000L) ||
            plan.optString("deviceTimeZone") != deviceZone
        ) false else {
            val routines = plan.getJSONArray("routines")
            routines.length() == AdhkarKind.entries.size && (0 until routines.length()).all {
                routines.getJSONObject(it).getLong("validUntil") > now
            }
        }
    } catch (_: Exception) {
        false
    }

    fun tiles(plan: JSONObject, now: Long): List<AdhkarTile>? = try {
        require(fresh(plan, now))
        val routines = plan.getJSONArray("routines")
        val records = (0 until routines.length()).mapNotNull { index ->
            val item = routines.getJSONObject(index)
            val kind = AdhkarKind.entries.firstOrNull { it.id == item.getString("id") } ?: return@mapNotNull null
            val progress = item.optJSONObject("progress")?.let {
                AdhkarProgress(it.optInt("done", -1), it.optInt("total", -1))
            }
            AdhkarRecord(kind, item.optString("route"), item.optLong("validUntil"), item.optBoolean("complete"), progress)
        }
        DailyAdhkar.tiles(records, now, plan.optBoolean("showProgress"), plan.optString("deviceTimeZone") == TimeZone.getDefault().id)
    } catch (_: Exception) {
        null
    }
}

private fun label(context: Context, kind: AdhkarKind) = context.getString(when (kind) {
    AdhkarKind.MORNING -> R.string.widget_morning
    AdhkarKind.EVENING -> R.string.widget_evening
    AdhkarKind.SLEEP -> R.string.glance_sleep_adhkar
    AdhkarKind.QURAN -> R.string.glance_quran_wird
})

@Composable
fun AdhkarWidget(
    context: Context,
    theme: WidgetTheme,
    plan: JSONObject,
    now: Long,
    language: String,
    mirrored: Boolean,
    widgetId: Int,
    size: DpSize,
    minimal: Boolean = false,
    showSettingsButton: Boolean = true,
) {
    val tiles = AdhkarData.tiles(plan, now)
    val title = context.getString(R.string.glance_adhkar_name)
    if (tiles == null) {
        FamilySurface(context, theme, title, familyAction(context, widgetId, "#/azkar"), mirrored = mirrored) {
            GlanceIbmText(context, context.getString(R.string.glance_adhkar_recovery), theme.text, WidgetTypography.TITLE_SP, FontWeight.Bold, maxLines = 2)
        }
        return
    }
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val effectiveScale = osScale * WidgetTypography.multiplier(textSizePref, osScale)
    val space = WidgetSpace(size, osScale)
    val showGrid = !minimal && size.width >= 280.dp && size.height >= 156.dp && osScale <= 1.25f && effectiveScale <= 1.40f
    val compact = !showGrid
    val enlargedCompact = compact && effectiveScale > 1.15f
    val summary = WirdPolicy.summary(tiles)
    val displayCount = plan.optBoolean("showProgress")
    val completeStr = WidgetNumerals.text(summary.complete.toString(), language)
    val totalStr = WidgetNumerals.text("4", language)
    val countText = context.getString(R.string.glance_wird_count, completeStr, totalStr)
    val next = summary.next
    val nextLabel = next?.let { context.getString(R.string.glance_wird_next, label(context, it.kind)) }
    val showNext = displayCount && compact && !space.enlarged && space.headingFits && size.height >= 156.dp
    val newExpanded = size.height >= 260.dp && !compact
    val canShowGear = showSettingsButton && widgetId > 0 && size.height >= 184.dp && size.width >= 260.dp

    FamilySurface(
        context,
        theme,
        listOfNotNull(title, countText.takeIf { displayCount }, nextLabel.takeIf { showNext }).joinToString(", "),
        if (compact) familyAction(context, widgetId, if (showNext) next?.route ?: "#/azkar" else "#/azkar") else null,
        inset = space.inset,
        verticalInset = if (newExpanded) WidgetDimensions.verticalInset else if (enlargedCompact && size.height < 200.dp) 6.dp else 8.dp,
        mirrored = mirrored,
    ) {
        if (compact) {
            if (!enlargedCompact || size.height >= 200.dp) {
                DirectionalPair(mirrored, {
                    GlanceIbmText(context, context.getString(R.string.glance_today_wird), theme.goldText, WidgetTypography.CAPTION_SP, FontWeight.Bold)
                }, {
                    QuickSettingsButton(context, theme, widgetId, canShowGear)
                })
                Spacer(GlanceModifier.height(if (showNext) WidgetDimensions.denseGap else WidgetDimensions.sectionGap))
            } else if (canShowGear) {
                DirectionalPair(mirrored, {}, { QuickSettingsButton(context, theme, widgetId, true) })
            }
            if (displayCount) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(GlanceModifier.defaultWeight(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
                        GlanceIbmText(
                            context,
                            context.getString(R.string.glance_wird_compact_count, completeStr, totalStr),
                            theme.text,
                            if (enlargedCompact) WidgetTypography.BODY_SP else WidgetTypography.METRIC_SP,
                            FontWeight.Bold,
                        )
                        if (!enlargedCompact || size.height >= 200.dp) {
                            GlanceIbmText(
                                context,
                                context.getString(R.string.glance_wird_practices_complete),
                                theme.muted,
                                WidgetTypography.CAPTION_SP,
                                FontWeight.Medium,
                            )
                        }
                    }
                    if (!enlargedCompact && !showNext) {
                        Spacer(GlanceModifier.width(12.dp))
                        val ringDesc = context.getString(R.string.glance_wird_ring_progress, completeStr, totalStr)
                        Box(GlanceModifier.width(48.dp).height(48.dp), contentAlignment = Alignment.Center) {
                            Image(
                                ImageProvider(IntervalRing.draw(context, 48f, summary.complete / 4f, theme.track, theme.upcoming, language == "ar")),
                                contentDescription = ringDesc,
                                modifier = GlanceModifier.width(48.dp).height(48.dp),
                            )
                        }
                    }
                }
                Spacer(GlanceModifier.height(WidgetDimensions.sectionGap))
                if (showNext && nextLabel != null) {
                    GlanceIbmText(context, nextLabel, theme.goldText, WidgetTypography.BODY_SP, FontWeight.Bold, maxLines = 2)
                } else {
                    val percent = ((summary.complete / 4f) * 100f).roundToInt().coerceIn(0, 100)
                    WirdTrack(
                        context,
                        theme,
                        (size.width.value - 2 * space.inset.value).coerceAtLeast(1f).dp,
                        summary.complete / 4f,
                        rtl = language == "ar",
                        description = context.getString(R.string.glance_interval_progress, localizedDigits(percent.toString(), language)),
                    )
                }
            } else {
                GlanceIbmText(context, context.getString(R.string.glance_adhkar_open), theme.text, WidgetTypography.BODY_SP, FontWeight.Bold)
            }
        } else {
            DirectionalPair(mirrored, {
                GlanceIbmText(
                    context,
                    if (displayCount) countText else title,
                    theme.goldText,
                    WidgetTypography.BODY_SP,
                    FontWeight.Bold,
                )
            }, {
                QuickSettingsButton(context, theme, widgetId, canShowGear)
            })
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            val tileHeight = when {
                newExpanded -> 80.dp
                size.height >= WidgetDimensions.expandedHeight -> WidgetDimensions.adhkarTileHeight
                size.height >= 164.dp -> 59.dp
                else -> WidgetDimensions.adhkarCompactTileHeight
            }
            AdhkarTileRow(context, theme, tiles.take(2), language, mirrored, widgetId, tileHeight)
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            AdhkarTileRow(context, theme, tiles.drop(2), language, mirrored, widgetId, tileHeight)
            if (newExpanded) {
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                if (next != null) {
                    Box(
                        GlanceModifier.fillMaxWidth().height(44.dp)
                            .clickable(familyAction(context, widgetId, next.route)),
                        contentAlignment = if (mirrored) Alignment.CenterEnd else Alignment.CenterStart,
                    ) {
                        GlanceIbmText(
                            context,
                            context.getString(R.string.glance_wird_next, label(context, next.kind)),
                            theme.goldText,
                            WidgetTypography.BODY_SP,
                            FontWeight.Bold,
                        )
                    }
                } else {
                    GlanceIbmText(
                        context,
                        context.getString(R.string.glance_wird_all_complete),
                        theme.upcoming,
                        WidgetTypography.BODY_SP,
                        FontWeight.Bold,
                    )
                }
            }
        }
    }
}

@Composable
private fun AdhkarTileRow(
    context: Context,
    theme: WidgetTheme,
    tiles: List<AdhkarTile>,
    language: String,
    mirrored: Boolean,
    widgetId: Int,
    tileHeight: androidx.compose.ui.unit.Dp,
) {
    Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        val ordered = if (mirrored) tiles.reversed() else tiles
        for ((index, tile) in ordered.withIndex()) {
            if (index > 0) Spacer(GlanceModifier.width(WidgetDimensions.sectionGap))
            val progress = tile.progress?.let {
                context.getString(R.string.widget_routine_progress, WidgetNumerals.text(it.done.toString(), language), WidgetNumerals.text(it.total.toString(), language))
            }
            val detail = if (tile.complete) context.getString(R.string.widget_done) else progress
            val shortProgress = tile.progress?.let {
                context.getString(R.string.glance_progress_short, WidgetNumerals.text(it.done.toString(), language), WidgetNumerals.text(it.total.toString(), language))
            }
            val visibleDetail = if (tile.complete) context.getString(R.string.glance_wird_tile_done) else shortProgress
            val name = label(context, tile.kind)
            Column(
                GlanceModifier.defaultWeight().height(tileHeight)
                    .background(theme.color(context, theme.raised))
                    .cornerRadius(WidgetDimensions.chipRadius)
                    .semantics { contentDescription = listOfNotNull(name, detail).joinToString(", ") }
                    .clickable(familyAction(context, widgetId, tile.route))
                    .padding(horizontal = WidgetDimensions.pillInset, vertical = 2.dp),
                horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                GlanceIbmText(context, name, theme.goldText, WidgetTypography.BODY_SP, FontWeight.Bold)
                if (visibleDetail != null) {
                    GlanceIbmText(
                        context,
                        visibleDetail,
                        if (tile.complete) theme.upcoming else theme.muted,
                        WidgetTypography.CAPTION_SP,
                        if (tile.complete) FontWeight.Bold else FontWeight.Medium,
                    )
                }
            }
        }
    }
}
