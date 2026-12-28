import { T } from "../i18n.js";
import { readOtio } from "./otio.js";
import { TICKS } from "../core/grid.js";
// Everything that talks to Premiere (UXP API, 25.6 and later). Times go in and out as numbers of ticks.
const AUDIO = /\.(wav|wave|aif|aiff|mp3)$/i;
const STILL = /\.(png|jpe?g|tiff?|psd|gif|bmp|webp)$/i;
const TAG = "intime";                         // in the marker comments, to recognise our own markers
const BATCH = 45;                             // larger transactions are reported to fail silently
const CLIP = 1, TRANSITION = 2;

/** @param {import('@adobe/premierepro').premierepro} ppro */
export function premiereHost(ppro, fs, folder) {
  const tt = (n) => ppro.TickTime.createWithTicks(String(Math.round(n)));
  const num = (t) => Number(t.ticks);
  const media = new Map();                    // project item id -> { path, end }
  let live = null;                            // { project, sequence } of the last snapshot, and objects if read clip by clip

  function mutate(project, label, build) {
    let ok = false;
    project.lockedAccess(() => { ok = project.executeTransaction((tx) => build((a) => tx.addAction(a)), label); });
    if (ok === false) throw new Error(T("Premiere ha rifiutato la modifica.", "Premiere refused the change."));
  }

  async function mediaOf(item) {
    const pi = await item.getProjectItem();
    if (!pi) return {};
    const id = pi.getId();
    if (!media.has(id)) {
      const info = { id };
      try {
        const c = ppro.ClipProjectItem.cast(pi);
        info.path = await c.getMediaFilePath();
        const m = await c.getMedia();
        info.end = num(m.getDuration ? m.getDuration() : await m.duration);
      } catch (e) { /* titles, nested sequences and colour mattes have no file */ }
      media.set(id, info);
    }
    return media.get(id);
  }

  // Edits are announced only by the single tracks, so the tracks of the open sequence are listened to.
  let listener = null, heard = { key: "", tracks: [] };
  const TRACKS = [["VideoTrackEvent", "TRACK_CHANGED"], ["AudioTrackEvent", "TRACK_CHANGED"]];
  const eventOf = ([group, key]) => { const C = ppro.Constants || {}; return C[group] && C[group][key]; };
  function deafen() { for (const [t, n, cb] of heard.tracks) try { ppro.EventManager.removeEventListener(t, n, cb); } catch (e) { /* closed meanwhile */ } heard = { key: "", tracks: [] }; }
  async function hear(sequence, id, shape) {
    const key = `${id} ${shape}`;
    if (!listener || heard.key === key) return;
    deafen(); heard.key = key;
    const video = [], audio = [], nv = await sequence.getVideoTrackCount(), na = await sequence.getAudioTrackCount();
    for (let i = 0; i < nv; i++) video.push(await sequence.getVideoTrack(i));
    for (let i = 0; i < na; i++) audio.push(await sequence.getAudioTrack(i));
    if (!listener || heard.key !== key) return;
    [video, audio].forEach((list, i) => { const n = eventOf(TRACKS[i]); if (n !== undefined) for (const t of list) try { ppro.EventManager.addEventListener(t, n, listener); heard.tracks.push([t, n, listener]); } catch (e) { /* the pointer over the panel is enough */ } });
  }

  const itemsOf = (project, track, type) => {
    let list = [];
    project.lockedAccess(() => { list = track.getTrackItems(type, false) || []; });
    return list;
  };

  // Premiere 27.0 breaks its own memory now and then while it answers a plugin: roughly once every some
  // thousand promises. Clip by clip a reading takes seven per clip; exporting the timeline takes one in all.
  let exports = !!(folder && fs.readFileSync && ppro.ProjectConverter && ppro.ProjectConverter.exportAsOpenTimelineIO), dir = null;
  async function readWhole(sequence) {
    if (!exports) return null;
    try {
      dir = dir || await folder();
      if (!await ppro.ProjectConverter.exportAsOpenTimelineIO(sequence, `${dir}${dir.includes("\\") ? "\\" : "/"}timeline.otio`, true)) throw new Error("esportazione rifiutata");
      return readOtio(String(fs.readFileSync("plugin-data:/timeline.otio", { encoding: "utf-8" })));
    } catch (e) { api.trouble = `lettura intera: ${e.message || e}`; return null; }
  }

  // The way for versions without that export. One call at a time: many pending together crash it at once.
  async function readTrack(project, track, index, objects) {
    // Adobe does not support transitions here yet: the list has the right length, but its elements are null.
    const spans = [];
    let blind = 0;
    for (const t of itemsOf(project, track, TRANSITION)) {
      if (!t) { blind++; continue; }
      spans.push([num(await t.getStartTime()), num(await t.getEndTime())]);
    }
    const items = [];
    for (const o of itemsOf(project, track, CLIP)) {
      if (!o) continue;
      const it = { start: num(await o.getStartTime()), end: num(await o.getEndTime()), in: num(await o.getInPoint()), out: num(await o.getOutPoint()), speed: await o.getSpeed(), name: await o.getName() };
      const m = await mediaOf(o);
      it.path = m.path || ""; it.mediaId = m.id;
      it.still = STILL.test(it.path) || !it.path;
      it.mediaEnd = it.still ? null : m.end;
      it.transStart = spans.some(([a, b]) => a <= it.start && b >= it.start);
      it.transEnd = spans.some(([a, b]) => a <= it.end && b >= it.end);
      objects.set(it, o);
      items.push(it);
    }
    return { index, items, blind };
  }

  // Drop frame exists only at 29.97 and 59.94. Asked once for each sequence. 102 and 106 are Premiere's codes for it.
  const drops = new Map();
  async function dropOf(sequence, id, tpf) {
    const fps = TICKS / tpf;
    if (Math.abs(fps - 29.97) > 0.01 && Math.abs(fps - 59.94) > 0.01) return false;
    if (!drops.has(id)) {
      let type = 0;
      try { type = (await sequence.getSequenceVideoTimeDisplayFormat()).type; } catch (e) { /* shown as non-drop */ }
      drops.set(id, type === 102 || type === 106);
    }
    return drops.get(id);
  }

  async function snapshot() {
    const project = await ppro.Project.getActiveProject();
    const sequence = project && await project.getActiveSequence();
    if (!sequence) { live = null; return null; }
    const id = sequence.guid.toString(), whole = await readWhole(sequence);
    if (whole) {
      live = { project, sequence };
      await hear(sequence, id, `${whole.video.length} ${whole.audio.length}`);
      return { id, name: sequence.name, drop: await dropOf(sequence, id, whole.tpf), ...whole };
    }
    const objects = new Map(), video = [], audio = [];
    const tpf = Number(await sequence.getTimebase()), end = num(await sequence.getEndTime());
    const nv = await sequence.getVideoTrackCount(), na = await sequence.getAudioTrackCount();
    for (let i = 0; i < nv; i++) video.push(await readTrack(project, await sequence.getVideoTrack(i), i, objects));
    for (let i = 0; i < na; i++) audio.push(await readTrack(project, await sequence.getAudioTrack(i), i, objects));
    let zero = 0;
    try { zero = Math.round(num(await sequence.getZeroPoint()) / tpf); } catch (e) { /* counted from zero */ }
    live = { project, sequence, objects };
    await hear(sequence, id, `${nv} ${na}`);
    return { id, name: sequence.name, drop: await dropOf(sequence, id, tpf), tpf, zero, end, video, audio };
  }

  // Premiere's own objects for some clips of a snapshot: same track, same place in the row.
  async function objectsOf(state, tracks) {
    const { project, sequence, objects } = live;
    if (objects) return objects;
    const map = new Map();
    for (const index of tracks) {
      const items = state.video.find((t) => t.index === index).items;
      const list = itemsOf(project, await sequence.getVideoTrack(index), CLIP).filter(Boolean);
      const same = async (i) => Math.abs(num(await list[i].getStartTime()) - items[i].start) < state.tpf / 2;
      if (list.length !== items.length || !(await same(0)) || !(await same(items.length - 1))) throw new Error(T("La sequenza è cambiata nel frattempo: riprova.", "The sequence has changed in the meantime: try again."));
      items.forEach((it, i) => map.set(it, list[i]));
    }
    return map;
  }

  const need = () => { if (!live) throw new Error(T("Apri una sequenza in Premiere.", "Open a sequence in Premiere.")); return live; };

  // Whoever calls, requests to Premiere queue up here.
  let tail = Promise.resolve();
  const queued = (fn) => (...args) => { const r = tail.then(() => fn(...args)); tail = r.catch(() => {}); return r; };

  const api = {
    name: "premiere",
    snapshot,
    canRead: (path) => AUDIO.test(path),
    // Calls back when the open sequence, or something in it, may have changed. Returns the way to stop.
    watch(cb) {
      const names = [], done = [];
      listener = cb;
      for (const [group, keys] of [["SequenceEvent", ["ACTIVATED", "CLOSED"]], ["ProjectEvent", ["OPENED", "CLOSED", "ACTIVATED"]]])
        for (const k of keys) if (eventOf([group, k]) !== undefined) names.push(eventOf([group, k]));
      for (const n of names) try { ppro.EventManager.addGlobalEventListener(n, cb); done.push(n); } catch (e) { /* this version doesn't have it */ }
      return () => { listener = null; deafen(); done.forEach((n) => { try { ppro.EventManager.removeGlobalEventListener(n, cb); } catch (e) { /* going away */ } }); };
    },
    async seek(ticks) { await need().sequence.setPlayerPosition(tt(Math.max(0, ticks))); },
    async playhead() { return num(await need().sequence.getPlayerPosition()); },

    async readFile(path) {
      // Windows: Premiere may add the long-path prefix, and the UXP docs only show forward slashes.
      const plain = path.replace(/^\\\\\?\\(UNC\\)?/, (m, unc) => (unc ? "\\\\" : ""));
      let raw;
      try { raw = await fs.readFile(plain); } catch (e) {
        if (!plain.includes("\\")) throw e;
        raw = await fs.readFile(plain.replace(/\\/g, "/"));
      }
      // UXP hands out a proxy buffer: copy it, or every access crosses into the host.
      const src = raw instanceof ArrayBuffer ? new Uint8Array(raw) : new Uint8Array(raw.buffer || raw, raw.byteOffset || 0, raw.byteLength);
      const own = new Uint8Array(src.length);
      own.set(src);
      return own.buffer;
    },

    // Moves edit points. Then reads the sequence back, because only Premiere knows what it really did.
    async trim(trims) {
      // The cuts may come from an earlier reading: find the same clips in the sequence as it is now.
      const now = await snapshot();
      const { project } = need(), objects = await objectsOf(now, new Set(trims.map((t) => t.cut.track).filter((i) => now.video.some((t) => t.index === i && t.items.length))));
      const find = (cut, it) => {
        if (!it) return null;
        const tr = now.video.find((t) => t.index === cut.track);
        const same = tr && tr.items.find((x) => x.start === it.start && x.end === it.end && x.in === it.in && x.mediaId === it.mediaId);
        if (!same) throw new Error(T("La sequenza è cambiata nel frattempo: riprova.", "The sequence has changed in the meantime: try again."));
        return objects.get(same);
      };
      const jobs = trims.map(({ cut, to, move }) => ({ cut, to, move, left: find(cut, cut.left), right: find(cut, cut.right) }));
      for (let i = 0; i < jobs.length; i += 20)
        mutate(project, T("In Time: tagli sul beat", "In Time: cuts on the beat"), (add) => {
          for (const j of jobs.slice(i, i + 20)) {
            const l = () => j.left && add(j.left.createSetEndAction(tt(j.to)));
            const r = () => j.right && add(j.right.createSetStartAction(tt(j.to)));
            // Shrink first, then extend: the clips never overlap.
            if (j.move < 0) { l(); r(); } else { r(); l(); }
          }
        });
      const after = await snapshot();
      const wrong = jobs.filter(({ cut, to, move }) => {
        const items = after.video.find((t) => t.index === cut.track).items;
        const near = (a, b) => Math.abs(a - b) < after.tpf / 2;
        const l = !cut.left || items.some((x) => near(x.end, to) && x.mediaId === cut.left.mediaId);
        const r = !cut.right || items.some((x) => near(x.start, to) && x.mediaId === cut.right.mediaId && (x.still || near(x.in, cut.right.in + move)));
        return !(l && r);
      }).map((j) => j.cut);
      return { state: after, wrong, undoSteps: Math.ceil(jobs.length / 20) };
    },

    async clearMarkers() {
      const { project, sequence } = need();
      const markers = await ppro.Markers.getMarkers(sequence);
      let ours = [];
      project.lockedAccess(() => { ours = markers.getMarkers().filter((m) => m.getComments() === TAG); });
      for (let i = 0; i < ours.length; i += BATCH)
        mutate(project, T("In Time: togli marker", "In Time: remove markers"), (add) => ours.slice(i, i + BATCH).forEach((m) => add(markers.createRemoveMarkerAction(m))));
      return ours.length;
    },

    async markerCount() {
      const { project, sequence } = need();
      const markers = await ppro.Markers.getMarkers(sequence);
      let n = 0;
      project.lockedAccess(() => { n = markers.getMarkers().filter((m) => m.getComments() === TAG).length; });
      return n;
    },

    // list: [{ ticks, name, color }]
    async addMarkers(list) {
      const { project, sequence } = need();
      const markers = await ppro.Markers.getMarkers(sequence);
      for (let i = 0; i < list.length; i += BATCH)
        mutate(project, T("In Time: marker", "In Time: markers"), (add) => list.slice(i, i + BATCH).forEach((m) =>
          add(markers.createAddMarkerAction(m.name, ppro.Marker.MARKER_TYPE_COMMENT, tt(m.ticks), tt(0), TAG))));
      const color = new Map(list.map((m) => [m.name, m.color]));   // names are unique: bar and beat
      let mine = [];
      project.lockedAccess(() => { mine = markers.getMarkers().filter((m) => m.getComments() === TAG); });
      for (let i = 0; i < mine.length; i += BATCH)
        mutate(project, T("In Time: colori dei marker", "In Time: marker colours"), (add) => mine.slice(i, i + BATCH).forEach((m) => add(m.createSetColorByIndexAction(color.get(m.getName()) ?? 0))));
      return mine.length;
    },
  };
  for (const k of ["snapshot", "seek", "playhead", "trim", "clearMarkers", "addMarkers", "markerCount"]) api[k] = queued(api[k]);
  return api;
}
