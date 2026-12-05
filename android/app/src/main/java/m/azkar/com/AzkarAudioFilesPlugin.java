package m.azkar.com;

import android.util.Base64;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.concurrent.*;

@CapacitorPlugin(name = "AzkarAudioFiles")
public class AzkarAudioFilesPlugin extends Plugin {
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private PersistentAudioFiles store;
    private interface Action { JSObject run() throws Exception; }
    private void work(PluginCall call, Action action) {
        executor.execute(() -> {
            try {
                if (store == null) store = new PersistentAudioFiles(new File(getContext().getFilesDir(), "audio-downloads"));
                call.resolve(action.run());
            } catch (Exception error) { call.reject("Audio file operation failed", error); }
        });
    }
    @PluginMethod public void stat(PluginCall call) { work(call, () -> {
        PersistentAudioFiles.Record record = store.stat(call.getString("sha256"), call.getLong("size", 0L), call.getString("mime"));
        JSObject result = new JSObject().put("exists", record != null);
        if (record != null) result.put("uri", record.file.toURI().toString()).put("size", record.size).put("mime", record.mime);
        return result;
    }); }
    @PluginMethod public void begin(PluginCall call) { work(call, () -> new JSObject().put("transfer",
        store.begin(call.getString("sha256"), call.getLong("size", 0L), call.getString("mime")))); }
    @PluginMethod public void append(PluginCall call) { work(call, () -> {
        String data = call.getString("data");
        if (data == null || data.length() > 65536) throw new IllegalArgumentException("Invalid chunk");
        store.append(call.getString("transfer"), Base64.decode(data, Base64.NO_WRAP)); return new JSObject();
    }); }
    @PluginMethod public void finish(PluginCall call) { work(call, () -> { store.finish(call.getString("transfer")); return new JSObject(); }); }
    @PluginMethod public void cancel(PluginCall call) { work(call, () -> { store.cancel(call.getString("transfer")); return new JSObject(); }); }
    @PluginMethod public void remove(PluginCall call) { work(call, () -> { store.remove(call.getString("sha256")); return new JSObject(); }); }
    @PluginMethod public void clear(PluginCall call) { work(call, () -> { store.clear(); return new JSObject(); }); }
    @Override protected void handleOnDestroy() {
        executor.execute(() -> { if (store != null) store.close(); });
        executor.shutdown();
    }
}
