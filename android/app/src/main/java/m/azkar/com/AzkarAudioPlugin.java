package m.azkar.com;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONObject;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.io.File;

@CapacitorPlugin(name = "AzkarAudio")
public class AzkarAudioPlugin extends Plugin {
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService files = Executors.newSingleThreadExecutor();
    private AudioPlaybackFiles playbackFiles;
    private boolean resumed = true;
    private final AzkarAudioService.Observer observer = value -> {
        if (resumed) notifyListeners("state", js(value));
    };
    private static JSObject js(JSONObject value) {
        try { return new JSObject(value.toString()); }
        catch (Exception ignored) { return new JSObject(); }
    }
    @Override public void load() { main.post(() -> AzkarAudioService.observe(observer)); }
    @PluginMethod public void start(PluginCall call) {
        if (call.getData().toString().length() > 2 * 1024 * 1024) { call.reject("Playback queue too large"); return; }
        main.post(() -> AzkarAudioService.start(getContext(), call.getData(), (value, error) -> {
            if (error != null) call.reject("Could not start audio", error);
            else call.resolve(js(value));
        }));
    }
    @PluginMethod public void command(PluginCall call) {
        main.post(() -> {
            try { call.resolve(js(AzkarAudioService.command(call.getString("token", ""),
                    call.getString("action", ""), call.getDouble("value", 0.0)))); }
            catch (Exception error) { call.reject("Could not control audio", error); }
        });
    }
    @PluginMethod public void snapshot(PluginCall call) {
        main.post(() -> call.resolve(js(AzkarAudioService.snapshot())));
    }
    private interface FileAction { JSObject run() throws Exception; }
    private void file(PluginCall call, FileAction action) {
        files.execute(() -> {
            try {
                if (playbackFiles == null) playbackFiles = new AudioPlaybackFiles(getContext());
                call.resolve(action.run());
            } catch (Exception error) { call.reject("Could not prepare downloaded audio", error); }
        });
    }
    @PluginMethod public void hasFile(PluginCall call) {
        file(call, () -> {
            String sha = call.getString("sha256");
            boolean persistent = PersistentAudioFiles.verified(new File(getContext().getFilesDir(), "audio-downloads"), sha);
            return new JSObject().put("persistent", persistent)
                .put("exists", persistent || AudioPlaybackFiles.find(getContext(), sha) != null);
        });
    }
    @PluginMethod public void beginFile(PluginCall call) {
        file(call, () -> new JSObject().put("transfer", playbackFiles.begin(call.getString("sha256"))));
    }
    @PluginMethod public void appendFile(PluginCall call) {
        file(call, () -> { playbackFiles.append(call.getString("transfer"), call.getString("data")); return new JSObject(); });
    }
    @PluginMethod public void finishFile(PluginCall call) {
        file(call, () -> { playbackFiles.finish(call.getString("transfer")); return new JSObject(); });
    }
    @PluginMethod public void cancelFile(PluginCall call) {
        file(call, () -> { playbackFiles.cancel(call.getString("transfer")); return new JSObject(); });
    }
    @Override protected void handleOnResume() {
        main.post(() -> { resumed = true; observer.state(AzkarAudioService.snapshot()); });
    }
    @Override protected void handleOnPause() { main.post(() -> resumed = false); }
    @Override protected void handleOnDestroy() {
        // Playback belongs to the service and may outlive this bridge/activity.
        main.post(() -> AzkarAudioService.unobserve(observer));
        files.execute(() -> { if (playbackFiles != null) playbackFiles.close(); });
        files.shutdown();
    }
}
