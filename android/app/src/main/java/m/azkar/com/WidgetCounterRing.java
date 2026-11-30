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
        Bitmap bitmap = Bitmap.createBitmap(256, 256, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(9);
        paint.setStrokeCap(Paint.Cap.ROUND);
        RectF bounds = new RectF(12, 12, 244, 244);
        paint.setColor(palette.tile);
        canvas.drawArc(bounds, -90, 360, false, paint);
        paint.setColor(palette.primary);
        canvas.drawArc(bounds, -90, 360 * ratio, false, paint);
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
