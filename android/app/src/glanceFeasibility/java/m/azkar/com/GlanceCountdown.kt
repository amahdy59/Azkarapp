package m.azkar.com

import android.content.Context

/** The card uses localized minute plurals while retaining the app's hour format. */
internal object GlanceCountdown {
    fun remaining(context: Context, at: Long, now: Long, language: String): String {
        val minutes = ((at - now + 59_999L) / 60_000L).coerceAtLeast(0)
        if (minutes >= 60) return WidgetNumerals.remaining(context, at, now, language)
        return context.resources.getQuantityString(R.plurals.glance_countdown_minutes, minutes.toInt(),
            WidgetNumerals.text(minutes.toString(), language))
    }
}
