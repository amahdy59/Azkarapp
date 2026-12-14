import { expect, it } from "vitest";
import { allowAndroidRange } from "./media-cors.mjs";
const policy = {
  rules: [
    {
      id: "web",
      allowed: { origins: ["https://wa-zaker.com"], methods: ["GET", "HEAD"], headers: ["Range"] },
      exposeHeaders: ["ETag"],
    },
    {
      id: "android",
      allowed: { origins: ["https://localhost"], methods: ["GET", "HEAD"] },
      exposeHeaders: ["Content-Range"],
      maxAgeSeconds: 3600,
    },
  ],
};
it("preserves origins, methods and all other policy fields while adding Range", () => {
  const result = allowAndroidRange(policy);
  expect(result.rules[0]).toEqual(policy.rules[0]);
  expect(result.rules[1]).toEqual({ ...policy.rules[1], allowed: { ...policy.rules[1].allowed, headers: ["Range"] } });
  expect(policy.rules[1].allowed.headers).toBeUndefined();
  expect(allowAndroidRange(result)).toEqual(result);
});
it("does not replace existing allowed headers", () => {
  const input = globalThis.structuredClone(policy);
  input.rules[1].allowed.headers = ["Existing-Header"];
  expect(allowAndroidRange(input).rules[1].allowed.headers).toEqual(["Existing-Header", "Range"]);
});
it("rejects an absent Android rule instead of creating broader access", () => {
  expect(() => allowAndroidRange({ rules: [policy.rules[0]] })).toThrow("Existing Android");
});
