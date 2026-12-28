package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.TextAlign
import m.azkar.com.widget.render.IntervalRing
import m.azkar.com.widget.ui.DirectionalPair
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.IntervalTrack
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.PrayerIcon
import m.azkar.com.widget.ui.PrayerStrip
import m.azkar.com.widget.ui.QuickSettingsButton
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography
import m.azkar.com.widget.ui.localizedDigits
import kotlin.math.roundToInt

/** Next Prayer Focus widget featuring a circular progress ring at 2x2 and above. */
@Composable
fun CountdownWidget(
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState,
    now: Long,
    language: String,
    mirrored: Boolean,
    widgetId: Int,
    size: DpSize,
    minimal: Boolean = false,
    showSettingsButton: Boolean = true,
) {
    val remaining = GlanceCountdown.remaining(context, state.next.at, now, language)
    val current = state.previous?.let { context.getString(R.string.widget_figma_now, it.label) }
        ?: context.getString(R.string.widget_figma_between)
    val summary = context.getString(R.string.glance_feasibility_summary, state.next.label, state.next.time, remaining)
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val effectiveScale = osScale * WidgetTypography.multiplier(textSizePref, osScale)
    val space = WidgetSpace(size, osScale)
    val wide = space.wide
    val compactRingDiameter = minOf(size.width - 28.dp, size.height - 46.dp, 184.dp)
    val showRing = !minimal && !wide && compactRingDiameter >= 104.dp && effectiveScale <= 1.25f
    val showLargeRing = !minimal && wide && size.height >= 260.dp && effectiveScale <= 1.15f
    val ringDiameter = if (showLargeRing) minOf(size.width - 32.dp, size.height - 110.dp, 184.dp) else compactRingDiameter
    val canShowGear = showSettingsButton && widgetId > 0 && size.height >= 120.dp && size.width >= 260.dp

    FamilySurface(
        context,
        theme,
        summary,
        prayerAction(context, widgetId, state.next.id),
        inset = if (showRing) WidgetDimensions.denseInset else space.inset,
        verticalInset = if (showRing) 8.dp else space.compactPadding,
        mirrored = mirrored,
        topAligned = wide && !space.short && !showLargeRing,
        centerContent = !wide || showLargeRing,
    ) {
        if (minimal || space.short || (space.enlarged && !wide)) {
            PrayerEssentials(context, theme, state, remaining, mirrored, space, emphasizeDuration = true)
            return@FamilySurface
        }
        val ringPercent = (state.progress.coerceIn(0f, 1f) * 100f).roundToInt().coerceIn(0, 100)
        val ringDesc = context.getString(R.string.glance_ring_progress, localizedDigits(ringPercent.toString(), language))

        if (showRing || showLargeRing) {
            Column(
                GlanceModifier.fillMaxSize(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (showLargeRing) {
                    DirectionalPair(mirrored, {
                        GlanceIbmText(context, current, theme.goldText, WidgetTypography.BODY_SP, FontWeight.Bold)
                    }, {
                        QuickSettingsButton(context, theme, widgetId, canShowGear)
                    })
                    Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                }
                Box(
                    GlanceModifier.width(ringDiameter).height(ringDiameter),
                    contentAlignment = Alignment.Center,
                ) {
                    val bitmap = IntervalRing.draw(context, ringDiameter.value, state.progress, theme.track, theme.goldText, language == "ar")
                    Image(ImageProvider(bitmap), contentDescription = ringDesc, modifier = GlanceModifier.fillMaxSize())
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        GlanceIbmText(
                            context,
                            state.next.label,
                            theme.goldText,
                            if (showLargeRing) WidgetTypography.BODY_SP else WidgetTypography.CAPTION_SP,
                            FontWeight.Bold,
                            align = TextAlign.Center,
                        )
                        GlanceIbmText(
                            context,
                            remaining,
                            theme.text,
                            if (showLargeRing) WidgetTypography.METRIC_SP else WidgetTypography.BODY_SP,
                            FontWeight.Bold,
                            align = TextAlign.Center,
                        )
                    }
                }
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                GlanceIbmText(
                    context,
                    state.next.time,
                    theme.muted,
                    if (showLargeRing) WidgetTypography.TITLE_SP else WidgetTypography.CAPTION_SP,
                    FontWeight.Medium,
                    align = TextAlign.Center,
                )
            }
        } else {
            if (wide && size.height >= 120.dp && !space.enlarged) {
                DirectionalPair(mirrored, {
                    GlanceIbmText(context, current, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
                }, {
                    QuickSettingsButton(context, theme, widgetId, canShowGear)
                })
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                PrayerIcon(context, theme, state.next.id)
                Spacer(GlanceModifier.width(WidgetDimensions.denseGap))
                GlanceIbmText(
                    context,
                    if (space.enlarged) state.next.label else context.getString(R.string.glance_next_short, state.next.label),
                    theme.goldText,
                    WidgetTypography.BODY_SP,
                    FontWeight.Bold,
                )
            }
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            if (wide && size.height >= 120.dp && !space.enlarged) {
                DirectionalPair(mirrored, {
                    GlanceIbmText(context, state.next.time, theme.text, WidgetTypography.TITLE_SP, FontWeight.Bold)
                }, {
                    GlanceIbmText(context, remaining, theme.text, WidgetTypography.HERO_SP, FontWeight.Bold)
                })
            } else {
                GlanceIbmText(context, remaining, theme.text, WidgetTypography.METRIC_SP, FontWeight.Bold, align = TextAlign.Center)
            }
            if (!wide && size.height >= 160.dp && !space.enlarged) {
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                GlanceIbmText(context, state.next.time, theme.muted, WidgetTypography.TITLE_SP, FontWeight.Medium, align = TextAlign.Center)
            }
            if (size.height >= 160.dp && wide && !space.enlarged) {
                Spacer(GlanceModifier.height(WidgetDimensions.progressGap))
                IntervalTrack(context, theme, state.progress, state.urgency, language == "ar", size.width, true, space.inset)
            }
            if (wide && size.height >= 220.dp && !space.enlarged) {
                Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
                PrayerStrip(context, theme, state, mirrored, { id -> prayerAction(context, widgetId, id) }, size.width, dense = true)
            }
        }
    }
}
