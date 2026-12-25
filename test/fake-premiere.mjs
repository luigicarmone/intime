// A stand-in for Premiere's module, with the behaviour its type definitions describe:
// changes only inside lockedAccess + executeTransaction, all-or-nothing, overlaps refused.
export function fakePremiere({ slipBug = false } = {}) {
  let locked = false, inTx = false;
  const T = (n) => ({ ticks: String(n), seconds: n / 254016000000 });
  const guard = () => { if (!locked) throw new Error("fuori da lockedAccess"); };
  const action = (run) => { guard(); if (!inTx) throw new Error("azione creata fuori dalla transazione"); return { run }; };
  const stats = { transactions: 0, largest: 0 };
  class Item {
    constructor(o) { Object.assign(this, { speed: 1, mediaEnd: 1e15, type: 1 }, o); }
    getStartTime() { return Promise.resolve(T(this.start)); }
    getEndTime() { return Promise.resolve(T(this.end)); }
    getInPoint() { return Promise.resolve(T(this.in)); }
    getOutPoint() { return Promise.resolve(T(this.in + this.end - this.start)); }
    getSpeed() { return Promise.resolve(this.speed); }
    getName() { return Promise.resolve(this.name); }
    getIsSelected() { return Promise.resolve(false); }
    getProjectItem() { const s = this; return Promise.resolve({ getId: () => s.path, path: s.path, mediaEnd: s.mediaEnd }); }
    createSetStartAction(t) { return action(() => { const n = Number(t.ticks); if (!slipBug) this.in += n - this.start; this.start = n; }); }
    createSetEndAction(t) { return action(() => { this.end = Number(t.ticks); }); }
  }
  const mk = (list) => ({ list: list.map((o) => new Item(o)), getTrackItems(type) { guard(); return this.list.filter((i) => i.type === type); } });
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
  app.ppro = {
    TickTime: { createWithTicks: (s) => { if (typeof s !== "string" || !/^\d+$/.test(s)) throw new Error("ticks: " + s); return T(Number(s)); } },
    Project: { getActiveProject: async () => project },
    ClipProjectItem: { cast: (p) => ({ getMediaFilePath: async () => p.path, getMedia: async () => ({ getDuration: () => T(p.mediaEnd) }) }) },
    Markers: { getMarkers: async () => markers }, Marker: { MARKER_TYPE_COMMENT: "Comment" },
  };
  return app;
}
