package m.azkar.com

import androidx.compose.ui.unit.dp
import m.azkar.com.widget.render.IntervalRing
import org.junit.Assert.*
import org.junit.Test

class GlanceFamilyTest {
    @Test fun declaredSizesAreBoundedAndDistinct() {
        for (family in GlanceFamily.entries) {
            val sizes = FamilySizes.forFamily(family)
            assertTrue(sizes.size in 2..3)
            assertTrue(sizes.all { it.width >= 168.dp && it.height >= 84.dp })
        }
    }

    @Test fun ringGraphicsAreBoundedAndProgressIsClamped() {
        assertEquals(371, IntervalRing.pixels(106f, 1.75f))
        assertEquals(512, IntervalRing.pixels(1000f, 4f))
        assertEquals(1, IntervalRing.pixels(0f, 1f))
        assertEquals(0f, IntervalRing.fraction(Float.NaN), 0f)
        assertEquals(0f, IntervalRing.fraction(-1f), 0f)
        assertEquals(1f, IntervalRing.fraction(2f), 0f)
        assertEquals(.42f, IntervalRing.fraction(.42f), 0f)
    }
}
