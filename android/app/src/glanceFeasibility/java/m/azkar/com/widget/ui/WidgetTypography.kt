package m.azkar.com.widget.ui

import android.content.Context
import android.graphics.Paint
import android.graphics.Typeface
import android.text.TextPaint
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import androidx.annotation.ColorRes
import androidx.compose.runtime.Composable
import androidx.compose.runtime.compositionLocalOf
import androidx.core.content.res.ResourcesCompat
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.layout.wrapContentHeight
import androidx.glance.layout.wrapContentWidth
import androidx.glance.text.FontWeight
import androidx.glance.text.TextAlign
import m.azkar.com.R

/** Per-widget user-selected typography size applied uniformly across all six Glance widgets. */
val LocalWidgetTextSize = compositionLocalOf { "standard" }

/**
 * Unified baseline type scale and IBM Plex Sans Arabic renderer shared across all Glance widgets.
 * Uses AndroidRemoteViews text templates so Launcher processes resolve the bundled font natively
 * on API 28+ while preserving full system sp scaling and TalkBack semantics.
 */
object WidgetTypography {
    const val CAPTION_SP = 13f
    const val BODY_SP = 15f
    const val TITLE_SP = 18f
    const val METRIC_SP = 24f
    const val HERO_SP = 30f

    fun multiplier(textSize: String, osFontScale: Float = 1f): Float {
        val raw = when (textSize) {
            "large" -> 1.15f
            "xlarge" -> 1.30f
            else -> 1.0f
        }
        if (osFontScale <= 1.25f) return raw
        val maxCombined = 2.15f
        return raw.coerceAtMost(maxCombined / osFontScale.coerceAtLeast(1f)).coerceAtLeast(1.0f)
    }

    fun sp(baseSp: Float, textSize: String, osFontScale: Float = 1f): Float =
        (baseSp * multiplier(textSize, osFontScale)).coerceAtLeast(12f)

    fun typeface(context: Context, weight: FontWeight = FontWeight.Normal): Typeface {
        val fontRes = when (weight) {
            FontWeight.Bold -> R.font.ibm_plex_sans_arabic_semibold
            FontWeight.Medium -> R.font.ibm_plex_sans_arabic_medium
            else -> R.font.ibm_plex_sans_arabic_regular
        }
        return runCatching { ResourcesCompat.getFont(context, fontRes) }.getOrNull()
            ?: if (weight == FontWeight.Bold) Typeface.DEFAULT_BOLD else Typeface.DEFAULT
    }

    fun textPaint(context: Context, weight: FontWeight = FontWeight.Bold): TextPaint =
        TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            typeface = typeface(context, weight)
            textLocale = context.resources.configuration.locales[0]
        }
}

@Composable
fun GlanceIbmText(
    context: Context,
    text: String,
    @ColorRes colorRes: Int,
    baseSp: Float,
    weight: FontWeight = FontWeight.Normal,
    maxLines: Int = 1,
    align: TextAlign = TextAlign.Start,
    modifier: GlanceModifier = GlanceModifier,
) {
    val textSize = LocalWidgetTextSize.current
    val osScale = context.resources.configuration.fontScale
    val sizeSp = WidgetTypography.sp(baseSp, textSize, osScale)
    val centered = align == TextAlign.Center
    val layout = when (weight) {
        FontWeight.Bold -> if (centered) R.layout.glance_ibm_text_bold_center else R.layout.glance_ibm_text_bold
        FontWeight.Medium -> if (centered) R.layout.glance_ibm_text_medium_center else R.layout.glance_ibm_text_medium
        else -> if (centered) R.layout.glance_ibm_text_regular_center else R.layout.glance_ibm_text_regular
    }
    val rtl = context.resources.configuration.layoutDirection == View.LAYOUT_DIRECTION_RTL
    val views = RemoteViews(context.packageName, layout).apply {
        setTextViewText(R.id.glance_ibm_text, text)
        setTextViewTextSize(R.id.glance_ibm_text, TypedValue.COMPLEX_UNIT_SP, sizeSp)
        setTextColor(R.id.glance_ibm_text, context.getColor(colorRes))
        setInt(R.id.glance_ibm_text, "setMaxLines", maxLines)
        setInt(R.id.glance_ibm_text, "setLayoutDirection", if (rtl) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR)
    }
    AndroidRemoteViews(views, modifier.wrapContentWidth().wrapContentHeight())
}
