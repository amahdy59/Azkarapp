// Called by pack-widget-design, including its existing --check gate.
// All five variants use the same geometry/typography; only content density varies.
export function packResponsivePrayer(output) {
  const emit = (path, content) => output(path, content.replace(/[ \t]+$/gm, ""));
  const attrs =
    'android:fontFamily="sans-serif" android:includeFontPadding="false" android:importantForAccessibility="yes"';
  const text = (id, size, extra = "") =>
    `<TextView android:id="@+id/${id}" android:layout_width="match_parent" android:layout_height="wrap_content" android:textSize="${size}sp" ${attrs} ${extra}/>`;
  const clock = (extra = "") =>
    `<TextView android:id="@+id/prayer_countdown" android:layout_width="wrap_content" android:layout_height="wrap_content" android:textSize="16sp" android:textStyle="bold" android:fontFamily="sans-serif" android:includeFontPadding="false" android:accessibilityLiveRegion="none" ${extra}/>`;
  const metadata = `<LinearLayout android:id="@+id/prayer_metadata" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:layoutDirection="ltr" android:gravity="center_vertical" android:layout_marginBottom="2dp">
    ${text("prayer_location", 11, 'android:gravity="left|center_vertical" android:textDirection="locale"').replace('android:layout_width="match_parent"', 'android:layout_width="0dp" android:layout_weight="1"')}
    <ImageButton android:id="@+id/widget_configure" android:layout_width="36dp" android:layout_height="36dp" android:padding="8dp" android:src="@drawable/widget_icon_options" android:contentDescription="@string/widget_configure" android:background="?android:attr/selectableItemBackgroundBorderless"/>
    ${text("prayer_date", 11, 'android:gravity="right|center_vertical" android:textDirection="locale"').replace('android:layout_width="match_parent"', 'android:layout_width="0dp" android:layout_weight="1"')}
  </LinearLayout>`;
  const summary = (
    compact,
    overview = false,
    compactRow = false,
  ) => `<LinearLayout android:id="@+id/prayer_summary" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false">
    <LinearLayout android:id="@+id/prayer_summary_text" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:gravity="start|center_vertical">
      <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="start|center_vertical" android:baselineAligned="false">
      <ImageView android:id="@+id/prayer_next_icon" android:layout_width="18dp" android:layout_height="18dp" android:layout_marginEnd="4dp" android:importantForAccessibility="no"/>
      ${text("prayer_next_label", compactRow ? 12 : compact ? 14 : 18, 'android:textStyle="bold" android:gravity="' + "start" + '"').replace('android:layout_width="match_parent"', compactRow ? 'android:layout_width="0dp" android:layout_weight="1" android:layout_marginEnd="8dp"' : overview ? 'android:layout_width="wrap_content" android:layout_marginEnd="8dp"' : 'android:layout_width="wrap_content"')}
      ${overview || compactRow ? "" : "</LinearLayout>"}
      ${text("prayer_next_time", compactRow ? 22 : compact ? 24 : overview ? 24 : 30, 'android:textStyle="bold" android:gravity="start" android:layout_gravity="start"' + (overview || compactRow ? "" : ' android:layout_marginTop="2dp"')).replace('android:layout_width="match_parent"', overview || compactRow ? 'android:layout_width="wrap_content"' : 'android:layout_width="match_parent"')}
      ${overview || compactRow ? "</LinearLayout>" : ""}
      <LinearLayout android:id="@+id/prayer_countdown_group" android:layout_width="wrap_content" android:layout_height="wrap_content" android:layout_gravity="start" android:orientation="horizontal" android:gravity="start|center_vertical" android:layout_marginTop="2dp">
        <TextView android:id="@+id/prayer_remaining_label" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="@string/widget_remaining" android:textSize="13sp" android:layout_marginEnd="6dp" ${attrs}/>${clock()}
      </LinearLayout>
    </LinearLayout>
    <ImageView android:id="@+id/prayer_artwork" android:layout_width="${overview ? 88 : 80}dp" android:layout_height="60dp" android:layout_marginStart="6dp" android:scaleType="fitCenter" android:importantForAccessibility="no" android:visibility="gone"/>
  </LinearLayout>`;
  const strip = () =>
    `<LinearLayout android:id="@+id/prayer_strip" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="4dp" android:orientation="horizontal" android:baselineAligned="false">${Array.from(
      { length: 5 },
      (_, i) => `
    <LinearLayout android:id="@+id/countdown_cell_${i}" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:minHeight="44dp" android:orientation="vertical" android:padding="3dp" android:gravity="center" android:focusable="true">
      ${text("countdown_label_" + i, 12, 'android:gravity="center" android:maxLines="1"')}
      ${text("countdown_time_" + i, 14, 'android:textStyle="normal" android:gravity="center" android:maxLines="1" android:layout_marginTop="2dp"')}
    </LinearLayout>`,
    ).join("")}</LinearLayout>`;
  const row = (
    i,
  ) => `<LinearLayout android:id="@+id/timetable_row_${i}" android:layout_width="match_parent" android:layout_height="wrap_content" android:minHeight="56dp" android:padding="4dp" android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false" android:focusable="true">
    <ImageView android:id="@+id/timetable_icon_${i}" android:layout_width="20dp" android:layout_height="20dp" android:layout_marginEnd="6dp" android:importantForAccessibility="no"/>
    ${text("timetable_label_" + i, 13, 'android:textStyle="bold"').replace('android:layout_width="match_parent"', 'android:layout_width="0dp" android:layout_weight="1"')}
    ${text("timetable_time_" + i, 14, 'android:textStyle="bold" android:layout_marginStart="4dp"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
  </LinearLayout>`;
  const table = `<LinearLayout android:id="@+id/prayer_timetable" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:baselineAligned="false">
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:layout_marginEnd="4dp">${[0, 1, 2, 3].map(row).join("")}</LinearLayout>
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:layout_marginStart="4dp">${[4, 5, 6].map(row).join("")}
      <LinearLayout android:id="@+id/prayer_countdown_group" android:layout_width="match_parent" android:layout_height="wrap_content" android:minHeight="56dp" android:paddingStart="6dp" android:paddingEnd="6dp" android:paddingTop="2dp" android:paddingBottom="2dp" android:orientation="vertical" android:gravity="center_vertical">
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
            ? metadata + table
            : (size === "overview" ? metadata : "") +
              summary(size === "compact" || size === "compact_row", size === "overview", size === "compact_row") +
              (size === "overview" ? strip() : "");
      emit(
        `android/app/src/main/res/layout/widget_countdown_${size}${fill ? "_fill" : ""}.xml`,
        `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by pack-widget-design.mjs; dynamic values are supplied natively. -->
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/widget_root" android:layout_width="match_parent" android:layout_height="match_parent">
  <LinearLayout android:id="@+id/widget_content" android:layout_width="match_parent" android:layout_height="${fill ? "match_parent" : "wrap_content"}" android:layout_gravity="center_vertical" android:orientation="vertical" android:gravity="center_vertical" android:paddingStart="12dp" android:paddingEnd="12dp" android:paddingTop="4dp" android:paddingBottom="4dp" android:focusable="true" android:background="@drawable/widget_paper_light">
    ${body}
    <ImageView android:id="@+id/widget_progress" android:layout_width="match_parent" android:layout_height="4dp" android:layout_marginTop="4dp" android:scaleType="fitXY" android:importantForAccessibility="no" android:visibility="gone"/>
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
