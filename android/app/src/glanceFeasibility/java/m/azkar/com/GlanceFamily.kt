package m.azkar.com

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.Dp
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
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.Text
import m.azkar.com.widget.ui.PrayerDisplayState
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme
import org.json.JSONObject
import androidx.glance.appwidget.updateAll

enum class GlanceFamily { STRIP, COUNTDOWN, MORNING, ADHKAR, QURAN }

object FamilySizes {
    val strip = setOf(DpSize(300.dp, 84.dp), DpSize(344.dp, 84.dp))
    val countdown = setOf(DpSize(168.dp, 84.dp), DpSize(168.dp, 168.dp))
    val morning = setOf(DpSize(300.dp, 132.dp), DpSize(344.dp, 168.dp))
    val adhkar = setOf(DpSize(168.dp, 168.dp), DpSize(300.dp, 168.dp), DpSize(344.dp, 276.dp))
    val quran = setOf(DpSize(344.dp, 202.dp))
    fun forFamily(family: GlanceFamily) = when (family) {
        GlanceFamily.STRIP -> strip
        GlanceFamily.COUNTDOWN -> countdown
        GlanceFamily.MORNING -> morning
        GlanceFamily.ADHKAR -> adhkar
        GlanceFamily.QURAN -> quran
    }
}

abstract class FamilyWidget(private val family: GlanceFamily) : GlanceAppWidget() {
    override val sizeMode: SizeMode = SizeMode.Responsive(FamilySizes.forFamily(family))

    override suspend fun provideGlance(context: Context, id: androidx.glance.GlanceId) {
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
        provideContent {
            val revision by FeasibilitySignals.revision.collectAsState()
            val (plan, now) = remember(revision) { FeasibilityData.read(context) }
            val language = plan.optString("language", "en")
            val local = WidgetAppearance.localized(context, language)
            val state = remember(plan, now) { GlancePrayerData.presentation(local, plan, now) }
            val theme = WidgetTheme.forMode(plan.optString("theme", "midnight"))
            val size = LocalSize.current
            val mirrored = (language == "ar") != (context.applicationContext.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL)
            FamilyContent(family, local, theme, state, plan, now, language, mirrored, widgetId, size)
        }
    }
}

@Composable
fun FamilyContent(family: GlanceFamily, context: Context, theme: WidgetTheme,
    state: PrayerDisplayState?, plan: JSONObject, now: Long, language: String, mirrored: Boolean,
    widgetId: Int, size: DpSize) {
    when (family) {
        GlanceFamily.STRIP -> if (state == null) FamilyUnavailable(context, theme) else
            PrayerStripWidget(context, theme, state, mirrored, widgetId, size)
        GlanceFamily.COUNTDOWN -> if (state == null) FamilyUnavailable(context, theme) else
            CountdownWidget(context, theme, state, now, language, mirrored, widgetId, size)
        GlanceFamily.MORNING -> MorningWidget(context, theme, plan, now, language, mirrored, widgetId, size)
        GlanceFamily.ADHKAR -> AdhkarWidget(context, theme, plan, now, language, mirrored, widgetId, size)
        GlanceFamily.QURAN -> QuranWirdWidget(context, theme, plan, now, language, mirrored, widgetId)
    }
}

/** Fixed-size specimens are rendered in the existing preview host for screenshot tests. */
@Composable
fun FamilySpecimen(family: GlanceFamily, context: Context, theme: WidgetTheme,
    state: PrayerDisplayState?, plan: JSONObject, now: Long, language: String, mirrored: Boolean,
    widgetId: Int, variant: String) {
    val size = when (family) {
        GlanceFamily.STRIP -> if (variant == "compact") DpSize(300.dp, 84.dp) else DpSize(344.dp, 84.dp)
        GlanceFamily.COUNTDOWN -> if (variant == "ring") DpSize(168.dp, 168.dp) else DpSize(168.dp, 84.dp)
        GlanceFamily.MORNING -> if (variant == "compact") DpSize(300.dp, 132.dp) else DpSize(344.dp, 168.dp)
        GlanceFamily.ADHKAR -> when (variant) {
            "expanded" -> DpSize(344.dp, 276.dp)
            "compact" -> DpSize(168.dp, 168.dp)
            else -> DpSize(300.dp, 168.dp)
        }
        GlanceFamily.QURAN -> DpSize(344.dp, 202.dp)
    }
    Box(GlanceModifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Box(GlanceModifier.width(size.width).height(size.height)) {
            FamilyContent(family, context, theme, state, plan, now, language, mirrored, widgetId, size)
        }
    }
}

fun previewWidgets(): List<GlanceAppWidget> = listOf(GlanceFeasibilityWidget(), GlanceStripWidget(), GlanceCountdownWidget(), GlanceMorningWidget(), GlanceAdhkarWidget(), GlanceQuranWidget())
fun previewReceivers(): List<Class<*>> = listOf(GlanceFeasibilityReceiver::class.java, GlanceStripReceiver::class.java, GlanceCountdownReceiver::class.java, GlanceMorningReceiver::class.java, GlanceAdhkarReceiver::class.java, GlanceQuranReceiver::class.java)
suspend fun updatePreviewWidgets(context: Context) {
    for (widget in previewWidgets()) widget.updateAll(context)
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
    return actionStartActivity(Intent(context, MainActivity::class.java)
        .setData(Uri.Builder().scheme("azkar-widget").authority("glance-family").appendPath(widgetId.toString()).appendPath(safe).build())
        .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", safe))
}

@Composable
fun FamilySurface(context: Context, theme: WidgetTheme, summary: String, action: Action? = null,
    inset: Dp = WidgetDimensions.horizontalInset,
    mirrored: Boolean = false,
    content: @Composable () -> Unit) {
    val base = GlanceModifier.fillMaxSize().appWidgetBackground().background(theme.color(context, theme.surface))
    val rounded = if (android.os.Build.VERSION.SDK_INT >= 31)
        base.cornerRadius(android.R.dimen.system_app_widget_background_radius)
        else base.cornerRadius(WidgetDimensions.cardRadius)
    val semantic = rounded.semantics { contentDescription = summary }
    val clickable = if (action != null) semantic.clickable(action) else semantic
    Column(clickable.padding(horizontal = inset, vertical = WidgetDimensions.denseInset),
        horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start,
        verticalAlignment = Alignment.CenterVertically) { content() }
}

@Composable
fun FamilyUnavailable(context: Context, theme: WidgetTheme) {
    FamilySurface(context, theme, context.getString(R.string.widget_prayer_refresh), familyAction(context, 0, "#/home")) {
        Text(context.getString(R.string.widget_prayer_refresh))
    }
}

fun prayerAction(context: Context, widgetId: Int, id: String) = familyAction(context, widgetId, "#/prayer/$id")
