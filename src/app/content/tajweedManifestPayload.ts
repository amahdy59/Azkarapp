export type TajweedManifestPayload = {
  schema: number;
  unavailable: boolean;
  checkedAt: string;
  generation: string;
  pages: { page: number; sha256: string; bytes: number }[];
};
/** Ordered and minimized; both the server signer and browser verifier use this. */
export function tajweedManifestPayload(value: TajweedManifestPayload) {
  return JSON.stringify({
    schema: value.schema,
    unavailable: value.unavailable,
    checkedAt: value.checkedAt,
    generation: value.generation,
    pages: value.pages.map((page) => ({ page: page.page, sha256: page.sha256, bytes: page.bytes })),
  });
}
