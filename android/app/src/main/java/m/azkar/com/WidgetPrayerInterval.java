package m.azkar.com;

/** Elapsed portion of the dated previous-to-next prayer interval, not attendance. */
final class WidgetPrayerInterval {
    private WidgetPrayerInterval() {}
    static int level(long previous,long next,long now) {
        if(previous<=0 || next<=previous)return -1;
        return (int)Math.min(10000L,Math.max(0L,10000L*(now-previous)/(next-previous)));
    }
}
