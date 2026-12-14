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
        compact(button);
        button.setTextSize(14);
        button.setAllCaps(false);
        button.setTextColor(primary ? palette.onPrimary : palette.primary);
        button.setBackgroundTintList(null);
        if(primary) {
            String mode = palette.dark ? (palette.surface == androidx.core.content.ContextCompat.getColor(context,R.color.widget_dark_surface) ? "dark" : "midnight") : "light";
            button.setBackgroundResource(mode.equals("light") ? R.drawable.widget_action_light : mode.equals("dark") ? R.drawable.widget_action_dark : R.drawable.widget_action_midnight);
        } else button.setBackgroundResource(palette.tileDrawable);
        button.setPadding(dp(context,8),0,dp(context,8),0);
        button.setStateListAnimator(null);
        button.setElevation(0);
        return button;
    }

    static void compact(TextView control) {
        control.setHeight(dp(control.getContext(),36));
        control.setMinimumHeight(dp(control.getContext(),36));
        control.setMinHeight(dp(control.getContext(),36));
        control.setMaxHeight(dp(control.getContext(),36));
        control.setIncludeFontPadding(false);
        control.setMaxLines(1);
        control.setGravity(android.view.Gravity.CENTER);
        if(android.os.Build.VERSION.SDK_INT>=26)control.setAutoSizeTextTypeUniformWithConfiguration(
                dp(control.getContext(),10),
                Math.max(dp(control.getContext(),10)+1,Math.round(android.util.TypedValue.applyDimension(
                        android.util.TypedValue.COMPLEX_UNIT_SP,14,control.getResources().getDisplayMetrics()))),
                1,android.util.TypedValue.COMPLEX_UNIT_PX);
    }

    static void show(Activity activity, LinearLayout root) {
        show(activity, root, null);
    }

    static void show(Activity activity, LinearLayout root, LinearLayout actions) {
        ScrollView scroll = new ScrollView(activity);
        scroll.setFillViewport(true);
        scroll.addView(root);
        if (root.getBackground() instanceof android.graphics.drawable.ColorDrawable) scroll.setBackgroundColor(((android.graphics.drawable.ColorDrawable) root.getBackground()).getColor());
        boolean dark = Boolean.TRUE.equals(root.getTag());
        androidx.core.view.WindowInsetsControllerCompat bars = androidx.core.view.WindowCompat.getInsetsController(activity.getWindow(), activity.getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(!dark);
        bars.setAppearanceLightNavigationBars(!dark);
        View container = scroll;
        if (actions != null) {
            if (root.getBackground() instanceof android.graphics.drawable.ColorDrawable) {
                int surface = ((android.graphics.drawable.ColorDrawable) root.getBackground()).getColor();
                activity.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(surface));
                activity.getWindow().setStatusBarColor(surface);
                activity.getWindow().setNavigationBarColor(surface);
            }
            LinearLayout shell = new LinearLayout(activity);
            shell.setOrientation(LinearLayout.VERTICAL);
            shell.setLayoutDirection(root.getLayoutDirection());
            shell.setBackground(root.getBackground().getConstantState().newDrawable());
            shell.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
            shell.addView(actions, new LinearLayout.LayoutParams(-1, -2));
            container = shell;
        }
        ViewCompat.setOnApplyWindowInsetsListener(container, (view, insets) -> {
            bars.setAppearanceLightStatusBars(!dark);
            bars.setAppearanceLightNavigationBars(!dark);
            androidx.core.graphics.Insets safe = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        activity.setContentView(container);
        bars.setAppearanceLightStatusBars(!dark);
        bars.setAppearanceLightNavigationBars(!dark);
        ViewCompat.requestApplyInsets(container);
    }

    static int dp(Context context, int value) { return Math.round(value * context.getResources().getDisplayMetrics().density); }
}
