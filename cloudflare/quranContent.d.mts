export interface QuranContentObject {
  size: number;
  body?: ReadableStream<Uint8Array>;
  json(): Promise<unknown>;
}
export interface QuranContentBucket {
  get(key: string): Promise<QuranContentObject | null>;
}
export interface QuranContentPointer {
  schema: 1;
  unavailable: boolean;
  checkedAt: string;
  generation: string;
  pages: { page: number; sha256: string; bytes: number }[];
  keyId?: string;
  signature?: string;
}
export const POINTER_KEY: string;
export function validatePointer(value: unknown): QuranContentPointer;
export function quranContentResponse(
  request: Request,
  bucket: QuranContentBucket | undefined,
  corsHeaders?: Record<string, string>,
): Promise<Response | null>;
