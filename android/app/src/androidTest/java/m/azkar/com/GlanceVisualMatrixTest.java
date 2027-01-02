package m.azkar.com;

import static org.junit.Assert.*;
import android.app.Instrumentation;
import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Rect;
import android.os.Build;
import android.text.Layout;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.RemoteViews;
import android.widget.TextView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class GlanceVisualMatrixTest {
    private static final String[] FAMILIES = {"prayer", "strip", "countdown", "morning", "adhkar", "quran", "timetable"};
    private static final int[][][] SIZES = {
        {{168,84},{300,132},{344,252}},
        {{300,84},{320,108},{344,132}},
        {{168,84},{168,168},{300,300}},
        {{300,132},{320,180},{344,252}},
        {{168,168},{300,168},{344,276}},
        {{300,180},{344,202},{344,276}},
        {{300,256},{344,360},{380,490}}
    };
    private static final int[] SCALES = {100,115,130,150,180,200};
    private static final String[] THEMES = {"midnight","light","dark","emerald","ivory","graphite","amoled","material"};
    private final Instrumentation instrumentation = InstrumentationRegistry.getInstrumentation();
    private final Context context = instrumentation.getTargetContext();
    private final JSONArray results = new JSONArray();

    @Test public void captureMatrix() throws Exception {
        assertEquals("m.azkar.com.widgets.glance.preview", context.getPackageName());
        String run = InstrumentationRegistry.getArguments().getString("matrixRun", "reference");
        assertTrue(run.matches("[a-zA-Z0-9_-]+"));
        File output = new File(context.getExternalFilesDir(null), "visual-matrix/" + run);
        assertTrue(output.mkdirs() || output.isDirectory());

        for (int family = 0; family < FAMILIES.length; family++) {
            for (String language : new String[]{"en", "ar"}) {
                for (int[] size : SIZES[family]) {
                    for (int scale : SCALES) {
                        capture(output, family, language, size, scale, "midnight", false, "normal", false);
                    }
                }
                if (family == 0 || family == 3) {
                    int[] dateSize = family == 0 ? new int[]{344,360} : SIZES[family][2];
                    for (String dateFormat : family == 0 ? new String[]{"weekday-date", "long", "numeric"} : new String[]{"long", "numeric"}) {
                        capture(output, family, language, dateSize, 100, "midnight", false, "normal", false, dateFormat);
                    }
                    if (family == 0) capture(output, family, language, dateSize, 200, "midnight", false, "normal", false, "long");
                }
                for (String theme : THEMES) {
                    if (!theme.equals("midnight")) {
                        capture(output, family, language, SIZES[family][2], 100, theme, false, "normal", false);
                    }
                }
                capture(output, family, language, SIZES[family][2], 100, "material", false, "normal", true);
                capture(output, family, language, SIZES[family][1], 150, "midnight", true, "normal", false);
                String[] scenes;
                if (family <= 2 || family == 6) scenes = new String[]{"expired-prayer", "long-countdown", "rollover"};
                else if (family == 3) scenes = new String[]{"expired-prayer", "before-sunrise", "after-sunrise", "duha", "after-duha", "next-morning"};
                else if (family == 4) scenes = new String[]{"expired", "complete", "not-started"};
                else scenes = new String[]{"expired", "complete", "not-started", "long-title"};
                for (String scene : scenes) {
                    for (int scale : new int[]{100, 200}) {
                        capture(output, family, language, SIZES[family][2], scale, "midnight", false, scene, false);
                    }
                }
            }
        }
        JSONObject report = new JSONObject()
            .put("sdk", Build.VERSION.SDK_INT)
            .put("fingerprint", Build.FINGERPRINT)
            .put("densityDpi", context.getResources().getDisplayMetrics().densityDpi)
            .put("hostLocale", context.getResources().getConfiguration().getLocales().toLanguageTags())
            .put("hostDirection", context.getResources().getConfiguration().getLayoutDirection())
            .put("cases", results);
        try (FileOutputStream stream = new FileOutputStream(new File(output, "matrix.json"))) {
            stream.write(report.toString(2).getBytes(StandardCharsets.UTF_8));
        }
    }

    @Test public void standaloneTimetableAndPrayerFooterFit() throws Exception {
        assertTrue(context.getPackageName().endsWith(".widgets.glance.preview"));
        File output = new File(context.getExternalFilesDir(null), "timetable-fit");
        assertTrue(output.mkdirs() || output.isDirectory());
        for (String language : new String[]{"en", "ar"}) {
            capture(output, 6, language, new int[]{300, 256}, 100, "midnight", false, "rollover", false);
            capture(output, 6, language, new int[]{300, 256}, 100, "midnight", false, "rollover", false, "long");
            capture(output, 6, language, new int[]{380, 490}, 200, "light", false, "rollover", false);
            capture(output, 6, language, new int[]{300, 256}, 200, "midnight", false, "normal", false);
            capture(output, 0, language, new int[]{344, 360}, 100, "midnight", false, "normal", false, "long");
        }
        try (FileOutputStream stream = new FileOutputStream(new File(output, "matrix.json"))) {
            stream.write(results.toString(2).getBytes(StandardCharsets.UTF_8));
        }
        for (int index = 0; index < results.length(); index++) {
            JSONObject result = results.getJSONObject(index);
            assertEquals(result.toString(), 0, result.getJSONArray("findings").length());
            if ("timetable".equals(result.getString("family"))) {
                boolean fallback = result.getInt("widthDp") == 300 && result.getInt("fontScale") == 200;
                JSONArray lines = result.getJSONArray("text");
                assertEquals(result.toString(), fallback ? 1 : 18, lines.length());
            } else {
                assertEquals(result.toString(), 21, result.getJSONArray("text").length());
            }
        }
    }

    private void capture(File output, int family, String language, int[] size, int scale,
                         String theme, boolean minimal, String scene, boolean night) throws Exception {
        capture(output, family, language, size, scale, theme, minimal, scene, night, "weekday-date");
    }

    private void capture(File output, int family, String language, int[] size, int scale,
                         String theme, boolean minimal, String scene, boolean night, String dateFormat) throws Exception {
        String id = FAMILIES[family] + "-" + language + "-" + size[0] + "x" + size[1]
            + "-" + scale + "-" + theme + "-" + (minimal ? "minimal" : "auto") + "-" + scene
            + (night ? "-night" : "") + ("weekday-date".equals(dateFormat) ? "" : "-" + dateFormat);
        Configuration config = new Configuration(context.getResources().getConfiguration());
        config.fontScale = scale / 100f;
        config.uiMode = (config.uiMode & ~Configuration.UI_MODE_NIGHT_MASK)
            | (night ? Configuration.UI_MODE_NIGHT_YES : Configuration.UI_MODE_NIGHT_NO);
        Context local = context.createConfigurationContext(config);
        float density = local.getResources().getDisplayMetrics().density;
        int width = Math.round(size[0] * density);
        int height = Math.round(size[1] * density);
        Bitmap bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
        List<String> findings = new ArrayList<>();
        List<Line> lines = new ArrayList<>();
        List<String> summaries = new ArrayList<>();
        try {
            for (int attempt = 0; attempt < 5 && lines.isEmpty(); attempt++) {
                findings.clear();
                summaries.clear();
                bitmap.eraseColor(android.graphics.Color.TRANSPARENT);
                RemoteViews views;
                try {
                    views = WidgetPickerSamples.renderMatrixSample(local, family, language,
                        theme, size[0], size[1], minimal, scene.equals("normal") ? null : scene, dateFormat);
                } catch (java.util.ConcurrentModificationException failure) {
                    if (attempt == 4) throw failure;
                    Thread.sleep(100);
                    continue;
                }
                final RemoteViews rendered = views;
                instrumentation.runOnMainSync(() -> {
                    View view = rendered.apply(local, new FrameLayout(local));
                    view.measure(View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
                        View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY));
                    view.layout(0, 0, width, height);
                    view.draw(new Canvas(bitmap));
                    inspect(view, 0, 0, new Rect(0, 0, width, height), findings, lines, summaries, density);
                });
                if (lines.isEmpty()) Thread.sleep(100);
            }
            assertFalse("Blank widget after five independent renders: " + id, lines.isEmpty());
            if (summaries.isEmpty()) findings.add("No accessibility description");
            boolean varied = false;
            int first = bitmap.getPixel(0, 0);
            for (int y = 0; y < height && !varied; y += 2) {
                for (int x = 0; x < width; x += 2) {
                    if (bitmap.getPixel(x, y) != first) { varied = true; break; }
                }
            }
            if (!varied) findings.add("Uniform bitmap");
            for (int i = 0; i < lines.size(); i++) {
                for (int j = i + 1; j < lines.size(); j++) {
                    Line a = lines.get(i), b = lines.get(j);
                    if (a.owner == b.owner) continue;
                    Rect intersection = new Rect(a.bounds);
                    if (intersection.intersect(b.bounds) && intersection.width() > 2 * density
                        && intersection.height() > 4 * density) findings.add("Text overlap: " + a.text + " | " + b.text);
                }
            }
            try (FileOutputStream stream = new FileOutputStream(new File(output, id + ".png"))) {
                assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream));
            }
            JSONArray text = new JSONArray();
            for (Line line : lines) text.put(new JSONObject().put("value", line.text)
                .put("bounds", new JSONArray(new int[]{line.bounds.left, line.bounds.top, line.bounds.right, line.bounds.bottom}))
                .put("textPx", line.owner instanceof TextView ? ((TextView) line.owner).getTextSize() : JSONObject.NULL));
            results.put(new JSONObject().put("id", id).put("family", FAMILIES[family]).put("language", language)
                .put("widthDp", size[0]).put("heightDp", size[1]).put("fontScale", scale).put("theme", theme)
                .put("scene", scene).put("minimal", minimal).put("night", night).put("dateFormat", dateFormat)
                .put("pixelWidth", width).put("pixelHeight", height).put("text", text)
                .put("summaries", new JSONArray(summaries)).put("findings", new JSONArray(findings)));
        } finally { bitmap.recycle(); }
    }

    private static class Line {
        final View owner;
        final String text;
        final Rect bounds;
        Line(View owner, String text, Rect bounds) {
            this.owner = owner;
            this.text = text;
            this.bounds = bounds;
        }
    }

    private static void inspect(View view, int x, int y, Rect clip, List<String> findings,
                                List<Line> lines, List<String> summaries, float density) {
        if (view.getVisibility() != View.VISIBLE) return;
        Rect bounds = new Rect(x, y, x + view.getWidth(), y + view.getHeight());
        Rect visible = new Rect(clip);
        if (!visible.intersect(bounds)) visible.setEmpty();
        if (view.getContentDescription() != null && !view.getContentDescription().toString().isBlank())
            summaries.add(view.getContentDescription().toString());
        if (view instanceof ImageView && view.getId() == R.id.glance_widget_glyphs) {
            ImageView glyph = (ImageView) view;
            CharSequence label = glyph.getContentDescription();
            if (glyph.getDrawable() == null || label == null || label.toString().isBlank()) {
                findings.add("Missing glyph or accessibility text");
            } else {
                if (visible.isEmpty() || !visible.contains(bounds)) findings.add("Clipped glyph view: " + label);
                if (glyph.getDrawable().getIntrinsicWidth() > glyph.getWidth() + 2 * density ||
                    glyph.getDrawable().getIntrinsicHeight() > glyph.getHeight() + 2 * density)
                    findings.add("Scaled-down glyph: " + label);
                lines.add(new Line(view, label.toString(), bounds));
            }
        }
        if (view instanceof TextView) {
            TextView text = (TextView)view;
            String value = text.getText().toString();
            if (!value.isBlank()) {
                Layout layout = text.getLayout();
                if (layout == null || visible.isEmpty()) findings.add("Hidden text: " + value);
                else {
                    int top = y + text.getTotalPaddingTop() - text.getScrollY();
                    int left = x + text.getCompoundPaddingLeft() - text.getScrollX();
                    for (int i = 0; i < layout.getLineCount(); i++) {
                        String line = value.substring(Math.min(value.length(),layout.getLineStart(i)),
                            Math.min(value.length(),layout.getLineEnd(i))).strip();
                        if (line.isEmpty()) continue;
                        if (layout.getEllipsisCount(i) > 0) findings.add("Ellipsis: " + value);
                        Rect glyphs = new Rect(left+(int)Math.floor(layout.getLineLeft(i)), top+layout.getLineTop(i),
                            left+(int)Math.ceil(layout.getLineRight(i)), top+layout.getLineBottom(i));
                        if (glyphs.left < visible.left - 2*density || glyphs.right > visible.right + 2*density
                            || glyphs.top < visible.top - 2*density || glyphs.bottom > visible.bottom + 2*density)
                            findings.add("Clipped line: " + line);
                        lines.add(new Line(text, line, glyphs));
                    }
                    if (layout.getLineCount() == 0 || layout.getLineEnd(layout.getLineCount()-1) < value.length())
                        findings.add("Incomplete text: " + value);
                }
            }
        }
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup)view;
            for (int i = 0; i < group.getChildCount(); i++) {
                View child = group.getChildAt(i);
                inspect(child, x+child.getLeft()-view.getScrollX(), y+child.getTop()-view.getScrollY(),
                    group.getClipChildren() ? visible : clip, findings, lines, summaries, density);
            }
        }
    }
}
