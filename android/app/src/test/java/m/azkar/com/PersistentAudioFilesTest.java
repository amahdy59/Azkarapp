package m.azkar.com;

import static org.junit.Assert.*;
import java.io.*;
import java.nio.file.Files;
import java.security.MessageDigest;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class PersistentAudioFilesTest {
    @Rule public TemporaryFolder temporary = new TemporaryFolder();
    private final byte[] bytes = "exact approved recording".getBytes(java.nio.charset.StandardCharsets.UTF_8);
    private String sha(byte[] input) throws Exception {
        StringBuilder result = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(input)) result.append(String.format("%02x", b & 255));
        return result.toString();
    }
    private void save(PersistentAudioFiles store) throws Exception {
        String token = store.begin(sha(bytes), bytes.length, "audio/mpeg");
        store.append(token, bytes); store.finish(token);
    }
    @Test public void publishesExactBytesAndSurvivesReopeningWithoutEviction() throws Exception {
        File directory = temporary.newFolder();
        PersistentAudioFiles store = new PersistentAudioFiles(directory);
        save(store); store.close();
        File file = new PersistentAudioFiles(directory).stat(sha(bytes), bytes.length, "audio/mpeg").file;
        assertArrayEquals(bytes, Files.readAllBytes(file.toPath()));
        file.setLastModified(1L);
        assertNotNull(new PersistentAudioFiles(directory).stat(sha(bytes), bytes.length, "audio/mpeg"));
    }
    @Test public void rejectsWrongSizeHashAndMetadata() throws Exception {
        PersistentAudioFiles store = new PersistentAudioFiles(temporary.newFolder());
        String token = store.begin(sha(bytes), bytes.length + 1, "audio/mpeg");
        store.append(token, bytes);
        final String shortRecording = token;
        assertThrows(IOException.class, () -> store.finish(shortRecording));
        assertNull(store.stat(sha(bytes), bytes.length, "audio/mpeg"));
        token = store.begin(sha(new byte[] {1}), bytes.length, "audio/mpeg");
        store.append(token, bytes);
        final String corrupt = token;
        assertThrows(IOException.class, () -> store.finish(corrupt));
        save(store);
        assertNull(store.stat(sha(bytes), bytes.length + 1, "audio/mpeg"));
        assertNull(store.stat(sha(bytes), bytes.length, "audio/wav"));
    }
    @Test public void interruptedOrCancelledPartsNeverBecomeReady() throws Exception {
        File directory = temporary.newFolder();
        PersistentAudioFiles store = new PersistentAudioFiles(directory);
        String token = store.begin(sha(bytes), bytes.length, "audio/mpeg");
        store.append(token, new byte[] {1});
        assertNull(store.stat(sha(bytes), bytes.length, "audio/mpeg"));
        store.cancel(token); store.cancel(token);
        assertEquals(0, directory.list().length);
        Files.write(new File(directory, "interrupted.part").toPath(), bytes);
        new PersistentAudioFiles(directory);
        assertEquals(0, directory.list().length);
    }
    @Test public void detectsSameSizeDiskCorruptionAndMetadataLoss() throws Exception {
        File directory = temporary.newFolder();
        PersistentAudioFiles store = new PersistentAudioFiles(directory);
        save(store);
        Files.write(new File(directory, sha(bytes)).toPath(), new byte[bytes.length]);
        assertNull(store.stat(sha(bytes), bytes.length, "audio/mpeg"));
        save(store);
        assertTrue(new File(directory, sha(bytes) + ".properties").delete());
        assertNull(store.stat(sha(bytes), bytes.length, "audio/mpeg"));
    }
    @Test public void rejectsTraversalOversizedChunksAndExcessBytes() throws Exception {
        PersistentAudioFiles store = new PersistentAudioFiles(temporary.newFolder());
        assertThrows(IllegalArgumentException.class, () -> store.begin("../bad", 1, "audio/mpeg"));
        assertThrows(IOException.class, () -> store.begin(sha(bytes), 0, "audio/mpeg"));
        String token = store.begin(sha(bytes), bytes.length, "audio/mpeg");
        assertThrows(IOException.class, () -> store.append(token, new byte[49153]));
        assertThrows(IOException.class, () -> store.append(token, new byte[bytes.length + 1]));
        store.close();
    }
    @Test public void deletesOnlySelectedRecordingAndClearsOrphans() throws Exception {
        File directory = temporary.newFolder();
        PersistentAudioFiles store = new PersistentAudioFiles(directory);
        save(store);
        store.remove(sha(bytes));
        assertNull(store.stat(sha(bytes), bytes.length, "audio/mpeg"));
        Files.write(new File(directory, "orphan").toPath(), bytes);
        store.clear();
        assertEquals(0, directory.list().length);
    }
}
