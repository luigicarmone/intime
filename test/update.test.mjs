import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { sha256 } from "../src/core/sha256.js";
import { makeShell, newer } from "../src/shell.js";
import { checkUpdate, downloadUpdate } from "../src/update.js";

function disk(files = {}) {
  return { files, readFile: async (p) => { if (!(p in files)) throw new Error("ENOENT"); return files[p]; }, writeFile: async (p, v) => { files[p] = v; }, mkdir: async () => {}, unlink: async (p) => { delete files[p]; } };
}
const app = (version, log, bad) => ({ version, start(env) { if (bad) throw new Error("rotto"); log.push("+" + version); return { env, stop: () => log.push("-" + version) }; } });
const code = (v, bad) => `window.__intime = window.mk(${JSON.stringify(v)}, ${!!bad});`;
function shell(files, log, settle = 5) {
  globalThis.window = { mk: (v, bad) => { const a = app(v, log, bad); const s = a.start; a.start = (env) => { shell.env = env; return s(env); }; return a; } };
  const b = window.mk("0.2.0");
  return makeShell({ fs: files, bundled: b, env: {}, settle, run: (c) => new Function("window", c)(window) });
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const D = "plugin-data:/app/";

test("sha256 come quello di Node", () => {
  for (const t of ["", "abc", "è già l'ora ♪", "x".repeat(55), "x".repeat(56), "x".repeat(64), "y".repeat(100001)])
    assert.equal(sha256(t), createHash("sha256").update(t).digest("hex"));
});
test("confronto versioni", () => { assert.ok(newer("0.10.0", "0.9.9")); assert.ok(!newer("1.0.0", "1.0.0")); assert.ok(!newer("0.2.0", "0.2.1")); });

test("aggiorna al volo e riparte dalla versione nuova", async () => {
  const d = disk(), log = [];
  await shell(d, log)();
  await shell.env.install("0.3.0", code("0.3.0"), "0.2.0");
  assert.deepEqual(log, ["+0.2.0", "-0.2.0", "+0.3.0"]);
  await wait(20);
  assert.equal(await shell(d, log)(), "0.3.0");
});
test("se la versione nuova non parte torna a quella di prima", async () => {
  const d = disk(), log = [];
  await shell(d, log)();
  await assert.rejects(shell.env.install("0.3.0", code("0.3.0", true)), /rotto/);
  assert.equal(log.at(-1), "+0.2.0");
  assert.equal(await shell(d, log)(), "0.2.0");
});
test("se si blocca subito dopo l'avvio, al riavvio la salta", async () => {
  const d = disk({ [D + "state.json"]: JSON.stringify({ version: "0.3.0", trial: true }), [D + "0.3.0.js"]: code("0.3.0") });
  assert.equal(await shell(d, [])(), "0.2.0");
});
test("un pacchetto reinstallato più recente vince sul file scaricato", async () => {
  const d = disk({ [D + "state.json"]: JSON.stringify({ version: "0.1.9" }), [D + "0.1.9.js"]: code("0.1.9") });
  assert.equal(await shell(d, [])(), "0.2.0");
});
test("rifiuta file alterati", async () => {
  const body = "codice", feed = { "latest.json": JSON.stringify({ version: "0.3.0", sha256: sha256(body) }), "app-0.3.0.js": body };
  globalThis.fetch = async (u) => { const b = feed[u.split("/").pop().split("?")[0]]; return { ok: b !== undefined, text: async () => b, json: async () => JSON.parse(b) }; };
  const u = await checkUpdate("0.2.0", "x/");
  assert.equal(await downloadUpdate(u, "x/"), body);
  assert.equal(await checkUpdate("0.3.0", "x/"), null);
  feed["app-0.3.0.js"] = "altro";
  await assert.rejects(downloadUpdate(u, "x/"), /danneggiato/);
});
