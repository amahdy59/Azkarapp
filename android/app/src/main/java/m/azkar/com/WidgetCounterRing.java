package m.azkar.com;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;

/** Decorative redundant progress only; the accessible tally remains native text. */
final class WidgetCounterRing {
    private static final android.util.LruCache<String, Bitmap> cache = new android.util.LruCache<>(4);
    private WidgetCounterRing() {}
    static Bitmap draw(String count, String target, WidgetAppearance.Palette palette) {
        return draw(count, target, palette, "minimal");
    }
    static Bitmap draw(String count, String target, WidgetAppearance.Palette palette, String style) {
        String key = count + "/" + target + "/" + style + "/" + palette.primary + "/" + palette.foreground + "/" + palette.border;
        Bitmap existing = cache.get(key);
        if (existing != null && !existing.isRecycled()) return existing;
        double total = number(target), value = number(count);
        float ratio = total > 0 ? (float) Math.max(0, Math.min(1, value / total)) : 0;
        Bitmap bitmap = Bitmap.createBitmap(384, 384, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        canvas.scale(1.5f, 1.5f);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        RectF bounds = new RectF(26, 26, 230, 230);

        // A rounded progress arc and neutral track preserve legibility at
        // small widget sizes. The native tally carries the exact values.
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(10);
        paint.setStrokeCap(Paint.Cap.ROUND);
        paint.setColor(palette.border);
        canvas.drawOval(bounds, paint);
        paint.setColor(palette.primary);
        canvas.drawArc(bounds, -90, 360 * ratio, false, paint);
        if ("beads".equals(style)) {
            paint.setStyle(Paint.Style.FILL);
            int beads = (int)Math.max(1, Math.min(100, total));
            for (int i = 0; i < beads; i++) {
                double angle = Math.toRadians(-90 + 360.0 * i / beads);
                paint.setColor(i < value ? palette.primary : palette.border);
                canvas.drawCircle(128 + 102 * (float)Math.cos(angle), 128 + 102 * (float)Math.sin(angle), beads > 50 ? 3 : 5, paint);
            }
        } else if ("landscape".equals(style)) {
            paint.setStyle(Paint.Style.STROKE); paint.setStrokeWidth(3); paint.setColor(palette.border);
            android.graphics.Path horizon = new android.graphics.Path();
            horizon.moveTo(48,170); horizon.cubicTo(90,125,145,200,208,150); canvas.drawPath(horizon,paint);
        }
        paint.setStyle(Paint.Style.FILL);

        if (ratio > 0) {
            double angle = Math.toRadians(-90 + 360 * ratio);
            float x = 128 + 102 * (float) Math.cos(angle);
            float y = 128 + 102 * (float) Math.sin(angle);
            paint.setColor(palette.primary);
            canvas.drawCircle(x, y, 5, paint);
            paint.setColor(palette.foreground);
            canvas.drawCircle(x, y, 2f, paint);
        }
        cache.put(key, bitmap);
        return bitmap;
    }
    private static double number(String value) {
        StringBuilder digits = new StringBuilder();
        for (int i = 0; i < value.length(); i++) {
            int digit = Character.digit(value.charAt(i), 10);
            if (digit >= 0) digits.append(digit);
        }
        try { return Double.parseDouble(digits.toString()); } catch (NumberFormatException ignored) { return 0; }
    }
}
