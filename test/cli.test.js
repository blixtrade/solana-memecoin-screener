import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const packageJson = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);

function runCli(args) {
  return execFileSync(process.execPath, ["bin/screener.js", ...args], {
    cwd: projectRoot,
    encoding: "utf8",
    env: { ...process.env, BLIX_NO_FOOTER: "1" },
  });
}

test("--version prints the package version without starting live data load", () => {
  const output = runCli(["--version"]);
  assert.equal(output.trim(), packageJson.version);
});

test("--help documents --version", () => {
  const help = runCli(["--help"]);
  assert.match(help, /--version\s+Print the installed version and exit/);
});

test("CLI shows matches before limit and counts scanned pools separately (#3)", () => {
  const init = `globalThis.fetch = async () => {
    const pools = Array.from({ length: 5 }, (_, i) => ({ mint: String(i), liq: 200, vol: i }));
    pools.push({ mint: '4', liq: 20, vol: 100 }, { mint: 'filtered', liq: 10, vol: 99 });
    return new Response(JSON.stringify({ data: pools.map((p, i) => ({
      attributes: { address: 'pool' + i, reserve_in_usd: String(p.liq), volume_usd: { h24: String(p.vol) } },
      relationships: { base_token: { data: { id: 'solana_' + p.mint } } }
    })) }));
  };`;
  const run = (args) => execFileSync(process.execPath, ["--import", `data:text/javascript,${encodeURIComponent(init)}`, "bin/screener.js", "--pages", "1", "--min-liq", "100", "--limit", "2", ...args], { cwd: projectRoot, encoding: "utf8", env: { ...process.env, BLIX_NO_FOOTER: "1" }, timeout: 10000 });
  assert.match(run([]), /5 tokens match \(showing 2\).*7 pools scanned/);
  assert.deepEqual(JSON.parse(run(["--json"])).map(r => r.mint), ["4", "3"]);
  const csv = run(["--csv"]).trim().split("\n");
  assert.equal(csv.length, 3);
  assert.match(csv[0], /^symbol,name,mint,/);
});
