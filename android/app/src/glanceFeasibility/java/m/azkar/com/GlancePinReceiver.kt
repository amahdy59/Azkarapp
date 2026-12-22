package m.azkar.com

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/** Applies Hub-selected theme and text size immediately when a user pins a Glance widget. */
class GlancePinReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val widgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) return
        val provider = AppWidgetManager.getInstance(context).getAppWidgetInfo(widgetId)?.provider ?: return
        val kind = ConfigurableGlance.forReceiver(provider.className) ?: return
        val theme = intent.getStringExtra("theme")
        val textSize = intent.getStringExtra("textSize")
        val settings = GlancePreferences.decode(theme = theme, language = "app", layout = "auto", textSize = textSize)
        GlanceInstanceSettings.save(context, widgetId, settings)
        val pending = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                GlanceInstanceSettings.refresh(context.applicationContext, kind, widgetId)
            } finally {
                pending.finish()
            }
        }
    }
}
