package m.azkar.com;

import static org.junit.Assert.*;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.media.session.MediaController;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.util.Base64;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Real packaged React -> Capacitor -> service -> React offline acceptance.
 * No fake Audio, plan or media clock, and no production backend requests. */
@RunWith(AndroidJUnit4.class)
public class AudioAppIntegrationTest {
    private ActivityScenario<MainActivity> activity;
    private static void shell(String command) throws Exception {
        ParcelFileDescriptor result = InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(command);
        try (java.io.InputStream input = new ParcelFileDescriptor.AutoCloseInputStream(result)) {
            byte[] buffer = new byte[4096]; while (input.read(buffer) != -1) { }
        }
    }
    private String js(String expression) throws Exception {
        CountDownLatch completed = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>("");
        activity.onActivity(instance -> instance.getBridge().getWebView().evaluateJavascript(expression, value -> {
            result.set(value); completed.countDown();
        }));
        assertTrue("WebView response", completed.await(10, TimeUnit.SECONDS));
        return result.get();
    }
    private interface Condition { boolean test() throws Exception; }
    private void until(Condition condition) throws Exception {
        long end = SystemClock.elapsedRealtime() + 20000;
        while (SystemClock.elapsedRealtime() < end) {
            if (condition.test()) return;
            SystemClock.sleep(100);
        }
        fail("App integration timed out. DOM: " + js("document.body.innerText.slice(-1800)"));
    }
    private JSONObject state() {
        AtomicReference<JSONObject> result = new AtomicReference<>();
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> result.set(AzkarAudioService.snapshot()));
        return result.get();
    }
    private void capture(Context context, String name) throws Exception {
        Bitmap bitmap = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        assertNotNull(bitmap);
        File directory = new File(context.getExternalFilesDir(null), "audio-evidence");
        assertTrue(directory.isDirectory() || directory.mkdirs());
        try (FileOutputStream output = new FileOutputStream(new File(directory, name + ".png"))) {
            assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG, 100, output));
        }
    }
    @Test public void actualReviewedOfflineClipSharesSystemAndAppControls() throws Exception {
        assertTrue("Requires isolated emulator", "ranchu".equals(Build.HARDWARE) || "goldfish".equals(Build.HARDWARE));
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        String previousAirplane;
        try (ParcelFileDescriptor result = InstrumentationRegistry.getInstrumentation().getUiAutomation()
                .executeShellCommand("settings get global airplane_mode_on");
                java.io.InputStream input = new ParcelFileDescriptor.AutoCloseInputStream(result)) {
            previousAirplane = new String(input.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).trim();
        }
        shell("cmd connectivity airplane-mode enable");
        shell("input keyevent KEYCODE_WAKEUP"); shell("wm dismiss-keyguard");
        byte[] recording;
        try (java.io.InputStream input = InstrumentationRegistry.getInstrumentation().getContext().getAssets().open("OD-003.mp3")) {
            recording = input.readAllBytes();
        }
        String checksum = "28317506a10d61e8d8387d15a20527f24aef33af8002273a9fefcd65861d083d";
        assertEquals(checksum, hex(java.security.MessageDigest.getInstance("SHA-256").digest(recording)));
        String savedPreferences = null, savedOnboarding = null, savedBookmark = null;
        String url = "https://media.wa-zaker.com/audio/devotional/wu-hm-3/opendua-muhammad-jumah/28317506a10d61e8d8387d15a20527f24aef33af8002273a9fefcd65861d083d.mp3?sha256=" + checksum;
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK))) {
            activity = scenario;
            until(() -> "true".equals(js("!!document.querySelector('main')")));
            savedPreferences = js("localStorage.getItem('azkar.audio-preferences.v1')");
            savedOnboarding = js("localStorage.getItem('azkarapp.onboarding-complete.v1')");
            savedBookmark = js("localStorage.getItem('azkarapp.listening-bookmark.v1')");
            js("localStorage.setItem('azkarapp.onboarding-complete.v1','true');" +
                    "localStorage.setItem('azkar.audio-preferences.v1',JSON.stringify({duaVoiceId:'opendua-muhammad-jumah',playbackRate:1,volume:.2,autoAdvance:false}));" +
                    "window.__audioCacheReady=false; caches.open('azkar-audio-v10').then(c=>c.put(" + JSONObject.quote(url) +
                    ",new Response(Uint8Array.from(atob(" + JSONObject.quote(Base64.encodeToString(recording, Base64.NO_WRAP)) +
                    "),c=>c.charCodeAt(0)),{headers:{'content-type':'audio/mpeg'}}))).then(()=>window.__audioCacheReady=true)");
            until(() -> "true".equals(js("window.__audioCacheReady")));
            // Fresh native provider reads the preference; content IDs are found
            // in the actual rendered Reader rather than assumed by ordinal.
            js("window.location.hash='#/azkar/waking-up/1?mode=complete'; window.location.reload()");
            until(() -> "true".equals(js("!!document.querySelector('[data-zikr-id]')")));
            for (int index = 0; index < 4 && !"\"wu-hm-3\"".equals(js("document.querySelector('[data-zikr-id]').dataset.zikrId")); index++) {
                String before = js("document.querySelector('[data-zikr-id]').dataset.zikrId");
                js("Array.from(document.querySelectorAll('.adaptive-counter-nav')).filter(b=>b.getClientRects().length&&!b.disabled).at(-1)?.click()");
                until(() -> !before.equals(js("document.querySelector('[data-zikr-id]').dataset.zikrId")));
            }
            assertEquals("\"wu-hm-3\"", js("document.querySelector('[data-zikr-id]').dataset.zikrId"));
            until(() -> "true".equals(js("!!document.querySelector('[data-testid=reader-audio-dock-button]:not(:disabled)')")));
            js("document.querySelector('[data-testid=reader-audio-dock-button]').click()");
            until(() -> "playing".equals(state().optString("status")));
            JSONObject bookmark = state().getJSONObject("bookmark");
            assertEquals("wu-hm-3", bookmark.getJSONArray("ids").getString(bookmark.getInt("entry")));
            assertEquals("opendua-muhammad-jumah", state().getJSONObject("bookmark").getString("voice"));
            until(() -> "true".equals(js("!!document.querySelector('button[aria-label=\"إيقاف الصوت مؤقتًا\"],button[aria-label=\"Pause audio\"]')")));
            String token = state().getString("token");
            shell("input keyevent KEYCODE_HOME");
            SystemClock.sleep(1000);
            assertEquals(token, state().getString("token"));
            shell("cmd statusbar expand-notifications"); SystemClock.sleep(700);
            capture(context, "reviewed-clip-system-card");
            shell("cmd statusbar collapse");
            InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> AzkarAudioService.command(token, "pause", 0));
            // An app UID cannot launch itself from the background on Android
            // 15. Simulate the user's launcher action through the shell.
            shell("am start -n m.azkar.com/.MainActivity");
            until(() -> "true".equals(js("document.visibilityState==='visible'")));
            until(() -> "true".equals(js("!!document.querySelector('button[aria-label=\"تشغيل الصوت\"],button[aria-label=\"Play audio\"]')")));
            assertEquals("paused", state().getString("status"));
            assertEquals(token, state().getString("token"));
            capture(context, "reviewed-clip-app-return-paused");
            // The real UI resumes the same native token, then Stop removes it.
            js("document.querySelector('button[aria-label=\"تشغيل الصوت\"],button[aria-label=\"Play audio\"]').click()");
            until(() -> "playing".equals(state().optString("status")));
            assertEquals(token, state().getString("token"));
            js("document.querySelector('button[aria-label=\"إيقاف الصوت وإغلاق المشغل\"],button[aria-label=\"Stop audio and close player\"]').click()");
            until(() -> "idle".equals(state().optString("status")));
            js("caches.open('azkar-audio-v10').then(c=>c.delete(" + JSONObject.quote(url) + "))");
            restore("azkar.audio-preferences.v1", savedPreferences);
            restore("azkarapp.onboarding-complete.v1", savedOnboarding);
            restore("azkarapp.listening-bookmark.v1", savedBookmark);
        } finally {
            String token = state().optString("token");
            InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> AzkarAudioService.command(token, "stop", 0));
            if (!"1".equals(previousAirplane)) shell("cmd connectivity airplane-mode disable");
        }
    }
    private void restore(String key, String encoded) throws Exception {
        if (encoded == null) return;
        js("localStorage." + ("null".equals(encoded) ? "removeItem(" + JSONObject.quote(key) + ")" :
                "setItem(" + JSONObject.quote(key) + "," + encoded + ")"));
    }
    private String hex(byte[] bytes) {
        StringBuilder value = new StringBuilder();
        for (byte b : bytes) value.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
        return value.toString();
    }
}
