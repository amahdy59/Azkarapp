package m.azkar.com;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Locale;
import java.util.UUID;
import org.json.JSONObject;

/** A single durable, device-only journal. No timer, WebView, service or network. */
final class NativeCounterStore {
    static final int NOTIFICATION_ID = 23001;
    private static final String CHANNEL = "tasbih-session";
    private NativeCounterStore() {}
    private static SharedPreferences preferences(Context context) { return context.getSharedPreferences("azkar_counter", 0); }
    private static JSONObject read(Context context) throws Exception {
        String raw = preferences(context).getString("session", null);
        return raw == null ? null : new JSONObject(raw);
    }
    private static void save(Context context, JSONObject session) throws Exception {
        if (!preferences(context).edit().putString("session", session.toString()).commit()) throw new IllegalStateException("Counter save failed");
    }

    static synchronized void start(Context context, JSONObject options) throws Exception {
        if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) throw new IllegalStateException("Notifications disabled");
        if (read(context) != null) throw new IllegalStateException("Pending counter must be restored first");
        int target = options.getInt("target"), count = options.getInt("count"), laps = options.getInt("laps");
        String id = options.getString("selectedZikrId"), day = options.getString("dayKey"), text = options.getString("text");
        long expires = options.getLong("expiresAt"), now = System.currentTimeMillis();
        if (target < 1 || target > 100000 || count < 0 || count >= target || laps < 0 ||
                !id.matches("[a-zA-Z0-9_-]{1,100}") || !day.matches("\\d{4}-\\d{2}-\\d{2}") ||
                text.isEmpty() || text.length() > 4000 || expires <= now || expires > now + 27 * 3600000L) throw new IllegalArgumentException("Invalid counter");
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(CHANNEL, NotificationText.localized(context, options.optString("language")).getString(R.string.notification_counter_channel), NotificationManager.IMPORTANCE_LOW);
            channel.setSound(null, null); channel.enableVibration(false); channel.setShowBadge(false);
            manager.createNotificationChannel(channel);
            if (manager.getNotificationChannel(CHANNEL).getImportance() == NotificationManager.IMPORTANCE_NONE) throw new IllegalStateException("Counter channel disabled");
        }
        JSONObject session = new JSONObject().put("sessionId", UUID.randomUUID().toString()).put("selectedZikrId", id)
                .put("dayKey", day).put("text", text).put("language", options.optString("language", "ar"))
                .put("count", count).put("initialCount", count).put("target", target).put("laps", laps)
                .put("expiresAt", expires).put("active", true);
        save(context, session);
        render(context, session);
    }

    static synchronized void action(Context context, String sessionId, String action) throws Exception {
        JSONObject session = read(context);
        if (session == null || !session.optBoolean("active") || !session.getString("sessionId").equals(sessionId)) return;
        if (session.getLong("expiresAt") <= System.currentTimeMillis() || "counter-end".equals(action)) {
            session.put("active", false); save(context, session);
            context.getSystemService(NotificationManager.class).cancel(NOTIFICATION_ID);
            return;
        }
        int count = session.getInt("count"), target = session.getInt("target");
        if ("counter-add".equals(action)) count = Math.min(target > 0 ? target : 1000000000, count + 1);
        else if ("counter-undo".equals(action)) count = Math.max(session.optBoolean("widget") ? session.getInt("initialCount") : 0, count - 1);
        else return;
        session.put("count", count);
        save(context, session); // A rate-limited/dropped visual update never loses a tap.
        if (!session.optBoolean("widget")) render(context, session);
        if (session.optBoolean("widget")) WidgetProvider.refreshCounter(context);
    }

    static synchronized JSONObject take(Context context) throws Exception {
        JSONObject session = read(context);
        if (session == null) return null;
        session.put("active", false); save(context, session);
        context.getSystemService(NotificationManager.class).cancel(NOTIFICATION_ID);
        return session;
    }
    static synchronized void acknowledge(Context context, String id) throws Exception {
        JSONObject session = read(context);
        if (session != null && !session.optBoolean("active") && session.getString("sessionId").equals(id)) {
            if (!preferences(context).edit().putString("last-widget-receipt", session.optBoolean("widget") ? id : "").remove("session").commit()) throw new IllegalStateException("Counter acknowledgment failed");
        }
    }

    static synchronized JSONObject widgetSession(Context context) {
        try {
            JSONObject session = read(context);
            return session != null && session.optBoolean("widget") ? session : null;
        } catch (Exception unavailable) { return null; }
    }

    static synchronized String widgetAdd(Context context, JSONObject counter, String language) throws Exception {
        JSONObject session = read(context);
        if (session != null) {
            if (!session.optBoolean("widget") || !session.optBoolean("active")
                    || !session.optString("ownerScope").equals(counter.optString("ownerScope"))) return null;
            action(context, session.getString("sessionId"), "counter-add");
            return session.getString("sessionId");
        }
        String receipt = preferences(context).getString("last-widget-receipt", "");
        if (!receipt.isEmpty() && !receipt.equals(counter.optString("nativeSessionId"))) return null;
        if (counter.getLong("rawCount") > 1000000000L || counter.getLong("rawTarget") > 100000L || counter.getLong("laps") > Integer.MAX_VALUE) return null;
        int count = counter.getInt("rawCount"), target = counter.getInt("rawTarget"), laps = counter.getInt("laps");
        long expires = counter.getLong("expiresAt"), now = System.currentTimeMillis();
        String scope = counter.getString("ownerScope"), zikr = counter.getString("zikrId"), day = counter.getString("dayKey");
        if (target < 0 || target > 100000 || count < 0 || (target > 0 && count >= target) || count >= 1000000000 || laps < 0
                || expires <= now || expires > now + 27 * 3600000L || !scope.matches("[a-f0-9]{64}")
                || !day.matches("\\d{4}-\\d{2}-\\d{2}") || WidgetContent.find(context, "counters", zikr) == null) return null;
        session = new JSONObject().put("sessionId", UUID.randomUUID().toString()).put("selectedZikrId", zikr)
                .put("dayKey", day).put("language", language).put("count", count + 1).put("initialCount", count)
                .put("target", target).put("laps", laps).put("expiresAt", expires).put("active", true).put("widget", true).put("ownerScope", scope);
        save(context, session);
        WidgetProvider.refreshCounter(context);
        return session.getString("sessionId");
    }

    private static PendingIntent command(Context context, JSONObject session, String action, int request) throws Exception {
        Intent intent = new Intent(context, NotificationActionReceiver.class).setAction(action).putExtra("sessionId", session.getString("sessionId"));
        intent.setData(Uri.parse("azkar-counter://session/" + session.getString("sessionId") + "/" + action));
        return PendingIntent.getBroadcast(context, request, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    private static String number(int number, boolean arabic) { return String.format(arabic ? Locale.forLanguageTag("ar-EG") : Locale.ENGLISH, "%d", number); }

    private static void render(Context context, JSONObject session) throws Exception {
        boolean arabic = "ar".equals(session.optString("language"));
        Context strings = NotificationText.localized(context, session.optString("language"));
        int count = session.getInt("count"), target = session.getInt("target");
        String title = strings.getString(R.string.notification_counter_title), text = session.getString("text");
        String targetText = strings.getString(R.string.notification_counter_of, number(target, arabic));
        String tally = number(count, arabic) + " " + targetText;
        Intent open = new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("azkarRoute", "#/counter");
        PendingIntent app = PendingIntent.getActivity(context, NOTIFICATION_ID, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        PendingIntent add = command(context, session, "counter-add", 23002), undo = command(context, session, "counter-undo", 23003), end = command(context, session, "counter-end", 23004);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL)
                .setSmallIcon(R.drawable.widget_mark).setColor(context.getColor(R.color.notification_accent))
                .setContentTitle(title + " · " + tally).setContentText(text).setContentIntent(app)
                .setOnlyAlertOnce(true).setSilent(true).setOngoing(true).setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setTimeoutAfter(Math.max(1, session.getLong("expiresAt") - System.currentTimeMillis()))
                .setDeleteIntent(end).setAllowSystemGeneratedContextualActions(false);
        if (context.getResources().getConfiguration().fontScale > 1.3f) {
            builder.setStyle(new NotificationCompat.BigTextStyle().bigText(text))
                    .addAction(0, strings.getString(R.string.notification_counter_add), add).addAction(0, strings.getString(R.string.notification_counter_undo), undo).addAction(0, strings.getString(R.string.notification_counter_end), end);
        } else {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.notification_counter);
            views.setInt(R.id.notification_content, "setLayoutDirection", arabic ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
            views.setTextViewText(R.id.notification_title, title);
            views.setTextViewText(R.id.notification_body, text);
            views.setTextViewText(R.id.counter_count, number(count, arabic));
            views.setTextViewTextSize(R.id.counter_count, android.util.TypedValue.COMPLEX_UNIT_SP, count >= 10000 ? 14 : 26);
            views.setTextViewText(R.id.counter_target, targetText);
            views.setImageViewBitmap(R.id.counter_ring, ring(context, count, target));
            views.setContentDescription(R.id.counter_ring, tally);
            views.setTextViewText(R.id.counter_add, strings.getString(R.string.notification_counter_add));
            views.setTextViewText(R.id.counter_undo, strings.getString(R.string.notification_counter_undo));
            views.setTextViewText(R.id.counter_end, strings.getString(R.string.notification_counter_end));
            views.setContentDescription(R.id.counter_add, strings.getString(R.string.notification_counter_add_description));
            views.setOnClickPendingIntent(R.id.counter_add, add);
            views.setOnClickPendingIntent(R.id.counter_undo, undo);
            views.setOnClickPendingIntent(R.id.counter_end, end);
            views.setBoolean(R.id.counter_add, "setEnabled", count < target);
            views.setBoolean(R.id.counter_undo, "setEnabled", count > 0);
            builder.setStyle(new NotificationCompat.DecoratedCustomViewStyle()).setCustomBigContentView(views);
        }
        context.getSystemService(NotificationManager.class).notify(NOTIFICATION_ID, builder.build());
    }

    private static Bitmap ring(Context context, int count, int target) {
        Bitmap bitmap = Bitmap.createBitmap(192, 192, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setStyle(Paint.Style.STROKE); paint.setStrokeWidth(14); paint.setStrokeCap(Paint.Cap.ROUND);
        paint.setColor(context.getColor(R.color.notification_track));
        canvas.drawCircle(96, 96, 82, paint);
        paint.setColor(context.getColor(R.color.notification_accent));
        canvas.drawArc(new RectF(14, 14, 178, 178), -90, 360f * count / target, false, paint);
        return bitmap;
    }
}
