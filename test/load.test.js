import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "../lib/screen.js";

process.env.BLIX_QUIET = "1";
const fixture = name => JSON.parse(readFileSync(new URL("./fixtures/" + name + ".json", import.meta.url)));
const boostsUrl = "https://api.dexscreener.com/token-boosts/top/v1";

test("a full page continues, a short page stops, and token metadata joins by id", async t => {
  const urls = [];
  const base = "https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?include=base_token&page=";
  t.mock.method(globalThis, "fetch", async url => {
    urls.push(url);
    if (url === base + "1") return Response.json({
      data: Array.from({ length: 20 }, (_, i) => ({ attributes: { address: "pool" + i } })),
    });
    return Response.json(fixture("page"));
  });
  const rows = await load("trending", 3);
  assert.deepEqual(urls, [base + "1", base + "2"]);
  assert.equal(rows.length, 21);
  assert.deepEqual([rows[20].pool, rows[20].mint, rows[20].symbol], ["last", "BetaMint", "BETA"]);
});

test("boosted requests at most 30 distinct Solana mints", async t => {
  const urls = [];
  const ids = Array.from({ length: 32 }, (_, i) => "mint" + i);
  t.mock.method(globalThis, "fetch", async url => {
    urls.push(url);
    return Response.json(url === boostsUrl
      ? [...fixture("boosts"), ...ids.map(tokenAddress => ({ chainId: "solana", tokenAddress }))]
      : [{ baseToken: { address: "mint0" }, pairAddress: "pair" }]);
  });
  const rows = await load("boosted");
  assert.deepEqual(urls, [boostsUrl, "https://api.dexscreener.com/tokens/v1/solana/" + ids.slice(0, 30).join(",")]);
  assert.equal(rows[0].pool, "pair");
});

test("empty boosts skip the pairs request", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([]));
  assert.deepEqual(await load("boosted"), []);
  assert.equal(fetch.mock.callCount(), 1);
});

test("invalid sources fail before fetching", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([]));
  await assert.rejects(load("unknown"), /Unknown source/);
  assert.equal(fetch.mock.callCount(), 0);
});
