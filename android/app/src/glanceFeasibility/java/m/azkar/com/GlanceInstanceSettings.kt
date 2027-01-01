package m.azkar.com

import android.content.Context
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.state.updateAppWidgetState
import org.json.JSONObject

internal data class GlancePreferences(
    val theme: String = "app",
    val language: String = "app",
    val layout: String = "auto",
    val textSize: String = "standard",
    val fontType: String = "ibm",
    val dateFormat: String = "weekday-date",
    val showSettingsButton: Boolean = true,
) {
    fun languageFor(planLanguage: String): String =
        if (language in languages.drop(1)) language else if (planLanguage == "ar") "ar" else "en"

    fun themeFor(appTheme: String): String = if (theme == "app") appTheme else theme
    val minimal: Boolean get() = layout == "minimal"

    companion object {
        val themes = listOf("app", "midnight", "light", "dark", "emerald", "ivory", "graphite", "amoled", "material")
        val languages = listOf("app", "ar", "en")
        val layouts = listOf("auto", "minimal")
        val textSizes = listOf("standard", "large", "xlarge")
        val fontTypes = listOf("system", "ibm", "noto", "cairo", "classic")
        val dateFormats = listOf("weekday-date", "long", "numeric")

        fun decode(
            theme: String?,
            language: String?,
            layout: String?,
            textSize: String? = null,
            fontType: String? = null,
            dateFormat: String? = null,
            showSettingsButton: Boolean = true,
        ) = GlancePreferences(
            theme = theme?.takeIf { it in themes } ?: "app",
            language = language?.takeIf { it in languages } ?: "app",
            layout = layout?.takeIf { it in layouts } ?: "auto",
            textSize = textSize?.takeIf { it in textSizes } ?: "standard",
            fontType = fontType?.takeIf { it in fontTypes } ?: "ibm",
            dateFormat = dateFormat?.takeIf { it in dateFormats } ?: "weekday-date",
            showSettingsButton = showSettingsButton,
        )
    }
}

internal object GlanceInstanceSettings {
    // The plan and choices live outside Glance's store. Invalidate an active
    // composition when either changes, including a countdown tick.
    val revision = longPreferencesKey("azkar_widget_revision")

    suspend fun refresh(context: Context, kind: ConfigurableGlance, id: Int) {
        val glanceId = GlanceAppWidgetManager(context).getGlanceIdBy(id)
        updateAppWidgetState(context, glanceId) { state ->
            state[revision] = (state[revision] ?: 0L) + 1
        }
        kind.widget().update(context, glanceId)
    }

    private fun store(context: Context) = context.getSharedPreferences("glance_widget_instances", Context.MODE_PRIVATE)

    fun read(context: Context, id: Int): GlancePreferences {
        val values = store(context)
        return GlancePreferences.decode(
            theme = values.getString("theme-$id", null),
            language = values.getString("language-$id", null),
            layout = values.getString("layout-$id", null),
            textSize = values.getString("text-size-$id", null),
            fontType = values.getString("font-type-$id", null),
            dateFormat = values.getString("date-format-$id", null),
            showSettingsButton = values.getBoolean("settings-button-$id", true),
        )
    }

    fun save(context: Context, id: Int, settings: GlancePreferences): Boolean =
        store(context).edit()
            .putString("theme-$id", settings.theme)
            .putString("language-$id", settings.language)
            .putString("layout-$id", settings.layout)
            .putString("text-size-$id", settings.textSize)
            .putString("font-type-$id", settings.fontType)
            .putString("date-format-$id", settings.dateFormat)
            .putBoolean("settings-button-$id", settings.showSettingsButton)
            .commit()

    fun remove(context: Context, id: Int) {
        store(context).edit()
            .remove("theme-$id")
            .remove("language-$id")
            .remove("layout-$id")
            .remove("text-size-$id")
            .remove("font-type-$id")
            .remove("date-format-$id")
            .remove("settings-button-$id")
            .apply()
    }

    fun theme(context: Context, id: Int, plan: JSONObject, settings: GlancePreferences): String {
        val preset = if (context.getSharedPreferences(FeasibilityData.PREFS, Context.MODE_PRIVATE)
                .getBoolean("fixture", false)) plan.optString("theme", "midnight")
            else WidgetAppearance.mode(context, id)
        return settings.themeFor(preset)
    }
}
