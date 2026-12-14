// Called by pack-widget-design, including its existing --check gate.
// All five variants use the same geometry/typography; only content density varies.
export function packResponsivePrayer(output) {
  const emit = (path, content) => output(path, content.replace(/[ \t]+$/gm, ""));
  const attrs =
    'android:fontFamily="sans-serif" android:includeFontPadding="false" android:importantForAccessibility="yes"';
  const text = (id, size, extra = "") =>
    `<TextView android:id="@+id/${id}" android:layout_width="match_parent" android:layout_height="wrap_content" android:textSize="${size}sp" ${attrs} ${extra}/>`;
  const line = (index) =>
    `<ImageView android:id="@+id/prayer_divider_${index}" android:layout_width="match_parent" android:layout_height="1dp" android:layout_marginTop="6dp" android:layout_marginBottom="6dp" android:src="@color/widget_light_border" android:alpha="0.3" android:importantForAccessibility="no"/>`;
  const clock = (extra = "") =>
    `<Chronometer android:id="@+id/prayer_countdown" android:layout_width="wrap_content" android:layout_height="wrap_content" android:textSize="16sp" android:textStyle="bold" android:countDown="true" android:fontFamily="sans-serif" android:includeFontPadding="false" android:accessibilityLiveRegion="none" ${extra}/>`;
  const metadata = `<LinearLayout android:id="@+id/prayer_metadata" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical">
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical">
      ${text("prayer_date", 12)}${text("prayer_location", 12, 'android:layout_marginTop="2dp"')}
    </LinearLayout>
    <ImageButton android:id="@+id/widget_configure" android:layout_width="48dp" android:layout_height="48dp" android:padding="14dp" android:src="@drawable/widget_icon_options" android:contentDescription="@string/widget_configure" android:background="?android:attr/selectableItemBackgroundBorderless"/>
  </LinearLayout>`;
  const summary = (
    compact,
    overview = false,
    compactRow = false,
  ) => `<LinearLayout android:id="@+id/prayer_summary" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false">
    <LinearLayout android:id="@+id/prayer_summary_text" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:gravity="${compact && !compactRow ? "start" : "center"}">
      ${overview || compactRow ? '<LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center" android:baselineAligned="false">' : ""}
      ${text("prayer_next_label", compactRow ? 12 : compact ? 14 : 18, 'android:textStyle="bold" android:gravity="' + (compact && !compactRow ? "start" : "center") + '"').replace('android:layout_width="match_parent"', compactRow ? 'android:layout_width="0dp" android:layout_weight="1" android:layout_marginEnd="8dp"' : overview ? 'android:layout_width="wrap_content" android:layout_marginEnd="12dp"' : 'android:layout_width="match_parent"')}
      ${text("prayer_next_time", compactRow ? 22 : compact ? 24 : overview ? 26 : 32, 'android:textStyle="bold" android:gravity="' + (compact && !compactRow ? "start" : "center") + '"' + (overview || compactRow ? "" : ' android:layout_marginTop="2dp"')).replace('android:layout_width="match_parent"', overview || compactRow ? 'android:layout_width="wrap_content"' : 'android:layout_width="match_parent"')}
      ${overview || compactRow ? "</LinearLayout>" : ""}
      <LinearLayout android:id="@+id/prayer_countdown_group" android:layout_width="wrap_content" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="4dp">
        <TextView android:id="@+id/prayer_remaining_label" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="@string/widget_remaining" android:textSize="13sp" android:layout_marginEnd="6dp" ${attrs}/>${clock()}
      </LinearLayout>
    </LinearLayout>
    <ImageView android:id="@+id/prayer_artwork" android:layout_width="${overview ? 96 : 80}dp" android:layout_height="64dp" android:layout_marginStart="8dp" android:scaleType="fitCenter" android:importantForAccessibility="no" android:visibility="gone"/>
  </LinearLayout>`;
  const strip = () =>
    `<LinearLayout android:id="@+id/prayer_strip" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:baselineAligned="false">${Array.from(
      { length: 5 },
      (_, i) => `
    <LinearLayout android:id="@+id/countdown_cell_${i}" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:minHeight="52dp" android:orientation="vertical" android:padding="4dp" android:gravity="center" android:focusable="true">
      ${text("countdown_label_" + i, 12, 'android:gravity="center" android:maxLines="1"')}
      ${text("countdown_time_" + i, 14, 'android:textStyle="bold" android:gravity="center" android:maxLines="1" android:layout_marginTop="4dp"')}
    </LinearLayout>`,
    ).join("")}</LinearLayout>`;
  const row = (
    i,
  ) => `<LinearLayout android:id="@+id/timetable_row_${i}" android:layout_width="match_parent" android:layout_height="wrap_content" android:minHeight="48dp" android:padding="6dp" android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false" android:focusable="true">
    <ImageView android:id="@+id/timetable_icon_${i}" android:layout_width="20dp" android:layout_height="20dp" android:layout_marginEnd="6dp" android:importantForAccessibility="no"/>
    ${text("timetable_label_" + i, 13, 'android:textStyle="bold"').replace('android:layout_width="match_parent"', 'android:layout_width="0dp" android:layout_weight="1"')}
    ${text("timetable_time_" + i, 14, 'android:textStyle="bold" android:layout_marginStart="4dp"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
  </LinearLayout>`;
  const table = `<LinearLayout android:id="@+id/prayer_timetable" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:baselineAligned="false">
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:layout_marginEnd="4dp">${[0, 1, 2, 3].map(row).join("")}</LinearLayout>
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:layout_marginStart="4dp">${[4, 5, 6].map(row).join("")}
      <LinearLayout android:id="@+id/prayer_countdown_group" android:layout_width="match_parent" android:layout_height="wrap_content" android:minHeight="48dp" android:paddingStart="6dp" android:paddingEnd="6dp" android:paddingTop="2dp" android:paddingBottom="2dp" android:orientation="vertical" android:gravity="center_vertical">
        ${text("prayer_remaining_label", 12, 'android:text="@string/widget_remaining"')}${clock('android:layout_marginTop="2dp"')}
      </LinearLayout>
    </LinearLayout>
  </LinearLayout>`;
  for (const size of ["compact", "compact_row", "focus", "strip", "overview", "expanded"]) {
    for (const fill of [false, true]) {
      const body =
        size === "strip"
          ? strip()
          : size === "expanded"
            ? metadata + line(0) + table
            : (size === "overview" ? metadata + line(0) : "") +
              summary(size === "compact" || size === "compact_row", size === "overview", size === "compact_row") +
              (size === "overview" ? line(1) + strip() : "");
      emit(
        `android/app/src/main/res/layout/widget_countdown_${size}${fill ? "_fill" : ""}.xml`,
        `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by pack-widget-design.mjs; dynamic values are supplied natively. -->
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/widget_root" android:layout_width="match_parent" android:layout_height="match_parent">
  <LinearLayout android:id="@+id/widget_content" android:layout_width="match_parent" android:layout_height="${fill ? "match_parent" : "wrap_content"}" android:layout_gravity="center_vertical" android:orientation="vertical" android:gravity="center_vertical" android:padding="12dp" android:focusable="true" android:background="@drawable/widget_paper_light">
    ${body}
    ${text("prayer_recovery", 16, 'android:visibility="gone" android:padding="8dp" android:minHeight="48dp" android:text="@string/widget_prayer_refresh"')}
  </LinearLayout>
</FrameLayout>
`,
      );
    }
  }
  for (const version of ["xml", "xml-v31"]) {
    emit(
      `android/app/src/main/res/${version}/widget_prayer_countdown.xml`,
      `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android" android:initialLayout="@layout/widget_countdown_focus" android:previewLayout="@layout/widget_countdown_focus" android:minWidth="140dp" android:minHeight="140dp" android:minResizeWidth="128dp" android:minResizeHeight="80dp" android:resizeMode="horizontal|vertical" android:updatePeriodMillis="1800000" android:widgetCategory="home_screen" android:description="@string/widget_prayer_countdown" android:configure="m.azkar.com.WidgetConfigurationActivity"${version === "xml-v31" ? ' android:targetCellWidth="2" android:targetCellHeight="2" android:widgetFeatures="reconfigurable|configuration_optional"' : ""}/>
`,
    );
  }
}
