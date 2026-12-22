package m.azkar.com

import android.content.Context
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.res.ResourcesCompat
import androidx.core.view.ViewCompat
import m.azkar.com.widget.ui.WidgetTheme

/** Shared IBM Plex Sans Arabic UI controls for Widget Hub and Per-Widget Configurator. */
internal object WidgetUiKit {
    data class ShellPalette(
        val surface: Int,
        val card: Int,
        val pill: Int,
        val text: Int,
        val muted: Int,
        val accent: Int,
        val onAccent: Int,
        val stroke: Int,
        val lightBars: Boolean,
    )

    fun shellPalette(context: Context, mode: String): ShellPalette {
        val theme = WidgetTheme.forMode(mode, context)
        val isLight = mode == "light" || mode == "ivory"
        val accentColor = context.getColor(theme.selected)
        return ShellPalette(
            surface = context.getColor(theme.surface),
            card = context.getColor(theme.raised),
            pill = context.getColor(theme.track),
            text = context.getColor(theme.text),
            muted = context.getColor(theme.muted),
            accent = accentColor,
            onAccent = context.getColor(theme.selectedText),
            stroke = if (isLight) 0x26000000 else 0x33FFFFFF,
            lightBars = isLight,
        )
    }

    fun ibmFont(context: Context): Typeface? =
        runCatching { ResourcesCompat.getFont(context, R.font.ibm_plex_sans_arabic) }.getOrNull()

    fun px(context: Context, dp: Int): Int =
        (context.resources.displayMetrics.density * dp + 0.5f).toInt()

    fun panel(
        context: Context,
        color: Int,
        radiusDp: Int,
        strokeWidthDp: Int = 0,
        strokeColor: Int = 0,
    ): GradientDrawable = GradientDrawable().apply {
        setColor(color)
        cornerRadius = px(context, radiusDp).toFloat()
        if (strokeWidthDp > 0) setStroke(px(context, strokeWidthDp), strokeColor)
    }

    fun sectionHeading(context: Context, text: String, palette: ShellPalette, font: Typeface?): TextView =
        TextView(context).apply {
            this.text = text
            textSize = 15f
            setTextColor(palette.muted)
            setTypeface(font, Typeface.BOLD)
            setPadding(0, px(context, 14), 0, px(context, 8))
            ViewCompat.setAccessibilityHeading(this, true)
        }

    fun segmentedRow(
        context: Context,
        labels: List<String>,
        tags: List<String> = emptyList(),
        selectedIndex: Int,
        palette: ShellPalette,
        font: Typeface?,
        onSelect: (Int) -> Unit,
    ): LinearLayout {
        val selectedDesc = context.getString(R.string.glance_config_selected)
        val notSelectedDesc = context.getString(R.string.glance_config_not_selected)
        return LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            background = panel(context, palette.pill, 14)
            setPadding(px(context, 4), px(context, 4), px(context, 4), px(context, 4))
            for ((index, label) in labels.withIndex()) {
                val active = index == selectedIndex
                val button = Button(context).apply {
                    text = label
                    if (index < tags.size) tag = tags[index]
                    isAllCaps = false
                    textSize = 14f
                    setTypeface(font, if (active) Typeface.BOLD else Typeface.NORMAL)
                    minHeight = px(context, 44)
                    minimumHeight = px(context, 44)
                    setPadding(px(context, 10), px(context, 6), px(context, 10), px(context, 6))
                    setTextColor(if (active) palette.onAccent else palette.text)
                    background = panel(context, if (active) palette.accent else 0x00000000, 11)
                    stateListAnimator = null
                    isSelected = active
                    ViewCompat.setStateDescription(this, if (active) selectedDesc else notSelectedDesc)
                    setOnClickListener { onSelect(index) }
                }
                addView(button, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply {
                    if (index > 0) marginStart = px(context, 4)
                })
            }
        }
    }

    fun themeSwatchCarousel(
        context: Context,
        themeKeys: List<String>,
        labelResIds: List<Int>,
        appTheme: String,
        selectedKey: String,
        palette: ShellPalette,
        font: Typeface?,
        tagPrefix: String,
        onSelect: (String) -> Unit,
    ): HorizontalScrollView {
        val selectedDesc = context.getString(R.string.glance_config_selected)
        val notSelectedDesc = context.getString(R.string.glance_config_not_selected)
        val row = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(0, px(context, 2), 0, px(context, 4))
        }
        for ((index, key) in themeKeys.withIndex()) {
            val active = key == selectedKey
            val resolvedKey = if (key == "app") appTheme else key
            val previewTheme = WidgetTheme.forMode(resolvedKey, context)
            val swatchCard = LinearLayout(context).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER_HORIZONTAL
                tag = "$tagPrefix$key"
                isClickable = true
                isFocusable = true
                isSelected = active
                minimumWidth = px(context, 84)
                minimumHeight = px(context, 64)
                setPadding(px(context, 10), px(context, 8), px(context, 10), px(context, 8))
                background = panel(
                    context,
                    palette.card,
                    14,
                    strokeWidthDp = if (active) 2 else 1,
                    strokeColor = if (active) palette.accent else palette.stroke,
                )
                ViewCompat.setStateDescription(this, if (active) selectedDesc else notSelectedDesc)
                setOnClickListener { onSelect(key) }
            }
            // Dual-tone mini badge: widget surface + accent dot
            val previewPill = LinearLayout(context).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER
                background = panel(
                    context,
                    context.getColor(previewTheme.surface),
                    10,
                    strokeWidthDp = 1,
                    strokeColor = palette.stroke,
                )
                setPadding(px(context, 10), px(context, 6), px(context, 10), px(context, 6))
                addView(View(context).apply {
                    background = panel(context, context.getColor(previewTheme.selected), 6)
                }, LinearLayout.LayoutParams(px(context, 14), px(context, 14)))
                addView(View(context).apply {
                    background = panel(context, context.getColor(previewTheme.text), 4)
                }, LinearLayout.LayoutParams(px(context, 18), px(context, 6)).apply {
                    marginStart = px(context, 5)
                })
            }
            swatchCard.addView(previewPill, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT))
            swatchCard.addView(TextView(context).apply {
                text = context.getString(labelResIds[index])
                textSize = 12.5f
                gravity = Gravity.CENTER
                setTypeface(font, if (active) Typeface.BOLD else Typeface.NORMAL)
                setTextColor(if (active) palette.text else palette.muted)
                setPadding(0, px(context, 6), 0, 0)
            })
            row.addView(swatchCard, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
                if (index > 0) marginStart = px(context, 8)
            })
        }
        return HorizontalScrollView(context).apply {
            isHorizontalScrollBarEnabled = false
            addView(row)
        }
    }
}
