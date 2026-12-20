package m.azkar.com

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.glance.GlanceModifier
import androidx.glance.LocalSize
import androidx.glance.action.clickable
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import m.azkar.com.widget.ui.CountdownHeader
import m.azkar.com.widget.ui.IntervalTrack
import m.azkar.com.widget.ui.MorningRow
import m.azkar.com.widget.ui.PrayerCardLayout
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.PrayerStrip
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetFooter
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.urgencyLabel

/** Widget A. The optional fixed size is used only by the isolated screenshot fixture. */
@Composable
fun PrayerCard(context: Context, widgetId: Int, language: String, mode: String,
    state: PrayerDisplayState, now: Long, location: String, specimenSize: DpSize? = null) {
    val theme = WidgetTheme.forMode(mode)
    val hostRtl = context.applicationContext.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL
    val mirrored = (language == "ar") != hostRtl
    val size = specimenSize ?: LocalSize.current
    val layout = PrayerCardLayout.select(size.width.value, size.height.value, context.resources.configuration.fontScale)
    val dense = layout == PrayerCardLayout.OVERVIEW && size.height < WidgetDimensions.overviewSize.height
    val remaining = GlanceCountdown.remaining(context, state.next.at, now, language)
    val bounds = if (specimenSize == null) GlanceModifier.fillMaxSize()
        else GlanceModifier.width(size.width).height(size.height)
    fun action(id: String) = actionStartActivity(Intent(context, MainActivity::class.java)
        .setData(Uri.Builder().scheme("azkar-widget").authority("glance").appendPath(widgetId.toString())
            .appendPath(id).build())
        .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        .putExtra("azkarRoute", if (WidgetPolicy.validRoute("#/prayer/$id")) "#/prayer/$id" else "#/home"))
    val inset = if (layout == PrayerCardLayout.COMPACT) WidgetDimensions.pillInset else WidgetDimensions.horizontalInset
    val verticalInset = when {
        size.height < WidgetDimensions.fullHeight -> WidgetDimensions.markerHeight
        dense -> WidgetDimensions.denseInset
        else -> WidgetDimensions.verticalInset
    }
    val surface = bounds.appWidgetBackground().background(theme.color(context, theme.surface))
    val rounded = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S)
        surface.cornerRadius(android.R.dimen.system_app_widget_background_radius)
        else surface.cornerRadius(WidgetDimensions.cardRadius)
    Column(rounded
        .padding(horizontal = inset, vertical = verticalInset)
        .semantics { contentDescription = context.getString(R.string.glance_feasibility_summary, state.next.label, state.next.time, remaining) }
        .clickable(action(state.next.id)), horizontalAlignment = if (layout == PrayerCardLayout.COMPACT)
            Alignment.CenterHorizontally else Alignment.Start,
        verticalAlignment = if (layout == PrayerCardLayout.COMPACT || (dense && specimenSize == null))
            Alignment.CenterVertically else Alignment.Top) {
        if (layout == PrayerCardLayout.COMPACT) {
            val constrained = size.width < WidgetDimensions.fullWidth || size.height < WidgetDimensions.fullHeight
            val title = if (constrained) state.next.label else context.getString(R.string.glance_feasibility_next, state.next.label)
            if (!constrained) {
                Text(urgencyLabel(context, state.urgency), style = TextStyle(
                    color = theme.color(context, theme.urgency(state.urgency)), fontSize = WidgetDimensions.small,
                    fontWeight = FontWeight.Bold), maxLines = 1)
            }
            Text(title, style = TextStyle(
                color = theme.color(context, theme.text), fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
            if (constrained) {
                Text(remaining, style = TextStyle(color = theme.color(context, theme.urgency(state.urgency)),
                    fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
            } else {
                Text(context.getString(R.string.glance_feasibility_compact, state.next.time, remaining), style = TextStyle(
                    color = theme.color(context, theme.text), fontSize = WidgetDimensions.hero, fontWeight = FontWeight.Bold), maxLines = 2)
            }
        } else {
            val gap = if (dense) WidgetDimensions.denseGap else WidgetDimensions.sectionGap
            CountdownHeader(context, theme, state, remaining, mirrored, dense)
            Spacer(GlanceModifier.height(gap))
            IntervalTrack(context, theme, state.progress, state.urgency, language == "ar", size.width, dense)
            Spacer(GlanceModifier.height(gap))
            PrayerStrip(context, theme, state, mirrored, ::action, dense)
            if (layout == PrayerCardLayout.EXPANDED) {
                Spacer(GlanceModifier.height(WidgetDimensions.verticalInset))
                MorningRow(context, theme, state.day, mirrored)
                Spacer(GlanceModifier.defaultWeight())
                WidgetFooter(context, theme, location, state.day.date, mirrored)
            }
        }
    }
}
