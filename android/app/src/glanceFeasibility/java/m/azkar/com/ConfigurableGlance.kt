package m.azkar.com

import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.GlanceAppWidget

internal enum class ConfigurableGlance(
    val receiver: Class<*>,
    val title: Int,
    val family: GlanceFamily?,
    val defaultSize: DpSize,
    val expanded: DpSize,
) {
    PRAYER(
        GlanceFeasibilityReceiver::class.java,
        R.string.glance_config_prayer,
        null,
        DpSize(300.dp, 168.dp),
        DpSize(344.dp, 360.dp),
    ),
    STRIP(
        GlanceStripReceiver::class.java,
        R.string.glance_config_strip,
        GlanceFamily.STRIP,
        DpSize(300.dp, 92.dp),
        DpSize(344.dp, 132.dp),
    ),
    COUNTDOWN(
        GlanceCountdownReceiver::class.java,
        R.string.glance_config_countdown,
        GlanceFamily.COUNTDOWN,
        DpSize(168.dp, 168.dp),
        DpSize(300.dp, 300.dp),
    ),
    MORNING(
        GlanceMorningReceiver::class.java,
        R.string.glance_config_morning,
        GlanceFamily.MORNING,
        DpSize(300.dp, 132.dp),
        DpSize(344.dp, 252.dp),
    ),
    ADHKAR(
        GlanceAdhkarReceiver::class.java,
        R.string.glance_config_adhkar,
        GlanceFamily.ADHKAR,
        DpSize(300.dp, 168.dp),
        DpSize(344.dp, 276.dp),
    ),
    QURAN(
        GlanceQuranReceiver::class.java,
        R.string.glance_config_quran,
        GlanceFamily.QURAN,
        DpSize(300.dp, 168.dp),
        DpSize(344.dp, 260.dp),
    ),
    TIMETABLE(
        GlanceTimetableReceiver::class.java,
        R.string.widget_prayer_timetable,
        GlanceFamily.TIMETABLE,
        TimetableSize.standard,
        TimetableSize.expanded,
    );

    val usesPrayerTimes: Boolean get() = this != ADHKAR && this != QURAN

    fun widget(): GlanceAppWidget = when (this) {
        PRAYER -> GlanceFeasibilityWidget()
        STRIP -> GlanceStripWidget()
        COUNTDOWN -> GlanceCountdownWidget()
        MORNING -> GlanceMorningWidget()
        ADHKAR -> GlanceAdhkarWidget()
        QURAN -> GlanceQuranWidget()
        TIMETABLE -> GlanceTimetableWidget()
    }

    companion object {
        fun forReceiver(name: String): ConfigurableGlance? = entries.firstOrNull { it.receiver.name == name }
    }
}
