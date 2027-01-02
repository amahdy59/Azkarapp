package m.azkar.com

import android.app.Activity
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.glance.appwidget.compose
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.UUID

/** Modern Glance Widget Hub: live themed previews, quick customization for placed widgets, and 1-tap pinning. */
class WidgetGalleryActivity : Activity() {
    private enum class Category(val labelRes: Int, val tag: String) {
        ALL(R.string.glance_hub_cat_all, "hub-cat-all"),
        PRAYERS(R.string.glance_hub_cat_prayers, "hub-cat-prayers"),
        ADHKAR(R.string.glance_hub_cat_adhkar, "hub-cat-adhkar"),
        QURAN(R.string.glance_hub_cat_quran, "hub-cat-quran"),
    }

    private data class WidgetEntry(
        val kind: ConfigurableGlance,
        val category: Category,
        val titleRes: Int,
        val descRes: Int,
        val badgeText: String,
    )

    private val entries = listOf(
        WidgetEntry(ConfigurableGlance.PRAYER, Category.PRAYERS, R.string.glance_picker_prayer, R.string.glance_picker_prayer_description, "4×2"),
        WidgetEntry(ConfigurableGlance.TIMETABLE, Category.PRAYERS, R.string.widget_prayer_timetable, R.string.glance_timetable_description, "4×3"),
        WidgetEntry(ConfigurableGlance.STRIP, Category.PRAYERS, R.string.glance_picker_strip, R.string.glance_picker_strip_description, "4×1"),
        WidgetEntry(ConfigurableGlance.COUNTDOWN, Category.PRAYERS, R.string.glance_picker_countdown, R.string.glance_picker_countdown_description, "2×2"),
        WidgetEntry(ConfigurableGlance.MORNING, Category.PRAYERS, R.string.glance_picker_morning, R.string.glance_picker_morning_description, "4×2"),
        WidgetEntry(ConfigurableGlance.ADHKAR, Category.ADHKAR, R.string.glance_picker_adhkar, R.string.glance_picker_adhkar_description, "4×2"),
        WidgetEntry(ConfigurableGlance.QURAN, Category.QURAN, R.string.glance_picker_quran, R.string.glance_picker_quran_description, "4×2"),
    )

    private val ui = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val previewJobs = mutableListOf<Job>()
    private var selectedTheme = "app"
    private var selectedTextSize = "standard"
    private var selectedCategory = Category.ALL
    private val expandedCards = mutableSetOf<ConfigurableGlance>()
    private lateinit var localContext: Context
    private lateinit var language: String
    private lateinit var appTheme: String
    private lateinit var shellPalette: WidgetUiKit.ShellPalette
    private var ibmFont: Typeface? = null
    private lateinit var bodyColumn: LinearLayout
    private lateinit var scrollView: ScrollView

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        val plan = WidgetPlanStore.read(this)
        language = plan.optString("language", "ar").let { if (it == "ar") "ar" else "en" }
        appTheme = plan.optString("theme", "midnight").let { if (it in listOf("light", "dark", "midnight")) it else "midnight" }
        if (saved != null) {
            selectedTheme = saved.getString("selectedTheme", "app")
            selectedTextSize = saved.getString("selectedTextSize", "standard")
            selectedCategory = Category.entries.getOrElse(saved.getInt("selectedCategory", 0)) { Category.ALL }
            saved.getStringArrayList("expandedCards")?.forEach { name ->
                ConfigurableGlance.entries.firstOrNull { it.name == name }?.let { expandedCards.add(it) }
            }
        }
        localContext = WidgetAppearance.localized(this, language)
        ibmFont = WidgetUiKit.ibmFont(localContext)
        shellPalette = WidgetUiKit.shellPalette(localContext, appTheme)

        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = shellPalette.lightBars
            isAppearanceLightNavigationBars = shellPalette.lightBars
        }

        val root = LinearLayout(localContext).apply {
            orientation = LinearLayout.VERTICAL
            layoutDirection = localContext.resources.configuration.layoutDirection
            setBackgroundColor(shellPalette.surface)
        }

        // Top App Bar
        val topBar = LinearLayout(localContext).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, 0, 0, WidgetUiKit.px(localContext, 6))
        }
        val backButton = Button(localContext).apply {
            text = if (language == "ar") "→" else "←"
            tag = "hub-back"
            textSize = 20f
            setTypeface(ibmFont, Typeface.BOLD)
            contentDescription = localContext.getString(R.string.glance_hub_back)
            setTextColor(shellPalette.text)
            background = WidgetUiKit.panel(localContext, shellPalette.card, 12)
            stateListAnimator = null
            setOnClickListener { finish() }
        }
        val titleBlock = LinearLayout(localContext).apply {
            orientation = LinearLayout.VERTICAL
            setPaddingRelative(WidgetUiKit.px(localContext, 12), 0, WidgetUiKit.px(localContext, 8), 0)
            addView(TextView(localContext).apply {
                text = localContext.getString(R.string.widget_gallery)
                textSize = 21f
                setTypeface(ibmFont, Typeface.BOLD)
                setTextColor(shellPalette.text)
                ViewCompat.setAccessibilityHeading(this, true)
            })
            addView(TextView(localContext).apply {
                text = localContext.getString(R.string.glance_hub_subtitle)
                textSize = 13.5f
                typeface = ibmFont
                setTextColor(shellPalette.muted)
            })
        }
        topBar.addView(backButton, LinearLayout.LayoutParams(WidgetUiKit.px(localContext, 44), WidgetUiKit.px(localContext, 44)))
        topBar.addView(titleBlock, LinearLayout.LayoutParams(0, -2, 1f))
        root.addView(topBar)

        bodyColumn = LinearLayout(localContext).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, WidgetUiKit.px(localContext, 4), 0, WidgetUiKit.px(localContext, 20))
        }
        scrollView = ScrollView(localContext).apply {
            isFillViewport = true
            addView(bodyColumn)
        }
        root.addView(scrollView, LinearLayout.LayoutParams(-1, 0, 1f))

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
        renderHub()
    }

    override fun onResume() {
        super.onResume()
        if (::bodyColumn.isInitialized) renderHub()
    }

    private fun renderHub() {
        previewJobs.forEach { it.cancel() }
        previewJobs.clear()
        val savedScrollY = if (::scrollView.isInitialized) scrollView.scrollY else 0
        bodyColumn.removeAllViews()

        // 1. Active Placed Widgets Strip (1-tap Customize on any OEM launcher)
        val manager = AppWidgetManager.getInstance(this)
        val placed = ConfigurableGlance.entries.flatMap { kind ->
            manager.getAppWidgetIds(ComponentName(this, kind.receiver)).map { id -> id to kind }
        }
        if (placed.isNotEmpty()) {
            bodyColumn.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_hub_active), shellPalette, ibmFont).apply {
                setPadding(0, WidgetUiKit.px(localContext, 4), 0, WidgetUiKit.px(localContext, 8))
            })
            val placedRow = LinearLayout(localContext).apply { orientation = LinearLayout.HORIZONTAL }
            for ((index, pair) in placed.withIndex()) {
                val (widgetId, kind) = pair
                val prefs = GlanceInstanceSettings.read(this, widgetId)
                val widgetEntry = entries.first { it.kind == kind }
                val card = LinearLayout(localContext).apply {
                    orientation = LinearLayout.VERTICAL
                    background = WidgetUiKit.panel(localContext, shellPalette.card, 16, 1, shellPalette.stroke)
                    setPadding(WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 10), WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 10))
                    addView(TextView(localContext).apply {
                        text = localContext.getString(widgetEntry.titleRes)
                        textSize = 14.5f
                        setTypeface(ibmFont, Typeface.BOLD)
                        setTextColor(shellPalette.text)
                    })
                    addView(TextView(localContext).apply {
                        text = prefs.themeFor(appTheme).replaceFirstChar { it.uppercase() }
                        textSize = 12.5f
                        typeface = ibmFont
                        setTextColor(shellPalette.muted)
                        setPadding(0, WidgetUiKit.px(localContext, 2), 0, WidgetUiKit.px(localContext, 8))
                    })
                    addView(Button(localContext).apply {
                        text = localContext.getString(R.string.glance_hub_customize)
                        isAllCaps = false
                        textSize = 13.5f
                        setTypeface(ibmFont, Typeface.BOLD)
                        setTextColor(shellPalette.onAccent)
                        background = WidgetUiKit.panel(localContext, shellPalette.accent, 10)
                        stateListAnimator = null
                        minimumHeight = WidgetUiKit.px(localContext, 44)
                        setOnClickListener {
                            startActivity(Intent(this@WidgetGalleryActivity, GlanceConfigurationActivity::class.java)
                                .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId))
                        }
                    })
                }
                placedRow.addView(card, LinearLayout.LayoutParams(WidgetUiKit.px(localContext, 160), -2).apply {
                    if (index > 0) marginStart = WidgetUiKit.px(localContext, 8)
                })
            }
            bodyColumn.addView(HorizontalScrollView(localContext).apply {
                isHorizontalScrollBarEnabled = false
                addView(placedRow)
            })
        }

        // 2. Category Filter Pills
        val catScroll = HorizontalScrollView(localContext).apply { isHorizontalScrollBarEnabled = false }
        val catRow = LinearLayout(localContext).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(0, WidgetUiKit.px(localContext, 10), 0, WidgetUiKit.px(localContext, 6))
        }
        val selectedDesc = localContext.getString(R.string.glance_config_selected)
        val notSelectedDesc = localContext.getString(R.string.glance_config_not_selected)
        for ((index, cat) in Category.entries.withIndex()) {
            val active = cat == selectedCategory
            catRow.addView(Button(localContext).apply {
                text = localContext.getString(cat.labelRes)
                tag = cat.tag
                isAllCaps = false
                textSize = 14f
                setTypeface(ibmFont, if (active) Typeface.BOLD else Typeface.NORMAL)
                setTextColor(if (active) shellPalette.onAccent else shellPalette.text)
                background = WidgetUiKit.panel(localContext, if (active) shellPalette.accent else shellPalette.card, 12, if (active) 0 else 1, shellPalette.stroke)
                stateListAnimator = null
                isSelected = active
                minimumHeight = WidgetUiKit.px(localContext, 44)
                setPadding(WidgetUiKit.px(localContext, 14), WidgetUiKit.px(localContext, 6), WidgetUiKit.px(localContext, 14), WidgetUiKit.px(localContext, 6))
                ViewCompat.setStateDescription(this, if (active) selectedDesc else notSelectedDesc)
                setOnClickListener {
                    selectedCategory = cat
                    renderHub()
                }
            }, LinearLayout.LayoutParams(-2, -2).apply {
                if (index > 0) marginStart = WidgetUiKit.px(localContext, 8)
            })
        }
        catScroll.addView(catRow)
        bodyColumn.addView(catScroll)

        // 3. Global 9-Theme Swatch Bar + Text Size Controls (always visible at top!)
        bodyColumn.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_theme), shellPalette, ibmFont).apply {
            setPadding(0, WidgetUiKit.px(localContext, 8), 0, WidgetUiKit.px(localContext, 6))
        })
        val themeLabels = listOf(
            R.string.glance_config_app, R.string.glance_config_midnight, R.string.glance_config_light,
            R.string.glance_config_dark, R.string.glance_config_emerald, R.string.glance_config_ivory,
            R.string.glance_config_graphite, R.string.glance_config_amoled, R.string.glance_config_material,
        )
        bodyColumn.addView(WidgetUiKit.themeSwatchCarousel(
            localContext,
            GlancePreferences.themes,
            themeLabels,
            appTheme,
            selectedTheme,
            shellPalette,
            ibmFont,
            "hub-theme-",
        ) { selected ->
            selectedTheme = selected
            renderHub()
        })

        bodyColumn.addView(WidgetUiKit.sectionHeading(localContext, localContext.getString(R.string.glance_config_text_size), shellPalette, ibmFont).apply {
            setPadding(0, WidgetUiKit.px(localContext, 10), 0, WidgetUiKit.px(localContext, 6))
        })
        bodyColumn.addView(WidgetUiKit.segmentedRow(
            localContext,
            listOf(
                localContext.getString(R.string.glance_config_text_standard),
                localContext.getString(R.string.glance_config_text_large),
                localContext.getString(R.string.glance_config_text_xlarge),
            ),
            tags = listOf("hub-text-standard", "hub-text-large", "hub-text-xlarge"),
            selectedIndex = GlancePreferences.textSizes.indexOf(selectedTextSize).coerceAtLeast(0),
            palette = shellPalette,
            font = ibmFont,
        ) {
            selectedTextSize = GlancePreferences.textSizes[it]
            renderHub()
        })

        // 4. Showcase Cards for the 6 Glance Widgets
        val effectiveTheme = if (selectedTheme == "app") appTheme else selectedTheme
        val pinSupported = Build.VERSION.SDK_INT >= 26 && manager.isRequestPinAppWidgetSupported
        val visibleEntries = entries.filter { selectedCategory == Category.ALL || it.category == selectedCategory }

        for (entry in visibleEntries) {
            val isExpanded = entry.kind in expandedCards
            val previewSize = if (isExpanded) entry.kind.expanded else entry.kind.defaultSize
            val card = LinearLayout(localContext).apply {
                orientation = LinearLayout.VERTICAL
                tag = "hub-card-${entry.kind.name.lowercase()}"
                background = WidgetUiKit.panel(localContext, shellPalette.card, 20, 1, shellPalette.stroke)
                setPadding(WidgetUiKit.px(localContext, 16), WidgetUiKit.px(localContext, 14), WidgetUiKit.px(localContext, 16), WidgetUiKit.px(localContext, 14))
            }

            // Card Header: Title + Grid Size Pill
            val cardHeader = LinearLayout(localContext).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
            }
            cardHeader.addView(TextView(localContext).apply {
                text = localContext.getString(entry.titleRes)
                textSize = 18f
                setTypeface(ibmFont, Typeface.BOLD)
                setTextColor(shellPalette.text)
            }, LinearLayout.LayoutParams(0, -2, 1f))
            cardHeader.addView(TextView(localContext).apply {
                text = WidgetNumerals.text(entry.badgeText, language)
                textSize = 12.5f
                setTypeface(ibmFont, Typeface.BOLD)
                setTextColor(shellPalette.accent)
                background = WidgetUiKit.panel(localContext, shellPalette.pill, 8)
                setPadding(WidgetUiKit.px(localContext, 8), WidgetUiKit.px(localContext, 3), WidgetUiKit.px(localContext, 8), WidgetUiKit.px(localContext, 3))
            })
            card.addView(cardHeader)

            card.addView(TextView(localContext).apply {
                text = localContext.getString(entry.descRes)
                textSize = 13.5f
                typeface = ibmFont
                setTextColor(shellPalette.muted)
                setPadding(0, WidgetUiKit.px(localContext, 4), 0, WidgetUiKit.px(localContext, 10))
            })

            // Contrasting wallpaper preview stage
            val backdropColor = if (effectiveTheme in listOf("light", "ivory")) 0xFF17243A.toInt() else 0xFFE9E2D4.toInt()
            val previewContainer = object : FrameLayout(localContext) {
                override fun onInterceptTouchEvent(event: MotionEvent): Boolean = true
            }.apply {
                layoutDirection = applicationContext.resources.configuration.layoutDirection
                descendantFocusability = ViewGroup.FOCUS_BLOCK_DESCENDANTS
                importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
            }
            val stage = FrameLayout(localContext).apply {
                background = WidgetUiKit.panel(localContext, backdropColor, 16)
                setPadding(WidgetUiKit.px(localContext, 10), WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 10), WidgetUiKit.px(localContext, 12))
                minimumHeight = WidgetUiKit.px(localContext, previewSize.height.value.toInt() + 24)
                addView(HorizontalScrollView(localContext).apply {
                    isFillViewport = true
                    isHorizontalScrollBarEnabled = false
                    addView(previewContainer)
                }, FrameLayout.LayoutParams(-1, WidgetUiKit.px(localContext, previewSize.height.value.toInt()), Gravity.CENTER))
            }
            card.addView(stage)

            // Render live Glance specimen into stage (instant if cached, otherwise parallel compose)
            val cacheKey = "${entry.kind.name}:$language:$effectiveTheme:$isExpanded:$selectedTextSize"
            val cachedViews = previewCache[cacheKey]
            if (cachedViews != null) {
                runCatching {
                    val rendered = cachedViews.apply(this@WidgetGalleryActivity, previewContainer)
                    previewContainer.removeAllViews()
                    previewContainer.addView(
                        rendered,
                        FrameLayout.LayoutParams(
                            WidgetUiKit.px(localContext, previewSize.width.value.toInt()),
                            WidgetUiKit.px(localContext, previewSize.height.value.toInt()),
                            Gravity.CENTER,
                        ),
                    )
                }
            }
            val job = ui.launch {
                if (cachedViews != null) return@launch
                try {
                    val specimen = ConfigurationSpecimen(entry.kind, false, language, effectiveTheme, previewSize, if (entry.kind == ConfigurableGlance.MORNING) "after-sunrise" else null, selectedTextSize)
                    val views = withContext(Dispatchers.Default) { specimen.compose(applicationContext, size = previewSize) }
                    if (previewCache.size >= 24) previewCache.clear()
                    previewCache[cacheKey] = views
                    val rendered = views.apply(this@WidgetGalleryActivity, previewContainer)
                    previewContainer.removeAllViews()
                    previewContainer.addView(
                        rendered,
                        FrameLayout.LayoutParams(
                            WidgetUiKit.px(localContext, previewSize.width.value.toInt()),
                            WidgetUiKit.px(localContext, previewSize.height.value.toInt()),
                            Gravity.CENTER,
                        ),
                    )
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (failure: Exception) {
                    Log.w("GlanceHub", "Preview render failed for ${entry.kind}", failure)
                }
            }
            previewJobs.add(job)

            // Card Actions: Size toggle + Add to Home Screen
            val actions = LinearLayout(localContext).apply {
                orientation = LinearLayout.HORIZONTAL
                setPadding(0, WidgetUiKit.px(localContext, 12), 0, 0)
            }
            actions.addView(Button(localContext).apply {
                text = localContext.getString(if (isExpanded) R.string.glance_config_default else R.string.glance_config_expanded)
                tag = "hub-size-${entry.kind.name.lowercase()}"
                isAllCaps = false
                textSize = 14f
                setTypeface(ibmFont, Typeface.BOLD)
                setTextColor(shellPalette.text)
                background = WidgetUiKit.panel(localContext, shellPalette.pill, 12)
                stateListAnimator = null
                minimumHeight = WidgetUiKit.px(localContext, 44)
                setOnClickListener {
                    if (isExpanded) expandedCards.remove(entry.kind) else expandedCards.add(entry.kind)
                    renderHub()
                }
            }, LinearLayout.LayoutParams(0, -2, 0.9f).apply { marginEnd = WidgetUiKit.px(localContext, 8) })

            actions.addView(Button(localContext).apply {
                text = localContext.getString(R.string.widget_pin)
                tag = "hub-pin-${entry.kind.name.lowercase()}"
                isAllCaps = false
                textSize = 14.5f
                setTypeface(ibmFont, Typeface.BOLD)
                setTextColor(shellPalette.onAccent)
                background = WidgetUiKit.panel(localContext, shellPalette.accent, 12)
                stateListAnimator = null
                minimumHeight = WidgetUiKit.px(localContext, 44)
                isEnabled = pinSupported
                alpha = if (pinSupported) 1f else 0.55f
                setOnClickListener {
                    if (Build.VERSION.SDK_INT < 26) return@setOnClickListener
                    val pinIntent = Intent(this@WidgetGalleryActivity, GlancePinReceiver::class.java)
                        .setData(Uri.parse("azkar-widget://glance-pin/${UUID.randomUUID()}"))
                        .putExtra("theme", selectedTheme)
                        .putExtra("textSize", selectedTextSize)
                    val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
                    manager.requestPinAppWidget(
                        ComponentName(this@WidgetGalleryActivity, entry.kind.receiver),
                        null,
                        PendingIntent.getBroadcast(this@WidgetGalleryActivity, entry.kind.ordinal, pinIntent, flags),
                    )
                }
            }, LinearLayout.LayoutParams(0, -2, 1.4f))
            card.addView(actions)

            bodyColumn.addView(card, LinearLayout.LayoutParams(-1, -2).apply {
                topMargin = WidgetUiKit.px(localContext, 14)
            })
        }

        if (!pinSupported) {
            bodyColumn.addView(TextView(localContext).apply {
                text = localContext.getString(R.string.glance_hub_pin_unsupported)
                textSize = 13.5f
                typeface = ibmFont
                setTextColor(shellPalette.muted)
                background = WidgetUiKit.panel(localContext, shellPalette.card, 14, 1, shellPalette.stroke)
                setPadding(WidgetUiKit.px(localContext, 14), WidgetUiKit.px(localContext, 12), WidgetUiKit.px(localContext, 14), WidgetUiKit.px(localContext, 12))
            }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = WidgetUiKit.px(localContext, 14) })
        }

        scrollView.post { scrollView.scrollTo(0, savedScrollY) }
    }

    override fun onSaveInstanceState(out: Bundle) {
        super.onSaveInstanceState(out)
        out.putString("selectedTheme", selectedTheme)
        out.putString("selectedTextSize", selectedTextSize)
        out.putInt("selectedCategory", selectedCategory.ordinal)
        out.putStringArrayList("expandedCards", ArrayList(expandedCards.map { it.name }))
    }

    override fun onDestroy() {
        previewJobs.forEach { it.cancel() }
        ui.cancel()
        super.onDestroy()
    }

    private companion object {
        val previewCache = java.util.concurrent.ConcurrentHashMap<String, android.widget.RemoteViews>()
    }
}
