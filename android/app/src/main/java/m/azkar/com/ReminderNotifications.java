package m.azkar.com;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import androidx.annotation.RequiresApi;
import androidx.core.app.NotificationCompat;
import com.capacitorjs.plugins.localnotifications.LocalNotification;
import com.capacitorjs.plugins.localnotifications.LocalNotificationManager;
import com.capacitorjs.plugins.localnotifications.NotificationStorage;
import com.capacitorjs.plugins.localnotifications.TimedNotificationPublisher;
import org.json.JSONObject;

/** Presentation only. Capacitor still owns alarm scheduling, cancellation and restoration. */
final class ReminderNotifications {
    private ReminderNotifications() {}

    static void decorate(Context context, int id) throws Exception {
        LocalNotification saved = new NotificationStorage(context).getSavedNotification(Integer.toString(id));
        if (saved == null || saved.getSchedule() == null || saved.getSchedule().getAt() == null) return;
        // Never create another alarm or resurrect one that has already fired.
        Intent intent = new Intent(context, TimedNotificationPublisher.class);
        int mutable = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;
        PendingIntent existing = PendingIntent.getBroadcast(context, id, intent, PendingIntent.FLAG_NO_CREATE | mutable);
        if (existing == null) return;
        JSONObject extra = new JSONObject(saved.getSource()).optJSONObject("extra");
        String language = extra == null ? "ar" : extra.optString("azkarLanguage", "ar");
        Notification notification = build(context, id, saved.getTitle(), saved.getBody(), language, saved.getSource());
        intent.putExtra(LocalNotificationManager.NOTIFICATION_INTENT_KEY, id);
        intent.putExtra(TimedNotificationPublisher.NOTIFICATION_KEY, notification);
        PendingIntent.getBroadcast(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT | mutable);
    }

    static void show(Context context, int id, String title, String body, String language) throws Exception {
        JSONObject extra = new JSONObject().put("route", "#/settings/notifications");
        String source = new JSONObject().put("id", id).put("title", title).put("body", body).put("extra", extra).toString();
        context.getSystemService(NotificationManager.class).notify(id, build(context, id, title, body, language, source));
    }

    private static Notification build(Context context, int id, String title, String body, String language, String source) {
        boolean arabic = "ar".equals(language);
        Context strings = NotificationText.localized(context, language);
        JSONObject extra = null;
        try { extra = new JSONObject(source).optJSONObject("extra"); } catch (Exception ignored) { }
        String audio = extra == null ? "silent" : extra.optString("azkarappAudio", "silent");
        String reminderLanguage = extra == null ? language : extra.optString("azkarLanguage", language);
        int leadMinutes = extra == null ? 0 : extra.optInt("azkarappLead", 0);
        String channelId = reminderChannelId(audio, reminderLanguage, leadMinutes);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            ensureChannel(context, manager, channelId, audio, reminderLanguage, leadMinutes);
        }
        Intent open = new Intent(context, MainActivity.class).setAction(Intent.ACTION_MAIN)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra(LocalNotificationManager.NOTIFICATION_INTENT_KEY, id)
                .putExtra(LocalNotificationManager.NOTIFICATION_OBJ_INTENT_KEY, source)
                .putExtra(LocalNotificationManager.ACTION_INTENT_KEY, "tap")
                .putExtra(LocalNotificationManager.NOTIFICATION_IS_REMOVABLE_KEY, true);
        PendingIntent read = PendingIntent.getActivity(context, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent dismiss = new Intent(context, NotificationActionReceiver.class).setAction("dismiss-reminder").putExtra("id", id);
        PendingIntent close = PendingIntent.getBroadcast(context, id, dismiss, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
                .setSmallIcon(R.drawable.widget_mark).setColor(context.getColor(R.color.notification_accent))
                .setContentTitle(title).setContentText(body).setContentIntent(read).setAutoCancel(true)
                .setDefaults(Notification.DEFAULT_ALL)
                .setOnlyAlertOnce(true).setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .addAction(0, strings.getString(R.string.notification_read), read)
                .addAction(0, strings.getString(R.string.notification_dismiss), close);
        // Use Android's expandable text template for enlarged system text: it
        // adapts better than fixed custom content inside the OS height limit.
        if (context.getResources().getConfiguration().fontScale > 1.3f) {
            builder.setStyle(new NotificationCompat.BigTextStyle().bigText(body));
        } else {
            builder.setStyle(new NotificationCompat.DecoratedCustomViewStyle())
                    .setCustomContentView(content(context, title, body, arabic, false))
                    .setCustomBigContentView(content(context, title, body, arabic, true));
        }
        return builder.build();
    }

    private static String reminderChannelId(String audio, String language, int leadMinutes) {
        if ("spoken".equals(audio) && ("ar".equals(language) || "en".equals(language))) {
            return "azkar-prayer-" + language + "-" + (leadMinutes == 0 ? "now" : "soon") + "-v1";
        }
        if ("chime".equals(audio)) return "azkar-reminder-chime-v1";
        if ("silent".equals(audio)) return "azkar-reminder-silent-v1";
        return "default";
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    private static void ensureChannel(Context context, NotificationManager manager, String id, String audio, String language, int leadMinutes) {
        if (manager.getNotificationChannel(id) != null) return;
        String name = "default".equals(id) ? context.getString(R.string.app_name)
                : id.startsWith("azkar-prayer-")
                ? "Spoken prayer reminders (" + language + ", " + (leadMinutes == 0 ? "now" : "soon") + ")"
                : "chime".equals(audio) ? "Reminder chime" : "Silent reminders";
        NotificationChannel channel = new NotificationChannel(id, name, NotificationManager.IMPORTANCE_DEFAULT);
        if ("spoken".equals(audio) || "chime".equals(audio)) {
            int resource = "chime".equals(audio) ? R.raw.reminder_chime : context.getResources().getIdentifier(
                    "prayer_" + (leadMinutes == 0 ? "now" : "soon") + "_" + language, "raw", context.getPackageName());
            if (resource != 0) {
                Uri sound = Uri.parse("android.resource://" + context.getPackageName() + "/" + resource);
                channel.setSound(sound, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build());
            }
        }
        manager.createNotificationChannel(channel);
    }

    private static RemoteViews content(Context context, String title, String body, boolean arabic, boolean expanded) {
        RemoteViews views = new RemoteViews(context.getPackageName(), expanded ? R.layout.notification_reminder_expanded : R.layout.notification_reminder);
        views.setInt(R.id.notification_content, "setLayoutDirection", arabic ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        views.setTextViewText(R.id.notification_title, title);
        if (expanded) {
            ReminderTextParts parts = new ReminderTextParts(body);
            views.setTextViewText(R.id.notification_caption, parts.caption);
            views.setViewVisibility(R.id.notification_caption, parts.caption.isEmpty() ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.notification_body, parts.quotation);
        } else views.setTextViewText(R.id.notification_body, body);
        return views;
    }
}
