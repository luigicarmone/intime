import { T } from "../i18n.js";
// Finds tempo, beat phase and a likely downbeat of a track with a steady tempo.
const pause = () => new Promise((r) => setTimeout(r, 0));
const N = 1024, HOP = 256;

function makeFft() {
  const cos = new Float32Array(N / 2), sin = new Float32Array(N / 2), rev = new Uint16Array(N), win = new Float32Array(N);
  for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = -Math.sin(2 * Math.PI * i / N); }
  for (let i = 0, j = 0; i < N; i++) { rev[i] = j; let b = N >> 1; while (j & b) { j ^= b; b >>= 1; } j |= b; }
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  const re = new Float32Array(N), im = new Float32Array(N);
  return (x, at, mag) => {
    for (let i = 0; i < N; i++) { re[rev[i]] = (x[at + i] || 0) * win[i]; im[i] = 0; }
    for (let s = 2; s <= N; s <<= 1) {
      const h = s >> 1, step = N / s;
      for (let i = 0; i < N; i += s) for (let k = 0, t = 0; k < h; k++, t += step) {
        const a = i + k, b = a + h;
        const r = re[b] * cos[t] - im[b] * sin[t], q = re[b] * sin[t] + im[b] * cos[t];
        re[b] = re[a] - r; im[b] = im[a] - q; re[a] += r; im[a] += q;
      }
    }
    for (let i = 0; i <= N / 2; i++) mag[i] = Math.log1p(100 * Math.sqrt(re[i] * re[i] + im[i] * im[i]) / N);
  };
}

// Spectral flux: how much new energy appears at each hop.
async function onsets(x, sr, progress) {
  const fft = makeFft(), frames = Math.max(0, Math.floor((x.length - N) / HOP));
  const all = new Float32Array(frames);
  let prev = new Float32Array(N / 2 + 1), cur = new Float32Array(N / 2 + 1);
  for (let f = 0; f < frames; f++) {
    fft(x, f * HOP, cur);
    let s = 0;
    for (let k = 1; k <= N / 2; k++) { const d = cur[k] - prev[k]; if (d > 0) s += d; }
    all[f] = f ? s : 0;
    [prev, cur] = [cur, prev];
    if (f % 1000 === 999) { progress(f / frames); await pause(); }
  }
  let mean = 0;
  for (const v of all) mean += v;
  mean /= frames || 1;
  for (let i = 0; i < frames; i++) all[i] -= mean;
  return all;
}

function autocorrelation(env, max) {
  const ac = new Float32Array(max);
  for (let l = 0; l < max; l++) {
    let s = 0;
    for (let i = l; i < env.length; i++) s += env[i] * env[i - l];
    ac[l] = s / (env.length - l);
  }
  const z = ac[0] || 1;
  for (let l = 0; l < max; l++) ac[l] /= z;
  return ac;
}

function coarseTempo(env, rate) {
  const ac = autocorrelation(env, Math.min(env.length >> 1, Math.ceil(rate * 7)));
  const at = (lag) => { const i = Math.floor(lag), f = lag - i; return i + 1 < ac.length ? ac[i] * (1 - f) + ac[i + 1] * f : 0; };
  const score = (b) => { const l = 60 * rate / b; return at(l) + at(2 * l) + at(4 * l) + 0.5 * at(8 * l) + 0.5 * at(l / 2); };
  let best = 120, top = -Infinity;
  for (let b = 70; b < 180; b += 0.25) { const s = score(b); if (s > top) { top = s; best = b; } }
  // Half and double tempo sound alike to a machine: stay in the range people write on beats.
  return best < 80 ? best * 2 : best >= 160 ? best / 2 : best;
}

// Strength of a pulse at `bpm` over the whole song: the longer the song, the sharper the peak.
function pulse(env, rate, bpm) {
  let sum = 0;
  for (const h of [1, 2, 4]) {
    const w = 2 * Math.PI * h * bpm / 60 / rate, c = Math.cos(w), s = Math.sin(w);
    let a = 1, b = 0, re = 0, im = 0;
    for (let i = 0; i < env.length; i++) {
      re += env[i] * a; im += env[i] * b;
      const t = a * c - b * s; b = a * s + b * c; a = t;
    }
    sum += Math.sqrt(re * re + im * im);
  }
  return sum;
}

async function fineTempo(env, rate, start) {
  let best = start, top = -1;
  for (const [span, step] of [[0.8, 0.04], [0.05, 0.005], [0.006, 0.001]]) {
    const mid = best;
    for (let b = mid - span; b <= mid + span; b += step) {
      const v = pulse(env, rate, b);
      if (v > top) { top = v; best = b; }
    }
    await pause();
  }
  // Producers use round tempos: prefer one when the song can't tell the difference.
  for (const r of [Math.round(best), Math.round(best * 2) / 2])
    if (Math.abs(r - best) < 0.06 && pulse(env, rate, r) > 0.985 * top) return r;
  return Math.round(best * 1000) / 1000;
}

// Attack curves with a 3 ms step, to place the beat more precisely than the FFT can.
function attacks(x, sr) {
  const B = 64, n = Math.floor(x.length / B), rate = sr / B;
  const full = new Float32Array(n), low = new Float32Array(n);
  const a = 1 - Math.exp(-2 * Math.PI * 140 / sr);
  let l1 = 0, l2 = 0;
  for (let i = 0; i < n; i++) {
    let e = 0, g = 0;
    for (let k = i * B; k < (i + 1) * B; k++) { l1 += a * (x[k] - l1); l2 += a * (l1 - l2); e += x[k] * x[k]; g += l2 * l2; }
    full[i] = Math.log1p(200 * Math.sqrt(e / B)); low[i] = Math.log1p(200 * Math.sqrt(g / B));
  }
  const rise = (v) => { const o = new Float32Array(n); for (let i = 4; i < n; i++) o[i] = Math.max(0, v[i] - v[i - 4]); return o; };
  return { rate, full: rise(full), low: rise(low), level: full };
}

function fold(curve, rate, period, from = 0, to = curve.length) {
  const bins = Math.max(8, Math.round(period * rate)), out = new Float32Array(bins);
  for (let i = from; i < to; i++) { const ph = (i / rate / period) % 1; out[Math.floor(ph * bins) % bins] += curve[i]; }
  const sm = new Float32Array(bins);
  for (let i = 0; i < bins; i++) sm[i] = (out[(i + bins - 1) % bins] + 2 * out[i] + out[(i + 1) % bins]) / 4;
  let sum = 0; for (const v of sm) sum += v;
  for (let i = 0; i < bins; i++) sm[i] *= bins / (sum || 1);
  return sm;
}

const ATTACK_LAG = 0.004;                    // the curve peaks this long after the hit (measured on synthetic drums)
const argmax = (v) => { let k = 0; for (let i = 1; i < v.length; i++) if (v[i] > v[k]) k = i; return k; };

export function findPhase(att, bpm) {
  const period = 60 / bpm;
  const f = fold(att.full, att.rate, period), g = fold(att.low, att.rate, period);
  const sum = f.map((v, i) => v + g[i]);
  return ((argmax(sum) + 0.5) / sum.length) * period - ATTACK_LAG;
}

// How far the beat wanders from a rigid grid, in seconds: large values mean a live or variable tempo.
// Compares each section's beat pattern with the previous one and adds up the shifts.
export function wander(att, bpm) {
  const half = 30 / bpm, dur = att.full.length / att.rate, parts = Math.min(12, Math.floor(dur / 8));
  let prev = null, pos = 0, lo = 0, hi = 0;
  for (let p = 0; p < parts; p++) {
    const v = fold(att.full, att.rate, half, Math.floor(p * att.full.length / parts), Math.floor((p + 1) * att.full.length / parts));
    const n = v.length;
    if (Math.max(...v) < 1.8) continue;      // no clear beat here: an intro, a pause
    if (prev) {
      let best = 0, top = -1;
      for (let k = -(n >> 2); k <= n >> 2; k++) {
        let s = 0;
        for (let i = 0; i < n; i++) s += prev[i] * v[(i + k + n) % n];
        if (s > top) { top = s; best = k; }
      }
      pos += best / n * half; lo = Math.min(lo, pos); hi = Math.max(hi, pos);
    }
    prev = v;
  }
  return hi - lo;
}

export function findDownbeat(att, bpm, phase) {
  const period = 60 / bpm, beats = Math.floor((att.full.length / att.rate - phase) / period) - 1;
  const low = [0, 0, 0, 0], change = [0, 0, 0, 0], level = [];
  const cum = new Float64Array(att.level.length + 1);
  for (let i = 0; i < att.level.length; i++) cum[i + 1] = cum[i] + att.level[i];
  for (let b = 0; b < beats; b++) {
    const i = Math.round((phase + b * period) * att.rate), j = Math.round((phase + (b + 1) * period) * att.rate);
    let m = 0;
    for (let k = Math.max(0, i - 6); k <= i + 10; k++) m = Math.max(m, att.low[k] || 0);
    low[b & 3] += m;
    level.push((cum[Math.min(j, cum.length - 1)] - cum[Math.max(0, i)]) / (j - i));
  }
  for (let b = 4; b + 4 <= level.length; b++) {
    const before = (level[b - 1] + level[b - 2] + level[b - 3] + level[b - 4]) / 4;
    const after = (level[b] + level[b + 1] + level[b + 2] + level[b + 3]) / 4;
    change[b & 3] += (after - before) ** 2;  // drops and new sections start on the 1
  }
  const norm = (v) => { const s = v.reduce((a, b) => a + b, 0) || 1; return v.map((x) => x * 4 / s); };
  const a = norm(low), c = norm(change);
  return argmax(a.map((v, i) => v + c[i]));
}

// Peak pairs for drawing: overall and bass, 100 per second.
function waveform(x, sr) {
  const step = Math.round(sr / 100), n = Math.ceil(x.length / step), all = new Float32Array(n), bass = new Float32Array(n);
  const a = 1 - Math.exp(-2 * Math.PI * 150 / sr);
  let l = 0, m = 0, top = 1e-6;
  for (let i = 0; i < n; i++) {
    let p = 0, q = 0;
    for (let k = i * step; k < Math.min(x.length, (i + 1) * step); k++) {
      l += a * (x[k] - l); m += a * (l - m);
      p = Math.max(p, Math.abs(x[k])); q = Math.max(q, Math.abs(m));
    }
    all[i] = p; bass[i] = q; top = Math.max(top, p);
  }
  for (let i = 0; i < n; i++) { all[i] /= top; bass[i] /= top; }
  return { rate: sr / step, all, bass };
}

export async function analyze({ samples, sr, duration }, progress = () => {}) {
  const wave = waveform(samples, sr);
  if (duration < 8) return { error: T("La canzone è troppo corta per trovare i BPM: scrivili a mano.", "The song is too short to find the BPM."), wave, duration };
  const env = await onsets(samples, sr, (p) => progress(p * 0.8));
  const rate = sr / HOP;
  const bpm = await fineTempo(env, rate, coarseTempo(env, rate));
  progress(0.9); await pause();
  const att = attacks(samples, sr), phase = findPhase(att, bpm);
  const first = phase + findDownbeat(att, bpm, phase) * 60 / bpm;
  const drift = wander(att, bpm);
  progress(1);
  return { bpm, first, drift, wave, duration };
}
