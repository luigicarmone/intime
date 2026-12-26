// The panel: tempo, how the edit stands, a timeline like Premiere's with the cuts that are off, and the list of cuts.
// Nothing moves on its own: the page is written only when something has changed, and Premiere is
// asked one thing at a time (see host/premiere.js).
import { decodeAudio } from "./core/decode.js";
import { analyze } from "./core/analyze.js";
import { TICKS, lines, position, findCuts, judge, planFixes, summary, timecode } from "./core/grid.js";
import { checkUpdate, downloadUpdate } from "./update.js";
import html from "./view/app.html";
import css from "./view/app.css";
import RELEASES from "../CHANGELOG.json";

const $ = (id) => document.getElementById(id);
export const VERSION = RELEASES[0].version;
const QUIET = 700, ROWS = 300, ROW = 50, WAVE = 58, FILM = 5;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* only a convenience */ } } };
const base = (p) => p.split(/[\\/]/).pop();
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const comma = (n, d = 2) => String(+n.toFixed(d)).replace(".", ",");
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const text = (id, v) => { const el = $(id); if (el.textContent !== v) el.textContent = v; };
const show = (id, on, how = "flex") => { const v = on ? how : "none", el = $(id); if (el.style.display !== v) el.style.display = v; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function startUi(host, env) {
  const { root } = env;
  let dead = false;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  root.innerHTML = html;

  const S = {
    seq: null, sig: "", songs: [], song: null, info: null,   // info: { bpm, first, drift, wave }
    cuts: [], sum: summary([]), hard: new Map(),      // hard: cut id -> why it can't be moved
    all: false, sel: null, div: ["bar", "half"].find((d) => d === store.get("intime.div")) || "beat", tol: Number(store.get("intime.tol")) || 0,
    marks: "off", busy: false, progress: null, note: null, zoom: null, tried: new Set(), errors: [], timing: 0,
  };
  const visible = () => root.clientWidth > 0 && !document.hidden;
  const grid = () => (S.song && S.info && S.info.bpm ? { bpm: S.info.bpm, first: S.info.first, parts: S.song.parts } : null);
  const mine = () => S.cuts.filter((c) => !c.border);
  const off = () => mine().filter((c) => c.off);
  const fixable = () => off().filter((c) => !S.hard.has(c.id));
  const tc = (ticks) => timecode(Math.round(ticks / S.seq.tpf) + (S.seq.zero || 0), TICKS / S.seq.tpf, S.seq.drop);


  // ---- one job at a time ----------------------------------------------------------------------
  // note: { title, detail, kind } takes the place of the usual sentence until something changes.
  function fail(e) {
    S.errors.push(`${new Date().toISOString()} ${e.stack || e}`); S.errors = S.errors.slice(-10);
    S.note = { title: "Qualcosa non è andato", detail: e.message || String(e), kind: "bad" };
  }
  async function job(fn) {
    if (S.busy) return;
    S.busy = true; paint();
    try { await fn(); } catch (e) { fail(e); }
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
    S.seq = seq; S.sig = JSON.stringify(seq); S.note = null;
    S.songs = seq ? findSongs(seq) : [];
    pickSong(S.songs.find((s) => s.path === path) || S.songs[0] || null);
    if (other) { S.sel = null; S.zoom = null; S.marks = seq && (await host.markerCount()) ? store.get("intime.marks") || "beat" : "off"; }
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
    S.hard = new Map(S.cuts.length ? planFixes(S.cuts.filter((c) => c.off), S.seq.tpf).refused.map((r) => [r.cut.id, r.why]) : []);
    S.sum = summary(mine());
    paint();
  }
  // The grid has changed: cuts are judged again, and the markers on the timeline follow.
  const setInfo = (change) => job(async () => {
    S.info = { first: S.song.parts[0].in, drift: 0, ...S.info, ...change };
    S.note = null; remember(); rejudge();
    if (S.marks !== "off") await putMarks(S.marks);
  });

  // ---- actions --------------------------------------------------------------------------------
  const listen = () => job(async () => {
    const song = S.song, step = async (p) => { if (Math.abs(p - (S.progress || 0)) > 0.02) { S.progress = p; paintWork(); } };
    S.tried.add(song.path); S.note = null; S.progress = 0; paint();
    const audio = await decodeAudio(await host.readFile(song.path), (p) => step(p * 0.6));
    const r = await analyze(audio, (p) => step(0.6 + p * 0.4));
    if (dead || !S.song || S.song.path !== song.path) return;
    if (r.error) { S.info = { ...S.info, wave: r.wave }; S.note = { title: "Non riesco a trovare il tempo", detail: `${r.error} Scrivi tu i BPM.`, kind: "bad" }; openOptions(true); return; }
    S.info = { bpm: r.bpm, first: r.first, drift: r.drift, wave: r.wave };
    remember(); rejudge();
    if (S.marks !== "off") await putMarks(S.marks);
  });

  const fix = (cuts) => job(async () => {
    const { trims, refused } = planFixes(cuts, S.seq.tpf);
    if (!trims.length) { S.note = { title: "Nessun taglio spostato", detail: why(refused), kind: "bad" }; return; }
    const r = await host.trim(trims), blind = r.state.video.some((t) => t.blind);
    await setSeq(r.state);
    if (r.wrong.length) {
      S.errors.push(`trim: ${r.wrong.length}/${trims.length} diversi dal previsto`);
      S.note = { title: "Controlla il montaggio", detail: `Premiere ha spostato ${many(r.wrong.length, "taglio", "tagli")} in modo diverso dal previsto. Annulla con Cmd+Z (Ctrl+Z su Windows).`, kind: "bad" };
      return;
    }
    const undo = r.undoSteps > 1 ? `Per annullare premi ${r.undoSteps} volte Cmd+Z in Premiere (Ctrl+Z su Windows).` : "Per annullare: Cmd+Z in Premiere (Ctrl+Z su Windows).";
    S.note = {
      title: trims.length === 1 ? "1 taglio corretto" : `${trims.length} tagli corretti`, kind: refused.length ? "" : "good",
      detail: [undo, refused.length ? `${many(refused.length, "taglio lasciato", "tagli lasciati")} com'era: ${why(refused)}` : "", blind ? "Ci sono transizioni: controlla che siano rimaste al loro posto." : ""].filter(Boolean).join(" "),
    };
  });
  const why = (refused) => [...new Set(refused.map((r) => r.why))].join("; ") + ".";

  async function putMarks(kind) {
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
      if (list.length > 1500) { S.note = { title: "Troppi marker sulla timeline", detail: `Sarebbero ${list.length}. Scegli "uno ogni 4 beat".`, kind: "bad" }; return; }
      await host.clearMarkers();
      const n = await host.addMarkers(list);
      if (n !== list.length) throw new Error(`Premiere ha messo ${n} marker su ${list.length}.`);
    }
    S.marks = kind;
    if (kind !== "off") store.set("intime.marks", kind);
  }

  const go = (c) => job(async () => {
    S.sel = c.id;
    if (S.zoom) { const t = c.ticks / TICKS, h = (S.zoom[1] - S.zoom[0]) / 2; if (t < S.zoom[0] + h / 4 || t > S.zoom[1] - h / 4) centre(t, h); }
    paint();
    await host.seek(c.ticks);
  });
  const listed = () => (S.all ? mine() : off());
  // From the selected cut, or from the start: the next one of the list.
  function step(dir) {
    const l = listed(), from = S.cuts.find((c) => c.id === S.sel);
    if (!l.length) return;
    const i = l.findIndex((c) => c.id === S.sel);
    const to = i >= 0 ? l[i + dir] : from ? (dir > 0 ? l.find((c) => c.ticks >= from.ticks) : [...l].reverse().find((c) => c.ticks <= from.ticks)) : l[dir > 0 ? 0 : l.length - 1];
    if (to) go(to);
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
  function sentence() {
    if (S.progress !== null) return { title: "Ascolto la canzone…", detail: "Cerco dove cadono i beat." };
    if (S.note) return S.note;
    if (open) return { title: "Impostazioni", detail: grid() ? "Le linee sulla timeline sono i beat: devono cadere sui colpi della canzone." : "" };
    if (!S.seq) return { title: "Apri una sequenza", detail: "In Time controlla la sequenza aperta in Premiere." };
    if (!S.song) return { title: "Metti la canzone sulla timeline", detail: "Trascinala su una traccia audio: WAV, AIFF o MP3." };
    if (!grid()) return { title: "Scrivi i BPM della canzone", detail: "Li trovi e li cambi in Impostazioni." };
    const q = S.sum, by = off().length - fixable().length;
    if (!S.seq.video.some((t) => t.items.length)) return { title: "Non ci sono ancora clip video", detail: "Monta i primi tagli: li controllo da solo." };
    if (!q.all) return { title: "Non ci sono ancora tagli", detail: "Appena tagli il video li controllo da solo." };
    if (!q.off) return { title: q.all === 1 ? "Il taglio è a tempo" : `Tutti i ${q.all} tagli sono a tempo`, detail: unsteady(), kind: "good" };
    return {
      title: `${many(q.off, "taglio", "tagli")} fuori tempo`,
      detail: q.shift ? `Quasi tutti sono ${q.shift > 0 ? "in ritardo" : "in anticipo"} di ${many(Math.abs(q.shift), "fotogramma", "fotogrammi")}: forse sono i beat a essere spostati.`
        : [`${q.all === q.off ? "" : q.all - q.off === 1 ? "L'altro è a posto. " : `Gli altri ${q.all - q.off} sono a posto. `}Il peggiore sbaglia di ${many(q.worst, "fotogramma", "fotogrammi")}.`, by ? `${by} da fare a mano.` : "", unsteady()].filter(Boolean).join(" "),
    };
  }
  const unsteady = () => (S.info.drift > 0.03 ? "La canzone non ha un ritmo costante: controlla a orecchio." : "");
  function paintWork() { show("work", S.progress !== null, "block"); $("prog").style.width = Math.round((S.progress || 0) * 100) + "%"; }

  // Frames as a strip of film: the green one is the beat, the orange one is where the cut is now.
  function film(delta) {
    let h = "";
    for (let i = -FILM; i <= FILM; i++) {
      const at = Math.max(-FILM, Math.min(FILM, delta));
      h += `<div class="${i === 0 ? "beat" : i === at ? "cut" : i * at > 0 && Math.abs(i) < Math.abs(at) ? "gap" : ""}"></div>`;
    }
    return `<div class="film">${h}</div>`;
  }
  // The list is written in one go; choosing a row only changes its class, so the scroll stays where it is.
  let listKey = "", shown = [], marked = null;
  function paintList() {
    const list = grid() ? listed() : [], layers = new Set(S.cuts.map((c) => c.track)).size > 1;
    const key = JSON.stringify([S.all, !!grid(), layers, S.seq && [S.seq.zero, S.seq.drop], list.map((c) => [c.id, c.delta, c.off, c.left && c.left.name, c.right && [c.right.end, c.right.name], S.hard.get(c.id)])]);
    const box = $("list");
    if (key !== listKey) {
      listKey = key; shown = list.slice(0, ROWS); marked = null;
      box.innerHTML = shown.map((c, i) => {
        const n = Math.abs(c.delta), no = c.off && S.hard.get(c.id), len = c.right ? `, dura ${comma((c.right.end - c.right.start) / TICKS, 1)} s` : "";
        const who = c.left && c.right ? `${esc(c.left.name)} › ${esc(c.right.name)}` : c.right ? `Inizio di ${esc(c.right.name)}` : `Fine di ${esc(c.left.name)}`;
        return `<div class="row" data-i="${i}"><div class="who"><div class="clip">${who}</div><div class="tc">${no ? `A mano: ${esc(no)}` : `${tc(c.ticks)}${layers ? ` su V${c.track + 1}` : ""}${len}`}</div></div>`
          + `<div class="how"><div class="${c.off ? "ko" : "ok"}">${n ? `${many(n, "fotogramma", "fotogrammi")} ${c.delta > 0 ? "dopo" : "prima"}` : "a tempo"}</div>${film(c.delta)}</div>`
          + `<div class="do">${!c.off || no ? "" : `<div class="btn" data-fix="${i}">Correggi</div>`}</div></div>`;
      }).join("") + (list.length > ROWS ? `<div class="empty">E altri ${list.length - ROWS} tagli: li vedi nella timeline qui sopra.</div>` : "")
        + (!list.length && grid() && mine().length ? `<div class="empty">Niente da correggere.</div>` : "");
    }
    const i = shown.findIndex((c) => c.id === S.sel), row = i < 0 ? null : box.children[i];
    if (row === marked) return;
    if (marked) marked.className = "row";
    marked = row;
    if (!row) return;
    row.className = "row on";
    if (/short/.test(root.className)) return;
    const top = i * ROW, h = box.clientHeight;
    if (top < box.scrollTop || top + ROW > box.scrollTop + h) box.scrollTop = Math.max(0, top - h / 2);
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
        if (e - x > 46) names.push(`<div class="nm" style="left:${Math.round(x) + 7}px;top:${20 + y + (lane - 16) / 2}px;width:${Math.round(e - x) - 14}px;height:16px;line-height:16px">${esc(it.name)}</div>`);
      });
      shape("#6450d8", a); shape("#5443ba", b);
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
    shape("#1f6f69", wave); shape("#39c4b4", bass);
    // The beats, over clips and song: the strong ones stand out. When they would be too close, only the strong ones.
    const beat = 60 / g.bpm * k, thin = [], strong = [], div = S.div === "half" && beat >= 18 ? "half" : (open || S.div !== "bar") && beat >= 9 ? "beat" : beat * 4 >= 9 ? "bar" : null;
    if (div) for (const l of lines(g, t0, t1, div)) (Math.abs(l.beat / 4 - Math.round(l.beat / 4)) < 1e-6 ? strong : thin).push([(l.t - t0) * k - 0.5, 0, 1, H]);
    const veil = (o, bars) => { if (bars.length) { shape("#ffffff", bars); out.push(out.pop().replace("<path", `<path fill-opacity="${o}"`)); } };
    veil(0.13, thin); veil(0.32, strong);
    const at = (c) => (c.ticks / TICKS - t0) * k, seen = cuts.filter((c) => at(c) >= -1 && at(c) <= W + 1 && tops.has(c.track)), sel = cuts.find((c) => c.id === S.sel);
    const bad = seen.filter((c) => c.off), mid = (c) => [at(c) - 0.5, tops.get(c.track)];
    shape("#ff9838", bad.map((c) => [at(c) - 1.5, tops.get(c.track), 2, H - tops.get(c.track)]));
    if (sel) shape("#ffffff", [[at(sel) - 1.5, 0, 2, H]]);
    dots("#5fdc9a", seen.filter((c) => !c.off).map(mid), 2.5); dots("#ff9838", bad.map(mid), 4);
    if (sel && tops.has(sel.track)) dots("#ffffff", [mid(sel)], 4);
    $("strip").style.height = H + "px";
    $("strip").innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join("")}</svg>`;
    put("names", names.join(""));
  }

  // Settings take the place of the list, under the timeline, which gets close enough to see lines and hits.
  let open = false, before = null;
  function openOptions(on) {
    if (on === open) return;
    open = on; S.note = null; $("bpmSlot").textContent = "";
    if (on) {
      before = S.zoom;
      if (grid()) { const c = S.cuts.find((x) => x.id === S.sel); centre(c ? c.ticks / TICKS : (range()[0] + range()[1]) / 2, 360 / S.info.bpm); }
      // The number field exists only here: UXP draws native fields above everything else.
      const f = document.createElement("input");
      f.type = "text"; f.id = "bpmField";
      f.addEventListener("keydown", (e) => { if (e.key === "Enter") useBpm(); });
      $("bpmSlot").appendChild(f);
      fieldBpm = null;
    } else S.zoom = before;
    paint();
  }
  let fieldBpm = null;                        // what the field was filled with: what is being typed stays
  function useBpm() {
    const v = parseFloat($("bpmField").value.replace(",", "."));
    if (!(v >= 30 && v <= 300)) { S.note = { title: "BPM non validi", detail: "Scrivi un numero tra 30 e 300.", kind: "bad" }; return paint(); }
    setInfo({ bpm: v });
  }

  function paint() {
    if (dead) return;
    const g = grid(), s = sentence(), n = g ? fixable().length : 0, w = root.clientWidth, ok = !!g && !!S.seq;
    const size = `${w < 460 ? "slim" : ""} ${root.clientHeight < 600 ? "short" : ""}`.trim();
    if (root.className !== size) root.className = size;
    text("song", S.song ? base(S.song.path) : ""); 
    text("bpm", g ? `${comma(g.bpm)} BPM` : ""); show("more", !open, "block"); show("done", open, "block");
    if (open && fieldBpm !== (g ? g.bpm : 0)) { fieldBpm = g ? g.bpm : 0; $("bpmField").value = g ? comma(g.bpm) : ""; }
    show("halve", !!g, "block"); show("double", !!g, "block"); show("options", open, "block"); show("cardSong", S.songs.length > 1); show("cardShift", !!g); show("cardBpm", !!S.song); show("listen", !!S.song, "block");
    put("songs", S.songs.map((x, i) => `<div class="pick${x === S.song ? " on" : ""}" data-song="${i}">${esc(base(x.path))}</div>`).join(""));
    text("title", s.title); text("detail", s.detail || ""); show("detail", !!s.detail, "block");
    if ($("title").className !== (s.kind || "")) $("title").className = s.kind || "";
    const shift = ok && !open && !!S.sum.shift && !S.note && !S.busy;
    show("fixAll", n > 0 && !S.busy && !open, "block"); text("fixAll", n === 1 ? "Correggilo" : n === off().length ? "Correggili tutti" : `Correggine ${n}`);
    show("gridMove", shift, "block");
    paintWork();
    show("view", ok, "block"); $("list").className = ok ? "full" : ""; show("list", !open, "block"); show("sets", !open, "block"); show("tabs", !open); show("legend", !open);
    for (const id of ["panBack", "panFwd", "whole"]) show(id, !!S.zoom, "block");
    for (const [id, k] of [["marksOff", "off"], ["marksBar", "bar"], ["marksBeat", "beat"]]) pick(id, S.marks === k);
    for (const d of ["bar", "beat", "half"]) pick("div-" + d, S.div === d);
    for (const t of [0, 1, 2]) pick("tol-" + t, S.tol === t);
    if (ok) draw();
    text("showOff", `Da correggere (${S.sum.off})`); text("showAll", `Tutti i tagli (${S.sum.all})`);
    for (const [id, v] of [["showOff", !S.all], ["showAll", S.all]]) { const c = v ? "tab on" : "tab"; if ($(id).className !== c) $(id).className = c; }
    paintList();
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
  on("showOff", () => { S.all = false; paint(); }); on("showAll", () => { S.all = true; paint(); });
  within("list", (d) => { const one = d("fix"), c = shown[one || d("i")]; if (!c) return false; if (one) fix([c]); else go(c); return true; });
  $("list").addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  on("bpmOk", useBpm);
  on("halve", () => { setInfo({ bpm: S.info.bpm / 2 }); }); on("double", () => { setInfo({ bpm: S.info.bpm * 2 }); });
  on("listen", () => { listen(); });
  on("whole", () => { S.zoom = null; paint(); });
  for (const [id, k] of [["marksOff", "off"], ["marksBar", "bar"], ["marksBeat", "beat"]]) on(id, () => job(() => putMarks(k)));
  for (const d of ["bar", "beat", "half"]) on("div-" + d, () => { S.div = d; S.note = null; store.set("intime.div", d); rejudge(); });
  for (const t of [0, 1, 2]) on("tol-" + t, () => { S.tol = t; S.note = null; store.set("intime.tol", String(t)); rejudge(); });
  const shift = (id, by) => on(id, () => { if (grid()) setInfo({ first: S.info.first + by() }); });
  shift("nudgeBack", () => -0.01); shift("nudgeFwd", () => 0.01);
  on("oneHere", async () => {
    if (!S.song || S.busy) return;
    let t;
    try { t = await host.playhead() / TICKS; } catch (e) { fail(e); return paint(); }
    const p = S.song.parts.find((q) => t >= q.start && t < q.end);
    if (!p) { S.note = { title: "Lì non c'è la canzone", detail: "Porta il playhead su un colpo della canzone e riprova.", kind: "bad" }; return paint(); }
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
    const t = [`In Time ${VERSION} (${host.name} ${host.version || ""})`, `pannello ${root.clientWidth}x${root.clientHeight}`,
      q ? `sequenza ${(TICKS / q.tpf).toFixed(3)} fps, clip ${q.video.map((v) => v.items.length)}, lettura ${S.timing} ms` : "nessuna sequenza",
      `canzone ${S.song ? S.song.path.split(".").pop() + " " + JSON.stringify(S.song.parts) : "no"}`, `bpm ${i.bpm} first ${i.first} deriva ${i.drift}`,
      `tagli ${S.cuts.length}, fuori ${off().map((c) => `${c.frame}:${c.delta}`).slice(0, 40).join(" ")}`, "errori:", host.trouble || "", ...S.errors].join("\n");
    await (navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : navigator.clipboard.setContent({ "text/plain": t }));
    S.note = { title: "Rapporto copiato", detail: "Incollalo in un messaggio." };
  }));

  // ---- updates --------------------------------------------------------------------------------
  let update = null, installing = false;
  text("version", `Versione ${VERSION}`);
  async function look(asked) {
    try { update = await checkUpdate(VERSION, env.feed); if (asked) text("version", update ? `Versione ${VERSION}` : `Versione ${VERSION}, è l'ultima`); }
    catch (e) { S.errors.push(`update: ${e.message}`); if (asked) text("version", "Controllo non riuscito"); }
    if (dead) return;
    show("update", !!update);
    if (update) text("updateText", `È uscita la versione ${update.version}.`);
  }
  on("check", () => look(true));
  on("updateGo", async () => {
    if (!update || installing || S.busy) return;
    if ((update.shell || 1) > env.shell) { if (env.openUrl) await env.openUrl(update.download); return; }
    installing = true; text("updateText", "Scarico l'aggiornamento…");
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
  let tall = 0;
  const timer = setInterval(() => { if (!visible()) return; if (stale) read(); if (grid() && ($("lane").clientWidth !== W || root.clientHeight !== tall)) { tall = root.clientHeight; paint(); } }, 500);
  paint(); look(false);
  if (env.updatedFrom && env.seenUpdate) env.seenUpdate();
  return { S, stop() { dead = true; clearInterval(timer); unwatch(); style.remove(); root.innerHTML = ""; } };
}
