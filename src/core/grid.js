import { T } from "../i18n.js";
// Grid maths. Times are in seconds of the sequence unless a name says otherwise.
// A grid is { bpm, first, parts }: `first` is a downbeat in song time, `parts` are the
// pieces of the song on the timeline: { start, end, in }.
export const TICKS = 254016000000;           // Premiere ticks in one second
export const DIVS = { bar: 4, beat: 1, half: 0.5, step: 0.25 };   // in beats
const EPS = 1e-6;

function partAt(parts, t) {
  let p = parts[0];
  for (const q of parts) if (q.start <= t + EPS) p = q;
  return p;
}
const toSong = (p, t) => t - p.start + p.in;
const toSeq = (p, s) => s - p.in + p.start;

export const beatAt = (g, t) => (toSong(partAt(g.parts, t), t) - g.first) * g.bpm / 60;

export function nearest(g, t, div) {
  const p = partAt(g.parts, t), len = DIVS[div] * 60 / g.bpm;
  return toSeq(p, g.first + Math.round((toSong(p, t) - g.first) / len) * len);
}

export function neighbour(g, t, div, dir) {
  const p = partAt(g.parts, t), len = DIVS[div] * 60 / g.bpm, x = (toSong(p, t) - g.first) / len;
  return toSeq(p, g.first + (dir > 0 ? Math.floor(x + 1.02) : Math.ceil(x - 1.02)) * len);
}

// All grid lines between t0 and t1: [{ t, beat }], beat counted from the first downbeat.
export function lines(g, t0, t1, div) {
  const out = [], d = DIVS[div], len = d * 60 / g.bpm;
  g.parts.forEach((p, i) => {
    const a = Math.max(t0, i ? p.start : -Infinity), b = Math.min(t1, i + 1 < g.parts.length ? g.parts[i + 1].start - EPS : Infinity);
    if (!(a <= b)) return;
    const last = Math.floor((toSong(p, b) - g.first) / len + EPS);
    for (let k = Math.ceil((toSong(p, a) - g.first) / len - EPS); k <= last; k++) out.push({ t: toSeq(p, g.first + k * len), beat: k * d });
  });
  return out;
}

// "bar:beat:step" like FL Studio. Bars before the first downbeat are 0, -1...
export function position(beat) {
  const s = Math.floor(beat * 4 + 0.02), bar = Math.floor(s / 16), r = s - bar * 16;
  return { bar: bar + 1, beat: Math.floor(r / 4) + 1, step: (r % 4) + 1, index: r };
}

// Distance of a frame from the closest grid line, in frames. 0 is as good as this frame rate allows.
export function checkFrame(g, frame, tpf, div) {
  const target = Math.round(nearest(g, frame * tpf / TICKS, div) * TICKS / tpf);
  return { target, delta: frame - target };
}

// Edit points on the video tracks. Two clips that touch share one cut.
export function findCuts(tracks, tpf) {
  const cuts = [];
  tracks.forEach((tr) => {
    const items = [...tr.items].sort((a, b) => a.start - b.start);
    items.forEach((it, i) => {
      const prev = items[i - 1], joined = prev && prev.end === it.start;
      cuts.push({ id: `${tr.index}:${it.start}`, track: tr.index, ticks: it.start, frame: Math.round(it.start / tpf), left: joined ? prev : null, right: it, before: prev || null });
      const next = items[i + 1];
      if (!next || next.start !== it.end)
        cuts.push({ id: `${tr.index}:${it.end}`, track: tr.index, ticks: it.end, frame: Math.round(it.end / tpf), left: it, right: null, after: next || null });
    });
  });
  return cuts.sort((a, b) => a.ticks - b.ticks || a.track - b.track);
}

export function judge(g, cuts, tpf, div, tolerance) {
  const last = cuts.reduce((m, c) => Math.max(m, c.frame), 0);
  return cuts.map((c) => {
    const r = checkFrame(g, c.frame, tpf, div);
    // The very start and the very end of the video are not edits.
    const border = (c.frame === 0 && !c.left) || (c.frame === last && !c.right);
    return { ...c, ...r, border, off: !border && Math.abs(r.delta) > tolerance };
  });
}

// Turns off-beat cuts into trims, refusing those that Premiere could not do cleanly.
export function planFixes(cuts, tpf) {
  const edges = new Map(), trims = [], refused = [];
  const now = (it) => edges.get(it) || { start: it.start, end: it.end };
  for (const c of cuts) {
    const to = c.target * tpf, move = to - c.ticks;
    const no = (why) => refused.push({ cut: c, why });
    if (!move) continue;
    if (to < 0) { no(T("il beat cade prima dell'inizio della sequenza", "the beat falls before the start of the sequence")); continue; }
    if ((c.left && c.left.transEnd) || (c.right && c.right.transStart)) { no(T("c'è una transizione sul taglio", "there's a transition on the cut")); continue; }
    if ([c.left, c.right].some((i) => i && i.speed !== 1)) { no(T("la clip ha la velocità modificata", "the clip's speed was changed")); continue; }
    if (c.right && !c.right.still && c.right.in + move < 0) { no(T("la clip a destra non ha altro materiale prima del taglio", "the clip on the right has no more footage before the cut")); continue; }
    if (c.left && !c.left.still && c.left.mediaEnd != null && c.left.out + move > c.left.mediaEnd) { no(T("la clip a sinistra non ha altro materiale dopo il taglio", "the clip on the left has no more footage after the cut")); continue; }
    if (c.left && to - now(c.left).start < tpf) { no(T("la clip a sinistra sparirebbe", "the clip on the left would disappear")); continue; }
    if (c.right && now(c.right).end - to < tpf) { no(T("la clip a destra sparirebbe", "the clip on the right would disappear")); continue; }
    if (c.left && !c.right && c.after && to > now(c.after).start) { no(T("coprirebbe la clip successiva", "it would cover the next clip")); continue; }
    if (c.right && !c.left && c.before && to < now(c.before).end) { no(T("coprirebbe la clip precedente", "it would cover the previous clip")); continue; }
    if (c.left) edges.set(c.left, { ...now(c.left), end: to });
    if (c.right) edges.set(c.right, { ...now(c.right), start: to });
    trims.push({ cut: c, from: c.ticks, to, move });
  }
  return { trims, refused };
}

// How the edit stands. Borders are not edits, so they don't count.
export function summary(cuts) {
  const all = cuts.filter((c) => !c.border), off = all.filter((c) => c.off), same = new Map();
  // Most cuts off by the very same amount: it is more likely the grid that is in the wrong place.
  for (const c of all) same.set(c.delta, (same.get(c.delta) || 0) + 1);
  const [shift, times] = [...same].sort((a, b) => b[1] - a[1])[0] || [0, 0];
  return { all: all.length, off: off.length, worst: Math.max(0, ...off.map((c) => Math.abs(c.delta))), shift: shift && times >= 4 && times >= all.length * 0.6 ? shift : 0 };
}

// Timecode as Premiere writes it. Drop frame skips numbers, not frames: 2 a minute at 29.97, 4 at 59.94.
export function timecode(frame, fps, drop) {
  const two = (n) => String(n).padStart(2, "0"), base = Math.round(fps);
  let f = Math.max(0, frame);
  if (drop) {
    const d = base / 15, min = base * 60 - d, ten = min * 10 + d, r = f % ten;
    f += d * 9 * Math.floor(f / ten) + (r >= base * 60 ? d * (1 + Math.floor((r - base * 60) / min)) : 0);
  }
  const s = Math.floor(f / base);
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}${drop ? ";" : ":"}${two(f % base)}`;
}
