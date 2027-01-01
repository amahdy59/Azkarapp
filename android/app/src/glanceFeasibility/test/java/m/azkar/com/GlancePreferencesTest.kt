package m.azkar.com

import m.azkar.com.widget.ui.WidgetTypography
import org.junit.Assert.*
import org.junit.Test

class GlancePreferencesTest {
    @Test fun premiumThemesRoundTripWithoutChangingLegacyDefaults() {
        for (mode in listOf("emerald", "ivory", "graphite", "amoled", "material")) {
            assertEquals(mode, GlancePreferences.decode(mode, "ar", "minimal").theme)
        }
        assertEquals("app", GlancePreferences.decode("unsupported", null, null).theme)
    }

    @Test fun defaultsFollowTheAppAndKeepTheAdaptiveLayout() {
        val settings = GlancePreferences.decode(null, null, null)
        assertEquals("ar", settings.languageFor("ar"))
        assertEquals("en", settings.languageFor("unsupported"))
        assertEquals("dark", settings.themeFor("dark"))
        assertEquals("standard", settings.textSize)
        assertEquals("ibm", settings.fontType)
        assertTrue(settings.showSettingsButton)
        assertFalse(settings.minimal)
    }

    @Test fun fontTypeChoicesAreValidatedAndPersistedInThePreferenceModel() {
        assertEquals(GlancePreferences.fontTypes, listOf("system", "ibm", "noto", "cairo", "classic"))
        assertEquals("cairo", GlancePreferences.decode(null, null, null, fontType = "cairo").fontType)
        assertEquals("ibm", GlancePreferences.decode(null, null, null, fontType = "unknown").fontType)
    }

    @Test fun explicitLanguageThemeLayoutTextSizeAndQuickSettingsAreIndependent() {
        val arabicMinimal = GlancePreferences.decode("light", "ar", "minimal", "xlarge", showSettingsButton = false)
        val englishAdaptive = GlancePreferences.decode("midnight", "en", "auto", "large", showSettingsButton = true)
        assertEquals("ar", arabicMinimal.languageFor("en"))
        assertEquals("en", englishAdaptive.languageFor("ar"))
        assertEquals("light", arabicMinimal.themeFor("dark"))
        assertEquals("midnight", englishAdaptive.themeFor("light"))
        assertEquals("xlarge", arabicMinimal.textSize)
        assertEquals("large", englishAdaptive.textSize)
        assertFalse(arabicMinimal.showSettingsButton)
        assertTrue(englishAdaptive.showSettingsButton)
        assertTrue(arabicMinimal.minimal)
        assertFalse(englishAdaptive.minimal)
    }

    @Test fun dateFormatIsIndependentAndBackwardCompatible() {
        assertEquals("weekday-date", GlancePreferences.decode(null, null, null).dateFormat)
        assertEquals("weekday-date", GlancePreferences.decode(null, null, null, dateFormat = "invalid").dateFormat)
        for (format in GlancePreferences.dateFormats) {
            assertEquals(format, GlancePreferences.decode(null, "ar", "minimal", dateFormat = format).dateFormat)
        }
    }

    @Test fun invalidSettingsRestoreDefaults() {
        assertEquals(GlancePreferences(), GlancePreferences.decode("glass", "es", "fixed", "huge"))
    }

    @Test fun typographyScaleRespectsBaselineFloorAndCapsAtHugeOsScale() {
        assertEquals(13f, WidgetTypography.sp(WidgetTypography.CAPTION_SP, "standard", 1f), 0.01f)
        assertEquals(17.25f, WidgetTypography.sp(WidgetTypography.BODY_SP, "large", 1f), 0.01f)
        assertEquals(23.4f, WidgetTypography.sp(WidgetTypography.TITLE_SP, "xlarge", 1f), 0.01f)
        // At 200% OS fontScale, extra widget multiplier tapers safely below 2.15x combined scale.
        assertEquals(1.075f, WidgetTypography.multiplier("xlarge", 2.0f), 0.01f)
    }
}
