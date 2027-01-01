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

    @Test public void enlargedNarrowReadingActionsFitWithoutClipping() throws Exception {
        try {
            harness.shell("settings put system font_scale 2.0");
            for (String language : new String[]{"ar", "en"}) {
                harness.publish(language);
                for (int family : new int[]{2, 3, 4}) for (int[] size : new int[][]{{160,180},{180,240},{220,280}}) {
                    try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                            harness.review(family, "midnight", size[0], size[1]))) {
                        host.onActivity(activity -> {
                            assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_action).getVisibility());
                            try {
                                WidgetIntegrationTest.assertGeometry(activity.widget);
                            } catch (AssertionError error) {
                                throw new AssertionError("family=" + family + " size=" + size[0] + "x" + size[1] + " language=" + language, error);
                            }
                        });
                    }
                }
            }
        } finally { harness.shell("settings put system font_scale 1.0"); }
    }

    @Test public void afterPrayerCardShowsThePreviousPrayerWithoutRepeatingItsTitle() throws Exception {
        for (String language : new String[]{"ar", "en"}) {
            harness.publish(language);
            JSONObject plan = WidgetPlanStore.read(harness.context);
            JSONObject day = plan.getJSONArray("prayerDays").getJSONObject(1);
            JSONObject first = day.getJSONArray("prayers").getJSONObject(0);
            JSONObject last = day.getJSONArray("prayers").getJSONObject(4);
            try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(
                    harness.review(10, "midnight", 340, 300))) {
                host.onActivity(activity -> activity.rerender(last.optLong("at") + 1000));
                host.onActivity(activity -> {
                    android.widget.TextView body = activity.widget.findViewById(R.id.widget_body);
                    assertEquals(View.VISIBLE, body.getVisibility());
                    assertEquals(last.optString("label"), body.getText().toString().replace("\u200F", ""));
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_action).getVisibility());
                    WidgetIntegrationTest.assertGeometry(activity.widget);
                    activity.rerender(first.optLong("at") - 1000);
                });
                host.onActivity(activity -> {
                    assertEquals(View.GONE, activity.widget.findViewById(R.id.widget_body).getVisibility());
                    assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.widget_action).getVisibility());
                    WidgetIntegrationTest.assertGeometry(activity.widget);
                });
            }
        }
    }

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
            SystemClock.sleep(800);
            gallery.onActivity(activity -> {
                View decor = activity.getWindow().getDecorView();
                assertNotNull(decor);
                for (String card : new String[]{"prayer", "timetable", "strip", "countdown", "morning", "adhkar", "quran"}) {
                    assertNotNull("Expected Glance showcase card: " + card, decor.findViewWithTag("hub-card-" + card));
                }
                View light = decor.findViewWithTag("hub-theme-light");
                assertNotNull(light);
                light.performClick();
            });
            gallery.recreate();
            gallery.onActivity(activity -> {
                View light = activity.getWindow().getDecorView().findViewWithTag("hub-theme-light");
                assertNotNull(light);
                assertTrue("Selected theme survives recreation", light.isSelected());
            });
            harness.capture("ecosystem-native-gallery");
        }
    }

    @Test public void galleryShowsFeaturedWidgetsBeforePreviewControls() throws Exception {
        harness.publish("en");
        try(ActivityScenario<WidgetGalleryActivity> gallery=ActivityScenario.launch(WidgetGalleryActivity.class)) {
            gallery.onActivity(activity -> {
                View decor = activity.getWindow().getDecorView();
                assertNotNull(decor.findViewWithTag("hub-cat-all"));
                assertNotNull(decor.findViewWithTag("hub-cat-prayers"));
                assertNotNull(decor.findViewWithTag("hub-text-standard"));
                assertNotNull(decor.findViewWithTag("hub-text-large"));
                assertNotNull(decor.findViewWithTag("hub-text-xlarge"));
                for (String theme : new String[]{"app", "midnight", "light", "dark", "emerald", "ivory", "graphite", "amoled", "material"}) {
                    assertNotNull("Top 9-theme swatch present: " + theme, decor.findViewWithTag("hub-theme-" + theme));
                }
                assertNull(WidgetIntegrationTest.exactText(decor, activity.getString(R.string.widget_ayah)));
                decor.findViewWithTag("hub-cat-quran").performClick();
            });
            gallery.onActivity(activity -> {
                View decor = activity.getWindow().getDecorView();
                assertNotNull(decor.findViewWithTag("hub-card-quran"));
                assertNull(decor.findViewWithTag("hub-card-prayer"));
            });
        }
    }

    @Test public void ayahProviderRemainsAvailableToPlacedWidgetsButIsRetiredFromPicker() throws Exception {
        android.appwidget.AppWidgetManager manager = android.appwidget.AppWidgetManager.getInstance(harness.context);
        android.content.ComponentName name = new android.content.ComponentName(harness.context, AyahWidget.class);
        android.appwidget.AppWidgetProviderInfo info = null;
        for (android.appwidget.AppWidgetProviderInfo candidate : manager.getInstalledProviders()) {
            if (name.equals(candidate.provider)) { info = candidate; break; }
        }
        assertNotNull("Existing Ayah provider identity must remain installed", info);
        assertTrue("Launcher may hide retired Ayah from new picker choices",
                (info.widgetFeatures & android.appwidget.AppWidgetProviderInfo.WIDGET_FEATURE_HIDE_FROM_PICKER) != 0);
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

    @Test public void suppliedArtworkStaysSeparateFromNativeContentAcrossThemes() throws Exception {
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            for(String theme:new String[]{"midnight","light","dark"})for(int family:new int[]{2,9,10}) {
                try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(family,theme,300,240))) {
                    String name="ecosystem-artwork-"+language+"-"+theme+"-"+family;
                    harness.capture(name);
                    host.onActivity(activity -> {
                        View art=activity.widget.findViewById(R.id.widget_artwork);
                        assertEquals(View.VISIBLE,art.getVisibility());
                        assertEquals(View.IMPORTANT_FOR_ACCESSIBILITY_NO,art.getImportantForAccessibility());
                        View action=activity.widget.findViewById(R.id.widget_action);
                        assertEquals("Owner-approved primary target height",WidgetActivityLayout.dp(activity,36),action.getHeight());
                        assertTrue(action.getWidth()>WidgetActivityLayout.dp(activity,260));
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                        harness.captureSurface(activity,name+"-surface");
                        activity.getSharedPreferences("azkar_widget_instances",0).edit().putString("artwork-"+activity.widgetId,"hide").commit();
                        activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                    });
                    harness.capture(name.replace("artwork","minimal"));
                    host.onActivity(activity -> {
                        assertEquals(View.GONE,activity.widget.findViewById(R.id.widget_artwork).getVisibility());
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                        harness.captureSurface(activity,name.replace("artwork","minimal")+"-surface");
                    });
                }
            }
        }
    }

    @Test public void pinChoicesValidateProviderAndPreserveLaterConfiguration() throws Exception {
        harness.publish("en");
        try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(9,"midnight",300,240))) {
            host.onActivity(activity -> {
                android.content.SharedPreferences prefs=activity.getSharedPreferences("azkar_widget_instances",0);
                android.content.Intent pinned=new android.content.Intent().setAction(WidgetProvider.PINNED)
                        .putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID,activity.widgetId)
                        .putExtra("theme","light").putExtra("artwork","hide");
                new QuranWidget().onReceive(activity,pinned);
                assertFalse(prefs.contains("pin-configured-"+activity.widgetId));
                new DailyCompanionWidget().onReceive(activity,pinned);
                assertEquals("hide",prefs.getString("artwork-"+activity.widgetId,""));
                assertEquals("light",prefs.getString("theme-"+activity.widgetId,""));
                prefs.edit().putString("artwork-"+activity.widgetId,"show").commit();
                new DailyCompanionWidget().onReceive(activity,pinned);
                assertEquals("show",prefs.getString("artwork-"+activity.widgetId,""));
            });
        }
        try(ActivityScenario<WidgetGalleryActivity> gallery=ActivityScenario.launch(WidgetGalleryActivity.class)) {
            gallery.onActivity(activity -> {
                View choice=activity.getWindow().getDecorView().findViewWithTag("hub-text-large");
                assertNotNull(choice);
                choice.performClick();
            });
            gallery.recreate();
            gallery.onActivity(activity -> {
                View choice=activity.getWindow().getDecorView().findViewWithTag("hub-text-large");
                assertNotNull(choice);
                assertTrue("Gallery text size choice survives recreation",choice.isSelected());
                assertNotNull(androidx.core.view.ViewCompat.getStateDescription(choice));
            });
            harness.capture("ecosystem-gallery-large");
        }
    }

    @Test public void refinedConfigurationHasVisibleSelectedValuesAndFixedActions() throws Exception {
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            for(String theme:new String[]{"midnight","light","dark"}) {
                try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(9,theme,300,360))) {
                    final android.content.Intent[] settings={null};
                    host.onActivity(activity -> settings[0]=new android.content.Intent(activity,WidgetConfigurationActivity.class).putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID,activity.widgetId));
                    try(ActivityScenario<WidgetConfigurationActivity> menu=ActivityScenario.launch(settings[0])) {
                        harness.capture("ecosystem-settings-"+language+"-"+theme);
                        menu.onActivity(activity -> {
                            View decor=activity.getWindow().getDecorView();
                            assertTrue(WidgetIntegrationTest.settingOption(decor,"theme",theme).isSelected());
                            decor.findViewWithTag("widget-tab-details").performClick();
                            assertTrue(WidgetIntegrationTest.settingOption(decor,"companion-mode","smart").isSelected());
                            View actions=decor.findViewWithTag("widget-settings-actions");
                            assertEquals(View.VISIBLE,actions.getVisibility());
                            assertTrue(actions.getHeight()>=WidgetActivityLayout.dp(activity,48));
                        });
                    }
                }
            }
        }
    }

    @Test public void compactQuranKeepsContinuationAndCompanionHonorsQuietProgress() throws Exception {
        for(float scale:new float[]{1f,2f})try {
            harness.shell("settings put system font_scale "+scale);
            for(String language:new String[]{"ar","en"}) {
                harness.publish(language);
                try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(2,"midnight",180,180))) {
                    harness.capture("ecosystem-quran-compact-"+language+"-"+scale);
                    host.onActivity(activity -> {
                        View action=activity.widget.findViewById(R.id.widget_action);
                        assertEquals(View.VISIBLE,action.getVisibility());
                        assertEquals("Owner-approved Quran target height",WidgetActivityLayout.dp(activity,36),action.getHeight());
                        WidgetIntegrationTest.assertGeometry(activity.widget);
                    });
                }
            }
        } finally { harness.shell("settings put system font_scale 1.0"); }
        harness.publish("ar");
        try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(9,"midnight",300,240))) {
            host.onActivity(activity -> {
                assertEquals(View.VISIBLE,activity.widget.findViewById(R.id.widget_progress).getVisibility());
                assertEquals(10000,((android.widget.ImageView)activity.widget.findViewById(R.id.widget_progress_fill)).getDrawable().getLevel());
                try {
                    JSONObject plan=WidgetPlanStore.read(activity).put("showProgress",false);
                    assertTrue(WidgetPlanStore.publish(activity,plan));
                    activity.rerender(plan.optLong("updatedAt"));
                    assertEquals(View.GONE,activity.widget.findViewById(R.id.widget_progress).getVisibility());
                    WidgetIntegrationTest.assertGeometry(activity.widget);
                } catch(Exception error) {throw new AssertionError(error);}
            });
        }
    }

    @Test public void xlargeFontScaleGrowsVisiblyAndRoutinesSurfaceProgressBars() throws Exception {
        harness.publish("ar");
        final float[] standardBody = {0f};
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(7, "midnight", 300, 280))) {
            host.onActivity(activity -> {
                standardBody[0] = ((android.widget.TextView) activity.widget.findViewById(R.id.widget_body)).getTextSize();
                activity.getSharedPreferences("azkar_widget_instances", 0).edit().putString("font-size-" + activity.widgetId, "xlarge").commit();
                activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
            });
            host.onActivity(activity -> {
                float xlargeBody = ((android.widget.TextView) activity.widget.findViewById(R.id.widget_body)).getTextSize();
                assertTrue("Extra large font (" + xlargeBody + ") must visibly exceed standard (" + standardBody[0] + ")",
                        xlargeBody >= standardBody[0] * 1.35f);
                WidgetIntegrationTest.assertGeometry(activity.widget);
            });
        }
        try (ActivityScenario<WidgetEvidenceActivity> host = ActivityScenario.launch(harness.review(1, "midnight", 340, 240))) {
            host.onActivity(activity -> {
                assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.routine_count_0).getVisibility());
                assertEquals(View.VISIBLE, activity.widget.findViewById(R.id.routine_progress_0).getVisibility());
                WidgetIntegrationTest.assertGeometry(activity.widget);
            });
        }
    }
}
