import test from "node:test";
import assert from "node:assert/strict";
import { mode } from "./mode.js";
test("Vercel demo is isolated from partial and live configuration", () => {
  const empty = { VERCEL: "1" };
  assert.equal(mode(empty, true), "demo");
  assert.equal(mode({ ...empty, DEMO: "0" }, true), "setup");
  assert.equal(mode({ ...empty, GOOGLE_ID: "id" }, true), "setup");
  assert.equal(mode({ ...empty, DEMO: "1" }, true), "demo");
  assert.equal(
    mode(
      {
        ...empty,
        DATABASE_URL: "db",
        GOOGLE_ID: "id",
        GOOGLE_SECRET: "secret",
        ORIGIN: "https://example.org",
        COOKIE_SECRET: "a".repeat(32),
      },
      true,
    ),
    "live",
  );
  assert.equal(mode({}, true), "setup");
});
