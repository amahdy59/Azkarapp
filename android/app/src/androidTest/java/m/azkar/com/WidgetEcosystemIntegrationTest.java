package m.azkar.com;

import static org.junit.Assert.*;
import android.os.SystemClock;
import android.view.View;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class WidgetEcosystemIntegrationTest {
    private final WidgetIntegrationTest harness = new WidgetIntegrationTest();
    @Before public void prepare() throws Exception { harness.prepare(); }

    @Test public void newFamiliesUseNativeThemesDirectionsAndReadableCompactRecovery() throws Exception {
        for (String language : new String[]{"ar","en"}) {
            harness.publish(language);
            for (String theme : new String[]{"midnight","light","dark"}) for (int family = 7; family <= 10; family++) {
                try(ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(family,theme,300,280))) {
                    String name = "ecosystem-" + language + "-" + theme + "-" + family;
                    harness.capture(name);
                    host.onActivity(activity -> {
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                        harness.captureSurface(activity,name + "-surface");
                        assertNotNull(activity.widget.findViewById(R.id.widget_action));
                    });
                }
            }
        }
        try {
            harness.shell("settings put system font_scale 2.0");
            for(String language : new String[]{"ar","en"}) {
                harness.publish(language);
                for(int family = 7;family <=10;family++)try(ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(family,"midnight",160,180))) {
                    harness.capture("ecosystem-" + language + "-200-" + family);
                    host.onActivity(activity -> WidgetIntegrationTest.assertGeometry(activity.widget));
                }
            }
        } finally { harness.shell("settings put system font_scale 1.0"); }
    }

    @Test public void widgetCounterCommitsRapidTapsAndUndoBeforeAnIdempotentAppHandoff() throws Exception {
        harness.context.getSharedPreferences("azkar_counter",0).edit().clear().commit();
        harness.publish("en");
        JSONObject counter = WidgetPlanStore.read(harness.context).getJSONObject("counter");
        counter.put("expiresAt",System.currentTimeMillis()+3600000L);
        int initial = counter.getInt("rawCount");
        String sessionId = NativeCounterStore.widgetAdd(harness.context,counter,"en");
        assertNotNull(sessionId);
        java.util.concurrent.ExecutorService workers = java.util.concurrent.Executors.newFixedThreadPool(4);
        java.util.List<java.util.concurrent.Future<?>> operations = new java.util.ArrayList<>();
        for(int i=0;i<12;i++) operations.add(workers.submit(() -> {
            try { NativeCounterStore.widgetAdd(harness.context,counter,"en"); } catch(Exception failure) { throw new RuntimeException(failure); }
        }));
        for(java.util.concurrent.Future<?> operation:operations)operation.get();
        workers.shutdown();
        assertEquals(initial+13,NativeCounterStore.widgetSession(harness.context).getInt("count"));
        NativeCounterStore.action(harness.context,sessionId,"counter-undo");
        assertEquals(initial+12,NativeCounterStore.widgetSession(harness.context).getInt("count"));
        JSONObject otherOwner = new JSONObject(counter.toString()).put("ownerScope","0".repeat(64));
        assertNull(NativeCounterStore.widgetAdd(harness.context,otherOwner,"en"));
        JSONObject taken = NativeCounterStore.take(harness.context);
        assertEquals(initial+12,taken.getInt("count"));
        assertNull(NativeCounterStore.widgetAdd(harness.context,counter,"en"));
        NativeCounterStore.acknowledge(harness.context,sessionId);
        assertNull(NativeCounterStore.widgetAdd(harness.context,counter,"en"));
        counter.put("nativeSessionId",sessionId).put("rawCount",taken.getInt("count"));
        assertNotNull(NativeCounterStore.widgetAdd(harness.context,counter,"en"));
        harness.context.getSharedPreferences("azkar_counter",0).edit().clear().commit();
        counter.put("rawTarget",0).put("rawCount",1000).remove("nativeSessionId");
        assertNotNull(NativeCounterStore.widgetAdd(harness.context,counter,"en"));
        assertEquals(1001,NativeCounterStore.widgetSession(harness.context).getInt("count"));
        harness.context.getSharedPreferences("azkar_counter",0).edit().clear().commit();
    }

    @Test public void galleryRendersExistingAndNewFamiliesAndSupportsThemeSelection() throws Exception {
        harness.publish("ar");
        try(ActivityScenario<WidgetGalleryActivity> gallery=ActivityScenario.launch(WidgetGalleryActivity.class)) {
            SystemClock.sleep(500);
            gallery.onActivity(activity -> assertNotNull(activity.getWindow().getDecorView()));
            gallery.onActivity(activity -> {
                View light = WidgetIntegrationTest.exactText(activity.getWindow().getDecorView(), WidgetAppearance.localized(activity,"ar").getString(R.string.widget_light));
                assertNotNull(light);light.performClick();
            });
            gallery.recreate();
            harness.capture("ecosystem-native-gallery");
        }
    }

    @Test public void tasbihPrimaryActionRemainsVisibleAtCompactAndEnlargedSizes() throws Exception {
        for (float scale : new float[]{1f, 2f}) try {
            harness.shell("settings put system font_scale " + scale);
            for (String language : new String[]{"ar", "en"}) {
                harness.publish(language);
                try(ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(3,"midnight",160,240))) {
                    harness.capture("ecosystem-tasbih-" + language + "-" + scale);
                    host.onActivity(activity -> {
                        assertEquals(View.VISIBLE,activity.widget.findViewById(R.id.widget_action).getVisibility());
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                    });
                }
            }
        } finally { harness.shell("settings put system font_scale 1.0"); }
    }
}
