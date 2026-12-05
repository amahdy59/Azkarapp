import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("the prepared edge rule matches the tested static-host security contract", () => {
  const config = JSON.parse(readFileSync("cloudflare/security-headers.ruleset.json", "utf8"));
  expect(config.phase).toBe("http_response_headers_transform");
  expect(config.rules).toHaveLength(1);
  const rule = config.rules[0];
  expect(rule.expression).toBe('http.host in {"wa-zaker.com" "www.wa-zaker.com"}');
  expect(rule.action).toBe("rewrite");
  const headers = Object.fromEntries(
    readFileSync("public/_headers", "utf8")
      .split(/\r?\n\s*\r?\n/)[0]
      .split(/\r?\n/)
      .slice(1)
      .map((line) => {
        const separator = line.indexOf(":");
        return [
          line.slice(0, separator).trim().toLowerCase(),
          { operation: "set", value: line.slice(separator + 1).trim() },
        ];
      }),
  );
  expect(rule.action_parameters.headers).toEqual(headers);
  expect(Object.keys(rule.action_parameters)).toEqual(["headers"]);
});
