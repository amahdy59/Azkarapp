package m.azkar.com;

import android.content.Context;
import java.io.InputStream;
import org.json.JSONArray;
import org.json.JSONObject;

/** Generated, exact local copies of existing reviewed records. No network. */
final class WidgetContent {
    private static JSONObject content;
    private WidgetContent() {}

    static synchronized JSONObject load(Context context) {
        if (content == null) {
            try (InputStream input = context.getAssets().open("widget-content.json")) {
                java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
                byte[] buffer = new byte[4096];
                int read;
                while ((read = input.read(buffer)) != -1) bytes.write(buffer, 0, read);
                content = new JSONObject(bytes.toString("UTF-8"));
            } catch (Exception ignored) { return new JSONObject(); }
        }
        return content;
    }

    static JSONObject find(Context context, String collection, String id) {
        if (id == null) return null;
        JSONArray entries = load(context).optJSONArray(collection);
        if (entries != null) for (int i = 0; i < entries.length(); i++) {
            JSONObject entry = entries.optJSONObject(i);
            if (entry != null && id.equals(entry.optString("id"))) return entry;
        }
        return null;
    }
}
