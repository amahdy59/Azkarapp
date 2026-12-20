package m.azkar.com.widget.domain

import org.json.JSONObject

data class WirdSummary(val complete: Int, val next: AdhkarTile?)

object WirdPolicy {
    fun summary(tiles: List<AdhkarTile>): WirdSummary {
        val open = tiles.filter { !it.complete }
        val next = open.firstOrNull { it.kind == AdhkarKind.QURAN && (it.progress?.done ?: 0) > 0 }
            ?: open.firstOrNull { (it.progress?.done ?: 0) > 0 } ?: open.firstOrNull()
        return WirdSummary(tiles.count { it.complete }, next)
    }

    fun quran(plan: JSONObject, now: Long, sameZone: Boolean): QuranWird? = try {
        require(plan.getInt("version") == 2 && plan.getLong("updatedAt") in 1..(now + 300_000L))
        val item = plan.getJSONObject("quran")
        val route = item.getString("route")
        val progress = item.getJSONObject("progress")
        val done = progress.getInt("done")
        val total = progress.getInt("total")
        val active = sameZone && now < item.getLong("validUntil") && plan.optBoolean("showProgress")
        validatedQuran(item.optString("title"), item.optString("page"), route, done, total, active)
    } catch (_: Exception) { null }

    fun validatedQuran(title: String, page: String, route: String, done: Int, total: Int,
        active: Boolean): QuranWird? {
        if (!route.matches(Regex("#/quran/([1-9]|[1-9][0-9]|[1-5][0-9]{2}|60[0-4])")) ||
            total !in 1..10000 || done !in 0..total) return null
        return QuranWird(title.take(80), page.take(40), route,
            if (active) done else null, if (active) total else null)
    }
}

data class QuranWird(val title: String, val page: String, val route: String,
    val done: Int?, val total: Int?) {
    val remaining: Int? get() = if (done != null && total != null) (total - done).coerceAtLeast(0) else null
    val fraction: Float get() = if (done != null && total != null && total > 0) done.toFloat() / total else 0f
}
