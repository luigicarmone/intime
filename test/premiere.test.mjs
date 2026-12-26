import fs from "node:fs";
import { readOtio, pathOf, urlOf } from "../src/host/otio.js";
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
  return { app, f, host: premiereHost(app.ppro, app.fs, async () => "/dati") };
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

test("chiede una cosa alla volta, anche se chiamato più volte insieme", async () => {
  const { host, app } = setup(Array.from({ length: 80 }, (_, i) => i * 25));
  await Promise.all([host.snapshot(), host.snapshot(), host.seek(0), host.snapshot()]);
  assert.equal(app.stats.mostPending, 1);
});

test("una dissolvenza, che Premiere restituisce vuota, non blocca la lettura", async () => {
  const { host, app } = setup([0, 25, 52]);
  app.video[0].list.push({ type: 2 });
  const s = await host.snapshot();
  assert.equal(s.video[0].items.length, 2);
  assert.equal(s.video[0].blind, 1);
});

test("si accorge delle modifiche alle tracce e smette quando il pannello si chiude", async () => {
  const { host, app } = setup([0, 25, 52]);
  let n = 0;
  const stop = host.watch(() => n++);
  await host.snapshot(); await host.snapshot();
  app.edited();
  assert.equal(n, 2);                         // one video and one audio track, listened to once each
  stop();
  assert.equal(app.heard.length, 0);
});

test("con l'esportazione legge gli stessi dati, e il numero di richieste non cresce con le clip", async () => {
  const cuts = [0]; for (let k = 1; k < 200; k++) cuts.push(k * 25 + [2, -3, 0, 5][k % 4]);
  const a = setup(cuts), b = setup(cuts, { otio: true });
  const one = await a.host.snapshot(), two = await b.host.snapshot();
  const plain = (s) => s.video[0].items.map((i) => [i.start, i.end, i.in, i.out, i.mediaEnd, i.path, i.speed]);
  assert.deepEqual(plain(two), plain(one));
  assert.equal(two.tpf, one.tpf);
  assert.equal(b.app.stats.asked, 1);
  const r = await b.host.trim(off(two));
  assert.deepEqual([r.wrong.length, off(r.state).length], [0, 0]);
  assert.ok(b.app.stats.asked <= 5, `${b.app.stats.asked} richieste`);
});

test("con l'esportazione si ferma se la sequenza è cambiata", async () => {
  const { host } = setup([0, 27, 52, 75], { otio: true });
  const old = await host.snapshot();
  assert.deepEqual((await host.trim(off(old))).wrong, []);
  await assert.rejects(host.trim(off(old)), /cambiata/);
});

test("se l'esportazione non riesce legge clip per clip", async () => {
  const { host, app } = setup([0, 25, 52], { otio: true });
  app.ppro.ProjectConverter.exportAsOpenTimelineIO = async () => false;
  assert.equal((await host.snapshot()).video[0].items.length, 2);
  assert.match(host.trouble, /rifiutata/);
});

test("legge un'esportazione vera di Premiere 27: 29,97 fps, dissolvenza, velocità, spazi vuoti", () => {
  const s = readOtio(fs.readFileSync(new URL("casi-difficili.otio", import.meta.url), "utf8"));
  assert.equal(s.tpf, 8475667200);
  // Start and end as Premiere's own getStartTime and getEndTime gave them for the same clips.
  assert.deepEqual(s.video[0].items.map((i) => [i.start, i.end]), [[0, 508540032000], [508540032000, 1017080064000], [1271350080000, 1695133440000], [1695133440000, 2203673472000]]);
  assert.deepEqual(s.video[0].items.map((i) => i.speed), [1, 1, 2, 1]);
  assert.deepEqual(s.video[0].items.map((i) => [i.transStart, i.transEnd]), [[false, true], [true, false], [false, false], [false, false]]);
  assert.equal(s.video[1].items[0].start, 80 * s.tpf);
  assert.equal(s.audio[0].items[0].in, 7 * s.tpf);
  assert.equal(s.audio[0].items[0].path, "/Volumes/Riprese video/canzone-120bpm.wav");
});

test("percorsi dei file su Mac, Windows e rete", () => {
  assert.equal(pathOf("file:///Users/a%20b/%C3%A8.wav"), "/Users/a b/è.wav");
  assert.equal(pathOf("file://localhost/C%3a/Musica/a.mp3"), "C:/Musica/a.mp3");
  assert.equal(pathOf("file:///C:/Musica/a.mp3"), "C:/Musica/a.mp3");
  assert.equal(pathOf("file://server/audio/a.mp3"), "//server/audio/a.mp3");
});

test("playhead, timecode iniziale e drop frame, chiesto una volta sola", async () => {
  const { host, app } = setup([0, 25, 52]);
  const q = await (await app.ppro.Project.getActiveProject()).getActiveSequence();
  let asked = 0;
  q.getZeroPoint = async () => ({ ticks: String(1000 * app.tpf) });
  q.getSequenceVideoTimeDisplayFormat = async () => { asked++; return { type: 102 }; };
  let s = await host.snapshot();
  assert.deepEqual([s.zero, s.drop, asked], [1000, false, 0]);
  app.tpf = 8475667200;                       // 29.97
  s = await host.snapshot(); s = await host.snapshot();
  assert.deepEqual([s.drop, asked], [true, 1]);
  await host.seek(5 * app.tpf);
  assert.equal(await host.playhead(), 5 * app.tpf);
});

test("indirizzo di un file per l'anteprima, su Mac e Windows", () => {
  for (const [p, u] of [["/Riprese #1/a b?.mov", "file:///Riprese%20%231/a%20b%3F.mov"], ["C:\\Video\\è.mp4", "file:///C:/Video/%C3%A8.mp4"], ["\\\\nas\\v\\a.mp4", "file://nas/v/a.mp4"], ["\\\\?\\C:\\a.mp4", "file:///C:/a.mp4"], ["\\\\?\\UNC\\nas\\v\\a.mp4", "file://nas/v/a.mp4"]]) assert.equal(urlOf(p), u);
  for (const u of ["file:///a%20b/c.mov", "file:///C:/a.mp4", "file://nas/v/a.mp4"]) assert.equal(urlOf(pathOf(u)), u);
});
