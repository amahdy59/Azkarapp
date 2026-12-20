package m.azkar.com

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class GlanceFeasibilitySelectionTest {
    private val minute = 60_000L
    private val day = 24 * 60 * minute
    private val base = 1_700_000_000_000L
    private fun fixture(index: Int): FeasibilityDay {
        val from = base + index * day
        val ids = listOf("fajr", "dhuhr", "asr", "maghrib", "isha")
        val hours = listOf(5, 12, 15, 18, 20)
        return FeasibilityDay(from, from + day, ids.mapIndexed { i, id ->
            FeasibilityPrayer(id, id, "", from + hours[i] * 60 * minute)
        }, from + 6 * 60 * minute + 30 * minute, from + 7 * 60 * minute, from + 11 * 60 * minute + 50 * minute)
    }
    private val days = listOf(fixture(0), fixture(1))
    private fun beforeAsr(minutes: Long) =
        FeasibilitySelection.select(days, null, base + 15 * 60 * minute - minutes * minute)!!

    @Test fun graphicResolutionIsDoubledAndBounded() {
        assertEquals(1376 to 56, FeasibilityDimensions.graphicSize(344f, 14f, 2f))
        assertEquals(2048 to 96, FeasibilityDimensions.graphicSize(1000f, 100f, 4f))
        assertEquals(1 to 1, FeasibilityDimensions.graphicSize(0f, 0f, 1f))
    }
    @Test fun urgencyChangesAtRoundedMinuteBoundaries() {
        assertEquals(0, beforeAsr(47).urgency)
        assertEquals(0, beforeAsr(31).urgency)
        assertEquals(1, beforeAsr(30).urgency)
        assertEquals(1, beforeAsr(15).urgency)
        assertEquals(2, beforeAsr(14).urgency)
        assertEquals(8L, beforeAsr(8).minutes)
        val almost = FeasibilitySelection.select(days, null, base + 15 * 60 * minute - 14 * minute - 1)!!
        assertEquals(15L, almost.minutes)
        assertEquals(1, almost.urgency)
    }

    @Test fun prayerBoundaryAdvancesAndProgressStaysWithinBounds() {
        val before = beforeAsr(8)
        assertEquals("dhuhr", before.previous!!.id)
        assertEquals("asr", before.next.id)
        assertTrue(before.progress in 0f..1f)
        val after = FeasibilitySelection.select(days, null, base + 15 * 60 * minute)!!
        assertEquals("asr", after.previous!!.id)
        assertEquals("maghrib", after.next.id)
        assertEquals(0f, after.progress, 0.0001f)
    }

    @Test fun everyPrayerBoundaryAdvancesToTheFollowingPrayer() {
        val expected = listOf("dhuhr", "asr", "maghrib", "isha", "fajr")
        val firstDay = days.first()
        for ((index, prayer) in firstDay.prayers.withIndex()) {
            val before = FeasibilitySelection.select(days, null, prayer.at - 1)!!
            val after = FeasibilitySelection.select(days, null, prayer.at)!!
            assertEquals(prayer.id, before.next.id)
            assertEquals(prayer.id, after.previous!!.id)
            assertEquals(expected[index], after.next.id)
        }
        val midnight = FeasibilitySelection.select(days, null, firstDay.until)!!
        assertEquals("fajr", midnight.next.id)
        assertEquals("isha", midnight.previous!!.id)
        assertEquals(5 * 60L, midnight.minutes)
    }
    @Test fun morningAndDuhaWindowsUseTheirActualBoundaries() {
        fun morning(hour: Int, minutes: Int) =
            FeasibilitySelection.select(days, null, base + (hour * 60 + minutes) * minute)!!.morning
        assertEquals(0, morning(6, 29))
        assertEquals(1, morning(6, 30))
        assertEquals(2, morning(7, 0))
        assertEquals(1, morning(11, 50))
    }

    @Test fun rollsToTomorrowAndStopsOutsideAvailableDays() {
        val afterIsha = FeasibilitySelection.select(days, null, base + 21 * 60 * minute)!!
        assertEquals("isha", afterIsha.previous!!.id)
        assertEquals("fajr", afterIsha.next.id)
        assertEquals(days[1], afterIsha.day)
        assertTrue(afterIsha.tomorrow)
        assertTrue(!beforeAsr(8).tomorrow)
        assertNull(FeasibilitySelection.select(emptyList(), null, base))
        assertNull(FeasibilitySelection.select(days, null, base - 1))
        assertNull(FeasibilitySelection.select(days, null, base + day + 21 * 60 * minute))
        assertNull(FeasibilitySelection.select(days, null, base + 2 * day))
    }

    @Test fun usesPreviousPrayerWhenTheFirstDayHasNotStarted() {
        val previous = FeasibilityPrayer("isha", "Isha", "", base - 4 * 60 * minute)
        val state = FeasibilitySelection.select(days, previous, base + 60 * minute)!!
        assertEquals(previous, state.previous)
        assertEquals("fajr", state.next.id)
    }
}