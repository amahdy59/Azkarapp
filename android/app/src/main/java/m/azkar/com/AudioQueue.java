package m.azkar.com;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Pure queue arithmetic. Counts are already resolved for embedded repetitions
 * by the reviewed TypeScript playback-plan boundary, never inferred from text. */
final class AudioQueue {
    static final class Source {
        final String url, sha256, variantId;
        boolean cached;
        Source(String url, String sha256, String variantId) {
            this.url = url; this.sha256 = sha256; this.variantId = variantId;
        }
    }
    static final class Entry {
        final String id, title, artist, voice, ritual;
        final int repetitions, surah;
        final boolean round;
        final List<Source> sources;
        Entry(String id, String title, String artist, String voice, String ritual,
                int repetitions, int surah, boolean round, List<Source> sources) {
            if (id == null || id.isEmpty() || repetitions < 1 || repetitions > 100000 ||
                    sources == null || sources.isEmpty() || sources.size() > 1000)
                throw new IllegalArgumentException("Invalid playback entry");
            this.id = id; this.title = title; this.artist = artist; this.voice = voice;
            this.ritual = ritual; this.repetitions = repetitions; this.surah = surah;
            this.round = round; this.sources = Collections.unmodifiableList(new ArrayList<>(sources));
        }
    }
    final List<Entry> entries;
    int entry, segment, repetition;
    boolean autoAdvance;
    AudioQueue(List<Entry> entries, int entry, int segment, int repetition, boolean autoAdvance) {
        if (entries == null || entries.isEmpty() || entries.size() > 1000)
            throw new IllegalArgumentException("Invalid playback queue");
        this.entries = Collections.unmodifiableList(new ArrayList<>(entries));
        select(entry, segment, repetition);
        this.autoAdvance = autoAdvance;
    }
    Entry current() { return entries.get(entry); }
    Source source() { return current().sources.get(segment); }
    void select(int nextEntry, int nextSegment, int nextRepetition) {
        if (nextEntry < 0 || nextEntry >= entries.size() || nextSegment < 0 ||
                nextSegment >= entries.get(nextEntry).sources.size() || nextRepetition < 0 ||
                nextRepetition >= entries.get(nextEntry).repetitions)
            throw new IllegalArgumentException("Invalid playback position");
        entry = nextEntry; segment = nextSegment; repetition = nextRepetition;
    }
    static final class Advance {
        final boolean complete, entryComplete, moved, repetitionComplete;
        Advance(boolean complete, boolean entryComplete, boolean moved, boolean repetitionComplete) {
            this.complete = complete; this.entryComplete = entryComplete;
            this.moved = moved; this.repetitionComplete = repetitionComplete;
        }
    }
    Advance ended() {
        Entry current = current();
        int nextEntry = entry, nextSegment = 0, nextRepetition = repetition;
        boolean repeated = false, complete = false;
        if (segment + 1 < current.sources.size()) {
            nextSegment = segment + 1;
        } else if (current.round && !current.ritual.isEmpty() &&
                entry + 1 < entries.size() && entries.get(entry + 1).ritual.equals(current.ritual)) {
            nextEntry++;
        } else if (repetition + 1 < current.repetitions) {
            nextRepetition++; repeated = true;
            if (current.round && !current.ritual.isEmpty())
                while (nextEntry > 0 && entries.get(nextEntry - 1).ritual.equals(current.ritual)) nextEntry--;
        } else if (entry + 1 < entries.size()) {
            nextEntry++; nextRepetition = 0;
        } else complete = true;
        boolean entryComplete = (complete || nextEntry != entry) &&
                (current.repetitions == 1 || repetition + 1 >= current.repetitions);
        boolean continuesRitual = !complete && !current.ritual.isEmpty() &&
                entries.get(nextEntry).ritual.equals(current.ritual);
        boolean moved = !complete && (autoAdvance || !entryComplete || continuesRitual);
        if (moved) select(nextEntry, nextSegment, nextRepetition);
        return new Advance(complete, entryComplete, moved, repeated);
    }
}
