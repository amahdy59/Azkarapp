package m.azkar.com

import m.azkar.com.widget.domain.*
import org.junit.Assert.*
import org.junit.Test

class DailyAdhkarTest {
    private val records = AdhkarKind.entries.map {
        AdhkarRecord(it, if (it == AdhkarKind.QURAN) "#/quran/2" else "#/azkar/${it.path}/2?mode=complete",
            2000, false, AdhkarProgress(2, 12))
    }
    @Test fun validatesRoutesExpiryAndPrivacy() {
        val tiles = DailyAdhkar.tiles(records, 1000, true, true)!!
        assertEquals(AdhkarKind.entries.toList(), tiles.map { it.kind })
        assertTrue(tiles.all { it.progress == AdhkarProgress(2, 12) })
        assertEquals("#/quran/2", tiles.last().route)
        assertTrue(tiles.dropLast(1).all { it.route.contains("mode=complete") })
        val expired = DailyAdhkar.tiles(records, 2000, true, true)!!
        assertTrue(expired.all { it.progress == null && it.route == it.kind.categoryRoute })
        assertTrue(DailyAdhkar.tiles(records, 1000, false, true)!!.all { it.progress == null && !it.complete })
        assertTrue(DailyAdhkar.tiles(records, 1000, true, false)!!.all { it.progress == null })
        val invalid = records.toMutableList().apply { set(0, first().copy(route = "#/home")) }
        assertEquals("#/azkar/morning", DailyAdhkar.tiles(invalid, 1000, true, true)!!.first().route)
        assertNull(DailyAdhkar.tiles(records.drop(1), 1000, true, true))
    }
    @Test fun invalidProgressIsHidden() {
        val invalid = records.map { it.copy(progress = AdhkarProgress(13, 12)) }
        assertTrue(DailyAdhkar.tiles(invalid, 1000, true, true)!!.all { it.progress == null })
    }
}
