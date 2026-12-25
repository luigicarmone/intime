import { decodeAudio } from "./core/decode.js";
import { analyze } from "./core/analyze.js";
import { TICKS, DIVS, beatAt, nearest, lines, position, checkFrame, findCuts, judge, planFixes } from "./core/grid.js";

import { checkUpdate, downloadUpdate } from "./update.js";
import { makeTour } from "./tour.js";
import html from "./view/app.html";
import css from "./view/app.css";
import RELEASES from "../CHANGELOG.json";

const $ = (id) => document.getElementById(id);
export const VERSION = RELEASES[0].version;
const RULER = 18, SONG_H = 44;
const store = { get: (k) => { try { return localStorage.getItem("intime." + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem("intime." + k, v); } catch (e) { /* only a convenience */ } } };
const base = (p) => p.split(/[\\/]/).pop();
const cls = (el, name, on) => { if (el.classList.contains(name) !== !!on) el.classList.toggle(name); };

export function startUi(host, env) {
  const { scale = 1, root } = env;
  let dead = false;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  root.innerHTML = html;
  const S = {
    seq: null, songs: [], song: null, info: null,        // info: { bpm, first, known, drift, wave, duration }
    div: "beat", tol: 0, follow: true, t0: 0, pps: 40, fitted: false,
    now: 0, shown: 0, moving: false, motion: store.get("motion") !== "0", progress: null, cuts: [], sel: null, busy: false, dirty: true, sig: "", taps: [], errors: [], timing: 0,
  };
  let W = 0, H = 0, OW = 0, RW = 0, RH = 0, status = { text: "", bad: false };
  const cv = $("cv"), over = $("overCv"), g2 = cv.getContext("2d"), o2 = over.getContext("2d");

  // ---- messages -------------------------------------------------------------------------------
  function say(text, bad = false) { status = { text, bad }; paintStatus(); }
  function paintStatus() {
    const text = status.text || summary(), el = $("status");
    if (el.textContent !== text) el.textContent = text;
    cls($("bar"), "bad", status.bad); cls($("bar"), "todo", !status.bad && offCuts().length > 0);
  }
  function fail(e) {
    S.errors.push(`${new Date().toISOString()} ${e.stack || e}`); S.errors = S.errors.slice(-10);
    say(e.message || String(e), true);
  }
  const act = (fn) => async () => {
    if (S.busy) return;
    S.busy = true;
    try { await fn(); } catch (e) { fail(e); } finally { S.busy = false; S.progress = null; refresh(); }
  };

  // ---- song memory ----------------------------------------------------------------------------
  const pack = (v) => Array.from(v, (x) => String.fromCharCode(48 + Math.round(Math.min(1, x) * 70))).join("");
  const unpack = (s) => Float32Array.from(s, (c) => (c.charCodeAt(0) - 48) / 70);
  function remember() {
    const i = S.info;
    if (!S.song || !i) return;
    const w = i.wave && { rate: i.wave.rate, all: pack(i.wave.all), bass: pack(i.wave.bass) };
    try { localStorage.setItem("intime:" + S.song.path, JSON.stringify({ ...i, wave: w })); } catch (e) { /* full storage: it is only a convenience */ }
  }
  function recall(path) {
    try {
      const i = JSON.parse(localStorage.getItem("intime:" + path));
      if (i && i.wave) i.wave = { rate: i.wave.rate, all: unpack(i.wave.all), bass: unpack(i.wave.bass) };
      return i;
    } catch (e) { return null; }
  }

  // ---- model ----------------------------------------------------------------------------------
  function findSongs(seq) {
    const by = new Map();
    for (const t of seq.audio) for (const it of t.items) {
      if (!host.canRead(it.path) || it.speed !== 1) continue;
      const k = it.path + "|" + t.index, s = by.get(k) || { path: it.path, total: 0, parts: [] };
      s.total += it.end - it.start;
      s.parts.push({ start: it.start / TICKS, end: it.end / TICKS, in: it.in / TICKS });
      by.set(k, s);
    }
    const best = new Map();
    for (const s of by.values()) if (!best.has(s.path) || best.get(s.path).total < s.total) best.set(s.path, s);
    const list = [...best.values()].sort((a, b) => b.total - a.total);
    list.forEach((s) => s.parts.sort((a, b) => a.start - b.start));
    return list;
  }
  const grid = () => (S.song && S.info && S.info.bpm ? { bpm: S.info.bpm, first: S.info.first, parts: S.song.parts } : null);

  function setSeq(seq) {
    const changed = !seq || !S.seq || seq.id !== S.seq.id;
    S.seq = seq;
    S.songs = seq ? findSongs(seq) : [];
    const path = S.song && !changed ? S.song.path : null;
    pickSong(S.songs.find((s) => s.path === path) || S.songs[0] || null);
    if (changed) { S.fitted = false; S.sel = null; }
  }
  function pickSong(song) {
    if (!song || !S.song || song.path !== S.song.path) S.info = song ? recall(song.path) : null;
    S.song = song;
    rejudge();
  }
  function rejudge() {
    const g = grid();
    S.cuts = g && S.seq ? judge(g, findCuts(S.seq.video, S.seq.tpf), S.seq.tpf, S.div, S.tol) : [];
    if (S.sel && !S.cuts.some((c) => c.id === S.sel)) S.sel = null;
    refresh();
  }
  const offCuts = () => S.cuts.filter((c) => c.off);
  const selected = () => S.cuts.find((c) => c.id === S.sel);

  function summary() {
    if (!S.seq) return "Apri una sequenza in Premiere.";
    if (!S.song) return "Metti la canzone (WAV, AIFF o MP3) su una traccia audio.";
    if (!grid()) return "Premi Trova i BPM, oppure scrivili a mano.";
    const c = selected(), g = grid();
    if (c) {
      const p = position(beatAt(g, c.ticks / TICKS));
      const n = Math.abs(c.delta), when = c.delta === 0 ? "a tempo" : `${n} fotogramm${n === 1 ? "o" : "i"} in ${c.delta > 0 ? "ritardo" : "anticipo"}`;
      return `Taglio su V${c.track + 1}, battuta ${p.bar}, beat ${p.beat}: ${when}.`;
    }
    const n = offCuts().length;
    if (!S.cuts.length) return "Nessun taglio video nella sequenza.";
    return n ? `${n} ${n === 1 ? "taglio" : "tagli"} fuori tempo su ${S.cuts.length}.` : `Tutti i ${S.cuts.length} tagli sono a tempo.`;
  }

  function setInfo(change) {
    S.info = { first: S.song ? S.song.parts[0].in : 0, known: false, drift: 0, ...S.info, ...change };
    status = { text: "", bad: false };
    remember(); rejudge();
  }

  // ---- drawing --------------------------------------------------------------------------------
  const V = { t0: 0, pps: 40 };                // what is on screen; S.t0 and S.pps are where it is heading
  const X = (t) => (t - V.t0) * V.pps, Tm = (x) => V.t0 + x / V.pps;
  const seqEnd = () => (S.seq ? Math.max(1, S.seq.end / TICKS) : 1);
  function clampView() {
    S.pps = Math.max(W / (seqEnd() * 1.05), Math.min(1500, S.pps));
    S.t0 = Math.max(0, Math.min(seqEnd() * 1.05 - W / S.pps, S.t0));
  }
  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x * scale, y * scale, w * scale, h * scale); };

  const pool = [];
  let used = 0;
  function label(kind, x, y, text, width) {
    let el = pool[used];
    if (!el) { el = document.createElement("div"); $("labels").appendChild(el); pool.push(el); }
    used++;
    if (el.className !== kind) el.className = kind;
    if (el.textContent !== text) el.textContent = text;
    el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px";
    el.style.width = width ? Math.max(0, Math.floor(width)) + "px" : "auto";
    el.style.display = "block";
  }

  function rows() {
    const used = S.seq ? S.seq.video.filter((t) => t.items.length).map((t) => t.index) : [];
    const n = used.length, top = RULER + 4, free = H - top - SONG_H - 6;
    const h = n ? Math.max(14, Math.min(58, free / n)) : 0;
    return { h, used, video: (i) => top + (n - 1 - used.indexOf(i)) * h, song: top + n * h + 2 };
  }

  // ---- motion ---------------------------------------------------------------------------------
  // Everything moves from here: UXP does not document CSS transitions.
  const clock = () => Date.now(), out = (p) => 1 - (1 - p) ** 3, clamp01 = (p) => Math.max(0, Math.min(1, p));
  const tweens = new Map();
  function tween(key, ms, fn, done) {
    if (!S.motion) { tweens.delete(key); fn(1); if (done) done(); return; }
    tweens.set(key, { from: clock(), ms, fn, done }); fn(0);
  }
  function runTweens() {
    for (const [k, t] of [...tweens]) {
      const p = clamp01((clock() - t.from) / t.ms);
      t.fn(out(p));
      if (p === 1 && tweens.get(k) === t) { tweens.delete(k); if (t.done) t.done(); }
    }
  }
  let reveal = 1, moves = new Map();           // moves: "track:ticks" of a corrected cut -> where it comes from
  function sweep() { tween("reveal", 900, (p) => { reveal = p; S.dirty = true; }); }
  function slide(trims) {
    if (!S.motion || !trims.length) return;
    const t0 = clock(), first = Math.min(...trims.map((t) => t.to)), span = Math.max(1, Math.max(...trims.map((t) => t.to)) - first);
    moves = new Map(trims.map((t) => [`${t.cut.track}:${t.to}`, { from: t.from, delta: t.cut.delta, at: t0 + 700 * (t.to - first) / span }]));
    tween("moves", 1500, () => { S.dirty = true; }, () => { moves = new Map(); S.dirty = true; });
  }
  const moveOf = (track, ticks) => { const m = moves.get(`${track}:${ticks}`); return m && { ...m, p: out(clamp01((clock() - m.at) / 320)), pop: clamp01((clock() - m.at - 180) / 520) }; };
  const edge = (track, ticks) => { const m = moveOf(track, ticks); return m ? m.from + (ticks - m.from) * m.p : ticks; };

  function draw() {
    g2.clearRect(0, 0, cv.width, cv.height);
    used = 0;
    const g = grid(), t1 = Tm(W), R = rows();
    rect(g2, 0, 0, W, RULER, "#1b1b1d");
    if (g) {
      const beatPx = 60 / g.bpm * V.pps, every = beatPx * 4 > 34 ? 1 : beatPx * 16 > 34 ? 4 : beatPx * 64 > 34 ? 16 : 64;
      const bars = lines(g, V.t0 - 240 / g.bpm, t1, "bar");
      bars.forEach((b, i) => {
        const bar = Math.round(b.beat / 4), x = X(b.t), next = bars[i + 1] ? X(bars[i + 1].t) : x + beatPx * 4;
        const block = every === 1 ? bar : Math.floor(bar / 4);
        if (block & 1) rect(g2, x, RULER, next - x, H, "#1a1a1c");
      });
      const finest = beatPx / 4 >= 7 ? "step" : beatPx >= 6 ? "beat" : "bar";
      for (const l of lines(g, V.t0, t1, finest)) {
        if (X(l.t) > W * reveal) break;
        const isBar = Math.abs(l.beat / 4 - Math.round(l.beat / 4)) < 1e-6, isBeat = Math.abs(l.beat - Math.round(l.beat)) < 1e-6;
        if (finest === "bar" && Math.round(l.beat / 4) % every) continue;
        rect(g2, X(l.t), isBar ? 0 : RULER, 1, H, isBar ? "#5a5a61" : isBeat ? "#34343a" : "#252529");
      }
      for (const b of bars) {
        const bar = Math.round(b.beat / 4);
        if (((bar % every) + every) % every === 0 && X(b.t) > -30) label("bar", X(b.t) + 4, 1, String(bar + 1));
      }
    }
    if (S.seq) for (const tr of S.seq.video) {
      const y = R.video(tr.index);
      for (const it of tr.items) {
        const a = Math.max(-2, X(edge(tr.index, it.start) / TICKS)), b = Math.min(W + 2, X(edge(tr.index, it.end) / TICKS));
        if (b < 0 || a > W) continue;
        const w = Math.max(1, b - a - 1), film = R.h >= 30;
        rect(g2, a, y + 1, w, R.h - 2, "#3a3b42");
        if (film) {                            // film stock: perforations stay put while the view scrolls
          const o = X(it.start / TICKS), first = Math.max(0, Math.floor((a - o) / 9));
          for (let q = first, px; (px = o + 4 + q * 9) < b - 5; q++) if (px > a) { rect(g2, px, y + 3, 4, 3, "#141415"); rect(g2, px, y + R.h - 6, 4, 3, "#141415"); }
        }
        if (b - a > 46 && R.h >= 14) label("clip", a + 6, y + (film ? 8 : 1), it.name || "clip", b - a - 12);
      }
    }
    if (S.song) {
      const y = R.song, w = S.info && S.info.wave;
      for (const p of S.song.parts) {
        const a = Math.max(0, X(p.start)), b = Math.min(W, X(p.end));
        if (b <= a) continue;
        rect(g2, a, y, b - a, SONG_H, "#0f0f10");
        if (!w) continue;
        for (let x = Math.floor(a); x < Math.min(b, W * reveal); x++) {
          const s0 = Tm(x) - p.start + p.in, i = Math.max(0, Math.floor(s0 * w.rate)), j = Math.max(i + 1, Math.floor((s0 + 1 / V.pps) * w.rate));
          let all = 0, bass = 0;
          for (let k = i; k < j && k < w.all.length; k++) { if (w.all[k] > all) all = w.all[k]; if (w.bass[k] > bass) bass = w.bass[k]; }
          const h1 = all * (SONG_H - 4), h2 = bass * (SONG_H - 4);
          if (h1 > 0.5) rect(g2, x, y + (SONG_H - h1) / 2, 1, h1, "#5c5c66");
          if (h2 > 0.5) rect(g2, x, y + (SONG_H - h2) / 2, 1, h2, "#e9e9ec");
        }
      }
      // beats over the waveform: the eye checks that they sit on the hits
      if (g && 60 / g.bpm * V.pps > 8) for (const l of lines(g, V.t0, t1, "beat")) if (X(l.t) <= W * reveal) rect(g2, X(l.t), y, 1, SONG_H, "#5b6bff");
    }
    let lastFlag = {};
    for (const c of S.cuts) {
      const mv = moveOf(c.track, c.ticks), x = X(edge(c.track, c.ticks) / TICKS), y = R.video(c.track), sel = c.id === S.sel;
      if (x < -40 || x > W + 5 || x > W * reveal) continue;
      if (mv && mv.p < 0.5) {                   // not there yet: still the red it was
        rect(g2, x - 1, y, 2, R.h, "#ff4d3a");
        if (mv.p < 0.2) label("flag", x + 2, y + Math.max(0, R.h - (R.h >= 44 ? 24 : 16)), (mv.delta > 0 ? "+" : "−") + Math.abs(mv.delta));
        continue;
      }
      if (mv && mv.pop < 1) { const w = 26 * (1 - mv.pop); g2.globalAlpha = 0.55 * (1 - mv.pop); rect(g2, x - w / 2, y, w, R.h, "#3ddc84"); g2.globalAlpha = 1; }
      if (c.off) {
        rect(g2, x - 1, y, 2, R.h, sel ? "#8f9bff" : "#ff4d3a");
        const gx = X(c.target * S.seq.tpf / TICKS);
        if (Math.abs(gx - x) > 3) rect(g2, Math.min(gx, x), y + R.h - 4, Math.abs(gx - x), 2, sel ? "#8f9bff" : "#ff4d3a");
        if (sel || x - (lastFlag[c.track] ?? -99) > 26) { label(sel ? "flag sel" : "flag", x + 2, y + Math.max(0, R.h - (R.h >= 44 ? 24 : 16)), (c.delta > 0 ? "+" : "−") + Math.abs(c.delta)); lastFlag[c.track] = x; }
      } else rect(g2, x - 1, y, 2, R.h, sel ? "#8f9bff" : "#3ddc84");
    }
    if (S.seq && R.h >= 14) for (const i of R.used) label("track", 3, R.video(i) + R.h - (R.h >= 44 ? 24 : 16), "V" + (i + 1));
    if (reveal < 1) { rect(g2, W * reveal - 2, 0, 2, H, "#8f9bff"); g2.globalAlpha = 0.15; rect(g2, W * reveal - 60, 0, 60, H, "#8f9bff"); g2.globalAlpha = 1; }
    for (let i = used; i < pool.length; i++) if (pool[i].style.display !== "none") pool[i].style.display = "none";
    drawOver();
  }

  function drawOver() {
    o2.clearRect(0, 0, over.width, over.height);
    if (!S.seq) return;
    const k = OW / (seqEnd() * 1.05);
    if (S.song) for (const p of S.song.parts) rect(o2, p.start * k, 9, (p.end - p.start) * k, 3, "#5c5c66");
    rect(o2, V.t0 * k, 0, Math.max(3, W / V.pps * k), 16, "#3a3a40");
    for (const c of S.cuts) if (c.off) rect(o2, c.ticks / TICKS * k, 2, 2, 10, "#ff4d3a");
  }

  const lamps = [];
  for (let i = 0; i < 16; i++) {
    const d = document.createElement("div");
    d.className = "lamp" + ((i >> 2) & 1 ? " alt" : "") + (i % 4 === 3 ? " gap" : "") + "";
    $("lamps").appendChild(d); lamps.push({ el: d, v: 0, last: -1, base: (i >> 2) & 1 ? [64, 64, 71] : [84, 84, 92] });
  }
  const mix = (a, b, p) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
  let barNow = [43, 43, 46], barKey = "", pulse = 0, beatWas = null;
  // The metronome: the weight sits lower as the tempo rises, the arm is upright on every beat.
  const met = $("met"), mc = met.getContext("2d"), logo = $("logo");
  let metKey = "";
  const size = (c, w, h) => { c.width = w * scale; c.height = h * scale; c.style.width = w + "px"; c.style.height = h + "px"; };
  function metronome(c, w, h, sway, bpm, on) {
    const k = scale, cx = w / 2, line = (x0, y0, x1, y1, t, col) => { c.strokeStyle = col; c.lineWidth = t * k; c.lineCap = "round"; c.beginPath(); c.moveTo(x0 * k, y0 * k); c.lineTo(x1 * k, y1 * k); c.stroke(); };
    const shape = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k))); c.closePath(); c.fill(); };
    c.clearRect(0, 0, w * k, h * k);
    shape([[cx - w * 0.13, h * 0.03], [cx + w * 0.13, h * 0.03], [cx + w * 0.36, h * 0.97], [cx - w * 0.36, h * 0.97]], "#d9d9dd");
    shape([[cx - w * 0.085, h * 0.1], [cx + w * 0.085, h * 0.1], [cx + w * 0.215, h * 0.7], [cx - w * 0.215, h * 0.7]], "#1a1a1c");
    if (h > 60) for (let i = 0; i < 9; i++) line(cx - 3 - (i % 2 ? 0 : 3), h * (0.17 + i * 0.055), cx + 3 + (i % 2 ? 0 : 3), h * (0.17 + i * 0.055), 1, "#66666e");
    const a = sway * 0.42, px = cx, py = h * 0.7, len = h * 0.62, tip = [px + Math.sin(a) * len, py - Math.cos(a) * len], col = on ? "#3ddc84" : "#5b6bff";
    line(px, py, tip[0], tip[1], Math.max(1.5, h / 50), col);
    const f = 0.88 - 0.6 * Math.max(0, Math.min(1, (bpm - 50) / 150)), wx = px + Math.sin(a) * len * f, wy = py - Math.cos(a) * len * f, r = h * 0.05;
    const ux = Math.cos(a) * r * 1.3, uy = Math.sin(a) * r * 1.3, vx = Math.sin(a) * r, vy = -Math.cos(a) * r;
    shape([[wx - ux + vx, wy - uy + vy], [wx + ux + vx, wy + uy + vy], [wx + ux * 0.7 - vx, wy + uy * 0.7 - vy], [wx - ux * 0.7 - vx, wy - uy * 0.7 - vy]], col);
    shape([[cx - w * 0.215, h * 0.7], [cx + w * 0.215, h * 0.7], [cx + w * 0.23, h * 0.77], [cx - w * 0.23, h * 0.77]], "#d9d9dd");
  }
  size(logo, 24, 26); metronome(logo.getContext("2d"), 24, 26, 0.75, 120, false);
  let MW = 0, MH = 0;
  function drawMet(beat, on, listening) {
    const bpm = listening || (grid() ? S.info.bpm : 100), sway = listening || grid() ? Math.sin(Math.PI * beat) : 0, key = `${sway.toFixed(3)}|${bpm}|${on}|${MW}x${MH}`;
    if (key === metKey || !MW) return;
    metKey = key; metronome(mc, MW, MH, sway, bpm, on);
  }
  function paintHead() {
    const g = grid(), t = S.shown / TICKS, x = X(t), playing = S.moving && S.motion;
    let lit = -1, pos = "–", text = "", yes = false, no = false;
    if (g) {
      const beat = beatAt(g, t), p = position(beat);
      lit = p.index;
      pos = `${Math.max(0, p.bar)}:${p.beat}:${p.step}`;
      const whole = Math.floor(beat + 0.02);
      if (playing && beatWas !== null && whole === beatWas + 1) pulse = p.beat === 1 ? 1 : 0.6;
      beatWas = whole;
      if (!S.moving) {
        const d = checkFrame(g, Math.round(S.now / S.seq.tpf), S.seq.tpf, S.div).delta;
        yes = d === 0; no = !yes; text = yes ? "A tempo" : `${d > 0 ? "+" : "−"}${Math.abs(d)} fotogramm${Math.abs(d) === 1 ? "o" : "i"}`;
      }
    }
    const w = 2 + Math.round(pulse * 4);       // the playhead swells on every beat, more on the 1
    $("head").style.width = w + "px"; $("head").style.left = Math.round(x - w / 2 + 1) + "px";
    $("head").style.display = S.seq && x >= 0 && x <= W ? "block" : "none";
    $("bpm").style.color = mix([240, 240, 243], [143, 155, 255], pulse);
    pulse = pulse < 0.05 ? 0 : pulse * S.decay;
    if ($("pos").textContent !== pos) $("pos").textContent = pos;
    if ($("verdict").textContent !== text) $("verdict").textContent = text;
    cls($("verdict"), "yes", yes); cls($("verdict"), "no", no);
    lamps.forEach((l, i) => {
      l.v = i === lit ? 1 : S.motion ? l.v * S.decay : 0;
      const q = Math.round(l.v * 12);
      if (q !== l.last) { l.last = q; l.el.style.backgroundColor = mix(l.base, i === 0 ? [255, 255, 255] : [111, 125, 255], q / 12); }
    });
    if (S.progress !== null) drawMet(clock() / 430, false, 100);   // it keeps time while it listens
    else drawMet(g ? beatAt(g, t) : 0, yes);
    const want = $("bar").classList.contains("bad") ? [178, 42, 28] : $("bar").classList.contains("todo") ? [74, 90, 240] : [43, 43, 46];
    barNow = barNow.map((v, i) => (S.motion ? v + (want[i] - v) * (1 - S.decay) : want[i]));
    const key = barNow.map(Math.round).join();
    if (key !== barKey) { barKey = key; $("bar").style.backgroundColor = `rgb(${key})`; }
    $("prog").style.width = S.progress === null ? "0" : Math.round(S.progress * 100) + "%";
  }

  function refresh() {
    S.dirty = true;
    const g = grid(), n = offCuts().length, c = selected(), b = $("bpm");
    if (document.activeElement !== b) b.value = g ? String(+g.bpm.toFixed(3)).replace(".", ",") : "";
    const name = S.song ? base(S.song.path) : "Nessuna canzone in timeline";
    if ($("songName").textContent !== name) $("songName").textContent = name;
    $("songSwap").style.display = S.songs.length > 1 ? "block" : "none";
    cls($("analyze"), "quiet", !!g); cls($("analyze"), "off", !S.song || S.busy);
    const find = g ? "Trova di nuovo" : "Trova i BPM";
    if ($("analyze").textContent !== find) $("analyze").textContent = find;
    for (const id of ["halve", "double", "oneBack", "oneHere", "oneFwd", "nudgeBack", "nudgeFwd", "mark"]) cls($(id), "off", !g);
    for (const id of ["prevCut", "nextCut", "fixAll"]) $(id).style.display = n ? "block" : "none";
    $("fixOne").style.display = c && c.off && n > 1 ? "block" : "none";
    const all = n > 1 ? `Correggi tutti (${n})` : "Correggi";
    if ($("fixAll").textContent !== all) $("fixAll").textContent = all;
    document.querySelectorAll(".pick").forEach((e) => cls(e, "on", e.getAttribute("data-div") === S.div));
    $("tol").textContent = S.tol === 1 ? "1 fotogramma" : `${S.tol} fotogrammi`;
    $("follow").textContent = S.follow ? "Sì" : "No"; $("motion").textContent = S.motion ? "Sì" : "No";
    const empty = !S.seq ? "Apri una sequenza in Premiere." : !S.song ? "Metti la canzone su una traccia audio della sequenza." : "";
    $("empty").textContent = empty; $("empty").style.display = empty ? "flex" : "none";
    paintStatus();
  }

  // ---- actions --------------------------------------------------------------------------------
  const click = (id, fn) => {
    const el = $(id), run = () => { if (!el.classList.contains("off")) fn(); };
    el.setAttribute("role", "button"); el.setAttribute("tabindex", "0");
    el.addEventListener("click", run);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
  };
  function zoom(f, x = W / 2) { const t = Tm(x); S.pps *= f; clampView(); S.t0 = t - x / S.pps; clampView(); S.dirty = true; }
  function show(t) { const x = (t - S.t0) * S.pps; if (x < 40 || x > W - 40) { S.t0 = t - W / S.pps / 2; clampView(); } S.dirty = true; }

  async function runAnalysis() {
    const song = S.song;
    S.progress = 0;
    say("Leggo la canzone…");
    const buf = await host.readFile(song.path);
    const audio = await decodeAudio(buf, (p) => { S.progress = p * 0.6; say(`Leggo la canzone… ${Math.round(p * 100)}%`); });
    const r = await analyze(audio, (p) => { S.progress = 0.6 + p * 0.4; say(`Cerco i BPM… ${Math.round(p * 100)}%`); });
    if (!S.song || S.song.path !== song.path) return;
    if (r.error) { S.info = { ...S.info, wave: r.wave, duration: r.duration }; throw new Error(r.error); }
    setInfo({ bpm: r.bpm, first: r.first, drift: r.drift, wave: r.wave, duration: r.duration, known: true });
    S.fitted = false; sweep();
    const bpm = String(r.bpm).replace(".", ",");
    if (r.drift > 0.03) say(`${bpm} BPM, ma il tempo di questa canzone non è costante: la griglia può sbagliare di circa ${Math.round(r.drift * 1000)} ms.`, true);
    else say(`${bpm} BPM. Controlla che le righe blu cadano sui colpi della canzone.`);
  }

  async function fix(cuts) {
    const { trims, refused } = planFixes(cuts, S.seq.tpf);
    const why = refused.length ? ` ${refused.length} non corrett${refused.length === 1 ? "o" : "i"}: ${[...new Set(refused.map((r) => r.why))].join("; ")}.` : "";
    if (!trims.length) return say(`Nessun taglio spostato.${why}`, true);
    const r = await host.trim(trims);
    if (!r.wrong.length) slide(trims);
    S.sel = null; setSeq(r.state); S.sig = "";
    if (r.wrong.length) {
      S.errors.push(`trim: ${r.wrong.length}/${trims.length} diversi dal previsto`);
      return say(`Premiere ha applicato ${r.wrong.length} tagli in modo diverso dal previsto. Annulla con Ctrl/Cmd+Z e controlla.`, true);
    }
    const undo = r.undoSteps > 1 ? ` Per annullare: Ctrl/Cmd+Z ${r.undoSteps} volte.` : " Si annulla con Ctrl/Cmd+Z.";
    say(`${trims.length} ${trims.length === 1 ? "taglio spostato" : "tagli spostati"} sul beat.${undo}${why}`, refused.length > 0);
  }

  async function putMarkers() {
    const g = grid(), list = [];
    for (const p of S.song.parts) for (const l of lines(g, Math.max(0, p.start), Math.min(p.end, seqEnd()), S.div)) {
      const q = position(l.beat);
      list.push({ ticks: Math.round(l.t * TICKS / S.seq.tpf) * S.seq.tpf, name: `${q.bar}.${q.beat}${q.step > 1 ? "." + q.step : ""}`, color: q.index === 0 ? 1 : q.step === 1 ? 6 : 0 });
    }
    if (list.length > 1200) return say(`Sarebbero ${list.length} marker: scegli Beat o Battuta.`, true);
    say(`Metto ${list.length} marker…`);
    await host.clearMarkers();
    const n = await host.addMarkers(list);
    if (n !== list.length) return say(`Premiere ha creato ${n} marker su ${list.length}.`, true);
    say(`${n} marker sulla timeline. Con lo snap attivo i tagli ci si agganciano.`);
  }

  click("analyze", act(runAnalysis));
  click("songSwap", () => { if (S.songs.length < 2) return; const i = S.songs.findIndex((s) => s.path === S.song.path); pickSong(S.songs[(i + 1) % S.songs.length]); say(""); });
  click("halve", () => setInfo({ bpm: S.info.bpm / 2 }));
  click("double", () => setInfo({ bpm: S.info.bpm * 2 }));
  click("oneBack", () => setInfo({ first: S.info.first - 60 / S.info.bpm }));
  click("oneFwd", () => setInfo({ first: S.info.first + 60 / S.info.bpm }));
  click("oneHere", () => {
    const g = grid(), t = S.info.known ? nearest(g, S.now / TICKS, "beat") : S.now / TICKS;
    setInfo({ first: S.info.first + beatAt(g, t) * 60 / g.bpm });
  });
  click("nudgeBack", () => setInfo({ first: S.info.first - 0.005 }));
  click("nudgeFwd", () => setInfo({ first: S.info.first + 0.005 }));
  click("tap", () => {
    if (!S.song) return;
    const t = Date.now();
    if (S.taps.length && t - S.taps[S.taps.length - 1] > 2000) S.taps = [];
    S.taps.push(t); S.taps = S.taps.slice(-16);
    if (S.taps.length < 4) return say(`Batti ancora: ${4 - S.taps.length}…`);
    const bpm = Math.round(60000 * (S.taps.length - 1) / (t - S.taps[0]));
    if (bpm >= 30 && bpm <= 300) setInfo({ bpm });
  });
  const typed = () => {
    const v = parseFloat($("bpm").value.replace(",", "."));
    if (!S.song || !$("bpm").value) return refresh();
    if (!(v >= 30 && v <= 300)) { say("Scrivi un valore tra 30 e 300 BPM.", true); return; }
    if (!S.info || Math.abs(v - S.info.bpm) > 0.0005) setInfo({ bpm: v });
  };
  $("bpm").addEventListener("change", typed);
  $("bpm").addEventListener("keydown", (e) => { if (e.key === "Enter") { typed(); $("bpm").blur(); } });
  document.querySelectorAll(".pick").forEach((e) => { e.id = "pick-" + e.getAttribute("data-div"); click(e.id, () => { S.div = e.getAttribute("data-div"); say(""); rejudge(); }); });
  click("tol", () => { S.tol = (S.tol + 1) % 3; say(""); rejudge(); });
  click("zoomIn", () => zoom(1.5)); click("zoomOut", () => zoom(1 / 1.5));
  click("motion", () => { S.motion = !S.motion; store.set("motion", S.motion ? "1" : "0"); refresh(); });
  click("follow", () => { S.follow = !S.follow; refresh(); });
  const step = (dir) => act(async () => {
    const off = offCuts(), from = selected() ? selected().ticks : S.now;
    const c = dir > 0 ? off.find((x) => x.ticks > from) || off[0] : [...off].reverse().find((x) => x.ticks < from) || off[off.length - 1];
    S.sel = c.id; say(""); show(c.ticks / TICKS); await host.seek(c.ticks);
  });
  click("prevCut", step(-1)); click("nextCut", step(1));
  click("fixOne", act(() => fix([selected()])));
  click("fixAll", act(() => fix(offCuts())));
  click("mark", act(putMarkers));
  click("unmark", act(async () => { const n = await host.clearMarkers(); say(n ? `${n} marker tolti.` : "Non ci sono marker di In Time."); }));
  click("report", act(async () => {
    const q = S.seq, i = S.info || {};
    const text = [`In Time ${VERSION} (${host.name} ${host.version || ""})`, navigator.userAgent || "", `pannello ${W}x${H} dpr ${window.devicePixelRatio}`,
      q ? `sequenza ${(TICKS / q.tpf).toFixed(3)} fps, tracce V${q.video.length} A${q.audio.length}, clip ${q.video.map((t) => t.items.length)}, lettura ${S.timing} ms` : "nessuna sequenza",
      `canzone ${S.song ? S.song.path.split(".").pop() + ", pezzi " + JSON.stringify(S.song.parts) : "no"}`, `bpm ${i.bpm} first ${i.first} deriva ${i.drift}`,
      `tagli ${S.cuts.length}, fuori ${offCuts().map((c) => `${c.frame}:${c.delta}`).slice(0, 40).join(" ")}`, "errori:", ...S.errors].join("\n");
    await (navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : navigator.clipboard.setContent({ "text/plain": text }));
    say("Rapporto copiato negli appunti.");
  }));

  // ---- panes, guide, updates ------------------------------------------------------------------
  let openPane = null;
  const pane = (id) => {
    const from = openPane;
    if (id === from) return;
    openPane = id;
    if (id) {
      const el = $(id);
      for (const p of ["settings", "news"]) el.style.zIndex = p === id ? "2" : "1";
      el.style.display = "flex";
      tween("pane", 240, (p) => { el.style.left = Math.round((1 - p) * RW * 0.35) + "px"; el.style.opacity = String(p); }, () => { if (from) $(from).style.display = "none"; });
    } else { const el = $(from); tween("pane", 180, (p) => { el.style.left = Math.round(p * RW * 0.35) + "px"; el.style.opacity = String(1 - p); }, () => { el.style.display = "none"; }); }
  };
  click("openSettings", () => pane("settings"));
  document.querySelectorAll(".close").forEach((e, i) => { e.id = "close" + i; click(e.id, () => pane(null)); });
  const tour = makeTour($, root, () => store.set("tour", "1"), tween);
  click("openTour", () => { pane(null); tour.start(); });
  click("tourNext", tour.next); click("tourSkip", tour.end);

  const U = { found: null, busy: false, error: "", done: !!env.updatedFrom, hidden: false };
  function paintUpdate() {
    const u = U.found, text = U.busy ? "Scarico l'aggiornamento…" : U.error && u ? U.error : u ? `È uscita la versione ${u.version} di In Time.` : U.done ? `In Time è aggiornato alla versione ${VERSION}.` : "";
    const show = !!text && !U.hidden;
    if (show !== U.shown) {
      U.shown = show;
      $("strip").style.display = "flex";
      tween("strip", 260, (p) => { $("strip").style.height = Math.round(38 * (show ? p : 1 - p)) + "px"; }, () => { if (!show) $("strip").style.display = "none"; });
    }
    $("stripText").textContent = text;
    $("stripNews").style.display = U.busy ? "none" : "block";
    $("stripGo").style.display = u && !U.busy ? "block" : "none"; $("stripGo").textContent = U.error ? "Riprova" : "Aggiorna ora";
    $("stripClose").style.display = U.busy ? "none" : "block"; $("stripClose").textContent = u ? "Più tardi" : "Chiudi";
    cls($("openNews"), "dot", !!u);
    $("version").textContent = `Versione ${VERSION}`;
    $("updState").textContent = U.error || (u ? `Disponibile la ${u.version}: premi Aggiorna ora in alto.` : U.note || "Quando esce una versione nuova te lo dice qui e in alto.");
  }
  function openNews() {
    const list = $("newsList");
    list.textContent = "";
    const all = U.found ? [{ version: U.found.version, notes: U.found.notes || [], next: true }, ...RELEASES] : RELEASES;
    for (const rel of all) {
      const box = document.createElement("div"), t = document.createElement("div");
      box.className = "rel"; t.className = "t";
      t.textContent = `Versione ${rel.version}${rel.next ? ", da installare" : rel.version === VERSION ? ", in uso" : ""}`;
      box.appendChild(t);
      for (const n of rel.notes) { const d = document.createElement("div"); d.className = "d"; d.textContent = String(n); box.appendChild(d); }
      list.appendChild(box);
    }
    pane("news");
  }
  async function lookForUpdate(manual) {
    if (U.busy) return;
    try {
      const u = await checkUpdate(VERSION, env.feed);
      if (dead) return;
      if (u && (!U.found || U.found.version !== u.version)) U.hidden = false;
      if (manual) U.hidden = false;
      U.found = u; U.error = ""; U.note = u ? "" : "Hai già l'ultima versione.";
    } catch (e) { S.errors.push(`update: ${e.message}`); if (manual) U.note = "Non riesco a controllare: verifica la connessione."; }
    if (!dead) paintUpdate();
  }
  async function applyUpdate() {
    const u = U.found;
    if (!u || U.busy || S.busy) return;
    if ((u.shell || 1) > env.shell) { if (env.openUrl) await env.openUrl(u.download); return; }   // needs a new package: rare
    U.busy = true; U.error = ""; paintUpdate();
    try { await env.install(u.version, await downloadUpdate(u, env.feed), VERSION); }               // replaces this very panel
    catch (e) { S.errors.push(`update: ${e.stack || e}`); U.error = e.message; }
    U.busy = false;
    if (!dead) paintUpdate();
  }
  click("openNews", openNews); click("stripNews", openNews);
  click("stripGo", applyUpdate);
  const seen = () => { if (U.done && env.seenUpdate) env.seenUpdate(); U.done = false; };
  click("stripClose", () => { if (U.found) U.hidden = true; else seen(); paintUpdate(); });
  click("updCheck", () => { U.note = "Controllo…"; paintUpdate(); lookForUpdate(true); });
  paintUpdate();
  if (env.updatedFrom && env.seenUpdate) env.seenUpdate();

  // timeline: click selects a cut or moves the playhead; wheel scrolls, Alt + wheel zooms
  const time = $("time");
  let drag = false, seeking = false, want = null;
  async function seek(x) {
    want = Math.max(0, Tm(x)) * TICKS;
    if (S.seq) want = Math.round(want / S.seq.tpf) * S.seq.tpf;
    if (seeking) return;
    seeking = true;
    try { while (want !== null) { const t = want; want = null; await host.seek(t); S.now = t; if (drag) S.shown = t; } } catch (e) { fail(e); }
    seeking = false;
  }
  const local = (e, el) => e.clientX - el.getBoundingClientRect().left;
  time.addEventListener("pointerdown", (e) => {
    if (!S.seq) return;
    const x = local(e, time), y = e.clientY - time.getBoundingClientRect().top, R = rows();
    const hit = S.cuts.filter((c) => { const a = R.video(c.track), d = x - X(c.ticks / TICKS); return y >= a && y < a + R.h && d > -5 && d < (c.off ? 18 : 5); })
      .sort((a, b) => Math.abs(X(a.ticks / TICKS) - x) - Math.abs(X(b.ticks / TICKS) - x))[0];
    status = { text: "", bad: false };
    S.sel = hit ? hit.id : null; refresh();
    if (hit) return void seek(X(hit.ticks / TICKS));
    drag = true;
    try { time.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    seek(x);
  });
  time.addEventListener("pointermove", (e) => { if (drag) seek(local(e, time)); });
  for (const n of ["pointerup", "pointercancel"]) time.addEventListener(n, () => { drag = false; });
  time.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (e.altKey || e.ctrlKey || e.metaKey) return zoom(Math.exp(-e.deltaY * 0.004), local(e, time));
    S.t0 += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / S.pps; clampView(); S.dirty = true;
  });
  let panning = false;
  const pan = (e) => { S.t0 = local(e, $("over")) / OW * seqEnd() * 1.05 - W / S.pps / 2; clampView(); S.dirty = true; };
  $("over").addEventListener("pointerdown", (e) => { panning = true; try { $("over").setPointerCapture(e.pointerId); } catch (err) { /* optional */ } pan(e); });
  $("over").addEventListener("pointermove", (e) => { if (panning) pan(e); });
  for (const n of ["pointerup", "pointercancel"]) $("over").addEventListener(n, () => { panning = false; });

  // ---- loops ----------------------------------------------------------------------------------
  function measure() {
    const rw = root.clientWidth, rh = root.clientHeight;
    if (rw !== RW || rh !== RH) {
      RW = rw; RH = rh;
      const small = rw < 820, row = $("bpmRow");
      if (small && row.parentNode !== $("head1")) $("head1").insertBefore(row, $("analyze"));   // no room for the metronome: keep the number
      if (!small && row.parentNode !== $("left")) $("left").insertBefore(row, $("bpmBtns"));
      cls(root, "small", small); cls(root, "short", rh < 300);
      tour.place();
    }
    const mh = Math.max(0, Math.min(170, $("main").clientHeight - 82)), mw = Math.round(mh * 0.8);
    if (mh !== MH) { MH = mh; MW = mh > 40 ? mw : 0; size(met, MW, MW ? MH : 0); metKey = ""; }
    const w = time.clientWidth, h = time.clientHeight, ow = $("over").clientWidth;
    if (w === W && h === H && ow === OW) return;
    W = w; H = h; OW = ow;
    
    for (const [c, a, b] of [[cv, w, h], [over, ow, 14]]) { c.width = a * scale; c.height = b * scale; c.style.width = a + "px"; c.style.height = b + "px"; }
    clampView(); S.dirty = true;
  }
  let still = 0, sampled = 0, lastFrame = clock();
  // The host tells where the playhead is about 20 times a second; between readings it is carried forward.
  function advance() {
    const dt = Math.min(200, clock() - lastFrame);
    lastFrame = clock();
    S.decay = Math.exp(-dt / 90);
    const k = S.motion ? 1 - Math.exp(-dt / 70) : 1;
    if (S.moving && S.forward) {
      const want = S.now + Math.min(250, clock() - sampled) / 1000 * TICKS, gap = want - S.shown;
      S.shown = !S.motion || Math.abs(gap) > TICKS / 3 ? want : S.shown + dt / 1000 * TICKS + (gap - dt / 1000 * TICKS) * 0.2;
    } else S.shown = Math.abs(S.now - S.shown) < TICKS / 500 ? S.now : S.shown + (S.now - S.shown) * k;
    if (V.t0 !== S.t0 || V.pps !== S.pps) {
      const near = Math.abs(V.pps / S.pps - 1) < 0.002 && Math.abs(V.t0 - S.t0) * S.pps < 0.4;
      if (near || k === 1) { V.t0 = S.t0; V.pps = S.pps; }
      else {                                     // keep both ends of the view moving together
        const a = V.t0 + (S.t0 - V.t0) * k, e0 = V.t0 + W / V.pps, e1 = S.t0 + W / S.pps, e = e0 + (e1 - e0) * k;
        V.t0 = a; V.pps = W / (e - a);
      }
      S.dirty = true;
    }
  }
  const nextFrame = typeof requestAnimationFrame === "function" ? (f) => requestAnimationFrame(f) : (f) => setTimeout(f, 16);
  function frame() {
    if (dead) return;
    try {
      measure();
      if (S.seq && W && !S.fitted) { const g = grid(); S.fitted = true; S.t0 = 0; S.pps = g ? W / (16 * 4 * 60 / g.bpm) : W / seqEnd(); clampView(); }
      advance(); runTweens();
      if (S.dirty) { S.dirty = false; draw(); }
      paintHead();
    } catch (e) { fail(e); }
    nextFrame(frame);
  }
  async function headLoop() {
    if (dead) return;
    try {
      if (S.seq && !seeking && !S.busy) {
        const n = await host.playhead();
        still = n === S.now ? still + 1 : 0;
        if (n !== S.now) { S.forward = n > S.now && n - S.now < TICKS / 2; sampled = clock(); }
        S.moving = n !== S.now || (S.moving && still < 4);
        S.now = n;
        if (S.moving && S.follow && !drag) { const x = (n / TICKS - S.t0) * S.pps; if (x > W * 0.92 || x < 0) { S.t0 = n / TICKS - W * 0.08 / S.pps; clampView(); } }
      }
    } catch (e) { fail(e); }
    setTimeout(headLoop, 50);
  }
  async function seqLoop() {
    if (dead) return;
    let wait = 800;
    if (!S.busy && !S.moving && !drag) {
      const a = Date.now();
      try {
        const q = await host.snapshot(), sig = JSON.stringify(q);
        if (!S.busy && sig !== S.sig) { S.sig = sig; setSeq(q); }
      } catch (e) { fail(e); wait = 4000; }
      S.timing = Date.now() - a;
      wait = Math.max(wait, S.timing * 8);   // long sequences are read less often
    }
    setTimeout(seqLoop, wait);
  }
  refresh(); seqLoop(); headLoop(); nextFrame(frame);
  if (store.get("tour") !== "1") tour.start();
  lookForUpdate(false);
  const timer = setInterval(() => lookForUpdate(false), 3 * 3600 * 1000);
  return { S, tour, stop() { dead = true; clearInterval(timer); style.remove(); root.innerHTML = ""; } };
}
