package m.azkar.com

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.os.Bundle
import android.util.Log
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Button
import android.widget.CompoundButton
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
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
import m.azkar.com.widget.ui.LocalWidgetTextSize
import m.azkar.com.widget.ui.LocalWidgetFontType
import m.azkar.com.widget.ui.WidgetTheme

class GlanceConfigurationActivity : Activity() {
    private val ui = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private var rendering: Job? = null
    private var draft = GlancePreferences()
    private var previewSizeMode = 1 // 0 = Compact, 1 = Default, 2 = Expanded
    private var darkBackdrop = true
    private var saving = false
    private var widgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private var evidenceScene: String? = null
    private lateinit var saveButton: Button
    private lateinit var previewStage: FrameLayout
    private lateinit var previewFrame: FrameLayout
    private lateinit var messageView: TextView
    private lateinit var controlsContainer: LinearLayout
    private lateinit var localContext: Context
    private lateinit var appLang: String
    private lateinit var appTheme: String
    private lateinit var kind: ConfigurableGlance
    private lateinit var shellPalette: WidgetUiKit.ShellPalette
    private var ibmFont: Typeface? = null

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        widgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        val result = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
        setResult(RESULT_CANCELED, result)
        val provider = AppWidgetManager.getInstance(this).getAppWidgetInfo(widgetId)?.provider
        if (provider?.packageName != packageName) { finish(); return }
        kind = ConfigurableGlance.forReceiver(provider.className) ?: run { finish(); return }
        evidenceScene = intent.getStringExtra("scene")?.takeIf {
            android.os.Build.HARDWARE == "ranchu" &&
                applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0 &&
                it in setOf("expired", "expired-prayer")
        }
        draft = if (state == null) GlanceInstanceSettings.read(this, widgetId)
        else GlancePreferences.decode(
            state.getString("theme"),
            state.getString("language"),
            state.getString("layout"),
            state.getString("textSize"),
            state.getString("fontType"),
            state.getString("dateFormat"),
            state.getBoolean("showSettingsButton", true),
        )
        previewSizeMode = state?.getInt("previewSizeMode", 1) ?: 1
        darkBackdrop = state?.getBoolean("darkBackdrop", true) ?: true

        val plan = FeasibilityData.read(this).first
        appLang = plan.optString("language", "en")
        appTheme = WidgetAppearance.mode(this, widgetId)
        localContext = WidgetAppearance.localized(this, appLang)
        ibmFont = WidgetUiKit.ibmFont(localContext)
        shellPalette = WidgetUiKit.shellPalette(localContext, appTheme)
        darkBackdrop = state?.getBoolean("darkBackdrop") ?: (appTheme != "light")

        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = shellPalette.lightBars
            isAppearanceLightNavigationBars = shellPalette.lightBars
        }

        val root = LinearLayout(localContext).apply {
            orientation = LinearLayout.VERTICAL
            layoutDirection = localContext.resources.configuration.layoutDirection
            setBackgroundColor(shellPalette.surface)
        }

        // Top Header Bar: Close + Title + Reset
        val header = LinearLayout(localContext).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, 0, 0, WidgetUiKit.px(localContext, 8))
        }
        val closeButton = Button(localContext).apply {
            text = "×"
            textSize = 20f
            setTypeface(ibmFont, Typeface.BOLD)
            contentDescription = localContext.getString(android.R.string.cancel)
            setTextColor(shellPalette.text)
            background = WidgetUiKit.panel(localContext, shellPalette.card, 12)
            stateListAnimator = null
            minimumWidth = WidgetUiKit.px(localContext, 44)
            minimumHeight = WidgetUiKit.px(localContext, 44)
            setOnClickListener { if (!saving) finish() }
        }
        val titleView = TextView(localContext).apply {
            text = localContext.getString(kind.title)
            textSize = 20f
            setTextColor(shellPalette.text)
            setTypeface(ibmFont, Typeface.BOLD)
            setPaddingRelative(WidgetUiKit.px(localContext, 12), 0, WidgetUiKit.px(localContext, 8), 0)
            ViewCompat.setAccessibilityHeading(this, true)
        }
        val resetButton = Button(localContext).apply {
            text = localContext.getString(R.string.glance_config_reset)
            tag = "config-reset"
            isAllCaps = false
            textSize = 14f
            setTypeface(ibmFont, Typeface.BOLD)
            setTextColor(shellPalette.accent)
            background = WidgetUiKit.panel(localContext, 0x00000000, 12)
            stateListAnimator = null
            minimumHeight = WidgetUiKit.px(localContext, 44)
            setOnClickListener {
                if (saving) return@setOnClickListener
                draft = GlancePreferences()
                previewSizeMode = 1
                rebuildControls()
                renderPreview()
            }
        }
        header.addView(closeButton, LinearLayout.LayoutParams(WidgetUiKit.px(localContext, 44), WidgetUiKit.px(localContext, 44)))
        header.addView(titleView, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        header.addView(resetButton, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, WidgetUiKit.px(localContext, 44)))
        root.addView(header)

        val fields = LinearLayout(localContext).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, WidgetUiKit.px(localContext, 4), 0, WidgetUiKit.px(localContext, 12))
        }
        val scroll = ScrollView(localContext).apply { isFillViewport = true; addView(fields) }
        root.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))

        messageView = TextView(localContext).apply {
            typeface = ibmFont
            textSize = 14f
            setTextColor(shellPalette.muted)
            setPadding(0, 0, 0, WidgetUiKit.px(localContext, 6))
            accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
        }
        fields.addView(messageView)

        previewFrame = object : FrameLayout(localContext) {
            override fun onInterceptTouchEvent(event: MotionEvent): Boolean = true
        }.apply {
            tag = "config-preview"
            layoutDirection = applicationContext.resources.configuration.layoutDirection
            descendantFocusability = ViewGroup.FOCUS_BLOCK_DESCENDANTS
            importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_YES
            isFocusable = true
        }
        val stageWrapper = LinearLayout(localContext).apply {
            orientation = LinearLayout.VERTICAL
        }
        val previewBar = LinearLayout(localContext).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, 0, 0, WidgetUiKit.px(localContext, 6))
        }
        fields.removeView(messageView)
        previewBar.addView(messageView.apply {
            setPadding(0, 0, WidgetUiKit.px(localContext, 8), 0)
        }, LinearLayout.LayoutParams(0, -2, 1f))
        val backdropToggle = Button(localContext).apply {
            tag = "config-backdrop-toggle"
            isAllCaps = false
            textSize = 12.5f
            setTypeface(ibmFont, Typeface.BOLD)
            minHeight = WidgetUiKit.px(localContext, 36)
            setPadding(WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 4), WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 4))
        }
        previewBar.addView(backdropToggle, LinearLayout.LayoutParams(-2, -2))
        stageWrapper.addView(previewBar)

        previewStage = FrameLayout(localContext).apply {
            setPadding(WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 14), WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 14))
            addView(HorizontalScrollView(localContext).apply {
                isFillViewport = true
                isHorizontalScrollBarEnabled = false
                addView(previewFrame)
            }, FrameLayout.LayoutParams(-1, -2, Gravity.CENTER))
        }
        backdropToggle.setOnClickListener {
            darkBackdrop = !darkBackdrop
            updateBackdrop(backdropToggle)
        }
        updateBackdrop(backdropToggle)
        stageWrapper.addView(previewStage)
        fields.addView(stageWrapper)

        controlsContainer = LinearLayout(localContext).apply {
            orientation = LinearLayout.VERTICAL
            background = WidgetUiKit.panel(localContext, shellPalette.card, 18)
            setPadding(
                WidgetUiKit.px(localContext, 14),
                WidgetUiKit.px(localContext, 12),
                WidgetUiKit.px(localContext, 14),
                WidgetUiKit.px(localContext, 14),
            )
        }
        fields.addView(controlsContainer, LinearLayout.LayoutParams(-1, -2).apply {
            topMargin = WidgetUiKit.px(localContext, 12)
        })
        rebuildControls()

        val actions = LinearLayout(localContext).apply {
            setPadding(0, WidgetUiKit.px(localContext, 10), 0, 0)
        }
        actions.addView(Button(localContext).apply {
            text = localContext.getString(android.R.string.cancel)
            typeface = ibmFont
            textSize = 16f
            isAllCaps = false
            background = WidgetUiKit.panel(localContext, shellPalette.card, 14, 1, shellPalette.stroke)
            stateListAnimator = null
            setTextColor(shellPalette.text)
            minimumHeight = WidgetUiKit.px(localContext, 48)
            setOnClickListener { if (!saving) finish() }
        }, LinearLayout.LayoutParams(0, -2, 1f).apply { marginEnd = WidgetUiKit.px(localContext, 8) })
        saveButton = Button(localContext).apply {
            text = localContext.getString(R.string.glance_config_save)
            tag = "config-save"
            textSize = 16f
            isAllCaps = false
            setTypeface(ibmFont, Typeface.BOLD)
            background = WidgetUiKit.panel(localContext, shellPalette.accent, 14)
            stateListAnimator = null
            setTextColor(shellPalette.onAccent)
            minimumHeight = WidgetUiKit.px(localContext, 48)
            setOnClickListener { save(result) }
        }
        actions.addView(saveButton, LinearLayout.LayoutParams(0, -2, 1f))
        root.addView(actions)

        ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
            val safe = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            view.setPadding(
                WidgetUiKit.px(localContext, 16) + safe.left,
                WidgetUiKit.px(localContext, 12) + safe.top,
                WidgetUiKit.px(localContext, 16) + safe.right,
                WidgetUiKit.px(localContext, 12) + safe.bottom,
            )
            insets
        }
        setContentView(root)
        ViewCompat.requestApplyInsets(root)
        renderPreview()
    }

    private fun updateBackdrop(toggle: Button) {
        val bg = if (darkBackdrop) 0xFF0D1524.toInt() else 0xFFE9E2D4.toInt()
        previewStage.background = WidgetUiKit.panel(localContext, bg, 20, 1, shellPalette.stroke)
        toggle.text = localContext.getString(if (darkBackdrop) R.string.glance_config_backdrop_light else R.string.glance_config_backdrop_dark)
        toggle.setTextColor(shellPalette.text)
        toggle.background = WidgetUiKit.panel(localContext, shellPalette.pill, 10)
    }

    private fun rebuildControls() {
        controlsContainer.removeAllViews()
        // Preview size
        controlsContainer.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_size), shellPalette, ibmFont).apply {
            setPadding(0, 0, 0, WidgetUiKit.px(localContext, 6))
        })
        val sizeOptions = if (kind == ConfigurableGlance.TIMETABLE) listOf(1, 2) else listOf(0, 1, 2)
        val sizeLabels = listOf(R.string.glance_config_compact, R.string.glance_config_default, R.string.glance_config_expanded)
        val sizeTags = listOf("config-size-compact", "config-size-default", "config-size-expanded")
        controlsContainer.addView(WidgetUiKit.segmentedRow(
            localContext,
            sizeOptions.map { localContext.getString(sizeLabels[it]) },
            tags = sizeOptions.map { sizeTags[it] },
            selectedIndex = sizeOptions.indexOf(previewSizeMode).coerceAtLeast(0),
            palette = shellPalette,
            font = ibmFont,
        ) {
            previewSizeMode = sizeOptions[it]
            rebuildControls()
            renderPreview()
        })

        // Date formats affect only families that render a calendar date.
        if (kind == ConfigurableGlance.TIMETABLE ||
            (!draft.minimal && (kind == ConfigurableGlance.PRAYER || kind == ConfigurableGlance.MORNING))) {
            controlsContainer.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_date_format), shellPalette, ibmFont))
            controlsContainer.addView(WidgetUiKit.segmentedRow(
                localContext,
                listOf(
                    localContext.getString(R.string.glance_config_date_weekday),
                    localContext.getString(R.string.glance_config_date_long),
                    localContext.getString(R.string.glance_config_date_numeric),
                ),
                tags = listOf("config-date-weekday", "config-date-long", "config-date-numeric"),
                selectedIndex = GlancePreferences.dateFormats.indexOf(draft.dateFormat).coerceAtLeast(0),
                palette = shellPalette,
                font = ibmFont,
            ) {
                draft = draft.copy(dateFormat = GlancePreferences.dateFormats[it])
                previewSizeMode = 2
                rebuildControls()
                renderPreview()
            })
        }

        // Font family
        controlsContainer.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_font), shellPalette, ibmFont))
        val fontRows = listOf(
            listOf("system" to R.string.glance_config_font_system, "ibm" to R.string.glance_config_font_ibm, "cairo" to R.string.glance_config_font_cairo),
            listOf("noto" to R.string.glance_config_font_noto, "classic" to R.string.glance_config_font_classic),
        )
        for ((rowIndex, options) in fontRows.withIndex()) {
            val tags = options.map { (key, _) -> "config-font-$key" }
            val row = WidgetUiKit.segmentedRow(
                localContext,
                options.map { (_, label) -> localContext.getString(label) },
                tags = tags,
                selectedIndex = options.indexOfFirst { (key, _) -> key == draft.fontType },
                palette = shellPalette,
                font = ibmFont,
            ) { index ->
                val tag = tags[index]
                val previous = controlsContainer.findViewWithTag<View>(tag)
                val keyboardFocused = previous?.isFocused == true
                val accessibilityFocused = previous?.isAccessibilityFocused == true
                draft = draft.copy(fontType = options[index].first)
                rebuildControls()
                controlsContainer.findViewWithTag<View>(tag)?.let { selected ->
                    if (keyboardFocused) selected.requestFocus()
                    if (accessibilityFocused) selected.post {
                        selected.performAccessibilityAction(AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null)
                    }
                }
                renderPreview()
            }
            controlsContainer.addView(row, LinearLayout.LayoutParams(-1, -2).apply {
                if (rowIndex > 0) topMargin = WidgetUiKit.px(localContext, 4)
            })
        }

        // Visual 9-theme swatch carousel
        controlsContainer.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_theme), shellPalette, ibmFont))
        val themeLabels = listOf(
            R.string.glance_config_app, R.string.glance_config_midnight, R.string.glance_config_light,
            R.string.glance_config_dark, R.string.glance_config_emerald, R.string.glance_config_ivory,
            R.string.glance_config_graphite, R.string.glance_config_amoled, R.string.glance_config_material,
        )
        controlsContainer.addView(WidgetUiKit.themeSwatchCarousel(
            localContext,
            GlancePreferences.themes,
            themeLabels,
            appTheme,
            draft.theme,
            shellPalette,
            ibmFont,
            "config-theme-",
        ) { selected ->
            draft = draft.copy(theme = selected)
            rebuildControls()
            renderPreview()
        })

        // Text size
        controlsContainer.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_text_size), shellPalette, ibmFont))
        controlsContainer.addView(WidgetUiKit.segmentedRow(
            localContext,
            listOf(
                localContext.getString(R.string.glance_config_text_standard),
                localContext.getString(R.string.glance_config_text_large),
                localContext.getString(R.string.glance_config_text_xlarge),
            ),
            tags = listOf("config-text-standard", "config-text-large", "config-text-xlarge"),
            selectedIndex = GlancePreferences.textSizes.indexOf(draft.textSize).coerceAtLeast(0),
            palette = shellPalette,
            font = ibmFont,
        ) {
            draft = draft.copy(textSize = GlancePreferences.textSizes[it])
            rebuildControls()
            renderPreview()
        })

        // Language
        controlsContainer.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_language), shellPalette, ibmFont))
        controlsContainer.addView(WidgetUiKit.segmentedRow(
            localContext,
            listOf(
                localContext.getString(R.string.glance_config_app),
                localContext.getString(R.string.glance_config_ar),
                localContext.getString(R.string.glance_config_en),
            ),
            tags = listOf("config-lang-app", "config-lang-ar", "config-lang-en"),
            selectedIndex = GlancePreferences.languages.indexOf(draft.language).coerceAtLeast(0),
            palette = shellPalette,
            font = ibmFont,
        ) {
            draft = draft.copy(language = GlancePreferences.languages[it])
            rebuildControls()
            renderPreview()
        })

        if (kind != ConfigurableGlance.TIMETABLE) {
            // Layout
            controlsContainer.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_layout), shellPalette, ibmFont))
            controlsContainer.addView(WidgetUiKit.segmentedRow(
                localContext,
                listOf(
                    localContext.getString(R.string.glance_config_auto),
                    localContext.getString(R.string.glance_config_minimal),
                ),
                tags = listOf("config-layout-auto", "config-layout-minimal"),
                selectedIndex = GlancePreferences.layouts.indexOf(draft.layout).coerceAtLeast(0),
                palette = shellPalette,
                font = ibmFont,
            ) {
                draft = draft.copy(layout = GlancePreferences.layouts[it])
                rebuildControls()
                renderPreview()
            })
        }

        // Quick-settings button switch
        val switchRow = LinearLayout(localContext).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            minimumHeight = WidgetUiKit.px(localContext, 52)
            setPadding(0, WidgetUiKit.px(localContext, 12), 0, WidgetUiKit.px(localContext, 4))
        }
        val switchLabel = TextView(localContext).apply {
            text = localContext.getString(R.string.glance_config_settings_button)
            textSize = 15f
            setTypeface(ibmFont, Typeface.BOLD)
            setTextColor(shellPalette.text)
        }
        val toggle = Switch(localContext).apply {
            tag = "config-settings-button"
            isChecked = draft.showSettingsButton
            minimumHeight = WidgetUiKit.px(localContext, 48)
            setOnCheckedChangeListener { _: CompoundButton, checked: Boolean ->
                draft = draft.copy(showSettingsButton = checked)
            }
        }
        switchRow.addView(switchLabel, LinearLayout.LayoutParams(0, -2, 1f))
        switchRow.addView(toggle)
        controlsContainer.addView(switchRow)
    }

    private fun previewSize(): DpSize = when (previewSizeMode) {
        0 -> DpSize(168.dp, if (kind == ConfigurableGlance.STRIP) 84.dp else 132.dp)
        2 -> kind.expanded
        else -> kind.defaultSize
    }

    private fun renderPreview() {
        if (saving) return
        rendering?.cancel()
        val settings = draft
        val language = settings.languageFor(appLang)
        val theme = settings.themeFor(appTheme)
        val size = previewSize()
        rendering = ui.launch {
            messageView.setText(R.string.glance_config_sample)
            try {
                val widget = ConfigurationSpecimen(
                    kind,
                    settings.minimal,
                    language,
                    theme,
                    size,
                    evidenceScene,
                    settings.textSize,
                    settings.fontType,
                    settings.dateFormat,
                )
                val views = widget.compose(applicationContext, size = size)
                val sample = views.apply(this@GlanceConfigurationActivity, previewFrame)
                previewFrame.removeAllViews()
                previewFrame.contentDescription = previewSummary(sample)
                sample.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
                previewFrame.addView(
                    sample,
                    FrameLayout.LayoutParams(
                        WidgetUiKit.px(localContext, size.width.value.toInt()),
                        WidgetUiKit.px(localContext, size.height.value.toInt()),
                        Gravity.CENTER,
                    ),
                )
            } catch (failure: CancellationException) {
                throw failure
            } catch (failure: Exception) {
                Log.w("GlanceConfig", "Could not draw configuration preview", failure)
                previewFrame.removeAllViews()
                previewFrame.contentDescription = null
                messageView.text = localContext.getString(R.string.glance_config_preview_failed)
            }
        }
    }

    private fun save(result: Intent) {
        if (saving) return
        saving = true
        saveButton.isEnabled = false
        rendering?.cancel()
        messageView.setText(R.string.glance_config_saving)
        val settings = draft
        ui.launch {
            try {
                check(withContext(Dispatchers.IO) { GlanceInstanceSettings.save(applicationContext, widgetId, settings) })
                GlanceInstanceSettings.refresh(applicationContext, kind, widgetId)
                setResult(RESULT_OK, result)
                finish()
            } catch (failure: CancellationException) {
                throw failure
            } catch (failure: Exception) {
                Log.w("GlanceConfig", "Could not save widget configuration", failure)
                saving = false
                saveButton.isEnabled = true
                messageView.text = localContext.getString(R.string.glance_config_save_failed)
            }
        }
    }

    override fun onSaveInstanceState(state: Bundle) {
        super.onSaveInstanceState(state)
        state.putString("theme", draft.theme)
        state.putString("language", draft.language)
        state.putString("layout", draft.layout)
        state.putString("textSize", draft.textSize)
        state.putString("fontType", draft.fontType)
        state.putString("dateFormat", draft.dateFormat)
        state.putBoolean("showSettingsButton", draft.showSettingsButton)
        state.putInt("previewSizeMode", previewSizeMode)
        state.putBoolean("darkBackdrop", darkBackdrop)
    }

    override fun onDestroy() { ui.cancel(); super.onDestroy() }

    private fun previewSummary(view: View): CharSequence? {
        view.contentDescription?.takeIf { it.isNotBlank() }?.let { return it }
        if (view is ViewGroup) {
            for (index in 0 until view.childCount) previewSummary(view.getChildAt(index))?.let { return it }
        }
        return null
    }
}

internal class ConfigurationSpecimen(
    private val kind: ConfigurableGlance,
    private val minimal: Boolean,
    private val language: String,
    private val theme: String,
    private val size: DpSize,
    private val scene: String?,
    private val textSize: String = "standard",
    private val fontType: String = "ibm",
    private val dateFormat: String = "weekday-date",
) : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val (plan, now) = FeasibilityData.sample(context, language, theme, scene = scene)
        val local = WidgetAppearance.localized(context, language)
        val mirrored = (language == "ar") != (context.resources.configuration.layoutDirection == View.LAYOUT_DIRECTION_RTL)
        val state = GlancePrayerData.presentation(local, plan, now, language, dateFormat)
        provideContent {
            CompositionLocalProvider(
                LocalWidgetTextSize provides textSize,
                LocalWidgetFontType provides fontType,
            ) {
                if (kind.family != null) {
                    FamilyContent(kind.family, local, WidgetTheme.forMode(theme, context), state, plan, now, language, mirrored, -1, size, minimal, showSettingsButton = false, dateFormat = dateFormat)
                } else if (state != null) {
                    PrayerCard(local, -1, language, theme, state, now, plan.optString("location"), size, minimal, showSettingsButton = false)
                } else {
                    FamilyUnavailable(local, WidgetTheme.forMode(theme, context), -1, size)
                }
            }
        }
    }
}
