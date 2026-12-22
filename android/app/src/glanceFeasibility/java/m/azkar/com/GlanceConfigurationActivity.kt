package m.azkar.com

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.res.ColorStateList
import android.graphics.drawable.GradientDrawable
import android.graphics.Typeface
import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Spinner
import android.widget.TextView
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceId
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.compose
import androidx.glance.appwidget.provideContent
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import m.azkar.com.widget.ui.WidgetDimensions
import m.azkar.com.widget.ui.WidgetTheme

class GlanceConfigurationActivity : Activity() {
    private val ui = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private var rendering: Job? = null
    private var draft = GlancePreferences()
    private var expanded = false
    private var saving = false
    private var widgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private var evidenceScene: String? = null
    private lateinit var save: Button
    private lateinit var preview: FrameLayout
    private lateinit var message: TextView

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        widgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        val result = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
        setResult(RESULT_CANCELED, result)
        val provider = AppWidgetManager.getInstance(this).getAppWidgetInfo(widgetId)?.provider
        if (provider?.packageName != packageName) { finish(); return }
        val kind = ConfigurableGlance.forReceiver(provider.className) ?: run { finish(); return }
        evidenceScene = intent.getStringExtra("scene")?.takeIf {
            android.os.Build.HARDWARE == "ranchu" &&
                applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0 &&
                it in setOf("expired", "expired-prayer")
        }
        draft = if (state == null) GlanceInstanceSettings.read(this, widgetId)
            else GlancePreferences.decode(state.getString("theme"), state.getString("language"), state.getString("layout"))
        expanded = state?.getBoolean("expanded", false) ?: false
        androidx.core.view.WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = true
            isAppearanceLightNavigationBars = true
        }
        val plan = FeasibilityData.read(this).first
        val appLang = plan.optString("language", "en")
        val appTheme = WidgetAppearance.mode(this, widgetId)
        val local = WidgetAppearance.localized(this, appLang)
        val widgetTypeface = androidx.core.content.res.ResourcesCompat.getFont(local, R.font.ibm_plex_sans_arabic)
        val root = LinearLayout(local).apply {
            orientation = LinearLayout.VERTICAL
            layoutDirection = local.resources.configuration.layoutDirection
            setBackgroundColor(local.getColor(R.color.glance_surface_light))
            setPadding(px(16), px(12), px(16), px(12))
        }
        val fields = LinearLayout(local).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, px(8), 0, px(12))
        }
        val scroll = ScrollView(local).apply { isFillViewport = true; addView(fields) }
        root.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        fields.addView(TextView(local).apply {
            text = local.getString(kind.title)
            textSize = 24f
            setTextColor(local.getColor(R.color.glance_text_light))
            setTypeface(widgetTypeface, Typeface.BOLD)
            androidx.core.view.ViewCompat.setAccessibilityHeading(this, true)
        })
        message = TextView(local).apply {
            typeface = widgetTypeface
            textSize = 16f
            setTextColor(local.getColor(R.color.glance_muted_light))
            setPadding(0, px(6), 0, px(8))
            accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
        }
        fields.addView(message)
        preview = object : FrameLayout(local) {
            override fun onInterceptTouchEvent(event: MotionEvent): Boolean = true
        }.apply {
            layoutDirection = applicationContext.resources.configuration.layoutDirection
            descendantFocusability = ViewGroup.FOCUS_BLOCK_DESCENDANTS
            importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_YES
            isFocusable = true
        }
        fields.addView(HorizontalScrollView(local).apply {
            isFillViewport = true
            background = panel(local.getColor(R.color.glance_raised_light), 18)
            setPadding(px(8), px(10), px(8), px(10))
            addView(preview)
        })
        val controls = LinearLayout(local).apply {
            orientation = LinearLayout.VERTICAL
            background = panel(local.getColor(R.color.glance_raised_light), 18)
            setPadding(px(14), px(12), px(14), px(6))
        }
        fields.addView(controls, LinearLayout.LayoutParams(-1, -2).apply { topMargin = px(12) })

        val refresh = { renderPreview(local, appLang, appTheme, kind) }
        fun picker(label: Int, labels: List<Int>, index: Int, palettes: List<String> = emptyList(), selected: (Int) -> Unit) {
            val spinner = Spinner(local, Spinner.MODE_DIALOG).apply {
                prompt = local.getString(label)
                id = View.generateViewId()
                minimumHeight = px(48)
                adapter = object : ArrayAdapter<String>(local, android.R.layout.simple_spinner_item, labels.map(local::getString)) {
                    private fun align(view: View, position: Int): View = view.apply {
                        layoutDirection = local.resources.configuration.layoutDirection
                        (this as? TextView)?.apply {
                            minHeight = px(48)
                            typeface = widgetTypeface
                            textSize = 17f
                            gravity = Gravity.START or Gravity.CENTER_VERTICAL
                            textAlignment = View.TEXT_ALIGNMENT_VIEW_START
                            if (palettes.isNotEmpty()) {
                                val palette = WidgetTheme.forMode(palettes[position], local)
                                val swatch = panel(local.getColor(palette.selected), 8).apply {
                                    setStroke(px(2), local.getColor(palette.surface))
                                    setBounds(0, 0, px(24), px(24))
                                }
                                compoundDrawablePadding = px(10)
                                setCompoundDrawablesRelative(swatch, null, null, null)
                            }
                        }
                    }

                    override fun getView(position: Int, recycled: View?, parent: ViewGroup): View =
                        align(super.getView(position, recycled, parent), position)

                    override fun getDropDownView(position: Int, recycled: View?, parent: ViewGroup): View =
                        align(super.getDropDownView(position, recycled, parent), position)
                }.apply { setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item) }
                setSelection(index)
            }
            controls.addView(TextView(local).apply {
                text = local.getString(label)
                textSize = 15f
                setTextColor(local.getColor(R.color.glance_muted_light))
                setTypeface(widgetTypeface, Typeface.BOLD)
                labelFor = spinner.id
            })
            controls.addView(spinner, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = px(4) })
            spinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
                override fun onNothingSelected(parent: AdapterView<*>?) = Unit
                override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                    if (saving) return
                    selected(position)
                    refresh()
                }
            }
        }
        picker(R.string.glance_config_size, listOf(R.string.glance_config_compact, R.string.glance_config_expanded),
            if (expanded) 1 else 0) { expanded = it == 1 }
        controls.addView(TextView(local).apply {
            text = local.getString(R.string.glance_config_appearance)
            textSize = 19f
            setTypeface(widgetTypeface, Typeface.BOLD)
            setTextColor(local.getColor(R.color.glance_text_light))
            setPadding(0, px(12), 0, px(6))
            androidx.core.view.ViewCompat.setAccessibilityHeading(this, true)
        })
        picker(R.string.glance_config_theme, listOf(R.string.glance_config_app, R.string.glance_config_midnight,
            R.string.glance_config_light, R.string.glance_config_dark, R.string.glance_config_emerald,
            R.string.glance_config_ivory, R.string.glance_config_graphite, R.string.glance_config_amoled,
            R.string.glance_config_material), GlancePreferences.themes.indexOf(draft.theme),
            GlancePreferences.themes.map { if (it == "app") appTheme else it }) {
            draft = draft.copy(theme = GlancePreferences.themes[it])
        }
        picker(R.string.glance_config_language, listOf(R.string.glance_config_app, R.string.glance_config_ar,
            R.string.glance_config_en), GlancePreferences.languages.indexOf(draft.language)) {
            draft = draft.copy(language = GlancePreferences.languages[it])
        }
        picker(R.string.glance_config_layout, listOf(R.string.glance_config_auto, R.string.glance_config_minimal),
            GlancePreferences.layouts.indexOf(draft.layout)) {
            draft = draft.copy(layout = GlancePreferences.layouts[it])
        }
        val actions = LinearLayout(local).apply {
            setPadding(0, px(8), 0, 0)
        }
        actions.addView(Button(local).apply {
            text = local.getString(android.R.string.cancel)
            typeface = widgetTypeface
            textSize = 16f
            isAllCaps = false
            backgroundTintList = ColorStateList.valueOf(local.getColor(R.color.glance_raised_light))
            setTextColor(local.getColor(R.color.glance_text_light))
            minimumHeight = px(48)
            setOnClickListener { if (!saving) finish() }
        }, LinearLayout.LayoutParams(0, -2, 1f).apply { marginEnd = px(8) })
        save = Button(local).apply {
            text = local.getString(R.string.glance_config_save)
            textSize = 16f
            isAllCaps = false
            setTypeface(widgetTypeface, Typeface.BOLD)
            backgroundTintList = ColorStateList.valueOf(local.getColor(R.color.glance_selected_light))
            setTextColor(local.getColor(R.color.glance_selected_text))
            minimumHeight = px(48)
            setOnClickListener { save(local, kind, result) }
        }
        actions.addView(save, LinearLayout.LayoutParams(0, -2, 1f))
        root.addView(actions)
        androidx.core.view.ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
            val safe = insets.getInsets(androidx.core.view.WindowInsetsCompat.Type.systemBars() or
                androidx.core.view.WindowInsetsCompat.Type.displayCutout())
            view.setPadding(px(16) + safe.left, px(12) + safe.top, px(16) + safe.right, px(12) + safe.bottom)
            insets
        }
        setContentView(root)
        androidx.core.view.ViewCompat.requestApplyInsets(root)
        refresh()
    }

    private fun renderPreview(local: Context, appLang: String, appTheme: String, kind: ConfigurableGlance) {
        if (saving) return
        rendering?.cancel()
        val settings = draft
        val language = settings.languageFor(appLang)
        val theme = settings.themeFor(appTheme)
        val size = if (expanded) kind.expanded else kind.defaultSize
        rendering = ui.launch {
            message.setText(R.string.glance_config_sample)
            try {
                val widget = ConfigurationSpecimen(kind, settings.minimal, language, theme, size, evidenceScene)
                val views = widget.compose(applicationContext, size = size)
                val sample = views.apply(this@GlanceConfigurationActivity, preview)
                preview.removeAllViews()
                preview.contentDescription = previewSummary(sample)
                sample.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
                preview.addView(sample, FrameLayout.LayoutParams(px(size.width.value.toInt()), px(size.height.value.toInt()), Gravity.CENTER))
            } catch (failure: CancellationException) { throw failure }
            catch (failure: Exception) {
                Log.w("GlanceConfig", "Could not draw configuration preview", failure)
                preview.removeAllViews()
                preview.contentDescription = null
                message.text = local.getString(R.string.glance_config_preview_failed)
            }
        }
    }

    private fun save(local: Context, kind: ConfigurableGlance, result: Intent) {
        if (saving) return
        saving = true
        save.isEnabled = false
        rendering?.cancel()
        message.setText(R.string.glance_config_saving)
        val settings = draft
        ui.launch {
            try {
                check(withContext(Dispatchers.IO) { GlanceInstanceSettings.save(applicationContext, widgetId, settings) })
                GlanceInstanceSettings.refresh(applicationContext, kind, widgetId)
                setResult(RESULT_OK, result)
                finish()
            } catch (failure: CancellationException) { throw failure }
            catch (failure: Exception) {
                Log.w("GlanceConfig", "Could not save widget configuration", failure)
                saving = false
                save.isEnabled = true
                message.text = local.getString(R.string.glance_config_save_failed)
            }
        }
    }

    override fun onSaveInstanceState(state: Bundle) {
        super.onSaveInstanceState(state)
        state.putString("theme", draft.theme)
        state.putString("language", draft.language)
        state.putString("layout", draft.layout)
        state.putBoolean("expanded", expanded)
    }

    override fun onDestroy() { ui.cancel(); super.onDestroy() }

    private fun previewSummary(view: View): CharSequence? {
        view.contentDescription?.takeIf { it.isNotBlank() }?.let { return it }
        if (view is ViewGroup) {
            for (index in 0 until view.childCount) previewSummary(view.getChildAt(index))?.let { return it }
        }
        return null
    }

    private fun panel(color: Int, radiusDp: Int) = GradientDrawable().apply {
        setColor(color)
        cornerRadius = px(radiusDp).toFloat()
    }

    private fun px(dp: Int) = (resources.displayMetrics.density * dp + 0.5f).toInt()
}

internal class ConfigurationSpecimen(private val kind: ConfigurableGlance, private val minimal: Boolean,
    private val language: String, private val theme: String, private val size: DpSize,
    private val scene: String?) : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val (plan, now) = FeasibilityData.sample(context, language, theme, scene = scene)
        val local = WidgetAppearance.localized(context, language)
        val mirrored = (language == "ar") != (context.resources.configuration.layoutDirection == View.LAYOUT_DIRECTION_RTL)
        val state = GlancePrayerData.presentation(local, plan, now)
        provideContent {
            if (kind.family != null) FamilyContent(kind.family, local, WidgetTheme.forMode(theme, context), state, plan, now, language, mirrored, -1, size, minimal)
            else if (state != null) PrayerCard(local, -1, language, theme, state, now, plan.optString("location"), size, minimal)
            else FamilyUnavailable(local, WidgetTheme.forMode(theme, context), -1, size)
        }
    }
}
