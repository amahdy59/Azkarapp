package m.azkar.com

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.glance.GlanceModifier
import androidx.glance.LocalSize
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.action.clickable
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import m.azkar.com.widget.ui.*

/** A component specimen for theme review. The finished card is a later phase. */
@Composable
fun PrayerCardPreview(context: Context, widgetId: Int, language: String, mode: String,
    state: PrayerDisplayState, now: Long, location: String) {
    val theme = WidgetTheme.forMode(mode)
    val hostRtl = context.applicationContext.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL
    val mirrored = (language == "ar") != hostRtl
    val size = LocalSize.current
    val compact = size.width < WidgetDimensions.fullWidth || size.height < WidgetDimensions.fullHeight ||
        context.resources.configuration.fontScale > 1.4f
    val remaining = WidgetNumerals.remaining(context, state.next.at, now, language)
    fun action(id: String) = actionStartActivity(Intent(context, MainActivity::class.java)
        .setData(Uri.Builder().scheme("azkar-widget").authority("glance").appendPath(widgetId.toString())
            .appendPath(id).build())
        .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        .putExtra("azkarRoute", if (WidgetPolicy.validRoute("#/prayer/$id")) "#/prayer/$id" else "#/home"))
    Column(GlanceModifier.fillMaxSize().background(theme.color(context, theme.surface))
        .cornerRadius(WidgetDimensions.cardRadius)
        .padding(horizontal = WidgetDimensions.horizontalInset, vertical = WidgetDimensions.verticalInset)
        .semantics { contentDescription = context.getString(R.string.glance_feasibility_summary, state.next.label, state.next.time, remaining) }
        .clickable(action(state.next.id))) {
        if (compact) {
            Text(context.getString(R.string.glance_feasibility_next, state.next.label), style = TextStyle(
                color = theme.color(context, theme.goldText), fontSize = WidgetDimensions.label, fontWeight = FontWeight.Bold), maxLines = 1)
            Text(context.getString(R.string.glance_feasibility_compact, state.next.time, remaining), style = TextStyle(
                color = theme.color(context, theme.text), fontSize = WidgetDimensions.hero, fontWeight = FontWeight.Bold), maxLines = 2)
        } else {
            CountdownHeader(context, theme, state, remaining, mirrored)
            Spacer(GlanceModifier.height(WidgetDimensions.sectionGap))
            IntervalTrack(context, theme, state.progress, state.urgency, language == "ar")
            Spacer(GlanceModifier.height(WidgetDimensions.sectionGap))
            PrayerStrip(context, theme, state, mirrored, ::action)
            if (size.height >= WidgetDimensions.expandedHeight) {
                Spacer(GlanceModifier.height(WidgetDimensions.verticalInset))
                MorningRow(context, theme, state.day, mirrored)
                Spacer(GlanceModifier.defaultWeight())
                WidgetFooter(context, theme, location, state.day.date, mirrored)
            }
        }
    }
}
