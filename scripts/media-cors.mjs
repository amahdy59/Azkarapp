/** Preserve the live policy and grant the existing Android rule its Range header. */
export function allowAndroidRange(policy) {
  const result = globalThis.structuredClone(policy);
  if (!Array.isArray(result.rules)) throw new Error("Invalid R2 CORS policy");
  const android = result.rules.filter((rule) => rule.allowed?.origins?.includes("https://localhost"));
  if (!android.length) throw new Error("Existing Android origin rule is required");
  for (const rule of android) {
    if (!rule.allowed.methods.includes("GET") || !rule.allowed.methods.includes("HEAD"))
      throw new Error("Unexpected Android methods");
    const headers = rule.allowed.headers ?? [];
    if (!headers.some((header) => header.toLowerCase() === "range" || header === "*"))
      rule.allowed.headers = [...headers, "Range"];
  }
  return result;
}
