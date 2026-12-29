import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as api from "../index.js";

test("programmatic entrypoint exports public API", () => {
  assert.ok("fromGecko" in api, "missing export fromGecko");
  assert.ok("fromDexScreener" in api, "missing export fromDexScreener");
  assert.ok("load" in api, "missing export load");
  assert.ok("parseDuration" in api, "missing export parseDuration");
  assert.ok("parseAmount" in api, "missing export parseAmount");
  assert.ok("SORT_KEYS" in api, "missing export SORT_KEYS");
  assert.ok("screen" in api, "missing export screen");
  assert.ok("filterRows" in api, "missing export filterRows");
});
