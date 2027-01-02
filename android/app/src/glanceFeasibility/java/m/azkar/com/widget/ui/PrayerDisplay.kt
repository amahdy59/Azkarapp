package m.azkar.com.widget.ui

import m.azkar.com.widget.domain.MorningPeriod
import m.azkar.com.widget.domain.PrayerUrgency

/** Localized presentation values produced from the dated timetable. */
data class PrayerDisplayPoint(val id: String, val label: String, val time: String, val at: Long)
data class PrayerDisplayDay(
    val prayers: List<PrayerDisplayPoint>, val sunriseTime: String?, val duhaTime: String?,
    val lastThirdTime: String?, val date: String, val lastThirdNextDay: Boolean = false
)
data class PrayerDisplayState(
    val day: PrayerDisplayDay, val previous: PrayerDisplayPoint?, val next: PrayerDisplayPoint,
    val minutes: Long, val progress: Float, val urgency: PrayerUrgency, val morning: MorningPeriod, val tomorrow: Boolean
)
