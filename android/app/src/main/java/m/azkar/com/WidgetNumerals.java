package m.azkar.com;

/** Numeral ownership is the widget language, never the device or a saved override. */
final class WidgetNumerals {
    private WidgetNumerals() {}
    static String text(String value, String language) {
        StringBuilder result=new StringBuilder(value.length());
        for(int i=0;i<value.length();i++) {
            char character=value.charAt(i);
            int digit=Character.digit(character,10);
            result.append(digit<0?character:(char)(("ar".equals(language)?'٠':'0')+digit));
        }
        return result.toString();
    }
    static String remaining(android.content.Context context,long at,long now,String language) {
        long minutes=Math.max(0,(at-now+59999L)/60000L);
        if(minutes>=60) {
            long hours=minutes/60, rest=minutes%60;
            if(rest==0) return context.getString(R.string.widget_remaining_hours,text(Long.toString(hours),language));
            return context.getString(R.string.widget_remaining_hours_minutes,
                    text(Long.toString(hours),language),text(Long.toString(rest),language));
        }
        return context.getString(R.string.widget_remaining_minutes,text(Long.toString(minutes),language));
    }
    static org.json.JSONObject plan(org.json.JSONObject source) {
        try {
            org.json.JSONObject copy=new org.json.JSONObject(source.toString());
            normalize(copy,copy.optString("language","ar"));
            return copy;
        } catch(org.json.JSONException invalid) {return source;}
    }
    private static void normalize(Object value,String language)throws org.json.JSONException {
        if(value instanceof org.json.JSONArray) {
            org.json.JSONArray items=(org.json.JSONArray)value;
            for(int i=0;i<items.length();i++)normalize(items.get(i),language);
        } else if(value instanceof org.json.JSONObject) {
            org.json.JSONObject object=(org.json.JSONObject)value;
            java.util.Iterator<String> keys=object.keys();
            while(keys.hasNext()) {
                String key=keys.next();Object item=object.get(key);
                if(item instanceof String && java.util.Arrays.asList("label","time","date","hijriDate","location","count","target","title","page","juz").contains(key))
                    object.put(key,text((String)item,language));
                else normalize(item,language);
            }
        }
    }
}
