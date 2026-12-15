package m.azkar.com;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Button;
import android.widget.LinearLayout;
import org.json.JSONObject;

/** Full offline source-bound reading from the exact widget record. */
public class WidgetReadingActivity extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        String language = "ar".equals(getIntent().getStringExtra("language")) ? "ar" : "en";
        String collection = getIntent().getStringExtra("collection");
        if (!"dhikr".equals(collection) && !"ayah".equals(collection)) collection = "hadith";
        JSONObject entry = WidgetContent.find(this, collection, getIntent().getStringExtra("readingId"));
        if (entry == null) { finish(); return; }
        JSONObject reading = entry.optJSONObject(language);
        if (reading == null) { finish(); return; }
        Context localized = WidgetAppearance.localized(this, language);
        boolean dark = WidgetAppearance.dark(this, getIntent().getIntExtra("widgetId", -1));
        LinearLayout root = WidgetActivityLayout.root(this, language, WidgetAppearance.palette(this, getIntent().getIntExtra("widgetId", -1)));
        Button close = WidgetActivityLayout.button(this, localized.getString(R.string.widget_close));
        close.setOnClickListener(view -> finish());
        LinearLayout.LayoutParams closeLayout = new LinearLayout.LayoutParams(-2, WidgetActivityLayout.dp(this, 36));
        closeLayout.bottomMargin = WidgetActivityLayout.dp(this, 8);
        root.addView(close, closeLayout);
        WidgetActivityLayout.text(this, root, localized.getString("ayah".equals(collection) ? R.string.widget_ayah : "dhikr".equals(collection) ? R.string.widget_dhikr_now : R.string.widget_hadith), 20, dark, true);
        WidgetActivityLayout.text(this, root, reading.optString("text"), 25, dark, false);
        WidgetActivityLayout.text(this, root, reading.optString("reference"), 16, dark, false);
        if (!reading.optString("attribution").isEmpty()) WidgetActivityLayout.text(this, root, reading.optString("attribution"), 14, dark, false);
        if (!reading.optString("grade").isEmpty()) WidgetActivityLayout.text(this, root, reading.optString("grade"), 16, dark, false);
        if (!reading.optString("meaning").isEmpty()) {
            WidgetActivityLayout.text(this, root, localized.getString(R.string.widget_meaning), 18, dark, true);
            WidgetActivityLayout.text(this, root, reading.optString("meaning"), 19, dark, false);
        }
        String url = entry.optString("url");
        if (url.matches("https://sunnah\\.com/(bukhari|muslim|tirmidhi|nasai):[0-9]+[a-z]?")) {
            Button source = WidgetActivityLayout.button(this, localized.getString(R.string.widget_source_link));
            source.setOnClickListener(view -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                catch (android.content.ActivityNotFoundException ignored) { /* Complete reference remains readable offline. */ }
            });
            LinearLayout.LayoutParams sourceLayout = new LinearLayout.LayoutParams(-2, WidgetActivityLayout.dp(this, 36));
            sourceLayout.topMargin = WidgetActivityLayout.dp(this, 12);
            root.addView(source, sourceLayout);
        }
        WidgetActivityLayout.show(this, root);
    }
}
