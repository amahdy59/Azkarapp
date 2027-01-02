package m.azkar.com

import android.appwidget.AppWidgetManager
import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.layout.Column
import androidx.glance.layout.Alignment
import androidx.glance.layout.Spacer
import androidx.glance.layout.height
import androidx.glance.text.FontWeight
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.QuickSettingsButton
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography

class GlanceTimetableWidget : FamilyWidget(GlanceFamily.TIMETABLE)

class GlanceTimetableReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = GlanceTimetableWidget()

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        GlancePrayerRefreshReceiver.schedule(context)
    }

    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        GlancePrayerRefreshReceiver.schedule(context)
    }
}

internal object TimetableSize {
    val standard = DpSize(300.dp, 256.dp)
    val expanded = DpSize(344.dp, 360.dp)

    fun fits(size: DpSize, effectiveScale: Float): Boolean =
        size.width.value >= 300f + 40f * (effectiveScale - 1f).coerceAtLeast(0f) &&
            size.height.value >= 36f + 220f * effectiveScale.coerceAtLeast(1f)
}

@Composable
internal fun TimetableContent(
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState,
    mirrored: Boolean,
    widgetId: Int,
    size: DpSize,
    showSettingsButton: Boolean,
) {
    val title = context.getString(R.string.widget_prayer_timetable)
    val home = familyAction(context, widgetId, "#/home")
    val osScale = context.resources.configuration.fontScale
    val effectiveScale = osScale * WidgetTypography.multiplier(LocalWidgetTextSize.current, osScale)
    val fits = TimetableSize.fits(size, effectiveScale)
    val summary = if (fits) title else context.getString(R.string.glance_timetable_resize)
    FamilySurface(context, theme, summary, if (fits) null else home, verticalInset = WidgetDimensions.denseGap, mirrored = mirrored, hugContent = true) {
        if (!fits) {
            GlanceIbmText(context, summary, theme.text, WidgetTypography.BODY_SP, FontWeight.Bold, maxLines = 3)
            return@FamilySurface
        }
        DirectionalPair(mirrored, {
            Column(horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
                GlanceIbmText(context, title, theme.text, WidgetTypography.BODY_SP, FontWeight.Bold,
                    maxWidth = size.width - 84.dp, maxLines = 2, includeFontPadding = false)
                GlanceIbmText(context, state.day.date, theme.muted, WidgetTypography.CAPTION_SP,
                    maxWidth = size.width - 84.dp, maxLines = 2, includeFontPadding = false)
            }
        }, {
            QuickSettingsButton(context, theme, widgetId, showSettingsButton)
        })
        Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
        PrayerTimetableGrid(context, theme, state, mirrored, size.width, WidgetDimensions.horizontalInset) { id ->
            prayerAction(context, widgetId, id)
        }
    }
}
