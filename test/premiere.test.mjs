import test from "node:test";
import assert from "node:assert/strict";
import { fakePremiere } from "./fake-premiere.mjs";
import { premiereHost } from "../src/host/premiere.js";
import { findCuts, judge, planFixes, TICKS } from "../src/core/grid.js";
const g = { bpm: 120, first: 0, parts: [{ start: 0, end: 99, in: 0 }] };

function setup(frames, opt) {
  const app = fakePremiere(opt), f = (n) => n * app.tpf;
  app.setTracks([frames.slice(1).map((e, i) => ({ start: f(frames[i]), end: f(e), in: f(500), name: "c" + i, path: `/v/c${i}.mov` }))],
    [[{ start: 0, end: f(2000), in: 0, name: "song.wav", path: "/a/song.wav" }]]);
  return { app, f, host: premiereHost(app.ppro, {}) };
}
const off = (s) => planFixes(judge(g, findCuts(s.video, s.tpf), s.tpf, "beat", 0).filter((c) => c.off), s.tpf).trims;

test("legge sequenza, canzone e materiale disponibile", async () => {
  const { host, app } = setup([0, 25, 52]);
  const s = await host.snapshot();
  assert.equal(s.tpf, app.tpf);
  assert.equal(TICKS / s.tpf, 25);
  assert.equal(s.audio[0].items[0].path, "/a/song.wav");
  assert.equal(s.video[0].items[1].mediaEnd, 1e15);
});

test("porta sul beat tutti i tagli, in entrambe le direzioni, senza sovrapporre", async () => {
  const cuts = [0]; for (let k = 1; k < 60; k++) cuts.push(k * 25 + [2, -3, 0, 5][k % 4]);
  const { host, app, f } = setup([...cuts, 1500]);
  const r = await host.trim(off(await host.snapshot()));
  assert.deepEqual(r.wrong, []);
  assert.deepEqual(off(r.state), []);
  assert.ok(app.video[0].list.every((i) => i.start % f(25) === 0));
  assert.equal(r.undoSteps, Math.ceil(44 / 20));
  assert.ok(app.stats.largest <= 50);
});

test("si accorge se Premiere sposta il contenuto invece di accorciare", async () => {
  const { host } = setup([0, 27, 50], { slipBug: true });
  assert.equal((await host.trim(off(await host.snapshot()))).wrong.length, 1);
});

test("marker: a blocchi, colorati, e toglie solo i propri", async () => {
  const { host, app } = setup([0, 25]);
  await host.snapshot();
  app.markers.push({ getComments: () => "mio", getName: () => "nota" });
  await host.addMarkers(Array.from({ length: 200 }, (_, i) => ({ ticks: i * app.tpf, name: "b" + i, color: i % 4 ? 3 : 1 })));
  assert.equal(app.markers.length, 201);
  assert.equal(app.markers[1].color, 1);
  assert.ok(app.stats.largest <= 50);
  assert.equal(await host.clearMarkers(), 200);
  assert.equal(app.markers.length, 1);
});

test("corregge anche se la sequenza è stata riletta, e si ferma se è cambiata", async () => {
  const { host, app, f } = setup([0, 27, 52, 75]);
  const old = JSON.parse(JSON.stringify(await host.snapshot()));
  await host.snapshot();
  assert.deepEqual((await host.trim(off(old))).wrong, []);
  assert.equal(app.video[0].list[1].start, f(25));
  await assert.rejects(host.trim(off(old)), /cambiata/);
});
