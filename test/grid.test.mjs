import test from "node:test";
import assert from "node:assert/strict";
import { TICKS, nearest, neighbour, lines, position, beatAt, findCuts, judge, planFixes, summary, timecode } from "../src/core/grid.js";
const g = { bpm: 120, first: 0.5, parts: [{ start: 0, end: 60, in: 0 }] };
const tpf = TICKS / 25, f = (n) => n * tpf;
const clip = (start, end, o = {}) => ({ start: f(start), end: f(end), in: f(100), out: f(100 + end - start), mediaEnd: f(1000), speed: 1, ...o });
const run = (items, tol = 0, div = "beat", grid = g) => { const c = judge(grid, findCuts([{ index: 0, items }], tpf), tpf, div, tol); return { cuts: c, plan: planFixes(c.filter((x) => x.off), tpf) }; };

test("linee, beat vicini e posizione in stile FL", () => {
  assert.equal(nearest(g, 1.1, "beat"), 1);
  assert.equal(nearest(g, 1.4, "bar"), 0.5);
  assert.equal(neighbour(g, 1, "beat", 1), 1.5);
  assert.equal(neighbour(g, 1, "beat", -1), 0.5);
  assert.deepEqual(lines(g, 0, 2.6, "bar").map((l) => l.t), [0.5, 2.5]);
  assert.deepEqual(position(beatAt(g, 3.125)), { bar: 2, beat: 2, step: 2, index: 5 });
  assert.deepEqual(position(beatAt(g, 0)), { bar: 0, beat: 4, step: 1, index: 12 });
});

test("la canzone tagliata sposta la griglia da quel punto in poi", () => {
  const cut = { ...g, parts: [{ start: 0, end: 10, in: 0 }, { start: 10, end: 20, in: 20.2 }] };
  assert.ok(Math.abs(nearest(cut, 10.4, "beat") - 10.3) < 1e-9);
  const l = lines(cut, 9, 11, "beat").map((x) => +x.t.toFixed(3));
  assert.deepEqual(l, [9, 9.5, 10.3, 10.8]);
});

test("riconosce i tagli a tempo e misura lo scarto", () => {
  const { cuts } = run([clip(0, 25), clip(25, 52), clip(52, 75)]);
  assert.deepEqual(cuts.map((c) => [c.frame, c.delta, c.off]), [[0, 0, false], [25, 0, false], [52, 2, true], [75, 0, false]]);
  assert.equal(run([clip(0, 25), clip(25, 51), clip(51, 75)], 1).cuts[2].off, false);
});

test("23,976 fps: un taglio sul fotogramma più vicino al beat è a tempo", () => {
  const t = 10594584000, h = { ...g, bpm: 134 };
  for (let k = 0; k < 200; k++) {
    const frame = Math.round((0.5 + k * 60 / 134) * TICKS / t);
    const [c] = judge(h, [{ frame, left: {} }], t, "beat", 0);
    assert.equal(c.delta, 0);
  }
});

test("corregge il taglio tra due clip e rifiuta i casi rischiosi", () => {
  const { plan } = run([clip(0, 52), clip(52, 100)]);
  assert.equal(plan.trims.length, 1);
  assert.equal(plan.trims[0].to, f(50));
  const why = (items) => run(items).plan.refused.map((r) => r.why);
  assert.match(why([clip(0, 52), clip(52, 100, { transStart: true })])[0], /transizione/);
  assert.match(why([clip(0, 52), clip(52, 100, { speed: 2 })])[0], /velocità/);
  assert.match(why([clip(0, 52), clip(52, 100, { in: f(1) })])[0], /destra non ha/);
  assert.match(why([clip(0, 48, { mediaEnd: f(148) }), clip(48, 100)])[0], /sinistra non ha/);
});

test("due tagli sullo stesso beat non cancellano la clip in mezzo", () => {
  const { plan } = run([clip(0, 49), clip(49, 52), clip(52, 100)]);
  assert.equal(plan.trims.length, 1);
  assert.match(plan.refused[0].why, /sparirebbe/);
});

test("timecode come in Premiere, anche drop frame", () => {
  assert.equal(timecode(90000 + 118, 25, false), "01:00:04:18");
  assert.equal(timecode(1799, 29.97, true), "00:00:59;29");
  assert.equal(timecode(1800, 29.97, true), "00:01:00;02");
  assert.equal(timecode(17982, 29.97, true), "00:10:00;00");
  assert.equal(timecode(107892, 29.97, true), "01:00:00;00");
  assert.equal(timecode(3600, 59.94, true), "00:01:00;04");
});

test("riepilogo: quanti, il peggiore, e la griglia spostata", () => {
  const c = (delta) => ({ delta, off: !!delta, border: false });
  assert.deepEqual(summary([0, 2, -4, 0, 3].map(c)), { all: 5, off: 3, worst: 4, shift: 0 });
  assert.equal(summary([2, 2, 2, 2, 0].map(c)).shift, 2);
  assert.deepEqual(summary([]), { all: 0, off: 0, worst: 0, shift: 0 });
});
