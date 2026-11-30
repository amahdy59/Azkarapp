package m.azkar.com;

import static org.junit.Assert.*;
import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.session.MediaController;
import android.media.session.MediaSession;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.service.notification.StatusBarNotification;
import android.util.Base64;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.security.MessageDigest;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Offline native integration, on an isolated emulator only. The generated
 * tone is explicitly labelled as a test, never as a devotional recording. */
@RunWith(AndroidJUnit4.class)
public class AudioPlaybackTest {
    private Context context;
    private AudioPlaybackFiles files;
    private String sha;
    private static void shell(String command) throws Exception {
        ParcelFileDescriptor result = InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(command);
        try (java.io.InputStream input = new ParcelFileDescriptor.AutoCloseInputStream(result)) {
            byte[] buffer = new byte[4096]; while (input.read(buffer) != -1) { }
        }
    }
    private static void main(Runnable task) {
        InstrumentationRegistry.getInstrumentation().runOnMainSync(task);
    }
    private static JSONObject state() {
        JSONObject[] snapshot = new JSONObject[1];
        main(() -> snapshot[0] = AzkarAudioService.snapshot());
        return snapshot[0];
    }
    private interface Condition { boolean test() throws Exception; }
    private static void until(Condition condition) throws Exception {
        long end = SystemClock.elapsedRealtime() + 10000;
        while (SystemClock.elapsedRealtime() < end) {
            if (condition.test()) return;
            SystemClock.sleep(40);
        }
        fail("Native audio condition timed out: " + state());
    }
    private byte[] tone(int milliseconds) throws Exception {
        int samples = 16000 * milliseconds / 1000, size = samples * 2;
        ByteBuffer wav = ByteBuffer.allocate(44 + size).order(ByteOrder.LITTLE_ENDIAN);
        wav.put("RIFF".getBytes("US-ASCII")).putInt(36 + size).put("WAVEfmt ".getBytes("US-ASCII"));
        wav.putInt(16).putShort((short) 1).putShort((short) 1).putInt(16000).putInt(32000).putShort((short) 2).putShort((short) 16);
        wav.put("data".getBytes("US-ASCII")).putInt(size);
        for (int i = 0; i < samples; i++) wav.putShort((short) (Math.sin(i * Math.PI * 2 * 220 / 16000) * 400));
        return wav.array();
    }
    private void recording(int milliseconds) throws Exception {
        byte[] bytes = tone(milliseconds);
        StringBuilder hash = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(bytes))
            hash.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
        sha = hash.toString();
        String transfer = files.begin(sha);
        for (int offset = 0; offset < bytes.length; offset += 48000) {
            byte[] chunk = java.util.Arrays.copyOfRange(bytes, offset, Math.min(bytes.length, offset + 48000));
            files.append(transfer, Base64.encodeToString(chunk, Base64.NO_WRAP));
        }
        files.finish(transfer);
        assertNotNull(AudioPlaybackFiles.find(context, sha));
    }
    private JSONObject entry(String id, int repetitions, int segments, boolean arabic) throws Exception {
        JSONArray sources = new JSONArray();
        for (int i = 0; i < segments; i++) sources.put(new JSONObject()
                .put("url", "https://audio.invalid/test.wav?sha256=" + sha)
                .put("sha256", sha).put("cached", true).put("variantId", "test-" + i));
        return new JSONObject().put("id", id).put("title", arabic ? "اختبار التشغيل دون اتصال" : "Offline background playback test")
                .put("artist", arabic ? "صوت اختباري — ليس تلاوة" : "Test tone — not a recitation").put("voice", "test")
                .put("ritual", "").put("round", false).put("surah", 0).put("repetitions", repetitions).put("sources", sources);
    }
    private JSONObject options(boolean arabic) throws Exception {
        return new JSONObject().put("token", java.util.UUID.randomUUID().toString())
                .put("language", arabic ? "ar" : "en")
                .put("entries", new JSONArray().put(entry("first", 1, 1, arabic)).put(entry("second", 1, 1, arabic)))
                .put("entry", 0).put("segment", 0).put("repetition", 0).put("seconds", 0).put("autoPlay", true)
                .put("autoAdvance", true).put("rate", 1).put("volume", .1).put("sleepDeadline", 0)
                .put("bookmark", new JSONObject().put("ids", new JSONArray().put("first").put("second"))
                        .put("mode", "play-once").put("context", new JSONObject().put("category", "morning")
                                .put("routineMode", "core").put("source", "section")));
    }
    private void start(JSONObject options) throws Exception {
        CountDownLatch ready = new CountDownLatch(1);
        Exception[] failure = new Exception[1];
        main(() -> AzkarAudioService.start(context, options, (snapshot, error) -> { failure[0] = error; ready.countDown(); }));
        assertTrue(ready.await(10, TimeUnit.SECONDS));
        if (failure[0] != null) throw failure[0];
        until(() -> "playing".equals(state().optString("status")));
    }
    private Notification notification() {
        for (StatusBarNotification notification : context.getSystemService(NotificationManager.class).getActiveNotifications())
            if (notification.getId() == AzkarAudioService.NOTIFICATION_ID) return notification.getNotification();
        return null;
    }
    private MediaController controller() {
        Notification notification = notification(); assertNotNull(notification);
        MediaSession.Token token = notification.extras.getParcelable(Notification.EXTRA_MEDIA_SESSION);
        assertNotNull(token);
        return new MediaController(context, token);
    }
    private void capture(String name) throws Exception {
        shell("input keyevent KEYCODE_WAKEUP"); shell("wm dismiss-keyguard");
        shell("cmd statusbar collapse"); SystemClock.sleep(300);
        shell("cmd statusbar expand-notifications"); SystemClock.sleep(1200);
        String title = notification().extras.getString(Notification.EXTRA_TITLE);
        until(() -> containsText(InstrumentationRegistry.getInstrumentation().getUiAutomation().getRootInActiveWindow(), title));
        Bitmap bitmap = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        assertNotNull(bitmap);
        File directory = new File(context.getExternalFilesDir(null), "audio-evidence");
        assertTrue(directory.isDirectory() || directory.mkdirs());
        try (FileOutputStream output = new FileOutputStream(new File(directory, name + ".png"))) {
            assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG, 100, output));
        }
        shell("cmd statusbar collapse");
    }
    private boolean containsText(android.view.accessibility.AccessibilityNodeInfo node, String text) {
        if (node == null || text == null) return false;
        if (node.getText() != null && node.getText().toString().contains(text)) return true;
        for (int i = 0; i < node.getChildCount(); i++) if (containsText(node.getChild(i), text)) return true;
        return false;
    }
    @Before public void prepare() throws Exception {
        assertTrue("Requires an isolated emulator", "ranchu".equals(Build.HARDWARE) || "goldfish".equals(Build.HARDWARE));
        context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        files = new AudioPlaybackFiles(context);
        shell("input keyevent KEYCODE_WAKEUP");
        shell("wm dismiss-keyguard");
        context.startActivity(new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
        SystemClock.sleep(1200);
    }
    @After public void finish() throws Exception {
        String token = state().optString("token");
        main(() -> AzkarAudioService.command(token, "stop", 0));
        files.close();
        shell("input keyevent KEYCODE_WAKEUP"); shell("cmd statusbar collapse");
    }
    @Test public void nativeQueueFinishesAllSegmentsAndRepetitionsWithoutJavascript() throws Exception {
        recording(500);
        JSONObject options = options(false).put("entries", new JSONArray().put(entry("first", 2, 2, false)).put(entry("second", 1, 1, false)));
        start(options); shell("input keyevent KEYCODE_HOME");
        until(() -> "ended".equals(state().optString("status")));
        JSONObject finalState = state();
        assertEquals(1, finalState.getInt("entry"));
        JSONArray ended = finalState.getJSONArray("completions");
        assertEquals(2, ended.length());
        assertEquals("first", ended.getJSONObject(0).getString("zikrId"));
        assertEquals("second", ended.getJSONObject(1).getString("zikrId"));
    }
    @Test public void mediaCardControlsWorkWithHomeAndScreenOffAndRecoverOnReturn() throws Exception {
        recording(12000); start(options(false));
        MediaController media = controller();
        assertNull(media.getMetadata().getBitmap(android.media.MediaMetadata.METADATA_KEY_ART));
        assertNull(notification().getLargeIcon());
        shell("input keyevent KEYCODE_HOME");
        double before = state().getDouble("seconds");
        shell("input keyevent KEYCODE_SLEEP"); SystemClock.sleep(1400);
        assertTrue(state().getDouble("seconds") > before + .8);
        assertNotNull(notification());
        media.getTransportControls().pause();
        until(() -> "paused".equals(state().optString("status")));
        double paused = state().getDouble("seconds");
        SystemClock.sleep(300); assertEquals(paused, state().getDouble("seconds"), .1);
        media.getTransportControls().seekTo(5000);
        until(() -> Math.abs(state().optDouble("seconds") - 5) < .3);
        assertEquals(0, state().getJSONArray("completions").length());
        media.getTransportControls().skipToNext();
        until(() -> state().optInt("entry") == 1 && "paused".equals(state().optString("status")));
        media.getTransportControls().play();
        until(() -> "playing".equals(state().optString("status")));
        shell("input keyevent KEYCODE_WAKEUP");
        capture("english-system-card");
        shell("am start -n m.azkar.com/.MainActivity");
        SystemClock.sleep(400);
        assertEquals(1, state().getInt("entry")); assertEquals("playing", state().getString("status"));
        media.getTransportControls().stop();
        until(() -> "idle".equals(state().optString("status")) && notification() == null);
    }
    @Test public void sleepDeadlinePausesWithoutCompletionAndStaleActionsCannotRestart() throws Exception {
        recording(12000);
        JSONObject options = options(true);
        start(options);
        main(() -> AzkarAudioService.command(options.optString("token"), "sleep", System.currentTimeMillis() + 1600));
        Notification old = notification(); assertNotNull(old);
        shell("input keyevent KEYCODE_HOME");
        until(() -> state().optBoolean("sleepExpired"));
        assertEquals("paused", state().getString("status")); assertEquals(0, state().getJSONArray("completions").length());
        capture("arabic-system-card-paused");
        main(() -> AzkarAudioService.command(options.optString("token"), "stop", 0));
        until(() -> "idle".equals(state().optString("status")));
        JSONObject replacement = options(true);
        context.startActivity(new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        SystemClock.sleep(300);
        start(replacement);
        old.actions[0].actionIntent.send(); // First track has Play/Pause, then Next and Stop.
        assertEquals(replacement.getString("token"), state().getString("token"));
        assertEquals("playing", state().getString("status"));
    }
    @Test public void checksumMismatchAndCancellationNeverPublishPartialFiles() throws Exception {
        String invalid = "a".repeat(64);
        String wrong = files.begin(invalid);
        files.append(wrong, Base64.encodeToString("wrong".getBytes("UTF-8"), Base64.NO_WRAP));
        assertThrows(java.io.IOException.class, () -> files.finish(wrong));
        assertNull(AudioPlaybackFiles.find(context, invalid));
        String cancelled = files.begin(invalid); files.cancel(cancelled);
        assertNull(AudioPlaybackFiles.find(context, invalid));
        assertThrows(IllegalArgumentException.class, () -> files.begin("../escape"));
    }
    @Test public void audioFocusAndNoisyDevicePauseWithoutNaturalCompletion() throws Exception {
        recording(12000); JSONObject options = options(false); start(options);
        AudioManager manager = context.getSystemService(AudioManager.class);
        AudioFocusRequest other = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build())
                .setOnAudioFocusChangeListener(change -> {}).build();
        try {
            int[] result = new int[1];
            main(() -> result[0] = manager.requestAudioFocus(other));
            assertEquals(AudioManager.AUDIOFOCUS_REQUEST_GRANTED, result[0]);
            until(() -> "paused".equals(state().optString("status")));
            assertEquals(0, state().getJSONArray("completions").length());
            main(() -> manager.abandonAudioFocusRequest(other));
            until(() -> "playing".equals(state().optString("status")));
            // Android protects this broadcast; use the isolated rootable emulator.
            shell("su 0 am broadcast -a android.media.AUDIO_BECOMING_NOISY -p m.azkar.com");
            until(() -> "paused".equals(state().optString("status")));
            assertEquals(0, state().getJSONArray("completions").length());
        } finally { main(() -> manager.abandonAudioFocusRequest(other)); }
    }
}
