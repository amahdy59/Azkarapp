package m.azkar.com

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
        assertFalse(settings.minimal)
    }

    @Test fun explicitLanguageThemeAndLayoutAreIndependent() {
        val arabicMinimal = GlancePreferences.decode("light", "ar", "minimal")
        val englishAdaptive = GlancePreferences.decode("midnight", "en", "auto")
        assertEquals("ar", arabicMinimal.languageFor("en"))
        assertEquals("en", englishAdaptive.languageFor("ar"))
        assertEquals("light", arabicMinimal.themeFor("dark"))
        assertEquals("midnight", englishAdaptive.themeFor("light"))
        assertTrue(arabicMinimal.minimal)
        assertFalse(englishAdaptive.minimal)
    }

    @Test fun invalidSettingsRestoreDefaults() {
        assertEquals(GlancePreferences(), GlancePreferences.decode("glass", "es", "fixed"))
    }
}
