package m.azkar.com.widget.ui

import android.content.Context
import android.content.res.Configuration
import androidx.compose.ui.graphics.Color
import androidx.glance.unit.ColorProvider
import m.azkar.com.R
import m.azkar.com.widget.domain.PrayerUrgency

/** Solid widget palettes expressed as Android color resources. */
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
        fun forMode(mode: String, context: Context? = null): WidgetTheme = when (mode) {
            "emerald" -> palette("emerald")
            "ivory" -> palette("ivory")
            "graphite" -> palette("graphite")
            "amoled" -> palette("amoled")
            "material" -> if (context != null &&
                context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES)
                palette("material_dark") else palette("material_light")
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

        private fun palette(mode: String): WidgetTheme = when (mode) {
            "emerald" -> WidgetTheme(R.color.glance_surface_emerald, R.color.glance_raised_emerald,
                R.color.glance_text_emerald, R.color.glance_muted_emerald, R.color.glance_gold_text_emerald,
                R.color.glance_selected_emerald, R.color.glance_selected_text_emerald, R.color.glance_track_emerald,
                R.color.glance_upcoming_emerald, R.color.glance_prepare_emerald, R.color.glance_soon_emerald)
            "ivory" -> WidgetTheme(R.color.glance_surface_ivory, R.color.glance_raised_ivory,
                R.color.glance_text_ivory, R.color.glance_muted_ivory, R.color.glance_gold_text_ivory,
                R.color.glance_selected_ivory, R.color.glance_selected_text_ivory, R.color.glance_track_ivory,
                R.color.glance_upcoming_ivory, R.color.glance_prepare_ivory, R.color.glance_soon_ivory)
            "graphite" -> WidgetTheme(R.color.glance_surface_graphite, R.color.glance_raised_graphite,
                R.color.glance_text_graphite, R.color.glance_muted_graphite, R.color.glance_gold_text_graphite,
                R.color.glance_selected_graphite, R.color.glance_selected_text_graphite, R.color.glance_track_graphite,
                R.color.glance_upcoming_graphite, R.color.glance_prepare_graphite, R.color.glance_soon_graphite)
            "amoled" -> WidgetTheme(R.color.glance_surface_amoled, R.color.glance_raised_amoled,
                R.color.glance_text_amoled, R.color.glance_muted_amoled, R.color.glance_gold_text_amoled,
                R.color.glance_selected_amoled, R.color.glance_selected_text_amoled, R.color.glance_track_amoled,
                R.color.glance_upcoming_amoled, R.color.glance_prepare_amoled, R.color.glance_soon_amoled)
            "material_dark" -> WidgetTheme(R.color.glance_surface_material_dark, R.color.glance_raised_material_dark,
                R.color.glance_text_material_dark, R.color.glance_muted_material_dark, R.color.glance_gold_text_material_dark,
                R.color.glance_selected_material_dark, R.color.glance_selected_text_material_dark, R.color.glance_track_material_dark,
                R.color.glance_upcoming_material_dark, R.color.glance_prepare_material_dark, R.color.glance_soon_material_dark)
            else -> WidgetTheme(R.color.glance_surface_material_light, R.color.glance_raised_material_light,
                R.color.glance_text_material_light, R.color.glance_muted_material_light, R.color.glance_gold_text_material_light,
                R.color.glance_selected_material_light, R.color.glance_selected_text_material_light, R.color.glance_track_material_light,
                R.color.glance_upcoming_material_light, R.color.glance_prepare_material_light, R.color.glance_soon_material_light)
        }
    }
}
