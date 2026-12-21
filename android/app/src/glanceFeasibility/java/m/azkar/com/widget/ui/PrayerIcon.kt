package m.azkar.com.widget.ui

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.ColorFilter
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.layout.height
import androidx.glance.layout.width
import m.azkar.com.R

/** Existing prayer glyph set, kept at a fixed square size in every card. */
@Composable
fun PrayerIcon(context: Context, theme: WidgetTheme, id: String, selected: Boolean = false, size: Int = 18) {
    val light = theme.surface == R.color.glance_surface_light || theme.surface == R.color.glance_surface_ivory ||
        theme.surface == R.color.glance_surface_material_light
    val icon = when (id) {
        "fajr", "shorouk" -> if (light) R.drawable.widget_icon_sunrise else R.drawable.widget_icon_sunrise_night
        "dhuhr", "duha" -> if (light) R.drawable.widget_icon_sun else R.drawable.widget_icon_sun_night
        "asr" -> if (light) R.drawable.widget_icon_cloud_sun else R.drawable.widget_icon_cloud_sun_night
        "maghrib" -> if (light) R.drawable.widget_icon_sunset else R.drawable.widget_icon_sunset_night
        else -> if (light) R.drawable.widget_icon_moon else R.drawable.widget_icon_moon_night
    }
    Image(ImageProvider(icon), contentDescription = null,
        modifier = GlanceModifier.width(size.dp).height(size.dp), colorFilter = ColorFilter.tint(theme.color(context, if (selected) theme.selectedText else theme.goldText)))
}
