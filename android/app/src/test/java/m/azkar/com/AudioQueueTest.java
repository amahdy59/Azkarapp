package m.azkar.com;

import static org.junit.Assert.*;
import java.util.Arrays;
import java.util.Collections;
import org.junit.Test;

public class AudioQueueTest {
    private AudioQueue.Entry entry(String id, int repetitions, String ritual, boolean round, int segments) {
        java.util.ArrayList<AudioQueue.Source> sources = new java.util.ArrayList<>();
        for (int i = 0; i < segments; i++) sources.add(new AudioQueue.Source("https://audio.test/" + i, "sha", "variant"));
        return new AudioQueue.Entry(id, id, "Reciter", "voice", ritual, repetitions, 0, round, sources);
    }
    @Test public void completesOnlyAfterEverySegmentAndResolvedRepetition() {
        AudioQueue queue = new AudioQueue(Arrays.asList(entry("a", 2, "", false, 2), entry("b", 1, "", false, 1)), 0, 0, 0, true);
        assertFalse(queue.ended().entryComplete); assertEquals(1, queue.segment);
        AudioQueue.Advance repeated = queue.ended(); assertTrue(repeated.repetitionComplete); assertFalse(repeated.entryComplete);
        assertEquals(1, queue.repetition); assertEquals(0, queue.segment);
        assertFalse(queue.ended().entryComplete);
        assertTrue(queue.ended().entryComplete); assertEquals(1, queue.entry);
        AudioQueue.Advance last = queue.ended(); assertTrue(last.complete); assertTrue(last.entryComplete); assertFalse(last.moved);
    }
    @Test public void preservesThreeQulsRoundOrderAndPausesOnlyAtIndependentBoundaries() {
        AudioQueue queue = new AudioQueue(Arrays.asList(entry("a", 3, "quls", true, 1), entry("b", 3, "quls", true, 1),
                entry("c", 3, "quls", true, 1), entry("other", 1, "", false, 1)), 0, 0, 0, false);
        for (int round = 0; round < 3; round++) {
            for (int index = 0; index < 3; index++) {
                assertEquals(index, queue.entry); assertEquals(round, queue.repetition);
                AudioQueue.Advance result = queue.ended();
                assertEquals(round == 2, result.entryComplete);
                assertEquals(round < 2 || index < 2, result.moved);
            }
        }
        assertEquals(2, queue.entry);
    }
    @Test public void disabledAutoContinueStillFinishesInternalRepetitions() {
        AudioQueue queue = new AudioQueue(Arrays.asList(entry("a", 2, "", false, 1), entry("b", 1, "", false, 1)), 0, 0, 0, false);
        assertTrue(queue.ended().moved);
        AudioQueue.Advance boundary = queue.ended(); assertTrue(boundary.entryComplete); assertFalse(boundary.moved);
        assertEquals(0, queue.entry);
    }
    @Test public void rejectsInvalidQueueAndCursorWithoutChangingItsPosition() {
        assertThrows(IllegalArgumentException.class, () -> new AudioQueue(Collections.emptyList(), 0, 0, 0, true));
        AudioQueue queue = new AudioQueue(Collections.singletonList(entry("a", 1, "", false, 1)), 0, 0, 0, true);
        assertThrows(IllegalArgumentException.class, () -> queue.select(-1, 0, 0));
        assertThrows(IllegalArgumentException.class, () -> queue.select(0, 1, 0));
        assertThrows(IllegalArgumentException.class, () -> queue.select(0, 0, 1));
        assertEquals(0, queue.entry);
    }
}
