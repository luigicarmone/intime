// The panel: one cut at a time, with the frame that goes out, the one that comes in and how far the beat is;
// below, all the cuts. Settings show a timeline to put the beats in the right place.
// Nothing moves on its own: the page is written only when something has changed, and Premiere is
// asked one thing at a time (see host/premiere.js).
import { decodeAudio } from "./core/decode.js";
import { analyze } from "./core/analyze.js";
import { TICKS, lines, position, findCuts, judge, planFixes, summary, timecode } from "./core/grid.js";
import { checkUpdate, downloadUpdate } from "./update.js";
import { T, language, setLanguage, fromLocale, fill } from "./i18n.js";
import html from "./view/app.html";
import css from "./view/app.css";
import { picture } from "./view/picture.js";
import RELEASES from "../CHANGELOG.json";

const $ = (id) => document.getElementById(id);
export const VERSION = RELEASES[0].version;
const QUIET = 700, WAVE = 58, INK = "#03190c";
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* only a convenience */ } } };
const base = (p) => p.split(/[\\/]/).pop();
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const comma = (n, d = 2) => String(+n.toFixed(d)).replace(".", T(",", "."));
const cutsOf = (n) => many(n, T("taglio", "cut"), T("tagli", "cuts")), framesOf = (n) => many(n, T("fotogramma", "frame"), T("fotogrammi", "frames"));
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const text = (id, v) => { const el = $(id); if (el.textContent !== v) el.textContent = v; };
const show = (id, on, how = "flex") => { const v = on ? how : "none", el = $(id); if (el.style.display !== v) el.style.display = v; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Premiere's language, until one is chosen in Settings. Changing it starts the panel again.
export function startUi(host, env) {
  let live;
  const run = (page) => {
    setLanguage(store.get("intime.lang") || fromLocale(env.locale || navigator.language));
    if (env.onLanguage) env.onLanguage(language());
    live = panel(host, { ...env, page, relaunch: (l) => { store.set("intime.lang", l); live.stop(); run("options"); } });
  };
  run();
  return { get S() { return live.S; }, stop: () => live.stop() };
}

function panel(host, env) {
  const { root } = env;
  let dead = false;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  root.innerHTML = fill(html);

  const S = {
    seq: null, sig: "", songs: [], song: null, info: null,   // info: { bpm, first, drift, wave }
    cuts: [], sum: summary([]), hard: new Map(),      // hard: cut id -> why it can't be moved
    sel: null, at: 0, div: ["bar", "half"].find((d) => d === store.get("intime.div")) || "beat", tol: Number(store.get("intime.tol")) || 0,
    marks: "off", busy: false, progress: null, note: null, zoom: null, tried: new Set(), errors: [], timing: 0,
  };
  const visible = () => root.clientWidth > 0 && !document.hidden;
  const grid = () => (S.song && S.info && S.info.bpm ? { bpm: S.info.bpm, first: S.info.first, parts: S.song.parts } : null);
  const mine = () => S.cuts.filter((c) => !c.border);
  const off = () => mine().filter((c) => c.off);
  const fixable = () => off().filter((c) => !S.hard.has(c.id));
  const chosen = () => S.cuts.find((c) => c.id === S.sel);
  const tc = (ticks) => timecode(Math.round(ticks / S.seq.tpf) + (S.seq.zero || 0), TICKS / S.seq.tpf, S.seq.drop);

  // ---- one job at a time ----------------------------------------------------------------------
  // note: { title, detail, kind } takes the place of the usual sentence until something changes.
  function fail(e) {
    S.errors.push(`${new Date().toISOString()} ${e.stack || e}`); S.errors = S.errors.slice(-10);
    S.note = { title: T("Qualcosa non è andato", "Something went wrong"), detail: e.message || String(e), kind: "bad" };
  }
  async function job(fn) {
    if (S.busy) return;
    const said = S.note;
    S.busy = true; paint();
    try { await fn(); } catch (e) { fail(e); }
    if (S.note && S.note !== said) root.scrollTop = 0;       // the words are at the top of the page
    S.busy = false; S.progress = null; paint();
    if (stale) read();
  }

  // ---- song memory ----------------------------------------------------------------------------
  const pack = (v) => Array.from(v, (x) => String.fromCharCode(48 + Math.round(Math.min(1, x) * 70))).join("");
  const unpack = (s) => Float32Array.from(s, (c) => (c.charCodeAt(0) - 48) / 70);
  function remember() {
    const i = S.info, w = i.wave && { rate: i.wave.rate, all: pack(i.wave.all), bass: pack(i.wave.bass) };
    store.set("intime:" + S.song.path, JSON.stringify({ ...i, wave: w }));
  }
  function recall(path) {
    try {
      const i = JSON.parse(store.get("intime:" + path));
      if (i && i.wave) i.wave = { rate: i.wave.rate, all: unpack(i.wave.all), bass: unpack(i.wave.bass) };
      return i;
    } catch (e) { return null; }
  }

  // ---- model ----------------------------------------------------------------------------------
  function findSongs(seq) {
    const by = new Map(), best = new Map();
    for (const t of seq.audio) for (const it of t.items) {
      if (!host.canRead(it.path) || it.speed !== 1) continue;
      const k = it.path + "|" + t.index, s = by.get(k) || { path: it.path, total: 0, parts: [] };
      s.total += it.end - it.start;
      s.parts.push({ start: it.start / TICKS, end: it.end / TICKS, in: it.in / TICKS });
      by.set(k, s);
    }
    for (const s of by.values()) if (!best.has(s.path) || best.get(s.path).total < s.total) best.set(s.path, s);
    const list = [...best.values()].sort((a, b) => b.total - a.total);
    list.forEach((s) => s.parts.sort((a, b) => a.start - b.start));
    return list;
  }
  async function setSeq(seq) {
    const other = !seq || !S.seq || seq.id !== S.seq.id, path = !other && S.song ? S.song.path : null;
    if (other) { S.sel = null; S.at = 0; }
    S.seq = seq; S.sig = JSON.stringify(seq); S.note = S.done = null;
    S.songs = seq ? findSongs(seq) : [];
    pickSong(S.songs.find((s) => s.path === path) || S.songs[0] || null);
    if (other) { S.zoom = null; S.marks = seq && (await host.markerCount()) ? store.get("intime.marks") || "beat" : "off"; }
  }
  function pickSong(song) {
    if (!song || !S.song || song.path !== S.song.path) S.info = song ? recall(song.path) : null;
    S.song = song;
    rejudge();
  }
  function rejudge() {
    const g = grid();
    S.cuts = g && S.seq ? judge(g, findCuts(S.seq.video, S.seq.tpf), S.seq.tpf, S.div, S.tol) : [];
    S.hard = new Map(S.cuts.length ? planFixes(S.cuts.filter((c) => c.off), S.seq.tpf).refused.map((r) => [r.cut.id, r.why]) : []);
    S.sum = summary(mine());
    // There is always a cut on show: the same one, or the first to be moved from there on.
    if (!mine().some((c) => c.id === S.sel)) {
      const l = off().length ? off() : mine(), c = l.find((x) => x.ticks >= S.at) || l[0];
      S.sel = c ? c.id : null; if (c) S.at = c.ticks;
    }
    paint();
  }
  // The grid has changed: cuts are judged again, and the markers on the timeline follow.
  const setInfo = (change) => job(async () => {
    S.info = { first: S.song.parts[0].in, drift: 0, ...S.info, ...change };
    S.note = S.done = null; remember(); rejudge();
    if (S.marks !== "off") await putMarks(S.marks);
  });

  // ---- actions --------------------------------------------------------------------------------
  const listen = () => job(async () => {
    const song = S.song, step = async (p) => { if (Math.abs(p - (S.progress || 0)) > 0.02) { S.progress = p; paintWork(); } };
    S.tried.add(song.path); S.note = null; S.progress = 0; paint();
    const file = await host.readFile(song.path);
    let audio;
    try { audio = await decodeAudio(file, (p) => step(p * 0.6)); } catch (e) {
      if (!host.decode) throw e;
      try { audio = await host.decode(file); } catch (x) { throw new Error(T("Non riesco a leggere questa canzone: esportala in WAV e rimettila sulla timeline.", "I can't read this song: export it as WAV and put it back on the timeline.")); }
    }
    const r = await analyze(audio, (p) => step(0.6 + p * 0.4));
    if (dead || !S.song || S.song.path !== song.path) return;
    if (r.error) { S.info = { ...S.info, wave: r.wave }; S.note = { title: T("Non riesco a trovare il tempo", "I can't find the tempo"), detail: `${r.error} ${T("Scrivi tu i BPM.", "Type the BPM yourself.")}`, kind: "bad" }; openOptions(true); return; }
    S.info = { bpm: r.bpm, first: r.first, drift: r.drift, wave: r.wave };
    remember(); rejudge();
    if (S.marks !== "off") await putMarks(S.marks);
  });

  const fix = (cuts) => job(async () => {
    const { trims, refused } = planFixes(cuts, S.seq.tpf);
    if (!trims.length) { S.note = { title: T("Nessun taglio spostato", "No cuts moved"), detail: why(refused), kind: "bad" }; return; }
    const r = await host.trim(trims), blind = r.state.video.some((t) => t.blind);
    await setSeq(r.state);
    if (r.wrong.length) {
      S.errors.push(`trim: ${r.wrong.length}/${trims.length} diversi dal previsto`);
      S.note = { title: T("Controlla il montaggio", "Check your edit"), detail: T(`Premiere ha spostato ${cutsOf(r.wrong.length)} in modo diverso dal previsto. Annulla con Cmd+Z (Ctrl+Z su Windows).`, `Premiere moved ${cutsOf(r.wrong.length)} differently than expected. Undo with Cmd+Z (Ctrl+Z on Windows).`), kind: "bad" };
      return;
    }
    const undo = host.undoHint ? host.undoHint : r.undoSteps > 1 ? T(`Per annullare premi ${r.undoSteps} volte Cmd+Z in Premiere (Ctrl+Z su Windows).`, `To undo, press Cmd+Z ${r.undoSteps} times in Premiere (Ctrl+Z on Windows).`) : T("Per annullare: Cmd+Z in Premiere (Ctrl+Z su Windows).", "To undo: Cmd+Z in Premiere (Ctrl+Z on Windows).");
    S.done = `${trims.length === 1 ? T("Taglio spostato", "Cut moved") : T(`${trims.length} tagli spostati`, `${trims.length} cuts moved`)}. ${undo}${blind ? T(" Ci sono transizioni: controlla che siano rimaste al loro posto.", " There are transitions: check that they stayed in place.") : ""}`;
    paint();
    if (trims.length === 1 && chosen() && chosen().off) await host.seek(chosen().ticks);      // on to the next one
  });
  const why = (refused) => [...new Set(refused.map((r) => r.why))].join("; ") + ".";

  // Asked for with a button: says what happened. The cuts are not touched.
  const placeMarks = (kind) => job(async () => {
    S.note = S.done = null;
    if (kind !== "off" && !grid()) { S.note = { title: T("Prima servono i beat", "The beats come first"), detail: T("Metti la canzone sulla timeline, oppure scrivi i BPM in Impostazioni.", "Put the song on the timeline, or type the BPM in Settings."), kind: "bad" }; return; }
    const n = await putMarks(kind);
    if (kind === "off") S.note = { title: T("Marker tolti", "Markers removed"), detail: T("Ho tolto solo quelli di In Time.", "Only the ones In Time had added.") };
    else if (n === 0) S.note = { title: T("Nessun marker da mettere", "No markers to add"), detail: T("In quel punto della canzone non cadono beat.", "No beats fall in that part of the song."), kind: "bad" };
    else if (n) S.note = { title: many(n, T("marker messo", "marker added"), T("marker messi", "markers added")), detail: T("Sono sul righello della timeline. I tagli non sono stati toccati.", "They're on the timeline ruler. Your cuts weren't touched.") };
  });
  async function putMarks(kind) {
    let placed;
    if (kind === "off") await host.clearMarkers();
    else {
      const g = grid(), list = [], seen = new Set();
      for (const p of S.song.parts) for (const l of lines(g, Math.max(0, p.start), p.end - 0.001, kind)) {
        const q = position(l.beat), start = q.beat === 1;
        let name = `Beat ${Math.round(l.beat) + 1}`;
        for (let n = 2; seen.has(name); n++) name = name.replace(/( \(\d+\))?$/, ` (${n})`);   // the song comes back later in the edit
        seen.add(name);
        list.push({ ticks: Math.round(l.t * TICKS / S.seq.tpf) * S.seq.tpf, name, color: start ? 1 : 6 });
      }
      if (list.length > 1500) { S.note = { title: T("Troppi marker sulla timeline", "Too many markers on the timeline"), detail: T(`Sarebbero ${list.length}. Scegli "uno ogni 4 beat".`, `There would be ${list.length}. Choose "one every 4 beats".`), kind: "bad" }; return; }
      await host.clearMarkers();
      const n = await host.addMarkers(list);
      if (n !== list.length) throw new Error(T(`Premiere ha messo ${n} marker su ${list.length}.`, `Premiere added ${n} of ${list.length} markers.`));
      placed = n;
    }
    S.marks = kind;
    if (kind !== "off") store.set("intime.marks", kind);
    return placed;
  }

  const go = (c) => job(async () => {
    S.sel = c.id; S.at = c.ticks; S.note = S.done = null;
    if (S.zoom) { const t = c.ticks / TICKS, h = (S.zoom[1] - S.zoom[0]) / 2; if (t < S.zoom[0] + h / 4 || t > S.zoom[1] - h / 4) centre(t, h); }
    paint();
    await host.seek(c.ticks);
  });
  // The next cut to be moved; when there are none, simply the next cut. After the last comes the first.
  function step(dir) {
    const l = off().length ? off() : mine(), i = l.findIndex((c) => c.id === S.sel);
    if (!l.length) return;
    const after = l.findIndex((c) => c.ticks > S.at), to = i >= 0 ? i + dir : dir > 0 ? after : (after < 0 ? l.length : after) - 1;
    go(l[(to + l.length) % l.length]);
  }
  function centre(t, half) {
    const end = Math.max(1, S.seq.end / TICKS);
    if (half * 2 >= end) S.zoom = null;
    else { const a = Math.min(Math.max(0, t - half), end - half * 2); S.zoom = [a, a + half * 2]; }
  }
  function zoom(by) {
    if (!S.seq || !grid()) return;
    const [a, b] = range(), c = S.cuts.find((x) => x.id === S.sel), least = 120 / S.info.bpm;   // no closer than four beats in all
    centre(c ? c.ticks / TICKS : (a + b) / 2, Math.max(least, (b - a) / 2 * by));
    paint();
  }

  // ---- painting -------------------------------------------------------------------------------
  const formats = () => host.formats || T("WAV, AIFF o MP3", "WAV, AIFF or MP3");
  function sentence() {
    if (S.progress !== null) return { title: T("Ascolto la canzone…", "Listening to the song…"), detail: T("Cerco dove cadono i beat.", "Finding where the beats fall.") };
    if (S.note) return S.note;
    if (open) return { title: T("Impostazioni", "Settings"), detail: grid() ? T("Le linee sulla timeline sono i beat: devono cadere sui colpi della canzone.", "The lines on the timeline are the beats: they should fall on the song's hits.") : "" };
    if (!S.seq) return { title: T("Apri una sequenza", "Open a sequence"), detail: T("In Time controlla la sequenza aperta in Premiere.", "In Time checks the sequence that's open in Premiere.") };
    if (!S.song) {                             // there may be one that can't be used: say why
      const l = S.seq.audio.flatMap((t) => t.items), slow = l.find((i) => host.canRead(i.path)), other = l.find((i) => i.path && !/\.(mp4|mov|mxf|avi|mkv|mts|m2ts|webm)$/i.test(i.path));
      if (slow) return { title: T("La canzone ha la velocità modificata", "The song's speed was changed"), detail: T(`Riporta "${base(slow.path)}" al 100%.`, `Set "${base(slow.path)}" back to 100%.`) };
      if (other) return { title: T("Non leggo questo formato", "I can't read this format"), detail: `"${base(other.path)}": ${T("convertila in WAV e rimettila sulla timeline.", "convert it to WAV and put it back on the timeline.")}` };
      if (l.length) return { title: T("Non trovo la canzone", "I can't find the song"), detail: `${T("Sulle tracce audio vedo solo l'audio dei video o clip senza file. Serve la canzone come file a parte:", "The audio tracks only have sound from videos, or clips without a file. The song has to be a file of its own:")} ${formats()}.` };
    }
    if (!S.song) return { title: T("Metti la canzone sulla timeline", "Put the song on the timeline"), detail: `${T("Trascinala su una traccia audio:", "Drag it onto an audio track:")} ${formats()}.` };
    if (!grid()) return { title: T("Scrivi i BPM della canzone", "Type the song's BPM"), detail: T("Li trovi e li cambi in Impostazioni.", "You can set it in Settings.") };
    if (!S.seq.video.some((t) => t.items.length)) return { title: T("Non ci sono ancora clip video", "No video clips yet"), detail: T("Monta i primi tagli: li controllo da solo.", "Make your first cuts: they're checked automatically.") };
    if (!S.sum.all) return { title: T("Non ci sono ancora tagli", "No cuts yet"), detail: T("Appena tagli il video li controllo da solo.", "As soon as you cut the video, they're checked automatically.") };
    return null;
  }
  function paintWork() { show("work", S.progress !== null, "block"); $("prog").style.width = Math.round((S.progress || 0) * 100) + "%"; }

  const pics = [picture($("picOut")), picture($("picIn"))];
  const svg = (w, h, inside, cls = "") => `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;
  const rect = (x, y, w, h, fill) => `<rect x="${+x.toFixed(1)}" y="${y}" width="${+Math.max(0.5, w).toFixed(1)}" height="${h}" fill="${fill}"/>`;

  // The cut on show: its two frames, the verdict, and the film around the beat.
  function paintCut() {
    const c = chosen(), half = S.seq.tpf / 2, n = Math.abs(c.delta), hard = c.off && S.hard.get(c.id);
    // The last frame of one clip and the first of the other, taken at half their duration to be sure of which one.
    pics[0].show(c.left, c.left && (c.left.in + (c.ticks - half - c.left.start) * c.left.speed) / TICKS);
    pics[1].show(c.right, c.right && (c.right.in + half * c.right.speed) / TICKS);
    text("nameOut", c.left ? c.left.name : T("vuoto", "empty")); text("nameIn", c.right ? c.right.name : T("vuoto", "empty"));
    text("verdict", n ? `${framesOf(n)} ${c.delta > 0 ? T("in ritardo", "late") : T("in anticipo", "early")}` : T("È sul beat", "On the beat"));
    $("verdict").className = c.off ? "" : "good";
    text("tc", `${tc(c.ticks)}${new Set(S.cuts.map((x) => x.track)).size > 1 ? `, V${c.track + 1}` : ""}`);
    show("why", !!hard, "block"); text("why", hard ? `${T("Da spostare a mano", "Move it by hand")}: ${hard}.` : "");
    const free = c.off && !hard && !S.busy;
    text("move", c.off ? (hard ? T("Non posso spostarlo io", "I can't move this one") : T("Sposta sul beat", "Move to the beat")) : T("A posto", "All good")); $("move").className = free || (c.off && !hard) ? "btn main" : "btn main idle";
    // Film: each cell is a frame. Yellow = the frame the beat falls on; the white line is the cut.
    const w = $("film").clientWidth, side = Math.min(12, Math.max(6, n + 2)), cells = side * 2 + 1, at = Math.max(-side, Math.min(side + 1, c.delta)), k = w / cells;
    if (!w) return;
    let h = rect(0, 0, w, 50, "#000000");
    for (let i = 0; i < cells; i++) {
      const x = i * k + 1, f = i - side;
      h += rect(x, 9, k - 2, 32, f < at ? "#565656" : "#a3a3a3") + rect(x + k / 2 - 3, 3, 4, 3, "#4a4a4a") + rect(x + k / 2 - 3, 44, 4, 3, "#4a4a4a");
      if (!f) h += `<rect x="${(x + 1).toFixed(1)}" y="10" width="${(k - 4).toFixed(1)}" height="30" fill="none" stroke="#ffd43b" stroke-width="3"/>`;
    }
    h += rect((side + at) * k - 1.5, 0, 3, 50, "#ffffff");
    const label = (cls, x, t) => `<div class="lb ${cls}" style="left:${Math.round(Math.max(24, Math.min(w - 24, x)))}px">${t}</div>`;
    put("film", label("beat", (side + 0.5) * k, "beat") + svg(w, 50, h, "svg") + label("cut", (side + at) * k, T("taglio", "cut")));
  }

  // All the cuts, one bar each: the taller, the farther from the beat.
  const barWidth = (w, n) => Math.min(28, w / n);
  function paintBand() {
    const q = S.sum, l = mine(), w = $("bars").clientWidth, n = fixable().length, k = barWidth(w, l.length), gap = k > 6 ? 3 : k > 3 ? 1 : 0, good = !q.off;
    if (w) put("bars", svg(w, 34, l.map((c, i) => { const h = c.off ? 14 + Math.round(20 * Math.abs(c.delta) / q.worst) : 9; return rect(i * k, 34 - h, k - gap, h, c.id === S.sel ? "#ffffff" : good ? INK : c.off ? "#ffd43b" : "#565656"); }).join("")));
    $("band").className = good ? "good" : "";
    const wobbly = S.info.drift > 0.03 ? T(" La canzone non ha un ritmo costante: controlla a orecchio.", " The song's tempo isn't steady: check by ear.") : "", shift = !!q.shift && !S.done;
    text("total", S.done || (good ? `${T("Tutto a tempo", "All in time")}: ${cutsOf(q.all)}.${wobbly}`
      : shift ? T(`Quasi tutti sono in ${q.shift > 0 ? "ritardo" : "anticipo"} di ${framesOf(Math.abs(q.shift))}: forse sono i beat fuori posto.`, `Almost all of them are ${framesOf(Math.abs(q.shift))} ${q.shift > 0 ? "late" : "early"}: the beats may be in the wrong place.`)
        : `${cutsOf(q.all)}, ${q.off} ${T("da spostare", "to move")}.${wobbly}`));
    show("fixAll", n > 0, "block"); text("fixAll", n === q.off ? T("Spostali tutti", "Move them all") : T(`Spostane ${n}`, `Move ${n}`)); show("gridMove", shift, "block");
  }
  const put = (id, h) => { const el = $(id); if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };

  // The timeline: clips above, song below, a dot on every cut. One SVG, written only when what it shows has
  // changed; clip names and times are plain text over it.
  let W = 0, drawn = "";
  const range = () => S.zoom || [0, Math.max(1, S.seq.end / TICKS)];
  function draw() {
    const g = grid(), w = $("lane").clientWidth;
    if (!g || !S.seq || !w) return;
    const cuts = mine(), key = JSON.stringify([w, S.seq, g, S.zoom, S.sel, open || S.div, cuts.map((c) => c.off), !!S.info.wave]);
    if (key === drawn) return;
    drawn = key; W = w;
    const tracks = S.seq.video.filter((t) => t.items.length).slice(0, 4).reverse(), lane = tracks.length > 1 ? 24 : 38, tops = new Map(tracks.map((t, i) => [t.index, 8 + i * (lane + 2)]));
    const song = 8 + tracks.length * (lane + 2) + 4, H = song + WAVE + 4;
    const [t0, t1] = range(), k = W / (t1 - t0), out = [], names = [], r = (n) => Math.round(n * 10) / 10;
    // Many bars of one colour make one path: a few elements, however long the song is.
    const shape = (color, bars) => { if (bars.length) out.push(`<path fill="${color}" d="${bars.map(([x, y, bw, h]) => `M${r(x)} ${r(y)}h${r(bw)}v${r(h)}h${r(-bw)}z`).join("")}"/>`); };
    const dots = (color, list, size) => { if (list.length) out.push(`<path fill="${color}" d="${list.map(([x, y]) => `M${r(x - size)} ${r(y)}a${size} ${size} 0 1 0 ${size * 2} 0a${size} ${size} 0 1 0 ${-size * 2} 0z`).join("")}"/>`); };
    // Times in the ruler, at a round step.
    const step = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find((n) => n * k >= 62) || 1200, ticks = [];
    for (let t = Math.ceil(t0 / step) * step; t < t1; t += step) if ((t - t0) * k < W - 30) ticks.push(`<div class="tick" style="left:${Math.round((t - t0) * k) + 6}px">${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}</div>`);
    put("ruler", ticks.join(""));
    for (const tr of tracks) {
      const a = [], b = [], y = tops.get(tr.index);
      tr.items.forEach((it, j) => {
        const x = Math.max(0, (it.start / TICKS - t0) * k), e = Math.min(W, (it.end / TICKS - t0) * k);
        if (e <= x) return;
        (j % 2 ? a : b).push([x, y, Math.max(0.5, e - x - 1), lane]);
        if (e - x > 46) names.push(`<div class="cn" style="left:${Math.round(x) + 7}px;top:${20 + y + (lane - 16) / 2}px;width:${Math.round(e - x) - 14}px;height:16px;line-height:16px">${esc(it.name)}</div>`);
      });
      shape("#5a5a5a", a); shape("#474747", b);
    }
    const v = S.info.wave, wave = [], bass = [];
    if (v) for (const p of S.song.parts) for (let x = Math.max(0, Math.floor((p.start - t0) * k)); x < Math.min(W, (p.end - t0) * k); x++) {
      const s = t0 + x / k - p.start + p.in, i = Math.max(0, Math.floor(s * v.rate)), j = Math.max(i + 1, Math.floor((s + 1 / k) * v.rate));
      let m = 0, q = 0;
      for (let n = i; n < j && n < v.all.length; n++) { if (v.all[n] > m) m = v.all[n]; if (v.bass[n] > q) q = v.bass[n]; }
      const h = m * (WAVE - 4), l = Math.min(h, q * (WAVE - 4));
      if (h > 0.5) wave.push([x, song + (WAVE - h) / 2, 1, h]);
      if (l > 0.5) bass.push([x, song + (WAVE - l) / 2, 1, l]);
    }
    shape("#5f5325", wave); shape("#d9b634", bass);
    // The beats, over clips and song: the strong ones stand out. When they would be too close, only the strong ones.
    const beat = 60 / g.bpm * k, thin = [], strong = [], div = S.div === "half" && beat >= 18 ? "half" : (open || S.div !== "bar") && beat >= 9 ? "beat" : beat * 4 >= 9 ? "bar" : null;
    if (div) for (const l of lines(g, t0, t1, div)) (Math.abs(l.beat / 4 - Math.round(l.beat / 4)) < 1e-6 ? strong : thin).push([(l.t - t0) * k - 0.5, 0, 1, H]);
    const veil = (o, bars) => { if (bars.length) { shape("#ffffff", bars); out.push(out.pop().replace("<path", `<path fill-opacity="${o}"`)); } };
    veil(0.13, thin); veil(0.32, strong);
    const at = (c) => (c.ticks / TICKS - t0) * k, seen = cuts.filter((c) => at(c) >= -1 && at(c) <= W + 1 && tops.has(c.track)), sel = cuts.find((c) => c.id === S.sel);
    const bad = seen.filter((c) => c.off), mid = (c) => [at(c) - 0.5, tops.get(c.track)];
    shape("#ffd43b", bad.map((c) => [at(c) - 1.5, tops.get(c.track), 2, H - tops.get(c.track)]));
    if (sel) shape("#ffffff", [[at(sel) - 1.5, 0, 2, H]]);
    dots("#58d68d", seen.filter((c) => !c.off).map(mid), 2.5); dots("#ffd43b", bad.map(mid), 4);
    if (sel && tops.has(sel.track)) dots("#ffffff", [mid(sel)], 4);
    $("strip").style.height = H + "px";
    $("strip").innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join("")}</svg>`;
    put("names", names.join(""));
  }

  // Settings take the place of everything else. Their timeline gets close enough to see lines and hits.
  let open = false, before = null;
  function openOptions(on) {
    if (on === open) return;
    open = on; S.note = S.done = null; root.scrollTop = 0; $("bpmSlot").textContent = "";
    if (on) {
      before = S.zoom;
      if (grid()) { const c = S.cuts.find((x) => x.id === S.sel); centre(c ? c.ticks / TICKS : (range()[0] + range()[1]) / 2, 360 / S.info.bpm); }
      // The number field exists only here: UXP draws native fields above everything else.
      const f = document.createElement("input");
      f.type = "text"; f.id = "bpmField";
      f.addEventListener("keydown", (e) => { if (e.key === "Enter") useBpm(); });
      $("bpmSlot").appendChild(f);
      fieldBpm = null;
    } else { S.zoom = before; for (const ms of [150, 600]) setTimeout(paint, ms); }      // the videos are back in view
    paint();
  }
  let fieldBpm = null;                        // what the field was filled with: what is being typed stays
  function useBpm() {
    const v = parseFloat($("bpmField").value.replace(",", "."));
    if (!(v >= 30 && v <= 300)) { S.note = { title: T("BPM non validi", "That BPM isn't valid"), detail: T("Scrivi un numero tra 30 e 300.", "Type a number between 30 and 300."), kind: "bad" }; return paint(); }
    setInfo({ bpm: v });
  }

  function paint() {
    if (dead) return;
    const g = grid(), s = sentence(), w = root.clientWidth, low = root.clientHeight < 560, ok = !!g && !!S.seq, cut = ok && !open && S.progress === null && !!chosen();
    const size = low && w >= 640 ? "wide" : w < 460 ? "slim" : "";
    if (root.className !== size) root.className = size;
    const l = off(), i = l.findIndex((c) => c.id === S.sel), song = S.song ? base(S.song.path) : "In Time";
    text("where", !cut ? song : i >= 0 ? T(`Taglio ${i + 1} di ${l.length} fuori tempo`, `Cut ${i + 1} of ${l.length} off the beat`) : `${T("Taglio", "Cut")} ${mine().findIndex((c) => c.id === S.sel) + 1} ${T("di", "of")} ${S.sum.all}`);
    show("more", !open, "block"); show("message", !!s || open); show("done", open, "block");
    if (s) { text("title", s.title); text("detail", s.detail || ""); show("detail", !!s.detail, "block"); if ($("title").className !== (s.kind || "")) $("title").className = s.kind || ""; }
    paintWork();
    show("markRow", ok && !open && S.progress === null); text("onlyMarks", S.marks === "off" ? T("Metti solo i marker", "Only add the markers") : T("Togli i marker", "Remove the markers"));
    show("main", cut); show("band", cut, "block"); show("options", open, "block");
    if (cut) {
      const h = Math.min(Math.round(($("frames").clientWidth - 4) / 2 * 9 / 16), low && w < 640 ? 120 : 400) + "px";
      for (const id of ["picOut", "picIn"]) if ($(id).style.height !== h) $(id).style.height = h;
      paintCut(); paintBand();
    }
    if (!open) return;
    if (fieldBpm !== (g ? g.bpm : 0)) { fieldBpm = g ? g.bpm : 0; $("bpmField").value = g ? comma(g.bpm) : ""; }
    show("view", ok, "block"); show("halve", !!g, "block"); show("double", !!g, "block"); show("cardSong", S.songs.length > 1); show("cardShift", !!g); show("cardBpm", !!S.song); show("listen", !!S.song, "block");
    put("songs", S.songs.map((x, n) => `<div class="pick${x === S.song ? " on" : ""}" data-song="${n}">${esc(base(x.path))}</div>`).join(""));
    for (const id of ["panBack", "panFwd", "whole"]) show(id, !!S.zoom, "block");
    for (const [id, k] of [["marksOff", "off"], ["marksBar", "bar"], ["marksBeat", "beat"]]) pick(id, S.marks === k);
    for (const d of ["bar", "beat", "half"]) pick("div-" + d, S.div === d);
    for (const t of [0, 1, 2]) pick("tol-" + t, S.tol === t);
    for (const l of ["it", "en"]) pick("lang-" + l, language() === l);
    if (ok) draw();
  }
  function pick(id, on) { const c = on ? "pick on" : "pick"; if ($(id).className !== c) $(id).className = c; }

  // ---- buttons --------------------------------------------------------------------------------
  function press(el, fn) {
    el.setAttribute("role", "button"); el.setAttribute("tabindex", "0");
    el.addEventListener("click", fn);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
  }
  const on = (id, fn) => press($(id), fn);
  // One listener for things that are rewritten: looks for the attribute from the clicked element upwards.
  const within = (id, fn) => $(id).addEventListener("click", (e) => { for (let el = e.target; el && el !== $(id); el = el.parentNode) if (el.getAttribute && fn((k) => el.getAttribute("data-" + k))) return; });
  on("fixAll", () => fix(fixable()));
  on("gridMove", () => setInfo({ first: S.info.first + S.sum.shift * S.seq.tpf / TICKS }));
  on("zoomIn", () => zoom(1 / 2.5)); on("zoomOut", () => zoom(2.5));
  on("prev", () => step(-1)); on("next", () => step(1));
  on("move", () => { const c = chosen(); if (c && c.off && !S.hard.has(c.id)) fix([c]); });
  $("bars").addEventListener("click", (e) => { const l = mine(), b = $("bars").getBoundingClientRect(), c = l[Math.floor((e.clientX - b.left) / barWidth(b.width, l.length))]; if (c) go(c); });
  const arrows = (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d && !open) { e.preventDefault(); step(d); } };
  root.addEventListener("keydown", arrows);
  on("bpmOk", useBpm);
  on("halve", () => { setInfo({ bpm: S.info.bpm / 2 }); }); on("double", () => { setInfo({ bpm: S.info.bpm * 2 }); });
  on("listen", () => { listen(); });
  on("whole", () => { S.zoom = null; paint(); });
  for (const [id, k] of [["marksOff", "off"], ["marksBar", "bar"], ["marksBeat", "beat"]]) on(id, () => placeMarks(k));
  on("onlyMarks", () => placeMarks(S.marks !== "off" ? "off" : store.get("intime.marks") || "beat"));
  for (const d of ["bar", "beat", "half"]) on("div-" + d, () => { S.div = d; S.note = S.done = null; store.set("intime.div", d); rejudge(); });
  for (const t of [0, 1, 2]) on("tol-" + t, () => { S.tol = t; S.note = S.done = null; store.set("intime.tol", String(t)); rejudge(); });
  for (const l of ["it", "en"]) on("lang-" + l, () => { if (!S.busy && l !== language()) env.relaunch(l); });
  const shift = (id, by) => on(id, () => { if (grid()) setInfo({ first: S.info.first + by() }); });
  shift("nudgeBack", () => -0.01); shift("nudgeFwd", () => 0.01);
  on("oneHere", async () => {
    if (!S.song || S.busy) return;
    let t;
    try { t = await host.playhead() / TICKS; } catch (e) { fail(e); return paint(); }
    const p = S.song.parts.find((q) => t >= q.start && t < q.end);
    if (!p) { S.note = { title: T("Lì non c'è la canzone", "The song isn't there"), detail: T("Porta il playhead su un colpo della canzone e riprova.", "Put the playhead on one of the song's hits and try again."), kind: "bad" }; return paint(); }
    if (grid()) setInfo({ first: t - p.start + p.in });
  });
  within("songs", (d) => { const x = S.songs[d("song")]; if (!x || S.busy) return false; S.note = null; pickSong(x); if (!grid()) listen(); return true; });
  on("more", () => openOptions(true)); on("done", () => openOptions(false));
  const pan = (dir) => { if (!S.zoom) return; const [a, b] = S.zoom, h = (b - a) / 2; centre((a + b) / 2 + dir * h, h); paint(); };
  on("panBack", () => pan(-1)); on("panFwd", () => pan(1));
  $("lane").addEventListener("click", (e) => {
    if (!S.seq || S.busy) return;
    const x = e.clientX - $("lane").getBoundingClientRect().left, [t0, t1] = range(), t = t0 + x / W * (t1 - t0);
    const near = mine().map((c) => [Math.abs((c.ticks / TICKS - t) * W / (t1 - t0)), c]).filter(([d]) => d < 7).sort((a, b) => a[0] - b[0] || b[1].off - a[1].off)[0];
    if (near) return void go(near[1]);
    job(() => host.seek(Math.round(t * TICKS / S.seq.tpf) * S.seq.tpf));
  });
  on("report", () => job(async () => {
    const q = S.seq, i = S.info || {};
    const t = [`In Time ${VERSION} (${host.name} ${host.version || ""})`, `pannello ${root.clientWidth}x${root.clientHeight} ${language()}`,
      q ? `sequenza ${(TICKS / q.tpf).toFixed(3)} fps, clip ${q.video.map((v) => v.items.length)}, lettura ${S.timing} ms` : "nessuna sequenza",
      `audio ${q ? q.audio.flatMap((a) => a.items).slice(0, 12).map((i) => `${i.path ? i.path.split(".").pop() : "senza file"} x${i.speed}`).join(", ") : ""}`,
      `canzone ${S.song ? S.song.path.split(".").pop() + " " + JSON.stringify(S.song.parts) : "no"}`, `bpm ${i.bpm} first ${i.first} deriva ${i.drift}`,
      `tagli ${S.cuts.length}, fuori ${off().map((c) => `${c.frame}:${c.delta}`).slice(0, 40).join(" ")}`, "errori:", host.trouble || "", ...S.errors].join("\n");
    await (env.copy ? env.copy(t) : navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : navigator.clipboard.setContent({ "text/plain": t }));
    S.note = { title: T("Rapporto copiato", "Report copied"), detail: T("Incollalo in un messaggio.", "Paste it into a message.") };
  }));

  // ---- updates --------------------------------------------------------------------------------
  let update = null, installing = false;
  const release = `${T("Versione", "Version")} ${VERSION}`;
  text("version", release);
  async function look(asked) {
    try { update = await checkUpdate(VERSION, env.feed); if (asked) text("version", update ? release : `${release}${T(", è l'ultima", ", the latest")}`); }
    catch (e) { S.errors.push(`update: ${e.message}`); if (asked) text("version", T("Controllo non riuscito", "The check didn't work")); }
    if (dead) return;
    show("update", !!update);
    if (update) text("updateText", T(`È uscita la versione ${update.version}.`, `Version ${update.version} is out.`));
  }
  on("check", () => look(true));
  on("updateGo", async () => {
    if (!update || installing || S.busy) return;
    if ((update.shell || 1) > env.shell) { if (env.openUrl) await env.openUrl(update.download); return; }
    installing = true; text("updateText", T("Scarico l'aggiornamento…", "Downloading the update…"));
    try { await env.install(update.version, await downloadUpdate(update, env.feed), VERSION); }     // replaces this very panel
    catch (e) { S.errors.push(`update: ${e.stack || e}`); if (!dead) text("updateText", e.message); }
    installing = false;
  });

  // ---- keeping up with Premiere ---------------------------------------------------------------
  // No polling: every object Premiere hands out is a small risk (27.0 crashes while freeing them), so the
  // sequence is read when Premiere says that something changed, or when the pointer comes back to the panel.
  let stale = true, last = 0, reading = false;
  async function read() {
    if (dead || reading || S.busy || !visible()) return;
    reading = true;
    try {
      while (stale && !dead && !S.busy) {
        await wait(Math.max(0, last + Math.max(QUIET, S.timing * 10) - Date.now()));   // edits come in bursts
        if (dead || S.busy) break;
        stale = false;
        const a = Date.now(), q = await host.snapshot();
        last = Date.now(); S.timing = last - a;
        if (dead) return;
        if (S.busy) { stale = true; break; }
        if (JSON.stringify(q) !== S.sig) { await setSeq(q); paint(); }
        if (S.song && !grid() && !S.tried.has(S.song.path)) await listen();
      }
    } catch (e) { fail(e); paint(); }
    reading = false;
  }
  const changed = () => { stale = true; read(); };
  const unwatch = host.watch(changed);
  root.addEventListener("pointerenter", changed);
  // Costs nothing to Premiere: it only notices that the panel was opened or resized.
  let seen = "";
  const timer = setInterval(() => {
    if (!visible()) return;
    if (stale) read();
    const now = `${root.clientWidth} ${root.clientHeight} ${$("frames").clientWidth} ${$("film").clientWidth} ${$("bars").clientWidth}`;     // UXP measures what has just appeared a moment later
    if (now !== seen) { seen = now; paint(); }
    pics.forEach((p) => p.refit());
  }, 500);
  if (env.page) openOptions(true);
  paint(); look(false);
  if (env.updatedFrom && env.seenUpdate) env.seenUpdate();
  return { S, stop() { dead = true; clearInterval(timer); pics.forEach((p) => p.stop()); unwatch(); root.removeEventListener("keydown", arrows); root.removeEventListener("pointerenter", changed); style.remove(); root.innerHTML = ""; } };
}
