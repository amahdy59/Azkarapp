package m.azkar.com;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.Layout;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.StaticLayout;
import android.text.TextDirectionHeuristics;
import android.text.TextPaint;
import android.text.style.ForegroundColorSpan;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Chronometer;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.RemoteViews;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

/** Draws the same measured RemoteViews composition in the app process for problematic hosts.
 * Native views retain their layout, accessibility and PendingIntents below the image.
 */
final class WidgetExactRenderer {
    private WidgetExactRenderer() {}
    private static final String TAG = "WidgetExactRenderer";

    static boolean selected(Context context, int id) {
        String mode = context.getSharedPreferences("azkar_widget_instances", 0)
                .getString("font-renderer-" + id, "live");
        return "exact".equals(mode) || "outline".equals(mode);
    }

    static boolean fitsBudget(Context context, int width, int height) {
        if (width <= 0 || height <= 0) return false;
        long pixels = (long) width * height;
        android.util.DisplayMetrics metrics = context.getResources().getDisplayMetrics();
        long screen = (long) metrics.widthPixels * metrics.heightPixels;
        // Leave room for existing icon/ring bitmaps and RemoteViews transport.
        return pixels <= 4_000_000L && screen > 0 && pixels <= screen;
    }

    static RemoteViews applyIfSelected(Context context, int id, Bundle options, RemoteViews content) {
        if (!selected(context, id)) return content;
        boolean textOnly = "outline".equals(context.getSharedPreferences("azkar_widget_instances", 0)
                .getString("font-renderer-" + id, "live"));
        return render(context, id, options, content, textOnly);
    }

    static RemoteViews applyTextOverlay(Context context, int id, Bundle options, RemoteViews content) {
        return render(context, id, options, content, true);
    }

    private static RemoteViews render(Context context, int id, Bundle options, RemoteViews content, boolean textOnly) {
        int width = WidgetActivityLayout.dp(context, WidgetActivityLayout.widthDp(context, options, 320));
        int height = WidgetActivityLayout.dp(context, WidgetActivityLayout.heightDp(context, options, 240));
        if (!fitsBudget(context, width, height)) {
            Log.w(TAG, "Widget dimensions exceed the image budget; retaining adaptive rendering");
            return content;
        }
        try {
            FrameLayout host = new FrameLayout(context);
            View clone = content.apply(context, host);
            host.addView(clone, new FrameLayout.LayoutParams(width, height));
            host.measure(View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
                    View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY));
            host.layout(0, 0, width, height);
            // A running clock must remain live on the launcher.
            if (!textOnly && containsClock(clone)) return content;
            List<TextLayer> text = new ArrayList<>();
            collectText(context, id, clone, 0, 0, new Rect(0, 0, width, height), text, textOnly);
            RemoteViews accessible = content.clone();
            if (textOnly) suppressTextVisuals(text, accessible);
            else suppressVisuals(clone, accessible);
            // Unattached TextViews can omit text when a whole tree is drawn on a
            // software canvas. Shape each text layer explicitly at its measured
            // position, retaining the original paint, line breaks and gravity.
            for (TextLayer layer : text) layer.view.setText("");
            Bitmap image = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(image);
            if (!textOnly) clone.draw(canvas);
            for (TextLayer layer : text) layer.draw(canvas);
            RemoteViews wrapper = new RemoteViews(context.getPackageName(), textOnly
                    ? R.layout.widget_text_overlay_wrapper : R.layout.widget_exact_wrapper);
            wrapper.removeAllViews(R.id.widget_exact_content);
            wrapper.addView(R.id.widget_exact_content, accessible);
            wrapper.setImageViewBitmap(R.id.widget_exact_image, image);
            return wrapper;
        } catch (RuntimeException | OutOfMemoryError failure) {
            Log.w(TAG, "Image rendering unavailable; retaining adaptive rendering", failure);
            return content;
        }
    }

    private static final class TextLayer {
        final TextView view;
        final Rect clip;
        final int x, y;
        final StaticLayout layout;

        TextLayer(Context context, int widgetId, TextView view, int left, int top, Rect clip) {
            this.view = view;
            this.clip = clip;
            x = left + view.getCompoundPaddingLeft() - view.getScrollX();
            y = top + view.getTotalPaddingTop() - view.getScrollY();
            CharSequence value = view.getText();
            TextPaint paint = new TextPaint(view.getPaint());
            Typeface nativeFace = view.getTypeface();
            paint.setTypeface(WidgetAppearance.typeface(context, widgetId,
                    nativeFace == null ? Typeface.NORMAL : nativeFace.getStyle()));
            paint.setColor(view.getCurrentTextColor());
            int width = Math.max(1, view.getWidth() - view.getCompoundPaddingLeft() - view.getCompoundPaddingRight());
            if (view.getMaxLines() == 1 && value.length() > 0) {
                float measured = paint.measureText(value.toString());
                if (measured > width - 2f) {
                    paint.setTextSize(paint.getTextSize() * Math.max(0.5f, (width - 2f) / measured));
                }
            }
            Layout current = view.getLayout();
            StaticLayout.Builder builder = StaticLayout.Builder.obtain(value, 0, value.length(), paint, width)
                    .setAlignment(current == null ? Layout.Alignment.ALIGN_NORMAL : current.getAlignment())
                    .setTextDirection(view.getLayoutDirection() == View.LAYOUT_DIRECTION_RTL
                            ? TextDirectionHeuristics.FIRSTSTRONG_RTL : TextDirectionHeuristics.FIRSTSTRONG_LTR)
                    .setIncludePad(view.getIncludeFontPadding())
                    .setLineSpacing(view.getLineSpacingExtra(), view.getLineSpacingMultiplier())
                    .setBreakStrategy(view.getBreakStrategy())
                    .setHyphenationFrequency(view.getHyphenationFrequency())
                    .setMaxLines(view.getMaxLines());
            if (view.getEllipsize() != null && view.getEllipsize() != android.text.TextUtils.TruncateAt.MARQUEE)
                builder.setEllipsize(view.getEllipsize());
            layout = builder.build();
        }

        void draw(Canvas canvas) {
            int save = canvas.save();
            canvas.clipRect(clip);
            canvas.translate(x, y);
            layout.draw(canvas);
            canvas.restoreToCount(save);
        }
    }

    private static void collectText(Context context, int widgetId, View view, int left, int top, Rect parentClip, List<TextLayer> layers,
                                    boolean skipClock) {
        if (view.getVisibility() != View.VISIBLE) return;
        Rect clip = new Rect(left, top, left + view.getWidth(), top + view.getHeight());
        if (!clip.intersect(parentClip)) return;
        if (view instanceof TextView && !(skipClock && view instanceof Chronometer)) {
            TextView text = (TextView) view;
            if (text.getText() != null && text.getText().length() > 0)
                layers.add(new TextLayer(context, widgetId, text, left, top,
                        new Rect(clip.left, parentClip.top, clip.right, parentClip.bottom)));
        } else if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) {
                View child = group.getChildAt(i);
                collectText(context, widgetId, child, left + child.getLeft() - group.getScrollX(),
                        top + child.getTop() - group.getScrollY(), clip, layers, skipClock);
            }
        }
    }

    private static void suppressTextVisuals(List<TextLayer> layers, RemoteViews content) {
        for (TextLayer layer : layers) {
            int id = layer.view.getId();
            if (id == View.NO_ID) continue;
            CharSequence value = layer.view.getText();
            SpannableString hidden = new SpannableString(value);
            for (ForegroundColorSpan span : hidden.getSpans(0, hidden.length(), ForegroundColorSpan.class))
                hidden.removeSpan(span);
            hidden.setSpan(new ForegroundColorSpan(Color.TRANSPARENT), 0, hidden.length(),
                    Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            content.setTextViewText(id, hidden);
        }
    }

    private static boolean containsClock(View view) {
        if (view.getVisibility() != View.VISIBLE) return false;
        if (view instanceof Chronometer) return true;
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++)
                if (containsClock(group.getChildAt(i))) return true;
        }
        return false;
    }

    private static void suppressVisuals(View view, RemoteViews content) {
        int id = view.getId();
        if (id != View.NO_ID) {
            if (view.getBackground() != null) content.setInt(id, "setBackgroundResource", 0);
            if (view instanceof ImageView) content.setInt(id, "setImageAlpha", 0);
            if (view.isClickable()) content.setInt(id, "setBackgroundResource", R.drawable.widget_exact_focus);
            if (view instanceof TextView) {
                CharSequence text = ((TextView) view).getText();
                if (text != null && text.length() > 0) {
                    SpannableString hidden = new SpannableString(text);
                    for (ForegroundColorSpan span : hidden.getSpans(0, hidden.length(), ForegroundColorSpan.class))
                        hidden.removeSpan(span);
                    hidden.setSpan(new ForegroundColorSpan(Color.TRANSPARENT), 0, hidden.length(),
                            Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                    content.setTextViewText(id, hidden);
                }
            }
        }
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) suppressVisuals(group.getChildAt(i), content);
        }
    }
}
