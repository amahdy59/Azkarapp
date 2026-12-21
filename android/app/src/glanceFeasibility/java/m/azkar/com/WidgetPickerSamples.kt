package m.azkar.com

import android.content.Context
import android.widget.RemoteViews
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.compose
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runBlocking

/** Deterministic, non-personal specimens shared by picker evidence and preview publishing. */
object WidgetPickerSamples {
    @JvmStatic fun widthDp(index: Int) = ConfigurableGlance.entries[index].defaultSize.width.value.toInt()
    @JvmStatic fun heightDp(index: Int) = ConfigurableGlance.entries[index].defaultSize.height.value.toInt()

    internal suspend fun compose(context: Context, kind: ConfigurableGlance, language: String): RemoteViews =
        ConfigurationSpecimen(kind, false, language, "midnight", kind.defaultSize,
            if (kind == ConfigurableGlance.MORNING) "after-sunrise" else null)
            .compose(context, size = kind.defaultSize)

    @JvmStatic fun render(context: Context, index: Int, language: String): RemoteViews = runBlocking(Dispatchers.Default) {
        val kind = ConfigurableGlance.entries[index]
        compose(context, kind, language)
    }

    @JvmStatic fun renderMatrixSample(context: Context, index: Int, language: String,
        theme: String, width: Int, height: Int, minimal: Boolean, scene: String?): RemoteViews =
        runBlocking(Dispatchers.Default) {
            val size = DpSize(width.dp, height.dp)
            ConfigurationSpecimen(ConfigurableGlance.entries[index], minimal, language, theme, size, scene)
                .compose(context, size = size)
        }
}
