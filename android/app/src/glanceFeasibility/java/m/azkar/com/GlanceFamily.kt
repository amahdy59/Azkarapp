package m.azkar.com

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceModifier
import androidx.glance.LocalSize
import androidx.glance.action.Action
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.currentState
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import m.azkar.com.widget.ui.GlanceIbmText
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.LocalWidgetFontType
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import m.azkar.com.widget.ui.WidgetTypography
import org.json.JSONObject

enum class GlanceFamily { STRIP, COUNTDOWN, MORNING, ADHKAR, QURAN, TIMETABLE }

object FamilySizes {
    val strip = setOf(DpSize(300.dp, 92.dp), DpSize(344.dp, 108.dp))
    val countdown = setOf(DpSize(168.dp, 84.dp), DpSize(168.dp, 168.dp), DpSize(300.dp, 132.dp))
    val morning = setOf(DpSize(300.dp, 132.dp), DpSize(344.dp, 168.dp))
    val adhkar = setOf(DpSize(168.dp, 168.dp), DpSize(300.dp, 168.dp), DpSize(344.dp, 276.dp))
    val quran = setOf(DpSize(280.dp, 140.dp), DpSize(300.dp, 168.dp), DpSize(344.dp, 202.dp))
    fun forFamily(family: GlanceFamily) = when (family) {
        GlanceFamily.STRIP -> strip
        GlanceFamily.COUNTDOWN -> countdown
        GlanceFamily.MORNING -> morning
        GlanceFamily.ADHKAR -> adhkar
        GlanceFamily.QURAN -> quran
        GlanceFamily.TIMETABLE -> setOf(TimetableSize.standard, TimetableSize.expanded)
    }
}

abstract class FamilyWidget(private val family: GlanceFamily) : GlanceAppWidget() {
    override suspend fun onDelete(context: Context, glanceId: androidx.glance.GlanceId) {
        GlanceInstanceSettings.remove(context, GlanceAppWidgetManager(context).getAppWidgetId(glanceId))
    }

    override val sizeMode: SizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: androidx.glance.GlanceId) {
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
        provideContent {
            val revision = currentState(GlanceInstanceSettings.revision)
            val (plan, now) = remember(revision, LocalSize.current) { FeasibilityData.read(context) }
            val settings = remember(revision) { GlanceInstanceSettings.read(context, widgetId) }
            val language = settings.languageFor(plan.optString("language", "en"))
            val local = WidgetAppearance.localized(context, language)
            val state = GlancePrayerData.presentation(local, plan, now, language, settings.dateFormat)
            val mode = GlanceInstanceSettings.theme(context, widgetId, plan, settings)
            val theme = WidgetTheme.forMode(mode, context)
            val size = LocalSize.current
            val mirrored = (language == "ar") != (context.applicationContext.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL)
            CompositionLocalProvider(
                LocalWidgetTextSize provides settings.textSize,
                LocalWidgetFontType provides settings.fontType,
            ) {
                FamilyContent(
                    family, local, theme, state, plan, now, language, mirrored, widgetId, size,
                    minimal = settings.minimal, showSettingsButton = settings.showSettingsButton,
                    dateFormat = settings.dateFormat,
                )
            }
        }
    }
}

@Composable
fun FamilyContent(
    family: GlanceFamily,
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState?,
    plan: JSONObject,
    now: Long,
    language: String,
    mirrored: Boolean,
    widgetId: Int,
    size: DpSize,
    minimal: Boolean = false,
    showSettingsButton: Boolean = true,
    dateFormat: String = "weekday-date",
) {
    when (family) {
        GlanceFamily.STRIP -> if (state == null) FamilyUnavailable(context, theme, widgetId, size) else
            PrayerStripWidget(context, theme, state, mirrored, widgetId, size, minimal, showSettingsButton)
        GlanceFamily.COUNTDOWN -> if (state == null) FamilyUnavailable(context, theme, widgetId, size) else
            CountdownWidget(context, theme, state, now, language, mirrored, widgetId, size, minimal, showSettingsButton)
        GlanceFamily.MORNING -> MorningWidget(context, theme, plan, now, language, mirrored, widgetId, size, minimal, showSettingsButton, dateFormat)
        GlanceFamily.ADHKAR -> AdhkarWidget(context, theme, plan, now, language, mirrored, widgetId, size, minimal, showSettingsButton)
        GlanceFamily.TIMETABLE -> if (state == null) FamilyUnavailable(context, theme, widgetId, size, hugContent = true) else
            TimetableContent(context, theme, state, mirrored, widgetId, size, showSettingsButton)
        GlanceFamily.QURAN -> QuranWirdWidget(context, theme, plan, now, language, mirrored, widgetId, size, minimal, showSettingsButton)
    }
}

/** Fixed-size specimens are rendered in the existing preview host for screenshot tests. */
@Composable
fun FamilySpecimen(
    family: GlanceFamily,
    context: Context,
    theme: WidgetTheme,
    state: PrayerDisplayState?,
    plan: JSONObject,
    now: Long,
    language: String,
    mirrored: Boolean,
    widgetId: Int,
    variant: String,
    dateFormat: String = "weekday-date",
) {
    val size = when (family) {
        GlanceFamily.STRIP -> if (variant == "compact") DpSize(300.dp, 92.dp) else DpSize(344.dp, 108.dp)
        GlanceFamily.COUNTDOWN -> if (variant == "large-ring") DpSize(300.dp, 300.dp) else if (variant == "ring") DpSize(168.dp, 168.dp) else DpSize(168.dp, 84.dp)
        GlanceFamily.MORNING -> if (variant == "compact") DpSize(300.dp, 132.dp) else DpSize(344.dp, 168.dp)
        GlanceFamily.ADHKAR -> when (variant) {
            "expanded" -> DpSize(344.dp, 276.dp)
            "compact" -> DpSize(168.dp, 168.dp)
            else -> DpSize(300.dp, 168.dp)
        }
        GlanceFamily.TIMETABLE -> if (variant == "expanded") TimetableSize.expanded else TimetableSize.standard
        GlanceFamily.QURAN -> if (variant == "compact") DpSize(300.dp, 168.dp) else DpSize(344.dp, 202.dp)
    }
    Box(GlanceModifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Box(GlanceModifier.width(size.width).height(size.height)) {
            FamilyContent(family, context, theme, state, plan, now, language, mirrored, widgetId, size, dateFormat = dateFormat)
        }
    }
}

suspend fun updatePreviewWidgets(context: Context, prayerOnly: Boolean = false) {
    val manager = android.appwidget.AppWidgetManager.getInstance(context)
    val kinds = ConfigurableGlance.entries.filter { !prayerOnly || it.usesPrayerTimes }
    for (kind in kinds) {
        for (id in manager.getAppWidgetIds(android.content.ComponentName(context, kind.receiver))) {
            GlanceInstanceSettings.refresh(context, kind, id)
        }
    }
}

class GlanceStripWidget : FamilyWidget(GlanceFamily.STRIP)
class GlanceQuranWidget : FamilyWidget(GlanceFamily.QURAN)
class GlanceQuranReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = GlanceQuranWidget()
    override fun onUpdate(context: Context, appWidgetManager: android.appwidget.AppWidgetManager, appWidgetIds: IntArray) {
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        GlancePrayerRefreshReceiver.schedule(context)
    }
    override fun onDisabled(context: Context) { super.onDisabled(context); GlancePrayerRefreshReceiver.schedule(context) }
}
class GlanceAdhkarWidget : FamilyWidget(GlanceFamily.ADHKAR)
class GlanceAdhkarReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = GlanceAdhkarWidget()
    override fun onUpdate(context: Context, appWidgetManager: android.appwidget.AppWidgetManager, appWidgetIds: IntArray) {
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        GlancePrayerRefreshReceiver.schedule(context)
    }
    override fun onDisabled(context: Context) { super.onDisabled(context); GlancePrayerRefreshReceiver.schedule(context) }
}
class GlanceMorningWidget : FamilyWidget(GlanceFamily.MORNING)
class GlanceMorningReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = GlanceMorningWidget()
    override fun onUpdate(context: Context, appWidgetManager: android.appwidget.AppWidgetManager, appWidgetIds: IntArray) {
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        GlancePrayerRefreshReceiver.schedule(context)
    }
    override fun onDisabled(context: Context) { super.onDisabled(context); GlancePrayerRefreshReceiver.schedule(context) }
}
class GlanceCountdownWidget : FamilyWidget(GlanceFamily.COUNTDOWN)
class GlanceCountdownReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = GlanceCountdownWidget()
    override fun onUpdate(context: Context, appWidgetManager: android.appwidget.AppWidgetManager, appWidgetIds: IntArray) {
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        GlancePrayerRefreshReceiver.schedule(context)
    }
    override fun onDisabled(context: Context) { super.onDisabled(context); GlancePrayerRefreshReceiver.schedule(context) }
}
class GlanceStripReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = GlanceStripWidget()
    override fun onUpdate(context: Context, manager: android.appwidget.AppWidgetManager, ids: IntArray) {
        super.onUpdate(context, manager, ids)
        GlancePrayerRefreshReceiver.schedule(context)
    }
    override fun onDisabled(context: Context) { super.onDisabled(context); GlancePrayerRefreshReceiver.schedule(context) }
}

/** Shared action policy keeps arbitrary projection routes out of widget intents. */
fun familyAction(context: Context, widgetId: Int, route: String): Action {
    val safe = route.takeIf { WidgetPolicy.validRoute(it) } ?: "#/home"
    return actionStartActivity(
        Intent(context, MainActivity::class.java)
            .setData(Uri.Builder().scheme("azkar-widget").authority("glance-family").appendPath(widgetId.toString()).appendPath(safe).build())
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", safe),
    )
}

@Composable
fun FamilySurface(
    context: Context,
    theme: WidgetTheme,
    summary: String,
    action: Action? = null,
    inset: Dp = WidgetDimensions.horizontalInset,
    verticalInset: Dp = WidgetDimensions.denseInset,
    mirrored: Boolean = false,
    topAligned: Boolean = false,
    centerContent: Boolean = false,
    hugContent: Boolean = false,
    content: @Composable () -> Unit,
) {
    val bounds = if (hugContent) GlanceModifier.fillMaxWidth() else GlanceModifier.fillMaxSize()
    val base = bounds.appWidgetBackground().background(theme.color(context, theme.surface))
    val rounded = if (android.os.Build.VERSION.SDK_INT >= 31)
        base.cornerRadius(android.R.dimen.system_app_widget_background_radius)
    else base.cornerRadius(WidgetDimensions.cardRadius)
    val semantic = rounded.semantics { contentDescription = summary }
    val clickable = if (action != null) semantic.clickable(action) else semantic
    Column(
        clickable.padding(horizontal = inset, vertical = if (topAligned) WidgetDimensions.verticalInset else verticalInset),
        horizontalAlignment = if (centerContent) Alignment.CenterHorizontally
            else if (mirrored) Alignment.End else Alignment.Start,
        verticalAlignment = if (topAligned) Alignment.Top else Alignment.CenterVertically,
    ) { content() }
}

@Composable
fun FamilyUnavailable(
    context: Context,
    theme: WidgetTheme,
    widgetId: Int = 0,
    size: DpSize = LocalSize.current,
    hugContent: Boolean = false,
) {
    val compact = size.width < 200.dp && context.resources.configuration.fontScale >= 1.5f
    FamilySurface(context, theme, context.getString(R.string.widget_prayer_refresh),
        familyAction(context, widgetId, "#/home"), hugContent = hugContent) {
        GlanceIbmText(
            context,
            context.getString(if (compact) R.string.glance_prayer_recovery_short else R.string.widget_prayer_refresh),
            theme.text,
            WidgetTypography.BODY_SP,
            FontWeight.Bold,
            maxLines = 2,
        )
    }
}

fun prayerAction(context: Context, widgetId: Int, id: String) = familyAction(context, widgetId, "#/prayer/$id")
