import type { AudioVariant } from "./audioTypes";

/** Download services own manifest checks; platform stores own durable bytes. */
export interface AudioStore {
  match(url: string): Promise<Response | undefined>;
  put(url: string, response: Response, signal?: AbortSignal): Promise<void>;
  delete(url: string): Promise<boolean>;
  verified?(url: string, variant: AudioVariant): Promise<boolean>;
  clear?(): Promise<void>;
  streaming?: boolean;
}
