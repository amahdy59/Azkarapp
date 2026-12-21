package m.azkar.com

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import m.azkar.com.widget.scheduling.PrayerRefreshPolicy

/** System events and two shared, inexact alarms drive all placed Glance preview instances. */
class GlancePrayerRefreshReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action !in setOf(BOUNDARY, MINUTE, PLAN_CHANGED, Intent.ACTION_BOOT_COMPLETED,
                Intent.ACTION_DATE_CHANGED, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED,
                Intent.ACTION_LOCALE_CHANGED, Intent.ACTION_MY_PACKAGE_REPLACED)) return
        val pending = goAsync()
        val app = context.applicationContext
        if (intent.action == Intent.ACTION_LOCALE_CHANGED || intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            WidgetPickerPublisher.request(app)
        }
        CoroutineScope(Dispatchers.Default).launch {
            try {
                updatePreviewWidgets(app, prayerOnly = intent.action == MINUTE)
            } catch (failure: Exception) {
                android.util.Log.w("GlancePreview", "Prayer update failed", failure)
            } finally {
                try { schedule(app) } finally { pending.finish() }
            }
        }
    }

    companion object {
        const val PLAN_CHANGED = "m.azkar.com.WIDGET_TIMETABLE_CHANGED"
        private const val BOUNDARY = "m.azkar.com.GLANCE_PRAYER_BOUNDARY"
        private const val MINUTE = "m.azkar.com.GLANCE_PRAYER_MINUTE"

        fun schedule(context: Context) {
            val alarms = context.getSystemService(AlarmManager::class.java) ?: return
            fun operation(action: String) = PendingIntent.getBroadcast(context, 0,
                Intent(context, GlancePrayerRefreshReceiver::class.java).setAction(action),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val boundary = operation(BOUNDARY)
            val minute = operation(MINUTE)
            val manager = AppWidgetManager.getInstance(context)
            val placed = ConfigurableGlance.entries.filter {
                manager.getAppWidgetIds(ComponentName(context, it.receiver)).isNotEmpty()
            }
            if (placed.isEmpty()) {
                alarms.cancel(boundary)
                alarms.cancel(minute)
                return
            }
            val (plan, now) = FeasibilityData.read(context)
            val realNow = System.currentTimeMillis()
            val timetable = GlancePrayerData.timetable(plan, now)
            val routines = plan.optJSONArray("routines")
            val expiries = if (plan.optInt("version") == 2) {
                val adhkar = if (ConfigurableGlance.ADHKAR in placed && routines != null)
                    (0 until routines.length()).mapNotNull { routines.optJSONObject(it)?.optLong("validUntil") }
                else emptyList()
                val quran = if (ConfigurableGlance.QURAN in placed)
                    listOfNotNull(plan.optJSONObject("quran")?.optLong("validUntil")) else emptyList()
                adhkar + quran
            } else emptyList()
            val futureExpiries = expiries.filter { it > now && it - now <= 27 * 3_600_000L }
            val schedule = PrayerRefreshPolicy.next(timetable, now, true, futureExpiries,
                placed.any { it != ConfigurableGlance.ADHKAR && it != ConfigurableGlance.QURAN })
            // Fixture time is virtual. Convert its deadlines to wall clock for the emulator.
            if (schedule.boundary == null) alarms.cancel(boundary)
            else alarms.set(AlarmManager.RTC, realNow + (schedule.boundary - now), boundary)
            if (schedule.minute == null) alarms.cancel(minute)
            else alarms.set(AlarmManager.RTC, realNow + (schedule.minute - now), minute)
        }
    }
}
