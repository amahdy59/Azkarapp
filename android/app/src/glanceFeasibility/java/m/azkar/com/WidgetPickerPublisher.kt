package m.azkar.com

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.app.Activity
import android.app.Application
import android.content.ComponentName
import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.database.Cursor
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import androidx.annotation.RequiresApi
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

/** Publishes representative previews only. The picker never receives a user's reading data. */
internal object WidgetPickerPublisher {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private val lock = Mutex()
    private var blockedStamp: String? = null
    private var retry: Job? = null

    fun request(context: Context) {
        if (Build.VERSION.SDK_INT < 35) return
        val app = context.applicationContext
        scope.launch { publish(app) }
    }

    @RequiresApi(35)
    private suspend fun publish(context: Context) = lock.withLock {
        val language = if (context.resources.configuration.locales[0].language == "ar") "ar" else "en"
        val updated = context.packageManager.getPackageInfo(context.packageName, 0).lastUpdateTime
        val stamp = "1:$updated:$language"
        if (blockedStamp == stamp) return@withLock
        retry?.cancel()
        blockedStamp = null
        val receipts = context.getSharedPreferences("glance_picker_previews", Context.MODE_PRIVATE)
        val manager = AppWidgetManager.getInstance(context)
        var limited = false
        for (kind in ConfigurableGlance.entries) {
            if (receipts.getString(kind.name, null) == stamp) continue
            try {
                val views = WidgetPickerSamples.compose(context, kind, language)
                val accepted = manager.setWidgetPreview(ComponentName(context, kind.receiver),
                    AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN, views)
                if (accepted) receipts.edit().putString(kind.name, stamp).apply()
                else limited = true
            } catch (failure: Exception) {
                // The packaged preview remains available if publication is unavailable.
                Log.w("GlancePicker", "Could not publish preview for ${kind.name}", failure)
            }
        }
        if (limited) {
            blockedStamp = stamp
            // Android's default preview limit resets hourly. Retry while this process
            // is alive, and also retry on the next process launch.
            retry = scope.launch {
                delay(60 * 60 * 1000L)
                lock.withLock { if (blockedStamp == stamp) blockedStamp = null }
                request(context)
            }
        }
    }
}

/** Publishes once per installed version and locale when an activity first resumes. */
class WidgetPickerInitProvider : ContentProvider() {
    override fun onCreate(): Boolean {
        context?.let { app ->
            if (Build.VERSION.SDK_INT >= 35) {
                // Prefer a visible app launch for the initial publication.
                (app.applicationContext as? Application)?.registerActivityLifecycleCallbacks(
                    object : Application.ActivityLifecycleCallbacks {
                        override fun onActivityResumed(activity: Activity) {
                            WidgetPickerPublisher.request(activity.applicationContext)
                        }
                        override fun onActivityCreated(activity: Activity, state: Bundle?) = Unit
                        override fun onActivityStarted(activity: Activity) = Unit
                        override fun onActivityPaused(activity: Activity) = Unit
                        override fun onActivityStopped(activity: Activity) = Unit
                        override fun onActivitySaveInstanceState(activity: Activity, state: Bundle) = Unit
                        override fun onActivityDestroyed(activity: Activity) = Unit
                    }
                )
            }
        }
        return true
    }
    override fun query(uri: Uri, projection: Array<out String>?, selection: String?,
        selectionArgs: Array<out String>?, sortOrder: String?): Cursor? = null
    override fun getType(uri: Uri): String? = null
    override fun insert(uri: Uri, values: ContentValues?): Uri? = null
    override fun delete(uri: Uri, selection: String?, selectionArgs: Array<out String>?): Int = 0
    override fun update(uri: Uri, values: ContentValues?, selection: String?,
        selectionArgs: Array<out String>?): Int = 0
}
