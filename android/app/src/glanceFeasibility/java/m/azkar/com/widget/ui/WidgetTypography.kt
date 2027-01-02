package m.azkar.com.widget.ui

import android.content.Context
import android.graphics.Paint
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Typeface
import android.os.Build
import android.text.Layout
import android.text.StaticLayout
import android.text.TextDirectionHeuristics
import android.text.TextUtils
import android.text.TextPaint
import android.util.TypedValue
import android.widget.RemoteViews
import androidx.annotation.ColorRes
import androidx.compose.runtime.Composable
import androidx.compose.runtime.compositionLocalOf
import androidx.core.content.res.ResourcesCompat
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.LocalSize
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.glance.layout.size
import androidx.glance.text.FontWeight
import androidx.glance.text.TextAlign
import m.azkar.com.R
import kotlin.math.ceil

/** Per-widget user-selected typography size applied uniformly across Glance widgets. */
val LocalWidgetTextSize = compositionLocalOf { "standard" }
val LocalWidgetFontType = compositionLocalOf { "ibm" }

/**
 * Unified baseline type scale and IBM Plex Sans Arabic renderer shared across all Glance widgets.
 * Uses provider-rendered glyphs with accessibility descriptions because launchers can
 * reuse TextViews without reapplying their XML font family.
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

    fun selectedTypeface(context: Context, family: String, weight: FontWeight): Typeface {
        val bold = weight == FontWeight.Bold
        val medium = weight == FontWeight.Medium
        val resource = when (family) {
            "ibm" -> when {
                bold -> R.font.ibm_plex_sans_arabic_semibold
                medium -> R.font.ibm_plex_sans_arabic_medium
                else -> R.font.ibm_plex_sans_arabic_regular
            }
            "noto" -> R.font.noto_sans_arabic
            "cairo" -> R.font.cairo_variable
            else -> null
        }
        val base = resource?.let { runCatching { ResourcesCompat.getFont(context, it) }.getOrNull() }
            ?: if (family == "classic") Typeface.SERIF else Typeface.SANS_SERIF
        if (family == "ibm") return base
        return if (Build.VERSION.SDK_INT >= 28) {
            Typeface.create(base, if (bold) 600 else if (medium) 500 else 400, false)
        } else {
            Typeface.create(base, if (bold) Typeface.BOLD else Typeface.NORMAL)
        }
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
    maxWidth: Dp = (LocalSize.current.width.value - 32f).coerceAtLeast(48f).dp,
    includeFontPadding: Boolean = true,
) {
    val textSize = LocalWidgetTextSize.current
    val fontType = LocalWidgetFontType.current
    val osScale = context.resources.configuration.fontScale
    val sizeSp = WidgetTypography.sp(baseSp, textSize, osScale)
    // Launchers may reapply an existing TextView without reinflating its fontFamily.
    // Render the selected face in the provider process and retain the text as the
    // accessibility description of the RemoteViews image.
    val metrics = context.resources.displayMetrics
    val density = metrics.density
    val paint = TextPaint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
        typeface = WidgetTypography.selectedTypeface(context, fontType, weight)
        this.textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, sizeSp, metrics)
        color = context.getColor(colorRes)
        textLocale = context.resources.configuration.locales[0]
    }
    val available = (maxWidth.value * density).toInt().coerceAtLeast(1)
    val width = ceil(Layout.getDesiredWidth(text, paint).toDouble()).toInt().coerceIn(1, available)
    val layout = StaticLayout.Builder.obtain(text, 0, text.length, paint, width)
        .setAlignment(if (align == TextAlign.Center) Layout.Alignment.ALIGN_CENTER else Layout.Alignment.ALIGN_NORMAL)
        .setTextDirection(TextDirectionHeuristics.FIRSTSTRONG_LTR)
        .setIncludePad(includeFontPadding)
        .setMaxLines(maxLines.coerceAtLeast(1))
        .setEllipsize(TextUtils.TruncateAt.END)
        .build()
    val height = layout.height.coerceAtLeast(1)
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).apply {
        this.density = metrics.densityDpi
        layout.draw(Canvas(this))
    }
    val views = RemoteViews(context.packageName, R.layout.glance_widget_glyphs).apply {
        setImageViewBitmap(R.id.glance_widget_glyphs, bitmap)
        setContentDescription(R.id.glance_widget_glyphs, text)
    }
    AndroidRemoteViews(views, modifier.size((width / density).dp, (height / density).dp))
}
