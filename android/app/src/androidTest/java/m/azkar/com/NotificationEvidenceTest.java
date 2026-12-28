package m.azkar.com;

import static org.junit.Assert.*;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Bitmap;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import android.view.accessibility.AccessibilityNodeInfo;
import android.accessibilityservice.AccessibilityServiceInfo;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import com.getcapacitor.CapConfig;
import com.getcapacitor.JSObject;
import com.capacitorjs.plugins.localnotifications.LocalNotification;
import com.capacitorjs.plugins.localnotifications.LocalNotificationManager;
import com.capacitorjs.plugins.localnotifications.NotificationStorage;
import com.capacitorjs.plugins.localnotifications.TimedNotificationPublisher;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Run on an isolated emulator. Captures the actual Android notification shade. */
@RunWith(AndroidJUnit4.class)
public class NotificationEvidenceTest {
    private Context context;
    private static void shell(String command) throws Exception {
        try (ParcelFileDescriptor result = InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(command);
                java.io.InputStream stream = new ParcelFileDescriptor.AutoCloseInputStream(result)) {
            byte[] buffer = new byte[4096]; while (stream.read(buffer) != -1) { /* drain */ }
        }
    }
    @Before
    public void prepare() throws Exception {
        assertTrue("Evidence tests require an isolated Android emulator", "ranchu".equals(Build.HARDWARE) || "goldfish".equals(Build.HARDWARE));
        context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        AccessibilityServiceInfo service = InstrumentationRegistry.getInstrumentation().getUiAutomation().getServiceInfo();
        service.flags |= AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
        InstrumentationRegistry.getInstrumentation().getUiAutomation().setServiceInfo(service);
        shell("pm grant m.azkar.com android.permission.POST_NOTIFICATIONS");
        context.getSharedPreferences("azkar_counter", 0).edit().clear().commit();
        context.getSystemService(NotificationManager.class).cancelAll();
    }
    private JSONObject options() throws Exception {
        return new JSONObject().put("selectedZikrId", "auth_subhanallah_wabihamdihi")
                .put("dayKey", "2026-11-29").put("text", "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ")
                .put("language", "ar").put("target", 100).put("count", 20).put("laps", 0)
                .put("expiresAt", System.currentTimeMillis() + 3600000);
    }
    private Notification delivered(int id) {
        long until = SystemClock.elapsedRealtime() + 5000;
        while (SystemClock.elapsedRealtime() < until) {
            for (StatusBarNotification entry : context.getSystemService(NotificationManager.class).getActiveNotifications()) {
                if (entry.getId() == id) return entry.getNotification();
            }
            SystemClock.sleep(50);
        }
        fail("Notification not delivered: " + id); return null;
    }
    private void capture(String name) throws Exception {
        shell("cmd statusbar expand-notifications"); SystemClock.sleep(1500);
        AccessibilityNodeInfo root = InstrumentationRegistry.getInstrumentation().getUiAutomation().getRootInActiveWindow();
        expand(root);
        SystemClock.sleep(700);
        Bitmap image = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        assertNotNull(image);
        File directory = new File(context.getExternalFilesDir(null), "notification-evidence");
        assertTrue(directory.isDirectory() || directory.mkdirs());
        try (FileOutputStream output = new FileOutputStream(new File(directory, name + ".png"))) {
            assertTrue(image.compress(Bitmap.CompressFormat.PNG, 100, output));
        }
        shell("cmd statusbar collapse");
    }
    private boolean expand(AccessibilityNodeInfo node) {
        if (node == null) return false;
        String id = node.getViewIdResourceName();
        String description = String.valueOf(node.getContentDescription()).toLowerCase(java.util.Locale.ROOT);
        if (description.startsWith("collapse")) return true;
        if ((description.startsWith("expand") || (id != null && id.endsWith(":id/expand_button"))) && node.isClickable()) {
            return node.performAction(AccessibilityNodeInfo.ACTION_CLICK);
        }
        for (int i = 0; i < node.getChildCount(); i++) if (expand(node.getChild(i))) return true;
        return false;
    }
    @Test
    public void durableActionsAndStaleSessionRecovery() throws Exception {
        NativeCounterStore.start(context, options());
        JSONObject session = new JSONObject(context.getSharedPreferences("azkar_counter", 0).getString("session", ""));
        String id = session.getString("sessionId");
        for (int i = 0; i < 5; i++) NativeCounterStore.action(context, id, "counter-add");
        NativeCounterStore.action(context, id, "counter-undo");
        NativeCounterStore.action(context, "stale-session", "counter-add");
        assertNotNull(delivered(NativeCounterStore.NOTIFICATION_ID).bigContentView);
        JSONObject result = NativeCounterStore.take(context);
        assertEquals(24, result.getInt("count"));
        assertFalse(result.getBoolean("active"));
        NativeCounterStore.action(context, id, "counter-add");
        assertEquals(24, NativeCounterStore.take(context).getInt("count"));
        NativeCounterStore.acknowledge(context, "wrong-id");
        assertNotNull(NativeCounterStore.take(context));
        NativeCounterStore.acknowledge(context, id);
        assertNull(NativeCounterStore.take(context));
        JSONObject small = options().put("target", 2).put("count", 0);
        NativeCounterStore.start(context, small);
        id = new JSONObject(context.getSharedPreferences("azkar_counter", 0).getString("session", "")).getString("sessionId");
        NativeCounterStore.action(context, id, "counter-undo");
        for (int i = 0; i < 4; i++) NativeCounterStore.action(context, id, "counter-add");
        assertEquals(2, NativeCounterStore.take(context).getInt("count"));
        NativeCounterStore.acknowledge(context, id);
    }
    @Test
    public void broadcastButtonsPersistWhileAppIsNotOpen() throws Exception {
        NativeCounterStore.start(context, options());
        JSONObject session = new JSONObject(context.getSharedPreferences("azkar_counter", 0).getString("session", ""));
        String id = session.getString("sessionId");
        Intent intent = new Intent(context, NotificationActionReceiver.class).setAction("counter-add")
                .setData(Uri.parse("azkar-counter://session/" + id + "/counter-add"));
        PendingIntent command = PendingIntent.getBroadcast(context, 23002, intent, PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
        assertNotNull(command);
        command.send();
        long until = SystemClock.elapsedRealtime() + 5000;
        while (SystemClock.elapsedRealtime() < until) {
            session = new JSONObject(context.getSharedPreferences("azkar_counter", 0).getString("session", ""));
            if (session.getInt("count") == 21) break;
            SystemClock.sleep(50);
        }
        assertEquals(21, session.getInt("count"));
        NativeCounterStore.take(context); NativeCounterStore.acknowledge(context, id);
        NativeCounterStore.start(context, options());
        command.send(); // A retained action from the previous session is inert.
        SystemClock.sleep(100);
        session = NativeCounterStore.take(context);
        assertEquals(20, session.getInt("count"));
        NativeCounterStore.acknowledge(context, session.getString("sessionId"));
    }
    @Test
    public void decoratesTheExistingCapacitorAlarmWithoutReplacingItsSchedule() throws Exception {
        int id = 10001;
        NotificationStorage storage = new NotificationStorage(context);
        java.text.SimpleDateFormat format = new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", java.util.Locale.US);
        format.setTimeZone(java.util.TimeZone.getTimeZone("UTC"));
        JSObject request = new JSObject(new JSONObject().put("id", id).put("title", "Existing reminder")
                .put("body", "Exact existing caption and quotation")
                .put("schedule", new JSONObject().put("at", format.format(new java.util.Date(System.currentTimeMillis() + 300000))))
                .put("extra", new JSONObject().put("route", "#/azkar/before-sleep").put("azkarLanguage", "en")).toString());
        LocalNotification reminder = LocalNotification.buildNotificationFromJSObject(request);
        LocalNotificationManager manager = new LocalNotificationManager(storage, null, context, new CapConfig.Builder(context).create());
        manager.createNotificationChannel();
        assertNotNull(manager.schedule(null, java.util.Collections.singletonList(reminder)));
        storage.appendNotifications(java.util.Collections.singletonList(reminder));
        String before = storage.getSavedNotification(id + "").getSource();
        Intent intent = new Intent(context, TimedNotificationPublisher.class);
        int mutable = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;
        PendingIntent alarm = PendingIntent.getBroadcast(context, id, intent, PendingIntent.FLAG_NO_CREATE | mutable);
        assertNotNull(alarm);
        ReminderNotifications.decorate(context, id);
        assertEquals(before, storage.getSavedNotification(id + "").getSource());
        PendingIntent decorated = PendingIntent.getBroadcast(context, id, intent, PendingIntent.FLAG_NO_CREATE | mutable);
        assertEquals(alarm, decorated);
        context.getSystemService(android.app.AlarmManager.class).cancel(decorated);
        decorated.send();
        Notification notification = delivered(id);
        assertEquals("Exact existing caption and quotation", notification.extras.getCharSequence(Notification.EXTRA_TEXT).toString());
        assertNotNull(notification.bigContentView);
        assertEquals(2, notification.actions.length);
        context.getSystemService(NotificationManager.class).cancel(id);
    }
    @Test
    public void captureAwakeLockScreenCounter() throws Exception {
        shell("settings put secure lock_screen_show_notifications 1");
        shell("settings put secure lock_screen_allow_private_notifications 1");
        shell("settings put secure lock_screen_show_silent_notifications 1");
        shell("locksettings set-pin 1234");
        NativeCounterStore.start(context, options().put("count", 24));
        shell("input keyevent 223"); SystemClock.sleep(500);
        shell("input keyevent 224"); SystemClock.sleep(1200);
        assertTrue(context.getSystemService(KeyguardManager.class).isKeyguardLocked());
        Bitmap image = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        File directory = new File(context.getExternalFilesDir(null), "notification-evidence");
        assertTrue(directory.isDirectory() || directory.mkdirs());
        try (FileOutputStream output = new FileOutputStream(new File(directory, "tasbih-awake-lock-screen.png"))) {
            assertTrue(image.compress(Bitmap.CompressFormat.PNG, 100, output));
        }
        shell("locksettings clear --old 1234");
        shell("wm dismiss-keyguard");
        shell("input keyevent 4");
        shell("input keyevent 3");
        JSONObject session = NativeCounterStore.take(context);
        NativeCounterStore.acknowledge(context, session.getString("sessionId"));
    }
    @Test
    public void captureActualRemindersAndCounter() throws Exception {
        String raw;
        try (java.io.InputStream input = InstrumentationRegistry.getInstrumentation().getContext().getAssets().open("notification-evidence.json")) {
            java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream();
            byte[] buffer = new byte[4096]; int length;
            while ((length = input.read(buffer)) != -1) output.write(buffer, 0, length);
            raw = new String(output.toByteArray(), StandardCharsets.UTF_8);
        }
        JSONObject fixtures = new JSONObject(raw);
        String suffix = InstrumentationRegistry.getArguments().getString("evidenceSuffix", "light");
        for (String language : new String[]{"ar", "en"}) {
            org.json.JSONArray cases = fixtures.getJSONArray(language);
            for (int index = 0; index < cases.length(); index++) {
                JSONObject fixture = cases.getJSONObject(index);
                ReminderNotifications.show(context, 9999, fixture.getString("title"), fixture.getString("body"), language);
                Notification notification = delivered(9999);
                String body = notification.extras.getCharSequence(Notification.EXTRA_TEXT).toString();
                assertEquals(fixture.getString("body"), body);
                assertFalse(body.contains("«") || body.contains("»") || body.contains("\n") || body.contains("2727"));
                if (context.getResources().getConfiguration().fontScale <= 1.3f) assertNotNull(notification.bigContentView);
                capture("reminder-" + fixture.getString("id") + "-" + language + "-" + suffix);
                context.getSystemService(NotificationManager.class).cancel(9999);
            }
        }
        NativeCounterStore.start(context, options().put("count", 24));
        capture("tasbih-ar-" + suffix);
        JSONObject result = NativeCounterStore.take(context);
        NativeCounterStore.acknowledge(context, result.getString("sessionId"));
    }
}
