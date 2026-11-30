package m.azkar.com;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

final class WidgetActivityLayout {
    private WidgetActivityLayout() {}

    static LinearLayout root(Context context, String language, boolean dark) {
        return root(context, language, WidgetAppearance.palette(context, dark ? "midnight" : "light"));
    }

    static LinearLayout root(Context context, String language, WidgetAppearance.Palette palette) {
        LinearLayout root = new LinearLayout(context);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(context, 24), dp(context, 16), dp(context, 24), dp(context, 24));
        root.setBackgroundColor(palette.surface);
        root.setTag(palette.dark);
        root.setLayoutDirection(language.equals("ar") ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        return root;
    }

    static void text(Context context, LinearLayout root, String value, int size, boolean dark, boolean heading) {
        TextView text = new TextView(context);
        text.setText(value);
        text.setTextSize(size);
        text.setTextColor(WidgetAppearance.foreground(dark));
        text.setPadding(0, dp(context, 12), 0, dp(context, 12));
        text.setTextIsSelectable(true);
        ViewCompat.setAccessibilityHeading(text, heading);
        root.addView(text);
    }

    static Button button(Context context, String value) {
        return button(context, value, WidgetAppearance.palette(context, -1), false);
    }

    static Button button(Context context, String value, WidgetAppearance.Palette palette, boolean primary) {
        Button button = new Button(context);
        button.setText(value);
        button.setMinHeight(dp(context, 48));
        button.setTextSize(16);
        button.setAllCaps(false);
        button.setTextColor(primary ? palette.onPrimary : palette.primary);
        button.setBackgroundTintList(android.content.res.ColorStateList.valueOf(primary ? palette.primary : palette.tile));
        button.setElevation(0);
        return button;
    }

    static void show(Activity activity, LinearLayout root) {
        ScrollView scroll = new ScrollView(activity);
        scroll.setFillViewport(true);
        scroll.addView(root);
        if (root.getBackground() instanceof android.graphics.drawable.ColorDrawable) scroll.setBackgroundColor(((android.graphics.drawable.ColorDrawable) root.getBackground()).getColor());
        boolean dark = Boolean.TRUE.equals(root.getTag());
        androidx.core.view.WindowInsetsControllerCompat bars = androidx.core.view.WindowCompat.getInsetsController(activity.getWindow(), activity.getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(!dark);
        bars.setAppearanceLightNavigationBars(!dark);
        ViewCompat.setOnApplyWindowInsetsListener(scroll, (view, insets) -> {
            androidx.core.graphics.Insets safe = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        activity.setContentView(scroll);
        ViewCompat.requestApplyInsets(scroll);
    }

    static int dp(Context context, int value) { return Math.round(value * context.getResources().getDisplayMetrics().density); }
}
