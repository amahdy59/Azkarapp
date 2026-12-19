package m.azkar.com;

import static org.junit.Assert.*;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class WidgetConsistencyIntegrationTest {
    private final WidgetIntegrationTest harness=new WidgetIntegrationTest();
    @Before public void prepare()throws Exception{harness.prepare();}

    @Test public void everyFamilyUsesLanguageNumeralsAndFortyDpButtonsAcrossThemes()throws Exception {
        java.util.Locale old=java.util.Locale.getDefault();
        try {
            for(String language:new String[]{"ar","en"}) {
                java.util.Locale.setDefault(java.util.Locale.forLanguageTag(language.equals("ar")?"en":"ar"));
                harness.publish(language);
                for(String theme:new String[]{"midnight","light","dark"})for(int family=0;family<WidgetProvider.PROVIDERS.length;family++) {
                    int height=family==6?340:family==1?300:300;
                    try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(family,theme,340,height))) {
                        String name="consistency-"+language+"-"+theme+"-"+family;
                        harness.capture(name);
                        host.onActivity(activity->{
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertControls(activity.widget,activity,language);
                            harness.captureSurface(activity,name+"-surface");
                        });
                    }
                }
            }
        } finally {java.util.Locale.setDefault(old);}
    }

    @Test public void enlargedControlsAndSettingsRetainTheFortyDpCapAndSelectedValues()throws Exception {
        try {
            harness.shell("settings put system font_scale 2.0");
            for(String language:new String[]{"ar","en"}) {
                harness.publish(language);
                for(int family:new int[]{2,3,4,7,8,9,10})try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(family,"midnight",180,240))) {
                    harness.capture("consistency-large-"+language+"-"+family);
                    host.onActivity(activity->{WidgetIntegrationTest.assertGeometry(activity.widget);assertControls(activity.widget,activity,language);});
                }
                try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(6,"midnight",340,340))) {
                    final android.content.Intent[] intent={null};
                    host.onActivity(activity->intent[0]=new android.content.Intent(activity,WidgetConfigurationActivity.class).putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID,activity.widgetId));
                    try(ActivityScenario<WidgetConfigurationActivity> menu=ActivityScenario.launch(intent[0])) {
                        harness.capture("consistency-settings-large-"+language);
                        menu.onActivity(activity->{
                            View decor=activity.getWindow().getDecorView();
                            assertControls(decor,activity,language);
                            assertNull(decor.findViewWithTag("numerals"));
                            View actions=decor.findViewWithTag("widget-settings-actions");
                            android.graphics.Rect visible=new android.graphics.Rect();
                            assertTrue(actions.getGlobalVisibleRect(visible));
                            assertEquals(actions.getHeight(),visible.height());
                        });
                    }
                }
            }
        } finally {harness.shell("settings put system font_scale 1.0");}
    }

    @Test public void localizedMinuteCountdownIgnoresDeviceLocaleAndSavedNumeralOverrides()throws Exception {
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            String original=WidgetPlanStore.read(harness.context).toString();
            assertEquals(language.equals("ar")?"١ س ١٧ د":"1h 17m",WidgetNumerals.remaining(WidgetAppearance.localized(harness.context,language),77000L*60L,1L,language));
            assertEquals(language.equals("ar")?"٤٥ دقيقة":"45 min",WidgetNumerals.remaining(WidgetAppearance.localized(harness.context,language),45000L*60L,1L,language));
            try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(6,"midnight",340,240))) {
                host.onActivity(activity->{
                    activity.getSharedPreferences("azkar_widget_instances",0).edit().putString("numerals-"+activity.widgetId,language.equals("ar")?"latin":"arabic").commit();
                    activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                });
                harness.capture("numeral-override-"+language);
                host.onActivity(activity->assertControls(activity.widget,activity,language));
            }
            assertEquals("Presentation never rewrites the projection",original,WidgetPlanStore.read(harness.context).toString());
        }
    }

    @Test public void prayerHeaderIsOneRowWithoutSeparatorsAndApproachBarFills()throws Exception {
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            org.json.JSONObject plan=WidgetPlanStore.read(harness.context);
            long previous=plan.getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(0).getLong("at");
            long next=plan.getJSONArray("prayerDays").getJSONObject(0).getJSONArray("prayers").getJSONObject(1).getLong("at");
            try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(6,"midnight",340,240))) {
                final int[] levels={0,0};
                for(int i=0;i<2;i++) {
                    final int index=i;final long start=Math.max(previous,plan.optLong("updatedAt"));final long at=start+(next-start)*(i+1)/3;
                    host.onActivity(activity->{
                        activity.rerender(at);
                    });
                    harness.capture("consistency-progress-"+language+"-"+index);
                    host.onActivity(activity->{
                        View location=activity.widget.findViewById(R.id.prayer_location),date=activity.widget.findViewById(R.id.prayer_date);
                        View locationIcon=activity.widget.findViewById(R.id.prayer_location_icon),dateIcon=activity.widget.findViewById(R.id.prayer_date_icon);
                        assertEquals(View.VISIBLE,locationIcon.getVisibility());
                        assertEquals(View.VISIBLE,dateIcon.getVisibility());
                        int[] l=new int[2],d=new int[2];location.getLocationOnScreen(l);date.getLocationOnScreen(d);
                        assertTrue("Location occupies physical left header end",l[0]<d[0]);
                        assertEquals("Metadata shares one horizontal row",l[1]+location.getHeight()/2,d[1]+date.getHeight()/2,1);
                        assertEquals(0,activity.getResources().getIdentifier("prayer_divider_0","id",activity.getPackageName()));
                        View bar=activity.widget.findViewById(R.id.widget_progress);assertEquals(View.VISIBLE,bar.getVisibility());
                        levels[index]=((android.widget.ImageView)activity.widget.findViewById(R.id.widget_progress_fill)).getDrawable().getLevel();
                        assertTrue(((TextView)activity.widget.findViewById(R.id.prayer_next_time)).getTypeface().isBold());
                        assertEquals(View.VISIBLE,activity.widget.findViewById(R.id.prayer_next_icon).getVisibility());
                        WidgetIntegrationTest.assertGeometry(activity.widget);assertControls(activity.widget,activity,language);
                    });
                }
                host.onActivity(activity -> {});
                assertTrue("Approach progress must advance: "+levels[0]+" -> "+levels[1],levels[1]>levels[0]);
            }
        }
    }

    @Test public void nextPrayerHeadlineFollowsLanguageStartEdge()throws Exception {
        int[][] sizes={{180,100},{180,180},{260,220},{340,240},{340,340}};
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            for(int[] size:sizes) {
                boolean hasVariants=size[0]>=260 && size[1]>=200 && size[1]<280;
                String[] variants=hasVariants?new String[]{"hide","show"}:new String[]{"default"};
                try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(6,"midnight",size[0],size[1]))) {
                    for(String variant:variants) {
                        if(hasVariants)host.onActivity(activity->{
                            activity.getSharedPreferences("azkar_widget_instances",0).edit().putString("artwork-"+activity.widgetId,variant).commit();
                            activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                        });
                        String suffix=variant.equals("show")?"-artwork":"";
                        harness.capture("consistency-align-"+language+"-"+size[0]+"x"+size[1]+suffix);
                        host.onActivity(activity->{
                            WidgetIntegrationTest.assertGeometry(activity.widget);
                            assertControls(activity.widget,activity,language);
                            if(hasVariants) {
                                View art=activity.widget.findViewById(R.id.prayer_artwork);
                                assertEquals(variant.equals("show")?View.VISIBLE:View.GONE,art.getVisibility());
                                if(variant.equals("show"))assertTrue("Artwork has laid-out bounds after toggle",art.getWidth()>0 && art.getHeight()>0);
                            }
                            View content=activity.widget.findViewById(R.id.widget_content);
                            android.graphics.Rect inner=screenRect(content);
                            inner.left+=content.getPaddingLeft();inner.right-=content.getPaddingRight();
                            int tolerance=WidgetActivityLayout.dp(activity,4);
                            View icon=activity.widget.findViewById(R.id.prayer_next_icon);
                            View label=activity.widget.findViewById(R.id.prayer_next_label);
                            View time=activity.widget.findViewById(R.id.prayer_next_time);
                            View countdown=activity.widget.findViewById(R.id.prayer_countdown_group);
                            if(icon!=null) {
                                assertNotNull(countdown);assertEquals(View.VISIBLE,countdown.getVisibility());
                                android.graphics.Rect rCountdown=screenRect(countdown);
                                assertEquals(View.VISIBLE,icon.getVisibility());
                                assertEquals(View.VISIBLE,label.getVisibility());
                                assertEquals(View.VISIBLE,time.getVisibility());
                                boolean minimalOverview=hasVariants && variant.equals("hide");
                                android.graphics.Rect rIcon=screenRect(icon),rLabel=screenRect(label),rTime=screenRect(time);
                                View expandedHero=activity.widget.findViewById(R.id.prayer_expanded_hero);
                                if(expandedHero!=null) {
                                    android.graphics.Rect hero=screenRect(expandedHero);
                                    assertTrue("Expanded countdown stays inside the hero",hero.contains(rCountdown));
                                    if(language.equals("ar")) {
                                        assertTrue("Arabic countdown precedes the headline",rCountdown.right<=Math.min(rIcon.left,Math.min(rLabel.left,rTime.left)));
                                    } else {
                                        assertTrue("English countdown follows the headline",rCountdown.left>=Math.max(rIcon.right,Math.max(rLabel.right,rTime.right)));
                                    }
                                } else if(minimalOverview) {
                                    int heroLeft=Math.min(rIcon.left,Math.min(rLabel.left,rTime.left));
                                    int heroRight=Math.max(rIcon.right,Math.max(rLabel.right,rTime.right));
                                    if(language.equals("ar")) {
                                        assertTrue("Arabic minimal headline starts at the right edge",Math.abs(inner.right-heroRight)<=tolerance);
                                        assertTrue("Arabic minimal countdown opposes the headline",rCountdown.right<=heroLeft);
                                    } else {
                                        assertTrue("English minimal headline starts at the left edge",Math.abs(heroLeft-inner.left)<=tolerance);
                                        assertTrue("English minimal countdown opposes the headline",rCountdown.left>=heroRight);
                                    }
                                } else if(language.equals("ar")) {
                                    int maxRight=Math.max(rIcon.right,Math.max(rLabel.right,rTime.right));
                                    assertTrue("Arabic headline aligns to right inner edge ("+size[0]+"x"+size[1]+"): "+maxRight+" vs "+inner.right,Math.abs(inner.right-maxRight)<=tolerance);
                                    assertTrue("Arabic countdown aligns to right inner edge ("+size[0]+"x"+size[1]+"): "+rCountdown.right+" vs "+inner.right,Math.abs(inner.right-rCountdown.right)<=tolerance);
                                    if(size[0]==180 && size[1]==180 && ((TextView)time).getLayout()!=null) {
                                        TextView tv=(TextView)time;
                                        int lineRight=rTime.left+tv.getCompoundPaddingLeft()+Math.round(tv.getLayout().getLineRight(0));
                                        assertTrue("Arabic focus time aligns to right inner edge: "+lineRight+" vs "+inner.right,Math.abs(inner.right-lineRight)<=tolerance);
                                    }
                                } else {
                                    int minLeft=Math.min(rIcon.left,Math.min(rLabel.left,rTime.left));
                                    assertTrue("English headline aligns to left inner edge ("+size[0]+"x"+size[1]+"): "+minLeft+" vs "+inner.left,Math.abs(minLeft-inner.left)<=tolerance);
                                    assertTrue("English countdown aligns to left inner edge ("+size[0]+"x"+size[1]+"): "+rCountdown.left+" vs "+inner.left,Math.abs(rCountdown.left-inner.left)<=tolerance);
                                    if(size[0]==180 && size[1]==180 && ((TextView)time).getLayout()!=null) {
                                        TextView tv=(TextView)time;
                                        int lineLeft=rTime.left+tv.getCompoundPaddingLeft()+Math.round(tv.getLayout().getLineLeft(0));
                                        assertTrue("English focus time aligns to left inner edge: "+lineLeft+" vs "+inner.left,Math.abs(lineLeft-inner.left)<=tolerance);
                                    }
                                }
                            } else {
                                assertNotNull(countdown);
                                assertEquals("Expanded hero keeps countdown pill beside next prayer", View.VISIBLE, countdown.getVisibility());
                                View firstRow=activity.widget.findViewById(R.id.timetable_row_0);
                                for(int rowId:new int[]{R.id.timetable_row_1,R.id.timetable_row_2,R.id.timetable_row_3,R.id.timetable_row_4,R.id.timetable_row_5,R.id.timetable_row_6,R.id.timetable_row_7})
                                    assertEquals("Expanded timetable rows share one height",firstRow.getHeight(),activity.widget.findViewById(rowId).getHeight());
                                assertFalse(((TextView)activity.widget.findViewById(R.id.timetable_time_7)).getText().toString().contains("—"));
                            }
                        });
                    }
                }
            }
        }
    }

    @Test public void artworkNeverOverlapsGraphicsOrText()throws Exception {
        boolean sawPrayer340x240=false,sawFamily9=false;
        int[][] cases={{6,260,220},{6,340,240},{2,340,300},{7,340,300},{8,340,300},{9,340,300},{10,340,300}};
        for(String language:new String[]{"ar","en"}) {
            harness.publish(language);
            for(String theme:new String[]{"midnight","light","dark"})for(int[] spec:cases) {
                int family=spec[0],width=spec[1],height=spec[2];
                try(ActivityScenario<WidgetEvidenceActivity> host=ActivityScenario.launch(harness.review(family,theme,width,height))) {
                    final boolean[] seen={false};
                    host.onActivity(activity->{
                        activity.getSharedPreferences("azkar_widget_instances",0).edit().putString("artwork-"+activity.widgetId,"show").commit();
                        activity.rerender(WidgetPlanStore.read(activity).optLong("updatedAt"));
                    });
                    host.onActivity(activity->{
                        View art=activity.widget.findViewById(family==6?R.id.prayer_artwork:R.id.widget_artwork);
                        if(family==6 && width==340 && height==240) {
                            assertNotNull(art);assertEquals(View.VISIBLE,art.getVisibility());seen[0]=true;
                        }
                        if(family==9) {
                            assertNotNull(art);assertEquals(View.VISIBLE,art.getVisibility());seen[0]=true;
                        }
                        if(art!=null && art.getVisibility()==View.VISIBLE) {
                            assertNull("Artwork must have null background",art.getBackground());
                            assertNoArtworkOverlap(activity.widget,art,screenRect(art));
                        }
                    });
                    if(family==6 && width==340 && height==240 && seen[0])sawPrayer340x240=true;
                    if(family==9 && seen[0])sawFamily9=true;
                }
            }
        }
        assertTrue("Prayer 340x240 artwork must be visible",sawPrayer340x240);
        assertTrue("Daily companion family 9 artwork must be visible",sawFamily9);
    }

    private static android.graphics.Rect screenRect(View view) {
        int[] loc=new int[2];view.getLocationOnScreen(loc);
        return new android.graphics.Rect(loc[0],loc[1],loc[0]+view.getWidth(),loc[1]+view.getHeight());
    }

    private static void assertNoArtworkOverlap(View view,View art,android.graphics.Rect artRect) {
        if(view==art || view.getVisibility()!=View.VISIBLE || view.getId()==R.id.widget_exact_image)return;
        if(view instanceof TextView || view instanceof android.widget.Button || view instanceof android.widget.ImageButton || view instanceof android.widget.ImageView) {
            android.graphics.Rect other=screenRect(view);
            assertFalse("Artwork "+artRect+" overlaps view "+view.getClass().getSimpleName()+"("+view.getId()+") "+other,android.graphics.Rect.intersects(artRect,other));
        }
        if(view instanceof ViewGroup)for(int i=0;i<((ViewGroup)view).getChildCount();i++)assertNoArtworkOverlap(((ViewGroup)view).getChildAt(i),art,artRect);
    }

    static void assertControls(View view,android.content.Context context,String language) {
        if(view.getVisibility()!=View.VISIBLE)return;
        if(view instanceof TextView) {
            String text=((TextView)view).getText().toString();
            assertFalse("Wrong numeral script: "+text,text.matches(language.equals("ar")?"(?s).*[0-9۰-۹].*":"(?s).*[٠-٩۰-۹].*"));
        }
        if(view instanceof android.widget.Button || view instanceof android.widget.ImageButton) {
            if(context instanceof WidgetConfigurationActivity) {
                assertTrue("Settings controls retain their compact target height: "+(view instanceof TextView ? ((TextView)view).getText() : view.getClass().getSimpleName()),
                        view.getHeight()>=WidgetActivityLayout.dp(context,36) && view.getHeight()<=WidgetActivityLayout.dp(context,56));
            } else {
                assertEquals("All native widget buttons use owner-approved 36dp height",WidgetActivityLayout.dp(context,36),view.getHeight());
            }
            if(view instanceof TextView)WidgetIntegrationTest.assertGeometry(view);
        }
        if(view instanceof ViewGroup)for(int i=0;i<((ViewGroup)view).getChildCount();i++)assertControls(((ViewGroup)view).getChildAt(i),context,language);
    }
}
