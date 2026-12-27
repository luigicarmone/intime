import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm";
import { transformSync } from "esbuild";
import { cepHost } from "../src/host/cep.js";
import { TICKS } from "../src/core/grid.js";
const F = TICKS / 25, code = fs.readFileSync(new URL("../cep/host.jsx", import.meta.url), "utf8");

// The ways in which Premiere may answer a change of "start" or "inPoint": nobody documents which one it is.
function world(mode) {
  class Time { constructor(n = 0) { this.ticks = String(n); } }
  class Clip {
    constructor(a, b, from, name, path = `C:\\Video\\${name}.mp4`) { this.v = { a, b, i: from }; this.name = name; this.projectItem = { nodeId: name, getMediaPath: () => path, getOutPoint: () => new Time(1000 * F) }; }
    get start() { return new Time(this.v.a); } get end() { return new Time(this.v.b); } get inPoint() { return new Time(this.v.i); }
    set start(t) { const n = Number(t.ticks); if (mode === "stuck") return; if (mode === "trims") this.v.i += n - this.v.a; if (mode === "moves") this.v.b += n - this.v.a; this.v.a = n; }
    set end(t) { this.v.b = Number(t.ticks); }
    set inPoint(t) { const n = Number(t.ticks); if (mode === "in-shifts") this.v.b -= n - this.v.i; this.v.i = n; }
    getSpeed() { return 1; } isSpeedReversed() { return 0; }
  }
  const list = (l, k = "numItems") => Object.assign([...l], { [k]: l.length });
  const clips = [new Clip(0, 50 * F, 100 * F, "uno"), new Clip(50 * F, 100 * F, 200 * F, "due è"), new Clip(100 * F, 150 * F, 0, "tre", "C:\\foto.png")];
  const marks = [], w = { clips, marks, pos: "0", locked: false };
  const markers = { get numMarkers() { return marks.length; }, getFirstMarker: () => marks[0], getNextMarker: (m) => marks[marks.indexOf(m) + 1], deleteMarker: (m) => marks.splice(marks.indexOf(m), 1),
    createMarker(at) { const m = { at, name: "", comments: "", setColorByIndex(c) { this.color = c; } }; marks.push(m); return m; } };
  const seq = { sequenceID: "s1", name: "Prova", timebase: String(F), end: String(150 * F), zeroPoint: String(90000 * F), videoDisplayFormat: 101, markers,
    videoTracks: list([{ clips: list(clips), transitions: list([]), isLocked: () => w.locked }], "numTracks"),
    audioTracks: list([{ clips: list([new Clip(0, 150 * F, 0, "canzone", "C:\\canzone.wav")]), transitions: list([]) }], "numTracks"),
    setPlayerPosition(t) { w.pos = t; }, getPlayerPosition: () => new Time(w.pos) };
  const box = vm.createContext({ Time, app: { project: { activeSequence: seq } } });
  vm.runInContext(code, box);
  w.box = box;
  w.host = cepHost((script, cb) => { let r; try { r = vm.runInContext(script, box); } catch (e) { r = "EvalScript error."; } setImmediate(cb, r); }, (p, cb) => cb(null, Buffer.from(p)));
  return w;
}
const edges = (w) => w.clips.map((c) => [c.v.a / F, c.v.b / F, c.v.i / F]);
const move = (s, i, by) => { const items = s.video[0].items, ticks = items[i].start; return { cut: { track: 0, frame: ticks / F, left: items[i - 1], right: items[i] }, to: ticks + by * F, move: by * F }; };

test("host.jsx usa solo sintassi vecchia", () => {
  assert.doesNotMatch(code, /\b(let|const|class)\s|=>|`|\bJSON\.|\.(map|forEach|filter|indexOf|trim)\(/);
  transformSync(code, { target: "es5" });
});
test("CEP: legge la sequenza", async () => {
  const s = await world("trims").host.snapshot();
  assert.equal(s.zero, 90000); assert.equal(s.video[0].items[1].name, "due è"); assert.equal(s.video[0].items[1].mediaEnd, 1000 * F);
  assert.equal(s.video[0].items[2].still, true); assert.equal(s.audio[0].items[0].path, "C:\\canzone.wav");
});
for (const mode of ["trims", "leaves-in", "moves", "in-shifts"]) test(`CEP: sposta i tagli (${mode})`, async () => {
  const w = world(mode), s = await w.host.snapshot();
  const r = await w.host.trim([move(s, 1, -3), move(s, 2, 4)]);
  assert.deepEqual(r.wrong, []);
  const e = edges(w);
  assert.deepEqual(e.slice(0, 2), [[0, 47, 100], [47, 104, 197]]); assert.deepEqual(e[2].slice(0, 2), [104, 150]);
});
test("CEP: se Premiere non obbedisce rimette tutto com'era", async () => {
  const w = world("stuck"), before = edges(w), s = await w.host.snapshot();
  await assert.rejects(w.host.trim([move(s, 1, -3)]), /tornato com'era/);
  assert.deepEqual(edges(w), before);
});
test("CEP: traccia bloccata e sequenza cambiata", async () => {
  const w = world("trims"), s = await w.host.snapshot();
  w.locked = true; await assert.rejects(w.host.trim([move(s, 1, -3)]), /bloccata/);
  w.locked = false; w.clips[1].v.a += F; await assert.rejects(w.host.trim([move(s, 1, -3)]), /cambiata/);
});
test("CEP: marker, playhead e file", async () => {
  const w = world("trims"); await w.host.snapshot();
  w.marks.push({ comments: "di altri" });
  assert.equal(await w.host.addMarkers(Array.from({ length: 230 }, (_, i) => ({ ticks: i * F, name: `Beat ${i}`, color: 6 }))), 230);
  assert.equal(await w.host.clearMarkers(), 230); assert.equal(w.marks.length, 1);
  await w.host.seek(12 * F); assert.equal(await w.host.playhead(), 12 * F);
  assert.equal(Buffer.from(await w.host.readFile("\\\\?\\C:\\a.wav")).toString(), "C:\\a.wav");
});
test("CEP: velocità audio illeggibile, M4A e clip aggiunte", async () => {
  const w = world("trims"), track = w.box.app.project.activeSequence.audioTracks[0], song = track.clips[0];
  for (const v of [undefined, 0, 1.0000001]) { song.getSpeed = () => v; assert.equal((await w.host.snapshot()).audio[0].items[0].speed, 1); }
  song.getSpeed = () => 0.5; assert.equal((await w.host.snapshot()).audio[0].items[0].speed, 0.5);
  assert.ok(w.host.canRead("C:\\a.M4A")); assert.ok(!w.host.canRead("C:\\a.mp4"));
  let heard = 0; const stop = w.host.watch(() => heard++);
  await new Promise((r) => setTimeout(r, 2200)); assert.equal(heard, 0);
  track.clips.numItems = 2; await new Promise((r) => setTimeout(r, 2000)); stop(); assert.equal(heard, 1);
});
