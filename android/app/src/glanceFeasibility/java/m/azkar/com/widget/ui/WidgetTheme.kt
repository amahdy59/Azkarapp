package m.azkar.com.widget.ui

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.glance.unit.ColorProvider
import m.azkar.com.R
import m.azkar.com.widget.domain.PrayerUrgency

/** Figma's three solid widget palettes, expressed as Android color resources. */
data class WidgetTheme(
    val surface: Int, val raised: Int, val text: Int, val muted: Int, val goldText: Int,
    val selected: Int, val selectedText: Int, val track: Int,
    val upcoming: Int, val preparing: Int, val soon: Int
) {
    fun color(context: Context, resource: Int) = ColorProvider(Color(context.getColor(resource)))

    fun urgency(urgency: PrayerUrgency): Int = when (urgency) {
        PrayerUrgency.UPCOMING -> upcoming
        PrayerUrgency.GET_READY -> preparing
        PrayerUrgency.STARTING_SOON -> soon
    }

    companion object {
        fun forMode(mode: String): WidgetTheme = when (mode) {
            "light" -> WidgetTheme(R.color.glance_surface_light, R.color.glance_raised_light,
                R.color.glance_text_light, R.color.glance_muted_light, R.color.glance_gold_text_light,
                R.color.glance_selected_light, R.color.glance_selected_text, R.color.glance_track_light,
                R.color.glance_upcoming_light, R.color.glance_prepare_light, R.color.glance_soon_light)
            "dark" -> WidgetTheme(R.color.glance_surface_dark, R.color.glance_raised_dark,
                R.color.glance_text_dark, R.color.glance_muted_dark, R.color.glance_gold_text_dark,
                R.color.glance_selected_dark, R.color.glance_selected_text, R.color.glance_track_dark,
                R.color.glance_upcoming_dark, R.color.glance_prepare_dark, R.color.glance_soon_dark)
            else -> WidgetTheme(R.color.glance_surface_night, R.color.glance_raised_night,
                R.color.glance_text_night, R.color.glance_muted_night, R.color.glance_gold_text_night,
                R.color.glance_selected_dark, R.color.glance_selected_text, R.color.glance_track_night,
                R.color.glance_upcoming_dark, R.color.glance_prepare_dark, R.color.glance_soon_dark)
        }
    }
}
