package m.azkar.com;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

@CapacitorPlugin(name = "AzkarCounter")
public class AzkarCounterPlugin extends Plugin {
    @PluginMethod
    public void start(PluginCall call) {
        try { NativeCounterStore.start(getContext(), call.getData()); call.resolve(); }
        catch (Exception error) { call.reject("Could not start saved counter", error); }
    }
    @PluginMethod
    public void take(PluginCall call) {
        try {
            JSONObject session = NativeCounterStore.take(getContext());
            JSObject result = new JSObject();
            if (session != null) result.put("session", session);
            call.resolve(result);
        } catch (Exception error) { call.reject("Could not restore saved counter", error); }
    }
    @PluginMethod
    public void acknowledge(PluginCall call) {
        try { NativeCounterStore.acknowledge(getContext(), call.getString("sessionId")); call.resolve(); }
        catch (Exception error) { call.reject("Could not acknowledge saved counter", error); }
    }
}
