// Everything that talks to Premiere (UXP API, 25.6 and later). Times go in and out as numbers of ticks.
const AUDIO = /\.(wav|wave|aif|aiff|mp3)$/i;
const STILL = /\.(png|jpe?g|tiff?|psd|gif|bmp|webp)$/i;
const TAG = "intime";                         // in the marker comments, to recognise our own markers
const BATCH = 45;                             // larger transactions are reported to fail silently
const CLIP = 1, TRANSITION = 2;

/** @param {import('@adobe/premierepro').premierepro} ppro */
export function premiereHost(ppro, fs) {
  const tt = (n) => ppro.TickTime.createWithTicks(String(Math.round(n)));
  const num = (t) => Number(t.ticks);
  const media = new Map();                    // project item id -> { path, end }
  let live = null;                            // { project, sequence, objects } of the last snapshot

  function mutate(project, label, build) {
    let ok = false;
    project.lockedAccess(() => { ok = project.executeTransaction((tx) => build((a) => tx.addAction(a)), label); });
    if (ok === false) throw new Error("Premiere ha rifiutato la modifica.");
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

  const itemsOf = (project, track, type) => {
    let list = [];
    project.lockedAccess(() => { list = track.getTrackItems(type, false) || []; });
    return list;
  };

  async function readTrack(project, track, index, objects) {
    const trans = itemsOf(project, track, TRANSITION);
    const spans = await Promise.all(trans.map(async (t) => [num(await t.getStartTime()), num(await t.getEndTime())]));
    const items = await Promise.all(itemsOf(project, track, CLIP).map(async (o) => {
      const [s, e, i, u, speed, name, selected, m] = await Promise.all([
        o.getStartTime(), o.getEndTime(), o.getInPoint(), o.getOutPoint(), o.getSpeed(), o.getName(), o.getIsSelected(), mediaOf(o)]);
      const it = { start: num(s), end: num(e), in: num(i), out: num(u), speed, name, selected, path: m.path || "", mediaId: m.id };
      it.still = STILL.test(it.path) || !it.path;
      it.mediaEnd = it.still ? null : m.end;
      it.transStart = spans.some(([a, b]) => a <= it.start && b >= it.start);
      it.transEnd = spans.some(([a, b]) => a <= it.end && b >= it.end);
      objects.set(it, o);
      return it;
    }));
    return { index, items };
  }

  async function snapshot() {
    const project = await ppro.Project.getActiveProject();
    const sequence = project && await project.getActiveSequence();
    if (!sequence) { live = null; return null; }
    const objects = new Map();
    const [tpf, end, nv, na] = await Promise.all([sequence.getTimebase(), sequence.getEndTime(), sequence.getVideoTrackCount(), sequence.getAudioTrackCount()]);
    const read = (n, get) => Promise.all(Array.from({ length: n }, async (_, i) => readTrack(project, await get(i), i, objects)));
    const video = await read(nv, (i) => sequence.getVideoTrack(i));
    const audio = await read(na, (i) => sequence.getAudioTrack(i));
    live = { project, sequence, objects };
    return { id: sequence.guid.toString(), name: sequence.name, tpf: Number(tpf), end: num(end), video, audio };
  }

  const need = () => { if (!live) throw new Error("Apri una sequenza in Premiere."); return live; };

  return {
    name: "premiere",
    snapshot,
    canRead: (path) => AUDIO.test(path),
    async playhead() { return live ? num(await live.sequence.getPlayerPosition()) : 0; },
    async seek(ticks) { await need().sequence.setPlayerPosition(tt(Math.max(0, ticks))); },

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
      const { project, objects } = need();
      const find = (cut, it) => {
        if (!it) return null;
        const tr = now.video.find((t) => t.index === cut.track);
        const same = tr && tr.items.find((x) => x.start === it.start && x.end === it.end && x.in === it.in && x.mediaId === it.mediaId);
        if (!same) throw new Error("La sequenza è cambiata nel frattempo: riprova.");
        return objects.get(same);
      };
      const jobs = trims.map(({ cut, to, move }) => ({ cut, to, move, left: find(cut, cut.left), right: find(cut, cut.right) }));
      for (let i = 0; i < jobs.length; i += 20)
        mutate(project, "In Time: tagli sul beat", (add) => {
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
        mutate(project, "In Time: togli marker", (add) => ours.slice(i, i + BATCH).forEach((m) => add(markers.createRemoveMarkerAction(m))));
      return ours.length;
    },

    // list: [{ ticks, name, color }]
    async addMarkers(list) {
      const { project, sequence } = need();
      const markers = await ppro.Markers.getMarkers(sequence);
      for (let i = 0; i < list.length; i += BATCH)
        mutate(project, "In Time: marker", (add) => list.slice(i, i + BATCH).forEach((m) =>
          add(markers.createAddMarkerAction(m.name, ppro.Marker.MARKER_TYPE_COMMENT, tt(m.ticks), tt(0), TAG))));
      const color = new Map(list.map((m) => [m.name, m.color]));
      let mine = [];
      project.lockedAccess(() => { mine = markers.getMarkers().filter((m) => m.getComments() === TAG); });
      for (let i = 0; i < mine.length; i += BATCH)
        mutate(project, "In Time: colori dei marker", (add) => mine.slice(i, i + BATCH).forEach((m) => add(m.createSetColorByIndexAction(color.get(m.getName()) ?? 0))));
      return mine.length;
    },
  };
}
