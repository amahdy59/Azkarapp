/* global Response, URL */
const ROOT = "/v1/mushaf-tajweed";
export const POINTER_KEY = "quran-v4/current.json";
export function validatePointer(value) {
  if (
    value?.schema !== 1 ||
    typeof value.unavailable !== "boolean" ||
    !Number.isFinite(Date.parse(value.checkedAt)) ||
    !/^[a-f0-9]{64}$/.test(value.generation) ||
    !Array.isArray(value.pages) ||
    (value.unavailable ? value.pages.length !== 0 : value.pages.length !== 604)
  )
    throw Error("QF_POINTER_INVALID");
  for (const [index, page] of value.pages.entries()) {
    if (
      page.page !== index + 1 ||
      !/^[a-f0-9]{64}$/.test(page.sha256) ||
      !Number.isInteger(page.bytes) ||
      page.bytes < 1 ||
      page.bytes > 500000
    )
      throw Error("QF_POINTER_INVALID");
  }
  return value;
}
/** App-serving adapter only: no source snapshots, checkpoints, font exports or writes. */
export async function quranContentResponse(request, bucket, corsHeaders = {}) {
  const url = new URL(request.url);
  if (url.pathname !== ROOT && !url.pathname.startsWith(`${ROOT}/`)) return null;
  const json = (value, status = 200) =>
    Response.json(value, {
      status,
      headers: {
        ...corsHeaders,
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
    });
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const suffix = url.pathname.slice(ROOT.length);
  if (suffix && !/^\/(?:[1-9]|[1-9]\d|[1-5]\d\d|60[0-4])$/.test(suffix)) return json({ error: "not_found" }, 404);
  if (!bucket) return json({ error: "not_configured" }, 503);
  const object = await bucket.get(POINTER_KEY);
  if (!object || object.size > 150000) return json({ error: "unavailable" }, 503);
  const pointer = validatePointer(await object.json());
  if (!suffix) return json(pointer);
  if (pointer.unavailable) return json({ error: "withdrawn", checkedAt: pointer.checkedAt }, 410);
  const page = Number(suffix.slice(1)),
    expected = pointer.pages[page - 1];
  if (url.searchParams.get("generation") !== pointer.generation) return json({ error: "edition_changed" }, 409);
  const data = await bucket.get(`quran-v4/pages/${pointer.generation}/${page}.json`);
  if (!data || data.size !== expected.bytes) return json({ error: "unavailable" }, 503);
  return new Response(data.body, {
    headers: {
      ...corsHeaders,
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      etag: `"${expected.sha256}"`,
    },
  });
}
