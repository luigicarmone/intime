// A stand-in for Premiere's module, with the behaviour its type definitions describe:
// changes only inside lockedAccess + executeTransaction, all-or-nothing, overlaps refused.
export function fakePremiere({ slipBug = false, otio = false } = {}) {
  const TPS = 254016000000;
  let locked = false, inTx = false;
  const T = (n) => ({ ticks: String(n), seconds: n / 254016000000 });
  const guard = () => { if (!locked) throw new Error("fuori da lockedAccess"); };
  const action = (run) => { guard(); if (!inTx) throw new Error("azione creata fuori dalla transazione"); return { run }; };
  const stats = { transactions: 0, largest: 0, pending: 0, mostPending: 0 };
  // Counts the answers still on their way: the real Premiere crashes when there are many.
  const later = (v) => { stats.asked = (stats.asked || 0) + 1; stats.mostPending = Math.max(stats.mostPending, ++stats.pending); return new Promise((r) => setImmediate(() => { stats.pending--; r(v); })); };
  class Item {
    constructor(o) { Object.assign(this, { speed: 1, mediaEnd: 1e15, type: 1 }, o); }
    getStartTime() { return later(T(this.start)); }
    getEndTime() { return later(T(this.end)); }
    getInPoint() { return later(T(this.in)); }
    getOutPoint() { return later(T(this.in + this.end - this.start)); }
    getSpeed() { return later(this.speed); }
    getName() { return later(this.name); }
    getIsSelected() { return later(false); }
    getProjectItem() { const s = this; return later({ getId: () => s.path, path: s.path, mediaEnd: s.mediaEnd }); }
    createSetStartAction(t) { return action(() => { const n = Number(t.ticks); if (!slipBug) this.in += n - this.start; this.start = n; }); }
    createSetEndAction(t) { return action(() => { this.end = Number(t.ticks); }); }
  }
  const mk = (list) => ({ list: list.map((o) => new Item(o)), getTrackItems(type) { guard(); return type === 2 ? this.list.filter((i) => i.type === 2).map(() => null) : this.list.filter((i) => i.type === type); } });
  const app = { video: [], audio: [], markers: [], pos: 0, tpf: 10160640000, stats };
  app.setTracks = (v, a) => { app.video = v.map(mk); app.audio = a.map(mk); };
  const seq = {
    guid: { toString: () => "seq-1" }, name: "Videoclip",
    getTimebase: async () => String(app.tpf),
    getEndTime: async () => T(Math.max(...[...app.video, ...app.audio].flatMap((t) => t.list.map((i) => i.end)))),
    getVideoTrackCount: async () => app.video.length, getAudioTrackCount: async () => app.audio.length,
    getVideoTrack: async (i) => app.video[i], getAudioTrack: async (i) => app.audio[i],
    getPlayerPosition: async () => T(app.pos), setPlayerPosition: async (t) => { app.pos = Number(t.ticks); return true; },
  };
  const project = {
    getActiveSequence: async () => seq,
    lockedAccess(cb) { locked = true; try { cb(); } finally { locked = false; } },
    executeTransaction(cb) {
      guard(); const acts = []; inTx = true;
      try { cb({ addAction: (a) => { acts.push(a); return true; } }); } finally { inTx = false; }
      stats.transactions++; stats.largest = Math.max(stats.largest, acts.length);
      if (acts.length > 50) return false;
      for (const a of acts) {
        a.run();
        for (const t of app.video) { const l = [...t.list].filter((i) => i.type === 1).sort((x, y) => x.start - y.start); l.forEach((i, k) => { if (k && l[k - 1].end > i.start) throw new Error("clip sovrapposte"); }); }
      }
      return true;
    },
  };
  const markers = {
    getMarkers() { guard(); return [...app.markers]; },
    createAddMarkerAction: (name, type, t, d, comments) => action(() => app.markers.push({ name, type, ticks: Number(t.ticks), comments, getName: () => name, getComments: () => comments, createSetColorByIndexAction(c) { return action(() => { this.color = c; }); } })),
    createRemoveMarkerAction: (m) => action(() => { app.markers.splice(app.markers.indexOf(m), 1); }),
  };
  // The whole timeline as Premiere 27.0 writes it: gaps, clips and transitions, one after the other.
  const files = {};
  const t = (n) => ({ OTIO_SCHEMA: "RationalTime.1", rate: TPS / app.tpf, value: n / app.tpf }), span = (a, d) => ({ start_time: t(a), duration: t(d) });
  app.otioText = () => JSON.stringify({ global_start_time: t(0), tracks: { children: [["Video", app.video], ["Audio", app.audio]].flatMap(([kind, list]) => list.map((tr) => {
    const children = []; let at = 0;
    for (const i of tr.list.filter((x) => x.type === 1).sort((a, b) => a.start - b.start)) {
      if (i.start > at) children.push({ OTIO_SCHEMA: "Gap.1", source_range: span(0, i.start - at) });
      children.push({ OTIO_SCHEMA: "Clip.2", name: i.name, effects: [], source_range: span(i.in, i.end - i.start), media_references: { DEFAULT_MEDIA: { target_url: "file://" + i.path, available_range: span(0, i.mediaEnd) } } });
      at = i.end;
    }
    return { kind, children };
  })) } });
  app.fs = { readFileSync: (p) => files[p] };
  const heard = [];
  app.edited = () => heard.filter((h) => h.name === "track").forEach((h) => h.cb());
  app.heard = heard;
  app.ppro = {
    Constants: { SequenceEvent: { ACTIVATED: "seq" }, ProjectEvent: { OPENED: "open" }, VideoTrackEvent: { TRACK_CHANGED: "track" }, AudioTrackEvent: { TRACK_CHANGED: "track" } },
    EventManager: {
      addGlobalEventListener: (name, cb) => heard.push({ target: null, name, cb }), addEventListener: (target, name, cb) => heard.push({ target, name, cb }),
      removeGlobalEventListener: (name, cb) => { heard.splice(heard.findIndex((h) => !h.target && h.name === name && h.cb === cb), 1); },
      removeEventListener: (target, name, cb) => { heard.splice(heard.findIndex((h) => h.target === target && h.name === name && h.cb === cb), 1); },
    },
    TickTime: { createWithTicks: (s) => { if (typeof s !== "string" || !/^\d+$/.test(s)) throw new Error("ticks: " + s); return T(Number(s)); } },
    Project: { getActiveProject: async () => project },
    ClipProjectItem: { cast: (p) => ({ getMediaFilePath: async () => p.path, getMedia: async () => ({ getDuration: () => T(p.mediaEnd) }) }) },
    Markers: { getMarkers: async () => markers }, Marker: { MARKER_TYPE_COMMENT: "Comment" },
  };
  if (otio) app.ppro.ProjectConverter = { exportAsOpenTimelineIO: (q, path) => { files["plugin-data:/" + path.split("/").pop()] = app.otioText(); return later(true); } };
  return app;
}
