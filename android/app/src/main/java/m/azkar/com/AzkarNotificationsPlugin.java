package m.azkar.com;

import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AzkarNotifications")
public class AzkarNotificationsPlugin extends Plugin {
    @PluginMethod
    public void decoratePending(PluginCall call) {
        try {
            JSArray ids = call.getArray("ids");
            if (ids == null || ids.length() > 256) throw new IllegalArgumentException("Invalid reminder ids");
            for (int i = 0; i < ids.length(); i++) {
                int id = ids.getInt(i);
                if (id >= 10000 && id < 20000) ReminderNotifications.decorate(getContext(), id);
            }
            call.resolve();
        } catch (Exception error) { call.reject("Could not prepare reminder presentation", error); }
    }

    @PluginMethod
    public void show(PluginCall call) {
        try {
            ReminderNotifications.show(getContext(), call.getInt("id", 9999), call.getString("title", ""),
                    call.getString("body", ""), call.getString("language", "ar"));
            call.resolve();
        } catch (Exception error) { call.reject("Could not show notification", error); }
    }
}
