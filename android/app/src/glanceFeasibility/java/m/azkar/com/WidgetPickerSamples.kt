package m.azkar.com

import android.content.Context
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.RemoteViews
import android.widget.TextView
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.compose
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withContext

/** Deterministic, non-personal specimens shared by picker evidence and preview publishing. */
object WidgetPickerSamples {
    @JvmStatic fun widthDp(index: Int) = ConfigurableGlance.entries[index].defaultSize.width.value.toInt()
    @JvmStatic fun heightDp(index: Int) = ConfigurableGlance.entries[index].defaultSize.height.value.toInt()

    internal suspend fun compose(context: Context, kind: ConfigurableGlance, language: String): RemoteViews {
        repeat(5) {
            val views = ConfigurationSpecimen(kind, false, language, "midnight", kind.defaultSize,
                if (kind == ConfigurableGlance.MORNING) "after-sunrise" else null)
                .compose(context, size = kind.defaultSize)
            val hasText = withContext(Dispatchers.Main) {
                hasText(views.apply(context, FrameLayout(context)))
            }
            if (hasText) return views
            delay(100)
        }
        error("Blank picker specimen for ${kind.name} / $language")
    }

    private fun hasText(view: View): Boolean =
        (view is TextView && !view.text.isNullOrBlank()) ||
            (view is ImageView && view.id == R.id.glance_widget_glyphs &&
                view.drawable != null && !view.contentDescription.isNullOrBlank()) ||
            (view is ViewGroup && (0 until view.childCount).any { hasText(view.getChildAt(it)) })

    @JvmStatic fun render(context: Context, index: Int, language: String): RemoteViews = runBlocking(Dispatchers.Default) {
        val kind = ConfigurableGlance.entries[index]
        compose(context, kind, language)
    }

    @JvmStatic @JvmOverloads fun renderMatrixSample(context: Context, index: Int, language: String,
        theme: String, width: Int, height: Int, minimal: Boolean, scene: String?,
        dateFormat: String = "weekday-date"): RemoteViews =
        runBlocking(Dispatchers.Default) {
            val size = DpSize(width.dp, height.dp)
            ConfigurationSpecimen(ConfigurableGlance.entries[index], minimal, language, theme, size, scene, dateFormat = dateFormat)
                .compose(context, size = size)
        }
}
