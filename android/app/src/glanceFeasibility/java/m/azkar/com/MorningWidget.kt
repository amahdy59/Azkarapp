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
import m.azkar.com.widget.domain.MorningStage
import m.azkar.com.widget.domain.MorningWindows
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.QuickSettingsButton
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography
import m.azkar.com.widget.ui.localizedDigits
import org.json.JSONObject
import kotlin.math.roundToInt

/** Sunrise and Duha window widget with unified IBM Plex Sans Arabic typography. */
@Composable
fun MorningWidget(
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
    dateFormat: String = "weekday-date",
) {
    val window = MorningWindows.at(GlancePrayerData.timetable(plan, now), now)
    val day = window?.let { GlancePrayerData.presentation(context, plan, it.day.from, language, dateFormat)?.day }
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
    val date = GlancePrayerData.dateLabel(plan, window.day.from, language, dateFormat)
    val summary = context.getString(R.string.glance_morning_summary, title, sunrise, duha, dhuhr.time)
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val effectiveScale = osScale * WidgetTypography.multiplier(textSizePref, osScale)
    val space = WidgetSpace(size, osScale)
    val canShowGear = showSettingsButton && widgetId > 0 && size.height >= 120.dp && size.width >= 260.dp

    FamilySurface(
        context,
        theme,
        listOf(date, summary).joinToString(if (language == "ar") "، " else ", "),
        familyAction(context, widgetId, "#/home"),
        mirrored = mirrored,
        inset = space.inset,
        verticalInset = space.compactPadding,
    ) {
        val compact = minimal || !space.wide || size.height < 210.dp || effectiveScale > 1.25f
        if (compact) {
            if (!minimal && space.headingFits) {
                DirectionalPair(mirrored, {
                    Column {
                        if (size.height >= 170.dp && effectiveScale <= 1.15f) {
                            GlanceIbmText(context, date, theme.text, WidgetTypography.BODY_SP, FontWeight.Bold)
                        }
                        GlanceIbmText(context, title, theme.goldText, WidgetTypography.BODY_SP, FontWeight.Bold)
                    }
                }, {
                    QuickSettingsButton(context, theme, widgetId, canShowGear)
                })
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            }
            MorningTimePair(
                context,
                theme,
                mirrored,
                R.string.glance_shorouk,
                sunrise,
                upcoming = window.stage == MorningStage.BEFORE_SUNRISE || window.stage == MorningStage.TOMORROW,
            )
            MorningTimePair(
                context,
                theme,
                mirrored,
                R.string.glance_duha_from,
                duha,
                upcoming = window.stage == MorningStage.AFTER_SUNRISE,
            )
        } else {
            GlanceIbmText(context, date, theme.text, WidgetTypography.BODY_SP, FontWeight.Bold)
            DirectionalPair(mirrored, {
                GlanceIbmText(context, title, theme.goldText, WidgetTypography.CAPTION_SP, FontWeight.Bold)
            }, {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    GlanceIbmText(context, remaining, theme.text, WidgetTypography.METRIC_SP, FontWeight.Bold)
                    QuickSettingsButton(context, theme, widgetId, canShowGear)
                }
            })
            Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
            DirectionalPair(mirrored, {
                GlanceIbmText(
                    context,
                    context.getString(R.string.glance_next_short, dhuhr.label),
                    theme.text,
                    WidgetTypography.TITLE_SP,
                    FontWeight.Bold,
                )
            }, {
                GlanceIbmText(context, dhuhr.time, theme.muted, WidgetTypography.TITLE_SP, FontWeight.Medium)
            })
            Spacer(GlanceModifier.height(WidgetDimensions.progressGap))
            val percent = (window.progress.coerceIn(0f, 1f) * 100f).roundToInt().coerceIn(0, 100)
            WirdTrack(
                context,
                theme,
                space.contentWidth,
                window.progress,
                rtl = language == "ar",
                description = context.getString(R.string.glance_interval_progress, localizedDigits(percent.toString(), language)),
            )
            Spacer(GlanceModifier.height(WidgetDimensions.progressGap))
            Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(GlanceModifier.defaultWeight(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
                    GlanceIbmText(context, context.getString(R.string.glance_shorouk), theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
                    GlanceIbmText(context, sunrise, theme.text, WidgetTypography.TITLE_SP, FontWeight.Bold)
                }
                Column(GlanceModifier.defaultWeight(), horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
                    GlanceIbmText(context, context.getString(R.string.glance_duha_from), theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
                    GlanceIbmText(context, duha, theme.text, WidgetTypography.TITLE_SP, FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
private fun MorningTimePair(
    context: Context,
    theme: WidgetTheme,
    mirrored: Boolean,
    label: Int,
    time: String,
    upcoming: Boolean,
) {
    DirectionalPair(mirrored, {
        GlanceIbmText(context, context.getString(label), theme.muted, WidgetTypography.BODY_SP, FontWeight.Medium)
    }, {
        GlanceIbmText(
            context,
            time,
            if (upcoming) theme.goldText else theme.text,
            WidgetTypography.TITLE_SP,
            FontWeight.Bold,
        )
    })
}
