package m.azkar.com;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.PathParser;

/** Brand-authentic cover art matching public/azkar-icon.svg and the active app theme. */
final class AzkarMediaArtwork {
    private static final String CRESCENT_PATH = "M182 138A142 142 0 1 0 357 353A147 147 0 0 1 182 138Z";
    private static final String STAR_PATH =
            "M374 138L379 155L394 146L385 161L402 166L385 171L394 186L379 177L374 194L369 177L354 186L363 171L346 166L363 161L354 146L369 155Z";

    private static String lastKey = "";
    private static Bitmap lastBitmap;

    private AzkarMediaArtwork() {}

    static synchronized Bitmap draw(Context context, String mode, String language, AudioQueue.Entry entry) {
        String normalizedMode = "light".equals(mode) || "dark".equals(mode) ? mode : "midnight";
        boolean isQuran = entry != null && entry.surah > 0;
        String key = normalizedMode + "|" + isQuran;
        if (lastBitmap != null && !lastBitmap.isRecycled() && key.equals(lastKey)) {
            return lastBitmap;
        }

        int size = 512;
        Bitmap bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);

        boolean light = "light".equals(normalizedMode);
        boolean dark = "dark".equals(normalizedMode);

        // Backdrop matched to app theme so OS Media Card tinting follows the app palette cleanly.
        int startBg = light
                ? ContextCompat.getColor(context, R.color.widget_light_background)
                : dark ? Color.parseColor("#0d0f14") : Color.parseColor("#0d1428");
        int endBg = light
                ? Color.parseColor("#ebe0c8")
                : dark ? Color.parseColor("#182032") : Color.parseColor("#162344");

        Paint bgPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        bgPaint.setShader(new LinearGradient(0, 0, size, size, startBg, endBg, Shader.TileMode.CLAMP));
        canvas.drawRect(0, 0, size, size, bgPaint);

        if (light) {
            // Soft outer warm gold aura + crisp #0d1428 squircle seal housing the exact brand emblem.
            Paint outerGlow = new Paint(Paint.ANTI_ALIAS_FLAG);
            outerGlow.setShader(new RadialGradient(
                    size * 0.5f, size * 0.5f, size * 0.48f,
                    Color.parseColor("#44d4a020"), Color.TRANSPARENT, Shader.TileMode.CLAMP));
            canvas.drawCircle(size * 0.5f, size * 0.5f, size * 0.48f, outerGlow);

            float inset = 68f;
            RectF medallion = new RectF(inset, inset, size - inset, size - inset);
            Paint sealFill = new Paint(Paint.ANTI_ALIAS_FLAG);
            sealFill.setShader(new LinearGradient(
                    inset, inset, size - inset, size - inset,
                    Color.parseColor("#0d1428"), Color.parseColor("#141e3c"), Shader.TileMode.CLAMP));
            canvas.drawRoundRect(medallion, 86f, 86f, sealFill);

            Paint sealBorder = new Paint(Paint.ANTI_ALIAS_FLAG);
            sealBorder.setStyle(Paint.Style.STROKE);
            sealBorder.setStrokeWidth(5f);
            sealBorder.setColor(Color.parseColor("#99d4a020"));
            canvas.drawRoundRect(medallion, 86f, 86f, sealBorder);
        } else {
            // Luminous warm gold aura behind the official crescent and 8-point star.
            Paint glow = new Paint(Paint.ANTI_ALIAS_FLAG);
            glow.setShader(new RadialGradient(
                    size * 0.49f, size * 0.50f, size * 0.44f,
                    Color.parseColor("#3cd4a020"), Color.TRANSPARENT, Shader.TileMode.CLAMP));
            canvas.drawCircle(size * 0.49f, size * 0.50f, size * 0.44f, glow);
        }

        // Render the exact official wa-zaker crescent and 8-point star SVG vectors.
        Path crescent = PathParser.createPathFromPathData(CRESCENT_PATH);
        Path star = PathParser.createPathFromPathData(STAR_PATH);
        Matrix matrix = new Matrix();
        float logoScale = light ? 0.84f : 1.16f;
        matrix.postScale(logoScale, logoScale, 258f, 260f);
        if (!light) {
            matrix.postTranslate(-4f, -4f);
        }
        if (crescent != null) {
            crescent.transform(matrix);
            Paint crescentPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            crescentPaint.setStyle(Paint.Style.FILL);
            crescentPaint.setColor(Color.parseColor("#d4a020"));
            canvas.drawPath(crescent, crescentPaint);
        }
        if (star != null) {
            star.transform(matrix);
            Paint starPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            starPaint.setStyle(Paint.Style.FILL);
            starPaint.setColor(Color.parseColor("#f0cf6a"));
            canvas.drawPath(star, starPaint);
        }

        // Subtle gold border frame aligned with the app surface tokens.
        Paint borderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderPaint.setStyle(Paint.Style.STROKE);
        borderPaint.setStrokeWidth(4f);
        borderPaint.setColor(Color.parseColor(light ? "#55b88a1e" : "#44d4a020"));
        canvas.drawRoundRect(new RectF(2f, 2f, size - 2f, size - 2f), 32f, 32f, borderPaint);

        lastKey = key;
        lastBitmap = bitmap;
        return bitmap;
    }
}
