// Premiere before 25.6: the same requests as premiere.js, answered by cep/host.jsx through CEP.
import { T } from "../i18n.js";
import { TICKS } from "../core/grid.js";
const AUDIO = /\.(wav|wave|aif|aiff|mp3|m4a|aac|flac|ogg|oga|opus)$/i;
const STILL = /\.(png|jpe?g|tiff?|psd|gif|bmp|webp)$/i;

// evaluate(script, callback) is CEP's evalScript; readFile is node's, with a callback.
// decode: the browser's own decoder, for what core/decode.js can't read.
export function cepHost(evaluate, readFile, decode) {
  let live = null;
  const ask = (name, ...args) => new Promise((done, fail) => {
    const list = JSON.stringify(args).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
    evaluate(`InTime.call(${JSON.stringify(name)}, ${list})`, (text) => {
      let r;
      try { r = JSON.parse(text); } catch (e) { return fail(new Error(`${T("Premiere non risponde", "Premiere doesn't answer")} (${name}: ${String(text).slice(0, 80)}).`)); }
      if (r.error) fail(new Error(r.error + (r.line ? ` (${T("riga", "line")} ${r.line})` : ""))); else done(r.value);
    });
  });
  const need = () => { if (!live) throw new Error(T("Apri una sequenza in Premiere.", "Open a sequence in Premiere.")); return live; };

  async function snapshot() {
    const q = await ask("snapshot");
    if (!q) return (live = null);
    const tpf = Number(q.tpf), fps = TICKS / tpf;
    const track = (video) => (t, index) => ({ index, blind: 0, items: t.items.map((c) => {
      const at = (v) => (video ? Math.round(Number(v) / tpf) * tpf : Number(v)), start = at(c.start), end = at(c.end), from = Number(c.in);
      const still = !c.path || STILL.test(c.path), out = from + end - start;
      const over = (edge) => t.spans.some(([a, b]) => Number(a) <= edge && Number(b) >= edge);
      // getOutPoint is the out mark, if someone has set one: what is already in use is certainly there.
      return { start, end, in: from, out, speed: c.speed, name: c.name, path: c.path, mediaId: c.mediaId || c.name, still,
        mediaEnd: still || !Number(c.mediaEnd) ? null : Math.max(Number(c.mediaEnd), out), transStart: over(start), transEnd: over(end) };
    }).sort((a, b) => a.start - b.start) });
    live = { id: q.id, name: q.name, drop: (q.format === 102 || q.format === 106) && Math.min(Math.abs(fps - 29.97), Math.abs(fps - 59.94)) < 0.01,
      tpf, zero: Math.round(Number(q.zero) / tpf) || 0, end: Number(q.end), video: q.video.map(track(true)), audio: q.audio.map(track(false)) };
    return live;
  }

  const s = (n) => String(Math.round(n));
  const edges = (i) => ({ start: s(i.start), end: s(i.end), in: s(i.in), still: i.still });

  let tail = Promise.resolve();
  const queued = (fn) => (...args) => { const r = tail.then(() => fn(...args)); tail = r.catch(() => {}); return r; };
  const api = {
    name: "premiere CEP", trouble: "",
    get undoHint() { return T("Per annullare: clicca sulla timeline e premi più volte Ctrl+Z (Cmd+Z su Mac), finché i tagli tornano com'erano.", "To undo: click the timeline and press Ctrl+Z (Cmd+Z on Mac) until the cuts are back where they were."); },
    snapshot,
    canRead: (path) => AUDIO.test(path),
    decode, get formats() { return T("WAV, AIFF, MP3 o M4A", "WAV, AIFF, MP3 or M4A"); },
    // Trims that keep the length are noticed when the pointer comes back to the panel; the rest, here.
    watch(cb) {
      let last = null, asking = false;
      const timer = setInterval(async () => {
        if (asking || (typeof document !== "undefined" && document.hidden)) return;
        asking = true;
        try { const now = await queued(() => ask("pulse"))(); if (last !== null && now !== last) cb(); last = now; } catch (e) { api.trouble = `controllo: ${e.message}`; }
        asking = false;
      }, 2000);
      return () => clearInterval(timer);
    },
    async seek(ticks) { await ask("seek", need().id, s(Math.max(0, ticks))); },
    async playhead() { return Number(await ask("playhead", need().id)); },
    async readFile(path) {
      const plain = path.replace(/^\\\\\?\\(UNC\\)?/, (m, unc) => (unc ? "\\\\" : ""));
      const raw = await new Promise((done, fail) => readFile(plain, (e, b) => (e ? fail(e) : done(b))));
      return new Uint8Array(raw).buffer;       // a copy that belongs to this page
    },
    async trim(trims) {
      const before = need(), now = await snapshot();
      if (!now || now.id !== before.id) throw new Error(T("La sequenza aperta è cambiata: riprova.", "Another sequence is open now: try again."));
      const state = new Map();                  // clip of this reading -> its edges, as the cuts go by
      const locate = (cut, it) => {
        if (!it) return null;
        const f = now.video[cut.track] && now.video[cut.track].items.find((x) => x.start === it.start && x.end === it.end && x.in === it.in && x.mediaId === it.mediaId);
        if (!f) throw new Error(T("La sequenza è cambiata nel frattempo: riprova.", "The sequence has changed in the meantime: try again."));
        if (!state.has(f)) state.set(f, { ...f });
        return state.get(f);
      };
      const jobs = trims.map((t) => ({ ...t, left: locate(t.cut, t.cut.left), right: locate(t.cut, t.cut.right) }));
      let n = 0;
      for (const { cut, to, move, left, right } of jobs) {
        const l = left && { was: edges(left), want: edges({ ...left, end: to }) }, r = right && { was: edges(right), want: edges({ ...right, start: to, in: right.still ? right.in : right.in + move }) };
        const a = await ask("cut", now.id, cut.track, (move < 0 ? [l, r] : [r, l]).filter(Boolean));
        if (!a.ok) {
          api.trouble = `taglio ${cut.frame}: ${a.got}`;
          throw new Error(T(`Premiere non ha spostato bene il taglio e mi sono fermato (${n} spostati su ${jobs.length}). ${a.back ? "Quel taglio è tornato com'era." : "Annulla con Ctrl+Z e controllalo."} Manda il rapporto tecnico dalle Impostazioni.`,
            `Premiere didn't move the cut properly, so I stopped (${n} of ${jobs.length} moved). ${a.back ? "That cut is back where it was." : "Undo with Ctrl+Z and check it."} Send the technical report from Settings.`));
        }
        if (left) left.end = to;
        if (right) { right.start = to; if (!right.still) right.in += move; }
        n++;
      }
      const after = await snapshot();
      const near = (a, b, k = 0.5) => Math.abs(a - b) < after.tpf * k;
      const wrong = jobs.filter(({ cut, to, move }) => {
        const items = after.video[cut.track].items;
        return !((!cut.left || items.some((x) => near(x.end, to) && x.mediaId === cut.left.mediaId))
          && (!cut.right || items.some((x) => near(x.start, to) && x.mediaId === cut.right.mediaId && (x.still || near(x.in, cut.right.in + move, 0.75)))));
      }).map((j) => j.cut);
      return { state: after, wrong, undoSteps: 1 };
    },
    async clearMarkers() { return ask("clearMarkers", need().id); },
    async markerCount() { return ask("markerCount", need().id); },
    async addMarkers(list) {
      const { id } = need();
      let n = 0;
      for (let i = 0; i < list.length; i += 100) n += await ask("addMarkers", id, list.slice(i, i + 100).map((m) => ({ at: m.ticks / TICKS, name: m.name, color: m.color })));
      return n;
    },
  };
  for (const k of ["snapshot", "seek", "playhead", "trim", "clearMarkers", "addMarkers", "markerCount"]) api[k] = queued(api[k]);
  return api;
}
