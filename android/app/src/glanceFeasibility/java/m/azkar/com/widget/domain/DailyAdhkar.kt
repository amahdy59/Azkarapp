package m.azkar.com.widget.domain

enum class AdhkarKind(val id: String, val path: String) {
    MORNING("morning", "morning"), EVENING("evening", "evening"), SLEEP("before_sleep", "before-sleep"),
    QURAN("quran", "quran");
    val categoryRoute get() = if (this == QURAN) "#/quran/1" else "#/azkar/$path"
}

data class AdhkarProgress(val done: Int, val total: Int)
data class AdhkarRecord(val kind: AdhkarKind, val route: String, val validUntil: Long,
    val complete: Boolean, val progress: AdhkarProgress?)
data class AdhkarTile(val kind: AdhkarKind, val route: String, val complete: Boolean, val progress: AdhkarProgress?)

/** Expired progress never becomes a new day's progress. Category links remain available. */
object DailyAdhkar {
    fun tiles(records: List<AdhkarRecord>, now: Long, showProgress: Boolean, sameZone: Boolean): List<AdhkarTile>? {
        if (records.map { it.kind }.toSet() != AdhkarKind.entries.toSet() || records.size != AdhkarKind.entries.size) return null
        return AdhkarKind.entries.map { kind ->
            val record = records.first { it.kind == kind }
            val routeValid = if (kind == AdhkarKind.QURAN)
                record.route.matches(Regex("#/quran/([1-9]|[1-9][0-9]|[1-5][0-9]{2}|60[0-4])"))
            else Regex("#/azkar/${kind.path}/[1-9][0-9]{0,2}\\?mode=(core|complete)").matches(record.route)
            val active = now < record.validUntil && sameZone && routeValid
            val progress = record.progress?.takeIf { it.total in 1..10000 && it.done in 0..it.total }
            AdhkarTile(kind, if (active) record.route else kind.categoryRoute,
                active && showProgress && record.complete, if (active && showProgress) progress else null)
        }
    }
}
