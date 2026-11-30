package m.azkar.com;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Explicit, private receiver: no activity or authentication needed to count. */
public class NotificationActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        if ("dismiss-reminder".equals(intent.getAction())) {
            int id = intent.getIntExtra("id", -1);
            if (id == 9999 || (id >= 10000 && id < 20000)) context.getSystemService(NotificationManager.class).cancel(id);
            return;
        }
        try { NativeCounterStore.action(context, intent.getStringExtra("sessionId"), intent.getAction()); }
        catch (Exception ignored) { /* Preserve the journal if saving or rendering fails. */ }
    }
}
