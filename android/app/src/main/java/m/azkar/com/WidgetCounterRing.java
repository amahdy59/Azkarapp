package m.azkar.com;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;

/** Decorative redundant progress only; the accessible tally remains native text. */
final class WidgetCounterRing {
    private WidgetCounterRing() {}
    static Bitmap draw(String count, String target, WidgetAppearance.Palette palette) {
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
