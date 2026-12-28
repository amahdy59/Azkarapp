package m.azkar.com

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.TextAlign
import m.azkar.com.widget.domain.WirdPolicy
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

@Composable
fun WirdTrack(
    context: Context,
    theme: WidgetTheme,
    width: Dp,
    fraction: Float,
    rtl: Boolean = false,
    description: String? = null,
) {
    val value = fraction.coerceIn(0f, 1f)
    val base = GlanceModifier.width(width).height(WidgetDimensions.denseTrack)
        .background(theme.color(context, theme.track)).cornerRadius(WidgetDimensions.trackCornerRadius)
    val semantic = if (description != null) base.semantics { contentDescription = description } else base
    Box(semantic, contentAlignment = if (rtl) Alignment.CenterEnd else Alignment.CenterStart) {
        if (value > 0f) {
            Box(
                GlanceModifier.width((width.value * value).dp).height(WidgetDimensions.denseTrack)
                    .background(theme.color(context, theme.upcoming)).cornerRadius(WidgetDimensions.trackCornerRadius),
            ) {}
        }
    }
}

@Composable
fun QuranWirdWidget(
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
    val item = WirdPolicy.quran(plan, now, plan.optString("deviceTimeZone") == TimeZone.getDefault().id)
    val fresh = item != null && now < (plan.optJSONObject("quran")?.optLong("validUntil") ?: 0L) &&
        plan.optString("deviceTimeZone") == TimeZone.getDefault().id
    if (!fresh) {
        FamilySurface(
            context,
            theme,
            context.getString(R.string.glance_quran_wird),
            familyAction(context, widgetId, item?.route ?: "#/quran/1"),
            mirrored = mirrored,
        ) {
            GlanceIbmText(context, context.getString(R.string.glance_quran_recovery), theme.text, WidgetTypography.BODY_SP, FontWeight.Bold, maxLines = 2)
        }
        return
    }
    val reading = item
    val translatedChrome = language != plan.optString("language", "en")
    val title = if (translatedChrome) "" else reading.title
    val page = if (translatedChrome) context.getString(
        R.string.glance_config_page,
        WidgetNumerals.text(reading.route.substringAfterLast('/'), language),
    ) else reading.page
    val remaining = reading.remaining
    val status = when {
        reading.done == null -> context.getString(R.string.glance_quran_open)
        remaining == 0 -> context.getString(R.string.glance_wird_complete)
        reading.done == 0 -> context.getString(R.string.glance_wird_not_started)
        else -> context.getString(R.string.glance_wird_in_progress)
    }
    val summary = listOf(context.getString(R.string.glance_quran_wird), title, page, status).filter(String::isNotBlank).joinToString(", ")
    val osScale = context.resources.configuration.fontScale
    val textSizePref = LocalWidgetTextSize.current
    val effectiveScale = osScale * WidgetTypography.multiplier(textSizePref, osScale)
    val compact = minimal || size.width < 290.dp || size.height < 160.dp || osScale > 1.15f
    val space = WidgetSpace(size, osScale)
    val enlarged = osScale > 1.25f || effectiveScale > 1.45f || size.width < 290.dp || !space.showReadingTitle
    val trackWidth = space.contentWidth
    val canShowGear = showSettingsButton && widgetId > 0 && size.height >= 120.dp && size.width >= 260.dp

    FamilySurface(
        context,
        theme,
        summary,
        familyAction(context, widgetId, reading.route),
        inset = space.inset,
        verticalInset = space.compactPadding,
        mirrored = mirrored,
        topAligned = !compact,
    ) {
        if (!enlarged) {
            DirectionalPair(mirrored, {
                GlanceIbmText(context, context.getString(R.string.glance_quran_wird), theme.goldText, WidgetTypography.CAPTION_SP, FontWeight.Bold)
            }, {
                QuickSettingsButton(context, theme, widgetId, canShowGear)
            })
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
        }
        val heading = if (enlarged) title else listOf(page, title).filter { it.isNotBlank() }.joinToString(" · ")
        if (space.showReadingTitle && heading.isNotBlank()) {
            GlanceIbmText(
                context,
                heading,
                theme.text,
                if (enlarged) WidgetTypography.BODY_SP else WidgetTypography.TITLE_SP,
                FontWeight.Bold,
                maxLines = if (size.height < 220.dp) 1 else 2,
            )
        }
        if (enlarged || !space.showReadingTitle) {
            GlanceIbmText(context, page, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
        }
        if (!enlarged && size.height >= 164.dp) {
            Spacer(GlanceModifier.height(WidgetDimensions.denseGap))
            val goalText = if (remaining == null) status else context.resources.getQuantityString(
                R.plurals.glance_quran_pages_remaining,
                remaining,
                WidgetNumerals.text(remaining.toString(), language),
            )
            if (reading.done != null && reading.total != null) {
                DirectionalPair(mirrored, {
                    GlanceIbmText(context, goalText, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
                }, {
                    GlanceIbmText(
                        context,
                        context.getString(
                            R.string.glance_progress_short,
                            WidgetNumerals.text(reading.done.toString(), language),
                            WidgetNumerals.text(reading.total.toString(), language),
                        ),
                        theme.muted,
                        WidgetTypography.CAPTION_SP,
                        FontWeight.Bold,
                    )
                })
            } else {
                GlanceIbmText(context, goalText, theme.muted, WidgetTypography.CAPTION_SP, FontWeight.Medium)
            }
        }
        if (!minimal && !enlarged && size.height >= 200.dp) {
            Spacer(GlanceModifier.height(WidgetDimensions.progressGap))
            val percent = (reading.fraction.coerceIn(0f, 1f) * 100f).roundToInt().coerceIn(0, 100)
            WirdTrack(
                context,
                theme,
                trackWidth,
                reading.fraction,
                rtl = language == "ar",
                description = context.getString(R.string.glance_interval_progress, localizedDigits(percent.toString(), language)),
            )
        }
        Spacer(GlanceModifier.height(WidgetDimensions.headerGap))
        Box(
            GlanceModifier.fillMaxWidth()
                .background(theme.color(context, if (enlarged) theme.raised else theme.selected))
                .padding(horizontal = 10.dp, vertical = 8.dp)
                .cornerRadius(WidgetDimensions.chipRadius),
            contentAlignment = Alignment.Center,
        ) {
            GlanceIbmText(
                context,
                context.getString(if (enlarged) R.string.glance_quran_continue_short else R.string.glance_quran_continue),
                if (enlarged) theme.goldText else theme.selectedText,
                if (enlarged) WidgetTypography.CAPTION_SP else WidgetTypography.BODY_SP,
                FontWeight.Bold,
                align = TextAlign.Center,
            )
        }
    }
}
