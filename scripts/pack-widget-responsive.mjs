// Called by pack-widget-design, including its existing --check gate.
// All five variants use the same geometry/typography; only content density varies.
export function packResponsivePrayer(output) {
  const emit = (path, content) => output(path, content.replace(/[ \t]+$/gm, ""));
  const attrs =
    'android:fontFamily="sans-serif" android:includeFontPadding="false" android:importantForAccessibility="yes"';
  const text = (id, size, extra = "") =>
    `<TextView android:id="@+id/${id}" android:layout_width="match_parent" android:layout_height="wrap_content" android:textSize="${size}sp" ${attrs} ${extra}/>`;
  const clock = (size = 16, extra = "") =>
    `<TextView android:id="@+id/prayer_countdown" android:layout_width="wrap_content" android:layout_height="wrap_content" android:textSize="${size}sp" android:textStyle="bold" android:fontFamily="sans-serif" android:includeFontPadding="false" android:singleLine="true" android:accessibilityLiveRegion="none" ${extra}/>`;
  const metadata = (
    marginBottom = 4,
  ) => `<LinearLayout android:id="@+id/prayer_metadata" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:layoutDirection="ltr" android:gravity="center_vertical" android:layout_marginBottom="${marginBottom}dp">
    <LinearLayout android:id="@+id/prayer_location_group" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="left|center_vertical">
      <LinearLayout android:id="@+id/prayer_location_badge" android:layout_width="22dp" android:layout_height="22dp" android:layout_marginRight="6dp" android:gravity="center" android:orientation="horizontal">
        <ImageView android:id="@+id/prayer_location_icon" android:layout_width="12dp" android:layout_height="12dp" android:src="@drawable/widget_icon_location" android:importantForAccessibility="no"/>
      </LinearLayout>
      ${text("prayer_location", 11, 'android:gravity="start|center_vertical" android:textDirection="inherit"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
    </LinearLayout>
    <ImageButton android:id="@+id/widget_configure" android:layout_width="36dp" android:layout_height="36dp" android:padding="8dp" android:src="@drawable/widget_icon_options" android:contentDescription="@string/widget_configure" android:background="?android:attr/selectableItemBackgroundBorderless"/>
    <LinearLayout android:id="@+id/prayer_date_group" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="right|center_vertical">
      ${text("prayer_date", 11, 'android:gravity="end|center_vertical" android:textDirection="inherit"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
      <LinearLayout android:id="@+id/prayer_date_badge" android:layout_width="22dp" android:layout_height="22dp" android:layout_marginLeft="6dp" android:gravity="center" android:orientation="horizontal">
        <ImageView android:id="@+id/prayer_date_icon" android:layout_width="12dp" android:layout_height="12dp" android:src="@drawable/widget_icon_calendar" android:importantForAccessibility="no"/>
      </LinearLayout>
    </LinearLayout>
  </LinearLayout>`;
  const countdownPill = (compactRow, overview, overviewMinimal, expandedHero = false) => {
    const labelSize = expandedHero || overviewMinimal || compactRow ? 12 : overview ? 12 : 11;
    const clockSize = expandedHero || overviewMinimal || compactRow ? 13 : overview ? 14 : 13;
    const padX = 10;
    const padY = 3;
    const marginTop = expandedHero ? "0dp" : overviewMinimal ? "3dp" : compactRow ? "2dp" : "4dp";
    const gravity = expandedHero ? "center_vertical" : overviewMinimal ? "center_horizontal" : "start";
    return `<LinearLayout android:id="@+id/prayer_countdown_group" android:layout_width="wrap_content" android:layout_height="wrap_content" android:layout_gravity="${gravity}" android:orientation="horizontal" android:gravity="center_vertical" android:paddingStart="${padX}dp" android:paddingEnd="${padX}dp" android:paddingTop="${padY}dp" android:paddingBottom="${padY}dp" android:layout_marginTop="${marginTop}">
        <ImageView android:id="@+id/prayer_countdown_clock" android:layout_width="12dp" android:layout_height="12dp" android:layout_marginEnd="5dp" android:src="@drawable/widget_icon_clock" android:importantForAccessibility="no"/>
        <TextView android:id="@+id/prayer_remaining_label" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="@string/widget_remaining" android:textSize="${labelSize}sp" android:layout_marginEnd="5dp" ${attrs}/>${clock(clockSize)}
      </LinearLayout>`;
  };
  const summary = (compact, overview = false, compactRow = false, overviewMinimal = false, fill = false) =>
    overviewMinimal
      ? `<LinearLayout android:id="@+id/prayer_summary" android:layout_width="match_parent" ${fill ? 'android:layout_height="0dp" android:layout_weight="1"' : 'android:layout_height="wrap_content"'} android:minHeight="48dp" android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false">
    <LinearLayout android:id="@+id/prayer_summary_text" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:gravity="start|center_vertical" android:baselineAligned="false">
      <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="start|center_vertical">
        <ImageView android:id="@+id/prayer_next_icon" android:layout_width="16dp" android:layout_height="16dp" android:layout_marginEnd="5dp" android:importantForAccessibility="no"/>
        ${text("prayer_next_label", 12, 'android:textStyle="bold" android:gravity="start" android:maxLines="1"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
      </LinearLayout>
      ${text("prayer_next_time", 22, 'android:textStyle="bold" android:gravity="start" android:maxLines="1"')}
    </LinearLayout>
    <LinearLayout android:id="@+id/prayer_countdown_group" android:layout_width="wrap_content" android:layout_height="wrap_content" android:layout_marginStart="6dp" android:orientation="horizontal" android:gravity="center_vertical" android:paddingStart="8dp" android:paddingEnd="8dp" android:paddingTop="4dp" android:paddingBottom="4dp">
        <ImageView android:id="@+id/prayer_countdown_clock" android:layout_width="12dp" android:layout_height="12dp" android:layout_marginEnd="5dp" android:src="@drawable/widget_icon_clock" android:importantForAccessibility="no"/>
        <TextView android:id="@+id/prayer_remaining_label" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="@string/widget_remaining" android:textSize="12sp" android:layout_marginEnd="5dp" ${attrs}/>${clock(13)}
      </LinearLayout>
    <ImageView android:id="@+id/prayer_artwork" android:layout_width="96dp" android:layout_height="68dp" android:visibility="gone" android:importantForAccessibility="no"/>
  </LinearLayout>`
      : `<LinearLayout android:id="@+id/prayer_summary" android:layout_width="match_parent" ${fill ? 'android:layout_height="0dp" android:layout_weight="1"' : 'android:layout_height="wrap_content"'} android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false">
    <LinearLayout android:id="@+id/prayer_summary_text" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="vertical" android:gravity="start|center_vertical">
      <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="start|center_vertical" android:baselineAligned="false">
      <ImageView android:id="@+id/prayer_next_icon" android:layout_width="18dp" android:layout_height="18dp" android:layout_marginEnd="6dp" android:importantForAccessibility="no"/>
      ${
        overview || compactRow
          ? `<LinearLayout android:layout_width="${compactRow ? "0dp" : "wrap_content"}"${compactRow ? ' android:layout_weight="1"' : ""} android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="start|center_vertical" android:baselineAligned="${compactRow ? "false" : "true"}">${text("prayer_next_label", compactRow ? 12 : overviewMinimal ? 16 : 15, `android:textStyle="bold" android:gravity="start" android:layout_marginEnd="${compactRow ? 6 : 8}dp"`).replace('android:layout_width="match_parent"', compactRow ? 'android:layout_width="0dp" android:layout_weight="1"' : 'android:layout_width="wrap_content"')}${text("prayer_next_time", compactRow ? 20 : overviewMinimal ? 22 : 23, 'android:textStyle="bold" android:gravity="start"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}</LinearLayout>`
          : `${text("prayer_next_label", compact ? 14 : 18, 'android:textStyle="bold" android:gravity="start"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}</LinearLayout>${text("prayer_next_time", compact ? 24 : 30, 'android:textStyle="bold" android:gravity="start" android:layout_gravity="start" android:layout_marginTop="2dp"')}`
      }
      ${overview || compactRow ? "</LinearLayout>" : ""}
      ${overviewMinimal ? "" : countdownPill(compactRow, overview, false)}
    </LinearLayout>
    ${overviewMinimal ? countdownPill(false, true, true) : ""}
    <ImageView android:id="@+id/prayer_artwork" android:layout_width="${overview ? 96 : 80}dp" android:layout_height="${overview ? 68 : 60}dp" android:layout_gravity="bottom|end" android:layout_marginStart="${overview ? 8 : 6}dp" android:scaleType="fitCenter" android:importantForAccessibility="no" android:visibility="gone"/>
  </LinearLayout>`;
  const stripIcons = ["sunrise", "sun", "cloud_sun", "sunset", "moon"];
  const morningSubStrip = () =>
    `<LinearLayout android:id="@+id/prayer_morning_strip" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="3dp" android:paddingStart="10dp" android:paddingEnd="10dp" android:paddingTop="2dp" android:paddingBottom="2dp" android:orientation="horizontal" android:gravity="center" android:baselineAligned="false" android:visibility="gone">
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center" android:baselineAligned="false">
      <ImageView android:id="@+id/prayer_sunrise_icon" android:layout_width="13dp" android:layout_height="13dp" android:layout_marginEnd="5dp" android:src="@drawable/widget_icon_sunrise" android:importantForAccessibility="no"/>
      ${text("prayer_sunrise_text", 11.5, 'android:gravity="center_vertical" android:textDirection="inherit" android:maxLines="1" android:singleLine="true" android:ellipsize="end"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
    </LinearLayout>
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center" android:baselineAligned="false">
      <ImageView android:id="@+id/prayer_dhuha_icon" android:layout_width="13dp" android:layout_height="13dp" android:layout_marginEnd="5dp" android:src="@drawable/widget_icon_sun" android:importantForAccessibility="no"/>
      ${text("prayer_dhuha_text", 11.5, 'android:gravity="center_vertical" android:textDirection="inherit" android:maxLines="1" android:singleLine="true" android:ellipsize="end"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
    </LinearLayout>
  </LinearLayout>`;
  const strip = (isStandalone = false, fill = false) =>
    `<LinearLayout android:id="@+id/prayer_strip" android:layout_width="match_parent" ${isStandalone && fill ? 'android:layout_height="match_parent"' : 'android:layout_height="wrap_content"'} android:layout_marginTop="${isStandalone ? 0 : 4}dp" android:orientation="vertical"${isStandalone && fill ? ' android:gravity="center_vertical"' : ""}>
    <LinearLayout android:layout_width="match_parent" ${isStandalone && fill ? 'android:layout_height="0dp" android:layout_weight="1"' : 'android:layout_height="wrap_content"'} android:paddingStart="${isStandalone ? 0 : 4}dp" android:paddingEnd="${isStandalone ? 0 : 4}dp" android:paddingTop="${isStandalone ? 0 : 4}dp" android:paddingBottom="${isStandalone ? 2 : 3}dp" android:orientation="horizontal" android:baselineAligned="false">${Array.from(
      { length: 5 },
      (_, i) => `
    <LinearLayout android:id="@+id/countdown_cell_${i}" android:layout_width="0dp" android:layout_weight="1" android:layout_height="${isStandalone && fill ? "match_parent" : "wrap_content"}" android:minHeight="${fill ? 44 : 44}dp" android:orientation="vertical" android:paddingStart="6dp" android:paddingEnd="6dp" android:paddingTop="${fill ? 3 : 2}dp" android:paddingBottom="${fill ? 3 : 2}dp" android:gravity="center" android:focusable="true">
      <ImageView android:id="@+id/countdown_icon_${i}" android:layout_width="16dp" android:layout_height="16dp" android:layout_marginBottom="2dp" android:src="@drawable/widget_icon_${stripIcons[i]}" android:visibility="gone" android:importantForAccessibility="no"/>
      ${text("countdown_label_" + i, 12, 'android:gravity="center" android:maxLines="1" android:singleLine="true" android:ellipsize="end"')}
      ${text("countdown_time_" + i, 14, 'android:textStyle="normal" android:gravity="center" android:maxLines="1" android:singleLine="true" android:ellipsize="none" android:layout_marginTop="1dp"')}
    </LinearLayout>`,
    ).join("")}</LinearLayout>${isStandalone ? morningSubStrip() : ""}
  </LinearLayout>${isStandalone ? "" : morningSubStrip()}`;
  const row = (
    i,
    fill = false,
  ) => `<LinearLayout android:id="@+id/timetable_row_${i}" android:layout_width="0dp" android:layout_weight="1" android:layout_height="${fill ? "match_parent" : "wrap_content"}" android:minHeight="36dp" android:paddingStart="10dp" android:paddingEnd="10dp" android:paddingTop="2dp" android:paddingBottom="2dp" android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false" android:focusable="true">
    <ImageView android:id="@+id/timetable_icon_${i}" android:layout_width="15dp" android:layout_height="15dp" android:layout_marginEnd="6dp" android:importantForAccessibility="no"/>
    ${text("timetable_label_" + i, 13.5, 'android:gravity="start|center_vertical" android:textDirection="inherit" android:maxLines="2" android:ellipsize="end" android:layout_marginEnd="4dp"').replace('android:layout_width="match_parent"', 'android:layout_width="0dp" android:layout_weight="1"')}
    ${text("timetable_time_" + i, 14.5, 'android:textStyle="bold" android:gravity="end|center_vertical" android:textDirection="inherit" android:maxLines="1" android:singleLine="true" android:ellipsize="none"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
  </LinearLayout>`;
  const band = (b, fill = false) =>
    `<LinearLayout android:id="@+id/timetable_band_${b}" android:layout_width="match_parent" ${fill ? 'android:layout_height="0dp" android:layout_weight="1"' : 'android:layout_height="wrap_content"'} android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false">${row(b, fill)}${row(b + 4, fill)}</LinearLayout>`;
  const table = (fill = false) =>
    `<LinearLayout android:id="@+id/prayer_timetable" android:layout_width="match_parent" ${fill ? 'android:layout_height="0dp" android:layout_weight="1"' : 'android:layout_height="wrap_content"'} android:orientation="vertical" android:paddingStart="3dp" android:paddingEnd="3dp" android:paddingTop="3dp" android:paddingBottom="3dp">${[0, 1, 2, 3].map((b) => band(b, fill)).join("")}</LinearLayout>`;
  const expandedHero = `<LinearLayout android:id="@+id/prayer_expanded_hero" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:baselineAligned="false" android:paddingStart="4dp" android:paddingEnd="4dp" android:paddingBottom="6dp">
    <LinearLayout android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="start|center_vertical" android:baselineAligned="false">
      <ImageView android:id="@+id/prayer_next_icon" android:layout_width="18dp" android:layout_height="18dp" android:layout_marginEnd="6dp" android:importantForAccessibility="no"/>
      ${text("prayer_next_label", 15, 'android:textStyle="bold" android:gravity="start|center_vertical" android:layout_marginEnd="6dp"').replace('android:layout_width="match_parent"', 'android:layout_width="0dp" android:layout_weight="1"')}
      ${text("prayer_next_time", 17, 'android:textStyle="bold" android:gravity="start|center_vertical" android:singleLine="true"').replace('android:layout_width="match_parent"', 'android:layout_width="wrap_content"')}
    </LinearLayout>
    ${countdownPill(false, true, false, true)}
  </LinearLayout>`;
  const focusConfigure = `<ImageButton android:id="@+id/widget_configure" android:layout_width="36dp" android:layout_height="36dp" android:padding="8dp" android:layout_gravity="top|end" android:src="@drawable/widget_icon_options" android:contentDescription="@string/widget_configure" android:background="?android:attr/selectableItemBackgroundBorderless"/>`;
  for (const size of ["compact", "compact_row", "focus", "strip", "overview", "overview_minimal", "expanded"]) {
    const isOverview = size === "overview" || size === "overview_minimal";
    const isExpanded = size === "expanded";
    const padX = isOverview || isExpanded ? 14 : 12;
    const padY = isOverview || isExpanded ? 8 : size === "compact_row" ? 6 : 8;
    const padBottom = padY + 2;
    for (const fill of [false, true]) {
      const body =
        size === "strip"
          ? strip(true, fill)
          : isExpanded
            ? metadata(4) + expandedHero + table(fill)
            : (isOverview ? metadata(3) : "") +
              summary(
                size === "compact" || size === "compact_row",
                isOverview,
                size === "compact_row",
                size === "overview_minimal",
                fill,
              ) +
              (isOverview ? strip(false, fill) : "");
      const xml = `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by pack-widget-design.mjs; dynamic values are supplied natively. -->
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/widget_root" android:layout_width="match_parent" android:layout_height="match_parent">
  <FrameLayout android:id="@+id/widget_card" android:layout_width="match_parent" android:layout_height="${fill ? "match_parent" : "wrap_content"}" android:layout_gravity="center_vertical" android:background="@drawable/widget_paper_light">
    <LinearLayout android:id="@+id/widget_content" android:layout_width="match_parent" android:layout_height="${fill ? "match_parent" : "wrap_content"}" android:orientation="vertical" android:gravity="center_vertical" android:paddingStart="${padX}dp" android:paddingEnd="${padX}dp" android:paddingTop="${padY}dp" android:paddingBottom="${padBottom}dp" android:focusable="true">
      ${body}
      ${text("prayer_recovery", 16, 'android:visibility="gone" android:padding="8dp" android:minHeight="48dp" android:text="@string/widget_prayer_refresh"')}
    </LinearLayout>
    ${size === "focus" ? focusConfigure : ""}
    <include layout="@layout/widget_prayer_progress_edge" />
  </FrameLayout>
</FrameLayout>
`;
      const path = `android/app/src/main/res/layout/widget_countdown_${size}${fill ? "_fill" : ""}`;
      emit(`${path}.xml`, xml);
      if (size === "overview") {
        // Narrow hosts need a full text column beside the optional artwork.
        const stacked = xml
          .replace(
            'android:orientation="horizontal" android:gravity="start|center_vertical" android:baselineAligned="true"',
            'android:orientation="vertical" android:gravity="start" android:baselineAligned="false"',
          )
          .replace(
            'android:layout_marginEnd="8dp"/><TextView android:id="@+id/prayer_next_time"',
            'android:layout_marginBottom="1dp"/><TextView android:id="@+id/prayer_next_time"',
          );
        emit(`${path}_art_stacked.xml`, stacked);
      }
    }
  }
  const providers = [
    [
      "prayers",
      "@layout/widget_countdown_overview",
      "@layout/widget_preview_prayers",
      "250dp",
      "110dp",
      "110dp",
      "48dp",
      "570dp",
      "480dp",
      4,
      2,
      "@string/widget_prayers",
    ],
    [
      "prayer_countdown",
      "@layout/widget_countdown_focus",
      "@layout/widget_preview_prayer_countdown",
      "110dp",
      "110dp",
      "110dp",
      "48dp",
      "570dp",
      "480dp",
      2,
      2,
      "@string/widget_prayer_countdown",
    ],
    [
      "prayer_rail",
      "@layout/widget_countdown_strip",
      "@layout/widget_preview_prayer_rail",
      "250dp",
      "56dp",
      "180dp",
      "48dp",
      "570dp",
      "600dp",
      4,
      1,
      "@string/widget_prayer_rail",
    ],
    [
      "azkar",
      "@layout/widget_routines",
      "@layout/widget_preview_azkar",
      "250dp",
      "110dp",
      "180dp",
      "110dp",
      "570dp",
      "480dp",
      4,
      2,
      "@string/widget_azkar",
    ],
    [
      "hadith",
      "@layout/widget_hadith",
      "@layout/widget_preview_hadith",
      "250dp",
      "180dp",
      "180dp",
      "120dp",
      "570dp",
      "600dp",
      4,
      3,
      "@string/widget_hadith",
    ],
    [
      "quran",
      "@layout/widget_reading",
      "@layout/widget_preview_quran",
      "110dp",
      "110dp",
      "110dp",
      "96dp",
      "570dp",
      "480dp",
      2,
      2,
      "@string/widget_quran",
    ],
    [
      "tasbih",
      "@layout/widget_tasbih",
      "@layout/widget_preview_tasbih",
      "110dp",
      "110dp",
      "110dp",
      "110dp",
      "570dp",
      "480dp",
      2,
      2,
      "@string/widget_tasbih",
    ],
    [
      "dhikr",
      "@layout/widget_reading",
      "@layout/widget_preview_dhikr",
      "110dp",
      "110dp",
      "110dp",
      "96dp",
      "570dp",
      "480dp",
      2,
      2,
      "@string/widget_dhikr_now",
    ],
    [
      "ayah",
      "@layout/widget_reading",
      "@layout/widget_preview_ayah",
      "110dp",
      "110dp",
      "110dp",
      "96dp",
      "570dp",
      "480dp",
      2,
      2,
      "@string/widget_ayah",
    ],
    [
      "dailycompanion",
      "@layout/widget_reading",
      "@layout/widget_preview_dailycompanion",
      "110dp",
      "110dp",
      "110dp",
      "96dp",
      "570dp",
      "480dp",
      2,
      2,
      "@string/widget_companion",
    ],
    [
      "afterprayer",
      "@layout/widget_reading",
      "@layout/widget_preview_afterprayer",
      "110dp",
      "110dp",
      "110dp",
      "96dp",
      "570dp",
      "480dp",
      2,
      2,
      "@string/widget_after_prayer",
    ],
  ];
  const hiddenFromPicker = new Set([
    "ayah",
    "prayers",
    "prayer_countdown",
    "prayer_rail",
    "quran",
    "azkar",
    "dhikr",
    "dailycompanion",
    "afterprayer",
    "tasbih",
    "hadith",
  ]);
  for (const [
    name,
    initial,
    preview,
    minW,
    minH,
    minResizeW,
    minResizeH,
    maxResizeW,
    maxResizeH,
    cols,
    rows,
    desc,
  ] of providers) {
    const previewImg = `@drawable/widget_picker_preview_${name}`;
    const hidden = hiddenFromPicker.has(name);
    for (const version of ["xml", "xml-v31"]) {
      const v31 = version === "xml-v31";
      emit(
        `android/app/src/main/res/${version}/widget_${name}.xml`,
        `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android" android:initialLayout="${initial}" android:previewImage="${previewImg}"${v31 ? ` android:previewLayout="${preview}"` : ""} android:minWidth="${minW}" android:minHeight="${minH}" android:minResizeWidth="${minResizeW}" android:minResizeHeight="${minResizeH}"${v31 ? ` android:maxResizeWidth="${maxResizeW}" android:maxResizeHeight="${maxResizeH}"` : ""} android:resizeMode="horizontal|vertical" android:updatePeriodMillis="1800000" android:widgetCategory="home_screen" android:description="${desc}" android:configure="m.azkar.com.WidgetConfigurationActivity"${v31 ? ` android:targetCellWidth="${cols}" android:targetCellHeight="${rows}" android:widgetFeatures="reconfigurable|configuration_optional${hidden ? "|hide_from_picker" : ""}"` : hidden ? ' android:widgetFeatures="hide_from_picker"' : ""}/>
`,
      );
    }
  }
}
