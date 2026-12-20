package m.azkar.com

import m.azkar.com.widget.domain.*
import org.junit.Assert.*
import org.junit.Test

class WirdPolicyTest {
    @Test fun quranRouteProgressAndExpiry() {
        val item = WirdPolicy.validatedQuran("Al-Baqarah", "page 3", "#/quran/3", 1, 2, true)!!
        assertEquals("#/quran/3", item.route)
        assertEquals(1, item.remaining)
        assertEquals(0.5f, item.fraction)
        val expired = WirdPolicy.validatedQuran("Al-Baqarah", "page 3", "#/quran/3", 1, 2, false)!!
        assertNull(expired.done)
        assertEquals("#/quran/3", expired.route)
        assertNull(WirdPolicy.validatedQuran("", "", "#/home", 1, 2, true))
        assertNull(WirdPolicy.validatedQuran("", "", "#/quran/3", 3, 2, true))
        assertNull(WirdPolicy.validatedQuran("", "", "#/quran/3", 0, 0, true))
    }

    @Test fun completionAndNextAction() {
        val tiles = AdhkarKind.entries.map { kind -> AdhkarTile(kind, kind.categoryRoute,
            kind == AdhkarKind.EVENING, AdhkarProgress(if (kind == AdhkarKind.QURAN) 1 else 0, 2)) }
        val state = WirdPolicy.summary(tiles)
        assertEquals(1, state.complete)
        assertEquals(AdhkarKind.QURAN, state.next!!.kind)
        assertNull(WirdPolicy.summary(tiles.map { it.copy(complete = true) }).next)
    }
}
