package m.azkar.com.widget.domain

enum class MorningStage { BEFORE_SUNRISE, AFTER_SUNRISE, DUHA, AFTER_DUHA, TOMORROW }

data class MorningWindow(val day: PrayerDay, val stage: MorningStage, val progress: Float, val dhuhr: PrayerPoint)

/** Approximate supporting times remain separate from the five obligatory prayer points. */
object MorningWindows {
    fun at(table: PrayerTimetable?, now: Long): MorningWindow? {
        val days = table?.days ?: return null
        val todayIndex = days.indexOfFirst { now >= it.from && now < it.until }
        if (todayIndex < 0) return null
        val today = days[todayIndex]
        val dhuhrToday = today.prayers.firstOrNull { it.id == "dhuhr" } ?: return null
        val tomorrow = now >= dhuhrToday.at
        val day = if (tomorrow) days.getOrNull(todayIndex + 1) ?: return null else today
        val sunrise = day.sunrise ?: return null
        val duha = day.duha ?: return null
        val end = day.duhaEnd ?: return null
        val dhuhr = day.prayers.firstOrNull { it.id == "dhuhr" } ?: return null
        if (!(day.from <= sunrise && sunrise < duha && duha < end && end <= dhuhr.at && dhuhr.at < day.until)) return null
        val stage = when {
            tomorrow -> MorningStage.TOMORROW
            now < sunrise -> MorningStage.BEFORE_SUNRISE
            now < duha -> MorningStage.AFTER_SUNRISE
            now < end -> MorningStage.DUHA
            else -> MorningStage.AFTER_DUHA
        }
        val progress = ((now - sunrise).toFloat() / (dhuhr.at - sunrise)).coerceIn(0f, 1f)
        return MorningWindow(day, stage, progress, dhuhr)
    }
}
