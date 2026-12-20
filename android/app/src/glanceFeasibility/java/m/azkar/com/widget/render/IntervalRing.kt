package m.azkar.com.widget.render

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint

/** A bounded 2× decorative ring. All labels remain separate Glance text. */
object IntervalRing {
    fun pixels(dp: Float, density: Float): Int = (dp * density * 2).toInt().coerceIn(1, 512)
    fun fraction(progress: Float): Float = if (progress.isFinite()) progress.coerceIn(0f, 1f) else 0f

    fun draw(context: Context, dp: Float, progress: Float, track: Int, accent: Int, rtl: Boolean): Bitmap {
        val side = pixels(dp, context.resources.displayMetrics.density)
        val bitmap = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val stroke = side * 0.075f
        val radius = (side - stroke) / 2f
        val center = side / 2f
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = stroke
            strokeCap = Paint.Cap.BUTT
            color = context.getColor(track)
        }
        canvas.drawCircle(center, center, radius, paint)
        paint.color = context.getColor(accent)
        val sweep = 360f * fraction(progress) * if (rtl) -1 else 1
        if (sweep != 0f) canvas.drawArc(center - radius, center - radius, center + radius,
            center + radius, -90f, sweep, false, paint)
        return bitmap
    }
}
