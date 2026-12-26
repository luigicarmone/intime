// The same panel on a simulated sequence, to try it in a browser without Premiere.
import { TICKS } from "./core/grid.js";
import { makeBeat, toWav } from "./core/beatmaker.js";
import { SCENES } from "./demo-scenes.js";
import { makeShell } from "./shell.js";

const TPF = TICKS / 25, player = new Audio();
let buffer, seq, history = [], markers = 0, changed = () => {};

function edit(duration, bpm, first) {
  const T = 60 / bpm, end = Math.floor(duration * 25), slips = [0, 0, 2, 0, -1, 0, 0, 3, 0, 0, -4, 0, 0];
  const cuts = [0];
  for (let b = 0, i = 0; ; i++) {
    b += [4, 4, 2, 2, 4, 1, 1, 2, 4, 8][i % 10];
    const f = Math.round((first + b * T) * 25) + slips[i % slips.length];
    if (f > end - 10) break;
    cuts.push(f);
  }
  cuts.push(end);
  const clip = (a, b, n) => ({ start: a * TPF, end: b * TPF, in: 100 * TPF, out: (100 + b - a) * TPF, mediaEnd: 1e5 * TPF, speed: 1, name: n, mediaId: n + a, path: SCENES[n.replace(/ \d+$/, "")] || SCENES.palco, still: true });
  const v1 = cuts.slice(1).map((e, i) => clip(cuts[i], e, `${["palco", "primo piano", "auto", "tetto"][i % 4]} ${i + 1}`));
  if (v1[9]) { v1[8].transEnd = true; v1[9].transStart = true; }
  const v2 = [10, 14, 21].filter((i) => cuts[i + 1]).map((i) => clip(cuts[i] + 12, cuts[i + 1] - (i === 14 ? 5 : 0), "insert"));
  return { video: [{ index: 0, items: v1 }, { index: 1, items: v2 }], end: end * TPF };
}
function load(buf, name, duration, bpm, first) {
  buffer = buf; history = []; markers = 0;
  player.src = URL.createObjectURL(new Blob([buf]));
  const e = edit(duration, bpm, first);
  seq = { id: "demo-" + name + Date.now(), name: "Demo", tpf: TPF, zero: 90000, drop: false, ...e, audio: [{ index: 0, items: [{ start: 0, end: e.end, in: 0, out: e.end, speed: 1, name, path: "/demo/" + name, mediaId: name }] }] };
  changed();
}
const copy = () => JSON.parse(JSON.stringify(seq));

const host = {
  name: "demo", canRead: (p) => /\.(wav|aiff?|mp3)$/i.test(p),
  snapshot: async () => copy(),
  watch: (cb) => { changed = cb; return () => { changed = () => {}; }; },
  seek: async (t) => { player.currentTime = t / TICKS + 0.0001; },
  playhead: async () => player.currentTime * TICKS,
  readFile: async () => buffer.slice(0),
  async trim(list) {
    history.push(copy());
    for (const { cut, to, move } of list) {
      const items = seq.video[cut.track].items;
      const l = cut.left && items.find((i) => i.mediaId === cut.left.mediaId), r = cut.right && items.find((i) => i.mediaId === cut.right.mediaId);
      if (l) { l.end = to; l.out += move; }
      if (r) { r.start = to; r.in += move; }
    }
    return { state: copy(), wrong: [], undoSteps: 1 };
  },
  markerCount: async () => markers,
  clearMarkers: async () => { const n = markers; markers = 0; return n; },
  addMarkers: async (l) => (markers = l.length),
};

const b = makeBeat({ bpm: 140, bars: 32, first: 0.37 });
load(toWav(b), "beat di prova.wav", b.duration, 140, 0.37);
// Same start-up as in Premiere, with the data folder kept in the browser's storage.
const disk = {
  readFile: async (p) => { const v = localStorage.getItem("disk:" + p); if (v === null) throw new Error("manca " + p); return v; },
  writeFile: async (p, v) => localStorage.setItem("disk:" + p, v), mkdir: async () => {}, unlink: async (p) => localStorage.removeItem("disk:" + p),
};
makeShell({ fs: disk, bundled: window.__intime, env: { root: document.getElementById("root"), host, hostVersion: "browser", feed: "update/", scale: Math.max(1, window.devicePixelRatio || 1) } })();

const $ = (id) => document.getElementById(id);
$("play").onclick = () => (player.paused ? player.play() : player.pause());
player.onplay = player.onpause = () => { $("play").textContent = player.paused ? "Play" : "Pausa"; };
$("undo").onclick = () => { if (history.length) seq = history.pop(); changed(); };
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const buf = await f.arrayBuffer(), a = new Audio(URL.createObjectURL(f));
  a.onloadedmetadata = () => load(buf, f.name, a.duration, 120, 0.2);
  a.onerror = () => load(buf, f.name, 120, 120, 0.2);
};
