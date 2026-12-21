package m.azkar.com

import android.content.Context
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.state.updateAppWidgetState
import org.json.JSONObject

internal data class GlancePreferences(val theme: String = "app", val language: String = "app", val layout: String = "auto") {
    fun languageFor(planLanguage: String): String =
        if (language in languages.drop(1)) language else if (planLanguage == "ar") "ar" else "en"

    fun themeFor(appTheme: String): String = if (theme == "app") appTheme else theme
    val minimal: Boolean get() = layout == "minimal"

    companion object {
        val themes = listOf("app", "midnight", "light", "dark", "emerald", "ivory", "graphite", "amoled", "material")
        val languages = listOf("app", "ar", "en")
        val layouts = listOf("auto", "minimal")
        fun decode(theme: String?, language: String?, layout: String?) = GlancePreferences(
            theme?.takeIf { it in themes } ?: "app",
            language?.takeIf { it in languages } ?: "app",
            layout?.takeIf { it in layouts } ?: "auto",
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
        return GlancePreferences.decode(values.getString("theme-$id", null),
            values.getString("language-$id", null), values.getString("layout-$id", null))
    }

    fun save(context: Context, id: Int, settings: GlancePreferences): Boolean =
        store(context).edit().putString("theme-$id", settings.theme)
            .putString("language-$id", settings.language).putString("layout-$id", settings.layout).commit()

    fun remove(context: Context, id: Int) {
        store(context).edit().remove("theme-$id").remove("language-$id").remove("layout-$id").apply()
    }

    fun theme(context: Context, id: Int, plan: JSONObject, settings: GlancePreferences): String {
        val preset = if (context.getSharedPreferences(FeasibilityData.PREFS, Context.MODE_PRIVATE)
                .getBoolean("fixture", false)) plan.optString("theme", "midnight")
            else WidgetAppearance.mode(context, id)
        return settings.themeFor(preset)
    }
}
